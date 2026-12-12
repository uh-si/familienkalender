"""Push-Nachricht, wenn jemand anderes einen Termin für eine Person einträgt oder ändert.

- Nur Änderungen über die Karte (Anlegen, Bearbeiten, Verschieben). Kein Push bei Import,
  Wiederherstellen, Löschen, Kalender-Abos und Stundenplan.
- Empfänger: die Personen des Termins (bei Änderungen vorher und nachher) mit Push-Diensten und
  eingeschalteter Option „Push bei neuen und geänderten Terminen“.
- Wer ändert, bekommt selbst nichts: Handys, die in der Companion-App mit dem ändernden
  Home-Assistant-Konto angemeldet sind, und eine Person gleichen Namens werden übersprungen.
- Mehrere Änderungen kurz hintereinander werden zusammengefasst (Anlegen + Korrektur = eine
  Nachricht „Neu“; sofort wieder gelöscht = keine Nachricht).
- Vergangene Termine und Änderungen ohne Auswirkung (z. B. nur Notiz oder Erinnerung) lösen nichts aus.
- Fehler hier dürfen das Speichern nie stören: Aufrufer fangen alles ab.
"""
from __future__ import annotations

import copy
import json
import logging
from datetime import date, datetime, timedelta
from typing import TYPE_CHECKING, Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.event import async_call_later
from homeassistant.util import dt as dt_util
from homeassistant.util import slugify

from .model import Occurrence, expand
from .reminders import COLON, occurrence_text, when_text

if TYPE_CHECKING:
    from .data import CalendarData

_LOGGER = logging.getLogger(__name__)
DELAY = 10  # Sekunden: Änderungen kurz hintereinander zusammenfassen
HORIZON = timedelta(days=400)
SPECIAL = ("hh", "fe")

TEXT = {
    "de": {"new": "Neu", "changed": "Geändert", "by_new": "Eingetragen von {n}", "by_changed": "Geändert von {n}", "before": "Vorher"},
    "en": {"new": "New", "changed": "Changed", "by_new": "Added by {n}", "by_changed": "Changed by {n}", "before": "Before"},
    "hu": {"new": "Új", "changed": "Módosítva", "by_new": "Felvette: {n}", "by_changed": "Módosította: {n}", "before": "Korábban"},
    "es": {"new": "Nuevo", "changed": "Modificado", "by_new": "Añadido por {n}", "by_changed": "Modificado por {n}", "before": "Antes"},
    "fr": {"new": "Nouveau", "changed": "Modifié", "by_new": "Ajouté par {n}", "by_changed": "Modifié par {n}", "before": "Avant"},
    "it": {"new": "Nuovo", "changed": "Modificato", "by_new": "Aggiunto da {n}", "by_changed": "Modificato da {n}", "before": "Prima"},
}
ICON = {"new": "📅", "changed": "✏️"}


def _fields(ev: dict[str, Any], with_recurrence: bool = True) -> tuple:
    """Was für die Familie zählt: Titel, Personen, Ort, ganztägig (und Wiederholung)."""
    rec = json.dumps(ev.get("recurrence") or None, sort_keys=True) if with_recurrence else ""
    return (str(ev.get("title") or ""), tuple(sorted(ev.get("users") or [])), str(ev.get("location") or ""),
            bool(ev.get("all_day")), rec)


def _iso(v: date | datetime) -> str:
    return v.isoformat()


