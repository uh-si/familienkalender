"""Abonnierte Kalender: regelmäßig abrufen, zwischenspeichern, nur lesend anzeigen.

Drei Arten (``kind``):
- ``url``: ICS-/webcal-Link aus dem Internet, Abruf alle 1–24 Stunden (je Abo einstellbar).
- ``entity``: ein anderer Kalender in Home Assistant (``calendar.*``, z. B. Schulmanager, Google,
  Müllabfuhr), gelesen über den Dienst ``calendar.get_events``; eigene Kalender sind ausgeschlossen.
- ``file``: eine ICS-Datei unter /config, /share oder /media (auch hochgeladen nach
  /config/familienkalender_abos/); neu eingelesen, sobald sich die Datei ändert (Prüfung alle 15 Minuten).

- Zwischenspeicher in .storage/familienkalender.abos – ohne Internet bleiben die
  zuletzt geladenen Termine sichtbar.
- Serien werden in Einzeltermine aufgelöst (ca. 1 Monat zurück bis 13 Monate voraus).
- Die Adresse (kann einen geheimen Schlüssel enthalten) wird nie protokolliert
  und nicht an die Karte geschickt.
"""
from __future__ import annotations

import asyncio
import hashlib
import logging
import re
from datetime import date, datetime, time, timedelta, tzinfo
from pathlib import Path
from typing import Any, Callable

import aiohttp

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import DOMAIN, REMINDER_CHOICES, SIGNAL_CHANGED
from .ics import IcsError, parse_vevents
from .model import EventError, clean_event
from .rrule import expand_dates, parse_until

_LOGGER = logging.getLogger(__name__)
STORAGE_KEY_SUBS = "familienkalender.abos"
MAX_SUBS = 10
MAX_BYTES = 5 * 1024 * 1024
MAX_PER_SUB = 3000
FAILS_FOR_ISSUE = 3   # so viele Fehlversuche nacheinander → Hinweis unter „Reparaturen“
DAYS_BACK = 31
DAYS_AHEAD = 400
HOURS = (1, 3, 6, 12, 24)
KINDS = ("url", "entity", "file")
FILE_DIR = "familienkalender_abos"   # hochgeladene Dateien: /config/familienkalender_abos/<id>.ics
_ID = re.compile(r"^[a-z0-9]{1,12}$")
_ENTITY = re.compile(r"^calendar\.[a-z0-9_]{1,200}$")


class SubError(Exception):
    def __init__(self, message: str, code: str) -> None:
        super().__init__(message)
        self.code = code


def normalize_url(url: str) -> str:
    url = str(url or "").strip()
    if url.lower().startswith("webcal://"):
        url = "https://" + url[9:]
    if not re.match(r"^https?://[^\s/]+", url, re.I) or len(url) > 2000:
        raise SubError("Ungültige Adresse.", "abo_url")
    return url


def normalize_subs(raw: Any, user_ids: set[str]) -> list[dict]:
    out, seen = [], set()
    for s in (raw if isinstance(raw, list) else [])[:MAX_SUBS]:
        if not isinstance(s, dict):
            continue
        sid = str(s.get("id") or "")
        if not _ID.match(sid) or sid in seen:
            continue
        kind = s.get("kind") if s.get("kind") in KINDS else "url"
        src: dict[str, str] = {}
        if kind == "url":
            try:
                src["url"] = normalize_url(s.get("url"))
            except SubError:
                continue
        elif kind == "entity":
            ent = str(s.get("entity") or "").strip()
            if not _ENTITY.match(ent):
                continue
            src["entity"] = ent
        else:
            path = str(s.get("path") or "").strip()
            if not path or len(path) > 500 or not path.lower().endswith(".ics"):
                continue
            src["path"] = path
        seen.add(sid)
        try:
            hours = int(s.get("hours") or 6)
        except (TypeError, ValueError):
            hours = 6
        out.append({
            "id": sid,
            "name": str(s.get("name") or "").strip()[:60] or "Abo",
            "kind": kind,
            **src,
            "user": s.get("user") if s.get("user") in user_ids else "hh",
            "hours": hours if hours in HOURS else 6,
            "reminders": sorted({int(m) for m in s.get("reminders") or [] if str(m).lstrip("-").isdigit() and int(m) in REMINDER_CHOICES}),
            "active": bool(s.get("active", True)),
        })
    return out


