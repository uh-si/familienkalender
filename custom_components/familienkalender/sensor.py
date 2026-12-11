"""Sensoren für Automationen.

- „<Person> nächster Termin“ (Zeitstempel) – je aktiver Person, Haushalt und Geburts-/Festtage
- „Termine heute“ / „Termine morgen“ (Anzahl, Liste als Attribut)
- je Kind mit Stundenplan: Schulbeginn/Schulschluss heute und morgen (Zeitstempel,
  „unbekannt“ an freien Tagen – der Grund steht im Attribut „reason“)
"""
from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any, Callable

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.util import dt as dt_util

from .const import DOMAIN, LANGUAGES, SIGNAL_CHANGED, VERSION
from .model import Occurrence
from .query import Query
from .safety import guarded, on_unload

SCHOOL_KINDS = ("school_start_today", "school_end_today", "school_start_tomorrow", "school_end_tomorrow")


def _lang(hass) -> str:
    lang = str(getattr(getattr(hass, "config", None), "language", None) or "de")[:2]
    return lang if lang in LANGUAGES else "en"


class Hub:
    """Berechnet alle Sensorwerte zentral und nur bei Bedarf neu."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.hass = hass
        self.entry = entry
        self.q = Query(entry, entry.runtime_data)
        self._listeners: list[Callable[[], None]] = []
        self._dirty = True
        self._day = None
        self._next_change: datetime | None = None
        self.next: dict[str, Occurrence] = {}
        self.days: dict[int, list[Occurrence]] = {0: [], 1: []}
        self.school: dict[tuple[str, int], dict | None] = {}
        self.on_plans: Callable[[set[str]], None] | None = None

    def listen(self, cb: Callable[[], None]) -> Callable[[], None]:
        self._listeners.append(cb)

        def _remove() -> None:
            if cb in self._listeners:
                self._listeners.remove(cb)
        return _remove

    @callback
    def start(self) -> Callable[[], None]:
        unsubs = [async_dispatcher_connect(self.hass, SIGNAL_CHANGED, self._changed),
                  async_track_time_interval(self.hass, self._tick, timedelta(minutes=1))]

        def _stop() -> None:
            # Muss None zurückgeben (siehe safety.py)
            for u in unsubs:
                u()
        return _stop

    @callback
    def _changed(self, payload=None) -> None:
        self._dirty = True
        self.refresh()
        if self.on_plans:
            self.on_plans(set(self.q.plans()))

    @callback
    def _tick(self, _now=None) -> None:
        self.refresh()

    @callback
    def refresh(self, force: bool = False) -> None:
        now = dt_util.now()
        today = now.date()
        due = self._next_change is not None and now >= self._next_change
        if not (force or self._dirty or due or today != self._day):
            return
        self._dirty, self._day = False, today
        self.next = self.q.next_by_user(now)
        starts = [o.start_dt(self.q.tz) for o in self.next.values()]
        self._next_change = min(starts) if starts else None
        self.days = {i: self.q.day(today + timedelta(days=i)) for i in (0, 1)}
        lang = _lang(self.hass)
        self.school = {(u, i): self.q.school_day(u, today + timedelta(days=i), lang)
                       for u in self.q.plans() for i in (0, 1)}
        for cb in list(self._listeners):
            cb()


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    rt = entry.runtime_data
    hub = Hub(hass, entry)
    rt.hub = hub
    names = rt.data.user_names(_lang(hass))
    ents: list[SensorEntity] = [NextEventSensor(hub, u["id"], names) for u in rt.data.users if u["active"]]
    ents += [DaySensor(hub, 0), DaySensor(hub, 1)]
    known: set[str] = set()

    def school_entities(users: set[str]) -> list[SensorEntity]:
        new = [u for u in users if u not in known]
        known.update(new)
        return [SchoolSensor(hub, u, k, names) for u in sorted(new) for k in SCHOOL_KINDS]

    ents += school_entities(set(hub.q.plans()))

    @callback
    def _plans(users: set[str]) -> None:
        # Neuer Stundenplan in der Karte angelegt → Sensoren dazu gleich ergänzen
        add = school_entities(users)
        if add:
            async_add_entities(add)

    hub.on_plans = _plans
    hub.refresh(force=True)
    on_unload(entry, hub.start(), "Sensoren")
    async_add_entities(ents)


class _Base(SensorEntity):
    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, hub: Hub) -> None:
        self.hub = hub
        entry = hub.entry
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)}, translation_key="familienkalender",
            manufacturer="Familienkalender", sw_version=VERSION, entry_type=DeviceEntryType.SERVICE,
        )

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self.async_on_remove(guarded(self.hub.listen(self._update), "Sensor"))

    @callback
    def _update(self) -> None:
        self.async_write_ha_state()


def _persons(o: Occurrence, names: dict[str, str]) -> list[str]:
    return [names.get(u, u) for u in o.event["users"]]


def _event_attrs(o: Occurrence, hub: Hub) -> dict[str, Any]:
    tz = hub.q.tz
    names = hub.q.data.user_names(_lang(hub.hass))
    a = {"title": o.event["title"], "all_day": o.all_day, "start": o.start_dt(tz).isoformat(),
         "end": o.end_dt(tz).isoformat(), "location": o.event.get("location") or None, "persons": _persons(o, names)}
    if o.event.get("sub_name"):
        a["subscription"] = o.event["sub_name"]
    return a


class NextEventSensor(_Base):
    _attr_device_class = SensorDeviceClass.TIMESTAMP
    _attr_translation_key = "next_event"

    def __init__(self, hub: Hub, user: str, names: dict[str, str]) -> None:
        super().__init__(hub)
        self.user = user
        self._attr_unique_id = f"{hub.entry.entry_id}_next_{user}"
        self._attr_translation_placeholders = {"person": names.get(user, user)}
        self._attr_icon = "mdi:cake-variant" if user == "fe" else "mdi:calendar-arrow-right"

    @property
    def native_value(self) -> datetime | None:
        o = self.hub.next.get(self.user)
        return o.start_dt(self.hub.q.tz) if o else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        o = self.hub.next.get(self.user)
        return _event_attrs(o, self.hub) if o else {}


class DaySensor(_Base):
    _attr_icon = "mdi:calendar-today"

    def __init__(self, hub: Hub, offset: int) -> None:
        super().__init__(hub)
        self.offset = offset
        self._attr_translation_key = "events_today" if offset == 0 else "events_tomorrow"
        self._attr_unique_id = f"{hub.entry.entry_id}_{'today' if offset == 0 else 'tomorrow'}"

    @property
    def native_value(self) -> int:
        return len(self.hub.days.get(self.offset) or [])

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        tz = self.hub.q.tz
        names = self.hub.q.data.user_names(_lang(self.hub.hass))
        evs = []
        for o in (self.hub.days.get(self.offset) or [])[:50]:
            evs.append({"title": o.event["title"], "all_day": o.all_day,
                        "time": None if o.all_day else f"{o.start.astimezone(tz):%H:%M}",  # type: ignore[union-attr]
                        "start": o.start_dt(tz).isoformat(), "persons": _persons(o, names)})
        d = dt_util.now().date() + timedelta(days=self.offset)
        return {"date": d.isoformat(), "events": evs, "holiday": self.hub.q.free_reason(d, _lang(self.hub.hass))}


class SchoolSensor(_Base):
    _attr_device_class = SensorDeviceClass.TIMESTAMP

    def __init__(self, hub: Hub, user: str, kind: str, names: dict[str, str]) -> None:
        super().__init__(hub)
        self.user, self.kind = user, kind
        self.offset = 0 if kind.endswith("today") else 1
        self._attr_translation_key = kind
        self._attr_translation_placeholders = {"person": names.get(user, user)}
        self._attr_unique_id = f"{hub.entry.entry_id}_tt_{user}_{kind}"
        self._attr_icon = "mdi:school" if "start" in kind else "mdi:school-outline"

    @property
    def available(self) -> bool:
        return self.user in self.hub.q.plans()

    @property
    def native_value(self) -> datetime | None:
        r = self.hub.school.get((self.user, self.offset))
        if not r:
            return None
        return r["start"] if "start" in self.kind else r["end"]

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        r = self.hub.school.get((self.user, self.offset))
        if not r:
            return {}
        return {
            "date": r["date"].isoformat(),
            "lessons": [f"{x['p']}. {x['subject']}" for x in r["lessons"]],
            "first_subject": r["first"], "last_subject": r["last"],
            "cancelled": r["cancelled"], "reason": r["reason"],
        }