class ChangeNotifier:
    def __init__(self, hass: HomeAssistant, data: CalendarData) -> None:
        self.hass = hass
        self.data = data
        # uid → {"kind", "actor", "before": {"fields", "times", "occ", "users"} | None, "cancel"}
        self._pending: dict[str, dict[str, Any]] = {}

    # ------------------------------------------------------------ von der Karte
    def note_create(self, ev: dict[str, Any], actor: str | None) -> None:
        self._note(ev["uid"], "new", actor, None)

    def note_update(self, old: dict[str, Any] | None, new: dict[str, Any], occurrence: str | None,
                    actor: str | None) -> None:
        if not old:
            return
        if new["uid"] != old.get("uid"):
            # Nur ein Vorkommen einer Serie geändert: Vergleich mit genau diesem Vorkommen
            occ = self._occurrence_on(old, occurrence)
            if occ is None:
                return
            before = {"fields": _fields(old, False), "times": (_iso(occ.start), _iso(occ.end)),
                      "occ": occ, "users": list(old.get("users") or []), "single": True}
        else:
            first = self._first(old)
            before = {"fields": _fields(old), "times": (old.get("start"), old.get("end")),
                      "occ": first, "users": list(old.get("users") or []), "single": False}
        self._note(new["uid"], "changed", actor, before)

    def _note(self, uid: str, kind: str, actor: str | None, before: dict[str, Any] | None) -> None:
        p = self._pending.get(uid)
        if p:
            # schon vorgemerkt: „Neu“ bleibt „Neu“, der erste Vorher-Stand bleibt
            p["actor"] = actor
            p["cancel"]()
        else:
            p = self._pending[uid] = {"kind": kind, "actor": actor, "before": before}

        @callback
        def _fire(_now: Any) -> None:
            entry = self._pending.pop(uid, None)
            if entry:
                self.hass.async_create_task(self._async_send(uid, entry))

        p["cancel"] = async_call_later(self.hass, DELAY, _fire)

    def stop(self) -> None:
        """Beim Entladen: ausstehende Nachrichten verwerfen (keine Zeitgeber zurücklassen)."""
        for p in self._pending.values():
            p["cancel"]()
        self._pending.clear()

    # ------------------------------------------------------------ Hilfen
    def _first(self, ev: dict[str, Any]) -> Occurrence | None:
        """Nächstes (oder gerade laufendes) Vorkommen."""
        now = dt_util.now()
        occ = expand(ev, now, now + HORIZON, self.data.tz)
        return occ[0] if occ else None

    def _occurrence_on(self, ev: dict[str, Any], day: str | None) -> Occurrence | None:
        if not day:
            return None
        try:
            d = date.fromisoformat(day[:10])
        except ValueError:
            return None
        tz = self.data.tz
        start = datetime.combine(d, datetime.min.time(), tzinfo=tz)
        for o in expand(ev, start - timedelta(days=1), start + timedelta(days=2), tz):
            if o.day == d:
                return o
        return None

    def _actor_services(self, actor: str | None) -> set[str]:
        """Push-Dienste der Handys, die mit dem ändernden Konto angemeldet sind."""
        if not actor:
            return set()
        out = set()
        for e in self.hass.config_entries.async_entries("mobile_app"):
            if e.data.get("user_id") == actor and e.data.get("device_name"):
                out.add("notify." + slugify(f"mobile_app_{e.data['device_name']}"))
        return out

    async def _async_send(self, uid: str, p: dict[str, Any]) -> None:
        try:
            await self._send(uid, p)
        except Exception as err:  # noqa: BLE001 – darf nie etwas anderes stören
            _LOGGER.warning("Familienkalender: Push bei Änderung fehlgeschlagen: %s", err)

    async def _send(self, uid: str, p: dict[str, Any]) -> None:
        ev = self.data.events.get(uid)
        if not ev:
            return  # inzwischen gelöscht
        ev = copy.deepcopy(ev)
        occ = self._first(ev)
        if occ is None:
            return  # liegt in der Vergangenheit
        before = p["before"]
        kind = p["kind"]
        moved = False
        if kind == "changed" and before:
            if before["single"]:
                new_times = (_iso(occ.start), _iso(occ.end))
                same = _fields(ev, False) == before["fields"]
            else:
                new_times = (ev.get("start"), ev.get("end"))
                same = _fields(ev) == before["fields"]
            moved = new_times != before["times"]
            if same and not moved:
                return  # nichts, was die Familie betrifft (z. B. nur Notiz oder Erinnerung)
        users = list(dict.fromkeys(list(ev.get("users") or []) + list((before or {}).get("users") or [])))
        actor_name = ""
        if p["actor"]:
            acc = await self.hass.auth.async_get_user(p["actor"])
            actor_name = (acc.name or "").strip() if acc else ""
        skip = self._actor_services(p["actor"])
        targets: dict[str, str] = {}
        for u in self.data.users:
            if not u["active"] or u["id"] not in users or not u.get("notify_changes", True):
                continue
            if actor_name and u["name"] and u["name"].casefold() == actor_name.casefold():
                continue  # die Person hat es selbst eingetragen
            for svc in u["notify"]:
                if svc not in skip:
                    targets.setdefault(svc, u.get("lang", "de"))
        for svc, lang in targets.items():
            domain, _, name = svc.partition(".")
            if domain != "notify" or not name or not self.hass.services.has_service("notify", name):
                continue
            t = TEXT.get(lang, TEXT["de"])
            lines = [occurrence_text(self.data, occ, lang)]
            if moved and before and before.get("occ") is not None:
                lines.append(f"{t['before']}{COLON.get(lang, ':')} {when_text(self.data, before['occ'], lang)}")
            if actor_name:
                lines.append(t["by_" + kind].format(n=actor_name))
            try:
                await self.hass.services.async_call("notify", name, {
                    "title": f"{ICON[kind]} {t[kind]}{COLON.get(lang, ':')} {ev['title']}",
                    "message": "\n".join(lines),
                    "data": {"tag": f"familienkalender-change-{uid}", "group": "familienkalender"},
                }, blocking=True)
            except Exception as err:  # noqa: BLE001 – ein defekter Dienst darf die anderen nicht stoppen
                _LOGGER.warning("Familienkalender: Senden an %s fehlgeschlagen: %s", svc, err)