def expand_feed(text: str, tz: tzinfo, sub: dict, today: date) -> list[dict[str, Any]]:
    """ICS-Text eines Abos in Einzeltermine (internes Termin-Format) umwandeln."""
    win_s, win_e = today - timedelta(days=DAYS_BACK), today + timedelta(days=DAYS_AHEAD)
    users = {sub["user"]}
    out: list[dict[str, Any]] = []
    for v in parse_vevents(text, tz):
        s = v["dtstart"]
        all_day = not isinstance(s, datetime)
        if "dtend" in v:
            e = v["dtend"]
        elif "duration" in v:
            e = s + v["duration"]
        else:
            e = s + (timedelta(days=1) if all_day else timedelta(hours=1))
        if all_day and isinstance(e, datetime):
            e = e.date()
        if not all_day and not isinstance(e, datetime):
            e = datetime.combine(e, s.time(), tzinfo=s.tzinfo)
        dur = e - s
        first = s if all_day else s.date()
        ex = set(v.get("exdates") or [])
        if v.get("rrule"):
            days = expand_dates(first, v["rrule"], win_e, parse_until(v["rrule"].get("UNTIL"), tz))
        else:
            days = iter([first])
        for d in days:
            if d in ex:
                continue
            if all_day:
                o_s, o_e = d, d + max(dur, timedelta(days=1))
                if o_e <= win_s or o_s >= win_e:
                    continue
                start, end = o_s.isoformat(), o_e.isoformat()
            else:
                wall = datetime.combine(d, s.replace(tzinfo=None).time())
                o_s = wall.replace(tzinfo=tz)
                o_e = (wall + dur).replace(tzinfo=tz)
                if o_e.date() < win_s or o_s.date() >= win_e:
                    continue
                start, end = o_s.isoformat(timespec="seconds"), o_e.isoformat(timespec="seconds")
            try:
                ev = clean_event({"title": v.get("title") or "(ohne Titel)", "users": list(users), "all_day": all_day,
                                  "start": start, "end": end, "location": v.get("location", ""),
                                  "description": v.get("description", ""), "reminders": sub.get("reminders") or []},
                                 users, tz)
            except EventError:
                continue
            uid = "abo" + hashlib.sha1(f"{sub['id']}|{v.get('ics_uid')}|{start}".encode()).hexdigest()[:20]
            ev.update({"uid": uid, "exdates": [], "ics_uid": None, "created": None, "updated": None,
                       "created_by": None, "series_uid": None, "sub": sub["id"], "sub_name": sub["name"]})
            out.append(ev)
            if len(out) >= MAX_PER_SUB:
                return out
    return out


async def async_fetch(hass: HomeAssistant, url: str) -> str:
    """ICS-Text laden (max. 5 MB, 30 s)."""
    session = async_get_clientsession(hass)
    try:
        async with asyncio.timeout(30):
            async with session.get(normalize_url(url), headers={"Accept": "text/calendar, */*;q=0.5"}) as resp:
                if resp.status >= 400:
                    raise SubError(f"HTTP {resp.status}", "abo_fetch")
                body = bytearray()
                async for chunk in resp.content.iter_chunked(65536):
                    body.extend(chunk)
                    if len(body) > MAX_BYTES:
                        raise SubError("Kalender zu groß (max. 5 MB).", "abo_big")
    except (aiohttp.ClientError, TimeoutError, UnicodeError) as err:
        raise SubError(type(err).__name__, "abo_fetch") from err
    text = bytes(body).decode("utf-8", errors="replace")
    if "BEGIN:VCALENDAR" not in text[:4096].upper():
        raise SubError("Keine Kalender-Datei (ICS).", "abo_ics")
    return text


