"""Abonnierte Kalender (ICS-Link): regelmäßig abrufen, zwischenspeichern, nur lesend anzeigen.

- Abruf alle 1–24 Stunden (je Abo einstellbar), im Hintergrund.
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
from datetime import date, datetime, timedelta, tzinfo
from typing import Any, Callable

import aiohttp

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_track_time_interval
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
_ID = re.compile(r"^[a-z0-9]{1,12}$")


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
        try:
            url = normalize_url(s.get("url"))
        except SubError:
            continue
        seen.add(sid)
        hours = int(s.get("hours") or 6)
        out.append({
            "id": sid,
            "name": str(s.get("name") or "").strip()[:60] or "Abo",
            "url": url,
            "user": s.get("user") if s.get("user") in user_ids else "hh",
            "hours": hours if hours in HOURS else 6,
            "reminders": sorted({int(m) for m in s.get("reminders") or [] if int(m) in REMINDER_CHOICES}),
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


class Subscriptions:
    """Alle Abos: Abruf, Zwischenspeicher und Übergabe an die Termindaten."""

    def __init__(self, hass: HomeAssistant, data, subs: list[dict]) -> None:
        self.hass = hass
        self.data = data
        self.subs = subs
        self._store = Store(hass, 1, STORAGE_KEY_SUBS, private=True)
        self.cache: dict[str, dict[str, Any]] = {}
        self._unsub: Callable[[], None] | None = None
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
            out.append({"id": s["id"], "name": s["name"], "user": s["user"], "active": s["active"],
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

    def _due(self, s: dict, now: datetime) -> bool:
        c = self.cache.get(s["id"]) or {}
        try:
            last = datetime.fromisoformat(c["fetched"])
        except (KeyError, TypeError, ValueError):
            return True
        wait = timedelta(hours=s["hours"]) if c.get("ok") else timedelta(minutes=30)
        return now - last >= wait - timedelta(minutes=2)

    async def async_refresh(self, force: bool = False) -> bool:
        """Fällige Abos abrufen. Gibt True zurück, wenn sich Termine geändert haben."""
        async with self._lock:
            now = dt_util.utcnow()
            changed = False
            for s in self.subs:
                if not s["active"] or not (force or self._due(s, now)):
                    continue
                prev = self.cache.get(s["id"]) or {}
                entry: dict[str, Any] = {"fetched": now.isoformat(timespec="seconds"), "ok": True, "error": None,
                                         "events": prev.get("events") or [], "fails": 0,
                                         "last_ok": prev.get("last_ok")}
                try:
                    text = await async_fetch(self.hass, s["url"])
                    events = await self.hass.async_add_executor_job(
                        expand_feed, text, self.data.tz, s, dt_util.now().date())
                    entry["events"] = events
                    entry["last_ok"] = entry["fetched"]
                except (SubError, IcsError, ValueError) as err:
                    entry.update({"ok": False, "error": getattr(err, "code", "abo_ics"), "fails": int(prev.get("fails") or 0) + 1})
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

        self._unsub = async_track_time_interval(self.hass, _tick, timedelta(minutes=15))

    @callback
    def stop(self) -> None:
        if self._unsub:
            self._unsub()
            self._unsub = None