# ------------------------------------------------------------------ ICS-Datei
def file_roots(hass: HomeAssistant) -> list[Path]:
    """Ordner, aus denen Abo-Dateien gelesen werden dürfen: /config, /share und die Medienordner."""
    roots = [Path(hass.config.config_dir), Path("/share")]
    roots += [Path(p) for p in (getattr(hass.config, "media_dirs", None) or {}).values()]
    return roots


def resolve_path(hass: HomeAssistant, path: str) -> Path:
    """Pfad prüfen (läuft im Executor): nur .ics-Dateien innerhalb der erlaubten Ordner, nicht in .storage."""
    p = Path(str(path or "").strip())
    if not str(p) or str(p) == ".":
        raise SubError("Keine Datei angegeben.", "abo_file_missing")
    if not p.is_absolute():
        p = Path(hass.config.config_dir) / p
    try:
        real = p.resolve()
        roots = [r.resolve() for r in file_roots(hass)]
    except (OSError, RuntimeError) as err:
        raise SubError(type(err).__name__, "abo_path") from err
    if real.suffix.lower() != ".ics" or ".storage" in real.parts or not any(r in real.parents for r in roots):
        raise SubError("Pfad nicht erlaubt.", "abo_path")
    return real


def check_ics(data: bytes) -> str:
    if len(data) > MAX_BYTES:
        raise SubError("Kalender zu groß (max. 5 MB).", "abo_big")
    text = data.decode("utf-8-sig", errors="replace")
    if "BEGIN:VCALENDAR" not in text[:4096].upper():
        raise SubError("Keine Kalender-Datei (ICS).", "abo_ics")
    return text


def file_stamp(hass: HomeAssistant, path: str) -> list[int] | None:
    """Änderungsstempel der Datei (Zeit, Größe) oder None, wenn sie fehlt oder nicht erlaubt ist."""
    try:
        st = resolve_path(hass, path).stat()
    except (SubError, OSError):
        return None
    return [st.st_mtime_ns, st.st_size]


def read_file(hass: HomeAssistant, path: str) -> tuple[str, list[int]]:
    """ICS-Datei lesen (läuft im Executor)."""
    real = resolve_path(hass, path)
    try:
        st = real.stat()
        if not real.is_file():
            raise SubError("Keine Datei.", "abo_file")
        if st.st_size > MAX_BYTES:
            raise SubError("Kalender zu groß (max. 5 MB).", "abo_big")
        data = real.read_bytes()
    except OSError as err:
        raise SubError(type(err).__name__, "abo_file") from err
    return check_ics(data), [st.st_mtime_ns, st.st_size]


def read_upload(hass: HomeAssistant, file_id: str) -> tuple[bytes, str]:
    """Hochgeladene Datei lesen und prüfen (läuft im Executor). Gibt Inhalt und Dateinamen (ohne Endung) zurück."""
    from homeassistant.components.file_upload import process_uploaded_file

    try:
        with process_uploaded_file(hass, file_id) as tmp:
            tmp = Path(tmp)
            if tmp.stat().st_size > MAX_BYTES:
                raise SubError("Kalender zu groß (max. 5 MB).", "abo_big")
            data, stem = tmp.read_bytes(), tmp.stem
    except (OSError, ValueError) as err:
        raise SubError(type(err).__name__, "abo_file") from err
    check_ics(data)
    return data, stem


def upload_path(hass: HomeAssistant, sid: str) -> Path:
    return Path(hass.config.path(FILE_DIR, f"{sid}.ics"))


def write_upload(hass: HomeAssistant, sid: str, data: bytes) -> str:
    """Hochgeladene Datei unter /config/familienkalender_abos/<id>.ics ablegen (läuft im Executor)."""
    target = upload_path(hass, sid)
    try:
        target.parent.mkdir(parents=True, exist_ok=True)
        tmp = target.with_suffix(".tmp")
        tmp.write_bytes(data)
        tmp.replace(target)
    except OSError as err:
        raise SubError(type(err).__name__, "abo_file") from err
    return str(target)


def remove_upload(hass: HomeAssistant, path: str | None) -> None:
    """Eine von uns abgelegte Datei löschen (nur im eigenen Ordner)."""
    if not path:
        return
    p = Path(path)
    try:
        if p.parent.resolve() == Path(hass.config.path(FILE_DIR)).resolve() and p.suffix == ".ics":
            p.unlink(missing_ok=True)
    except OSError:
        pass


# ------------------------------------------------------------------ Home-Assistant-Kalender
def expand_entity(items: list[dict], tz: tzinfo, sub: dict, today: date) -> list[dict[str, Any]]:
    """Antwort von calendar.get_events (schon aufgelöste Einzeltermine) ins interne Termin-Format umwandeln."""
    win_s, win_e = today - timedelta(days=DAYS_BACK), today + timedelta(days=DAYS_AHEAD)
    users = {sub["user"]}
    out: list[dict[str, Any]] = []
    seen: dict[str, int] = {}
    for it in items if isinstance(items, list) else []:
        if not isinstance(it, dict):
            continue
        try:
            s_raw, e_raw = str(it.get("start") or ""), str(it.get("end") or "")
            all_day = len(s_raw) == 10
            if all_day:
                s = date.fromisoformat(s_raw)
                e = date.fromisoformat(e_raw) if len(e_raw) == 10 else s + timedelta(days=1)
                e = max(e, s + timedelta(days=1))
                if e <= win_s or s >= win_e:
                    continue
                start, end = s.isoformat(), e.isoformat()
            else:
                s = datetime.fromisoformat(s_raw)
                s = (s if s.tzinfo else s.replace(tzinfo=tz)).astimezone(tz)
                e = datetime.fromisoformat(e_raw) if e_raw else s + timedelta(hours=1)
                e = (e if e.tzinfo else e.replace(tzinfo=tz)).astimezone(tz)
                if e <= s:
                    e = s + timedelta(minutes=1)
                if e.date() < win_s or s.date() >= win_e:
                    continue
                start, end = s.isoformat(timespec="seconds"), e.isoformat(timespec="seconds")
            title = str(it.get("summary") or "").strip() or "(ohne Titel)"
            ev = clean_event({"title": title, "users": list(users), "all_day": all_day, "start": start, "end": end,
                              "location": str(it.get("location") or ""), "description": str(it.get("description") or ""),
                              "reminders": sub.get("reminders") or []}, users, tz)
        except (EventError, ValueError, TypeError):
            continue
        key = f"{sub['id']}|{title}|{start}"
        n = seen.get(key, 0)
        seen[key] = n + 1
        uid = "abo" + hashlib.sha1(f"{key}|{n}".encode()).hexdigest()[:20]
        ev.update({"uid": uid, "exdates": [], "ics_uid": None, "created": None, "updated": None,
                   "created_by": None, "series_uid": None, "sub": sub["id"], "sub_name": sub["name"]})
        out.append(ev)
        if len(out) >= MAX_PER_SUB:
            break
    return out


async def async_fetch_entity(hass: HomeAssistant, entity_id: str, tz: tzinfo, sub: dict, today: date) -> list[dict[str, Any]]:
    """Termine eines Home-Assistant-Kalenders über calendar.get_events lesen."""
    if not _ENTITY.match(str(entity_id or "")) or hass.states.get(entity_id) is None:
        raise SubError("Kalender nicht gefunden.", "abo_entity_missing")
    start = datetime.combine(today - timedelta(days=DAYS_BACK), time(), tzinfo=tz)
    end = datetime.combine(today + timedelta(days=DAYS_AHEAD), time(), tzinfo=tz)
    try:
        async with asyncio.timeout(60):
            resp = await hass.services.async_call(
                "calendar", "get_events",
                {"entity_id": entity_id, "start_date_time": start.isoformat(), "end_date_time": end.isoformat()},
                blocking=True, return_response=True)
    except Exception as err:  # noqa: BLE001 – Fehler der anderen Integration dürfen den Abruf nicht abbrechen
        raise SubError(type(err).__name__, "abo_entity") from err
    items = ((resp or {}).get(entity_id) or {}).get("events") if isinstance(resp, dict) else None
    if not isinstance(items, list):
        raise SubError("Keine Termine erhalten.", "abo_entity")
    return expand_entity(items, tz, sub, today)


class Subscriptions:
    """Alle Abos: Abruf, Zwischenspeicher und Übergabe an die Termindaten."""

    def __init__(self, hass: HomeAssistant, data, subs: list[dict]) -> None:
        self.hass = hass
        self.data = data
        self.subs = subs
        self._store = Store(hass, 1, STORAGE_KEY_SUBS, private=True)
        self.cache: dict[str, dict[str, Any]] = {}
        self._unsub: Callable[[], None] | None = None
        self._unsub_started: Callable[[], None] | None = None
        self._started = False  # Home Assistant fertig gestartet → andere Kalender sind geladen
        self._lock = asyncio.Lock()

    async def async_load(self) -> None:
        raw = await self._store.async_load() or {}
        ids = {s["id"] for s in self.subs}
        self.cache = {k: v for k, v in (raw.get("cache") or {}).items() if k in ids and isinstance(v, dict)}
        self._apply()
        # Hinweise zu gelöschten oder ausgeschalteten Abos entfernen
        active = {s["id"] for s in self.subs if s["active"]}
        for (domain, issue_id) in list(ir.async_get(self.hass).issues):
            if domain == DOMAIN and issue_id.startswith("abo_") and issue_id[4:] not in active:
                ir.async_delete_issue(self.hass, DOMAIN, issue_id)

    def status(self) -> list[dict[str, Any]]:
        out = []
        for s in self.subs:
            c = self.cache.get(s["id"]) or {}
            out.append({"id": s["id"], "name": s["name"], "kind": s["kind"], "user": s["user"], "active": s["active"],
                        "fetched": c.get("fetched"), "ok": c.get("ok"), "error": c.get("error"),
                        "count": len(c.get("events") or [])})
        return out

    @callback
    def _apply(self) -> None:
        extra: dict[str, dict] = {}
        by_id = {s["id"]: s for s in self.subs}
        for sid, c in self.cache.items():
            s = by_id.get(sid)
            if not s or not s["active"]:
                continue
            for ev in c.get("events") or []:
                if isinstance(ev, dict) and ev.get("uid"):
                    ev["reminders"] = list(s["reminders"])  # Einstellung gilt sofort, auch für den Zwischenspeicher
                    ev["sub_name"] = s["name"]
                    ev["users"] = [s["user"]]
                    extra[ev["uid"]] = ev
        self.data.extra = extra

    def _due(self, s: dict, now: datetime, stamp: list[int] | None = None) -> bool:
        c = self.cache.get(s["id"]) or {}
        try:
            last = datetime.fromisoformat(c["fetched"])
        except (KeyError, TypeError, ValueError):
            return True
        if s["kind"] == "file":
            # Datei: neu einlesen, sobald sie sich geändert hat; nach einem Fehler spätestens alle 30 Minuten
            if stamp is not None and stamp != c.get("stamp"):
                return True
            if c.get("ok"):
                return stamp is None  # Datei verschwunden → Fehler melden
            return now - last >= timedelta(minutes=30) - timedelta(minutes=2)
        wait = timedelta(hours=s["hours"]) if c.get("ok") else timedelta(minutes=30)
        return now - last >= wait - timedelta(minutes=2)

    async def _load_one(self, s: dict) -> tuple[list[dict[str, Any]], list[int] | None]:
        tz, today = self.data.tz, dt_util.now().date()
        if s["kind"] == "entity":
            return await async_fetch_entity(self.hass, s["entity"], tz, s, today), None
        if s["kind"] == "file":
            text, stamp = await self.hass.async_add_executor_job(read_file, self.hass, s["path"])
        else:
            text, stamp = await async_fetch(self.hass, s["url"]), None
        return await self.hass.async_add_executor_job(expand_feed, text, tz, s, today), stamp

    async def async_refresh(self, force: bool = False) -> bool:
        """Fällige Abos abrufen. Gibt True zurück, wenn sich Termine geändert haben."""
        async with self._lock:
            now = dt_util.utcnow()
            changed = False
            for s in self.subs:
                if not s["active"]:
                    continue
                if s["kind"] == "entity" and not self._started:
                    continue  # andere Kalender sind beim Start evtl. noch nicht da – Abruf nach dem Start
                stamp = None
                if s["kind"] == "file":
                    stamp = await self.hass.async_add_executor_job(file_stamp, self.hass, s["path"])
                if not (force or self._due(s, now, stamp)):
                    continue
                prev = self.cache.get(s["id"]) or {}
                entry: dict[str, Any] = {"fetched": now.isoformat(timespec="seconds"), "ok": True, "error": None,
                                         "events": prev.get("events") or [], "fails": 0,
                                         "last_ok": prev.get("last_ok"), "stamp": prev.get("stamp")}
                try:
                    events, stamp = await self._load_one(s)
                    entry["events"] = events
                    entry["stamp"] = stamp
                    entry["last_ok"] = entry["fetched"]
                except (SubError, IcsError, ValueError) as err:
                    entry.update({"ok": False, "error": getattr(err, "code", "abo_ics"), "fails": int(prev.get("fails") or 0) + 1,
                                  "stamp": stamp if s["kind"] == "file" else None})
                    _LOGGER.info("Familienkalender: Abo „%s“ konnte nicht geladen werden (%s) – nutze gespeicherte Termine",
                                 s["name"], err)
                if entry["events"] != prev.get("events"):
                    changed = True
                self.cache[s["id"]] = entry
                self._issue(s, entry)
            await self._store.async_save({"cache": self.cache})
            self._apply()
            if changed:
                async_dispatcher_send(self.hass, SIGNAL_CHANGED, {"changed": True})
            return changed

    @callback
    def _issue(self, s: dict, entry: dict) -> None:
        """Mehrfach fehlgeschlagen → Hinweis unter Einstellungen → Reparaturen; bei Erfolg wieder weg."""
        issue_id = f"abo_{s['id']}"
        if entry["ok"] or entry.get("fails", 0) < FAILS_FOR_ISSUE:
            ir.async_delete_issue(self.hass, DOMAIN, issue_id)
            return
        last = entry.get("last_ok")
        try:
            since = dt_util.as_local(datetime.fromisoformat(last)).strftime("%d.%m.%Y %H:%M") if last else "–"
        except ValueError:
            since = "–"
        ir.async_create_issue(
            self.hass, DOMAIN, issue_id, is_fixable=False, is_persistent=False,
            severity=ir.IssueSeverity.WARNING, translation_key="abo_failed",
            translation_placeholders={"name": s["name"], "since": since,
                                      "count": str(len(entry.get("events") or []))},
        )

    @callback
    def start(self) -> None:
        async def _tick(_now=None) -> None:
            await self.async_refresh()

        async def _at_started(_hass=None) -> None:
            self._started = True
            if any(s["kind"] == "entity" and s["active"] for s in self.subs):
                await self.async_refresh()

        self._unsub = async_track_time_interval(self.hass, _tick, timedelta(minutes=15))
        # Home-Assistant-Kalender erst nach dem Start lesen (bei einem Neuladen sofort)
        self._unsub_started = async_at_started(self.hass, _at_started)

    @callback
    def stop(self) -> None:
        for name in ("_unsub", "_unsub_started"):
            fn = getattr(self, name)
            if fn:
                fn()
                setattr(self, name, None)
