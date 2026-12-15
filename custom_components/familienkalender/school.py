from __future__ import annotations

import asyncio
import logging
import re
from datetime import date, timedelta
from typing import Any

import aiohttp

from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import STORAGE_KEY_SCHOOL
from .holidays_de import school_code

_LOGGER = logging.getLogger(__name__)
API = "https://openholidaysapi.org/SchoolHolidays"
ID_RE = re.compile(r"^[A-Za-z0-9-]{1,64}$")
EXCEPTION_RE = re.compile(r"ausnahme|exception|eccezione|excepci", re.I)
CH_NAMES = {
    "Winter": "Winterferien", "Sport": "Sportferien", "Frühling": "Frühlingsferien", "Sommer": "Sommerferien",
    "Herbst": "Herbstferien", "Ostern": "Osterferien", "Osternferien": "Osterferien", "Pfingsten": "Pfingstferien",
    "Weihnachtsferien und Neujahr": "Weihnachtsferien", "Februarwoche": "Februarferien",
}


class SchoolHolidays:
    def __init__(self, hass: HomeAssistant, state: str) -> None:
        self.hass = hass
        self.state = state
        self._store = Store(hass, 1, STORAGE_KEY_SCHOOL, private=True)
        self.failures = 0
        self.items: list[dict[str, str]] = []
        self.last_update: str | None = None

    async def async_load(self) -> None:
        data = await self._store.async_load() or {}
        if data.get("state") == self.state:
            self.items = [i for i in (data.get("items") or []) if self._valid(i)]
            self.last_update = data.get("last_update")

    @staticmethod
    def _valid(i: Any) -> bool:
        try:
            return (isinstance(i, dict) and date.fromisoformat(i["start"]) <= date.fromisoformat(i["end"])
                    and isinstance(i.get("name"), str) and len(i["name"]) <= 100)
        except (KeyError, TypeError, ValueError):
            return False

    @property
    def supported(self) -> bool:
        return school_code(self.state) is not None

    async def async_update(self) -> bool:
        if not self.supported:
            changed = bool(self.items)
            self.items, self.failures = [], 0
            return changed
        country, subdivision = school_code(self.state)
        session = async_get_clientsession(self.hass)
        year = dt_util.now().year
        found: dict[str, dict[str, str]] = {}
        try:
            for y in (year, year + 1, year + 2):
                params = {
                    "countryIsoCode": country,
                    "subdivisionCode": subdivision,
                    "languageIsoCode": "DE",
                    "validFrom": f"{y}-01-01",
                    "validTo": f"{y}-12-31",
                }
                async with asyncio.timeout(20):
                    resp = await session.get(API, params=params, headers={"Accept": "application/json"})
                    resp.raise_for_status()
                    data = await resp.json(content_type=None)
                if not isinstance(data, list):
                    raise ValueError("Unerwartete Antwort")
                for parsed in self._filter(country, subdivision, [p for p in (self._parse(i) for i in data[:200]) if p]):
                    found[parsed["id"]] = parsed
        except (aiohttp.ClientError, TimeoutError, ValueError) as err:
            _LOGGER.info("Schulferien konnten nicht aktualisiert werden (%s) – nutze gespeicherte Daten", err)
            self.failures += 1
            return False
        self.failures = 0

        keep_from = date(year - 1, 1, 1).isoformat()
        old = {i["id"]: i for i in self.items if i["end"] >= keep_from and i["start"] < f"{year}-01-01"}
        merged = {**old, **found}
        new_items = sorted(merged.values(), key=lambda i: i["start"])
        changed = new_items != self.items
        self.items = new_items
        self.last_update = dt_util.utcnow().isoformat(timespec="seconds")
        await self._store.async_save({"state": self.state, "items": self.items, "last_update": self.last_update})
        return changed

    def _parse(self, item: Any) -> dict[str, Any] | None:
        try:
            if str(item.get("type") or "School") != "School":
                return None
            names = item.get("name") or []
            name = next((n["text"] for n in names if n.get("language") == "DE"), names[0]["text"] if names else "Ferien")
            name = re.sub(r"\s+", " ", str(name)).strip()[:100] or "Ferien"
            parsed: dict[str, Any] = {
                "id": str(item["id"]),
                "start": date.fromisoformat(item["startDate"][:10]).isoformat(),
                "end": date.fromisoformat(item["endDate"][:10]).isoformat(),
                "name": name,
                "_groups": [str(g.get("code") or "") for g in (item.get("groups") or []) if isinstance(g, dict)],
                "_special": any(str(t).lower() == "exception" for t in (item.get("tags") or []))
                or bool(EXCEPTION_RE.search(str(item.get("comment") or ""))),
            }
        except (KeyError, TypeError, ValueError, IndexError, AttributeError):
            return None
        if not ID_RE.match(parsed["id"]) or not self._valid(parsed):
            return None
        return parsed

    @staticmethod
    def _filter(country: str, subdivision: str, items: list[dict[str, Any]]) -> list[dict[str, str]]:
        if country == "CH":
            items = [i for i in items if not i["_special"]
                     and (not i["_groups"] or any(g == subdivision or g.endswith("-VS") for g in i["_groups"]))]
            items = [{**i, "name": CH_NAMES.get(i["name"], i["name"])} for i in items]
            ordered = sorted(items, key=lambda i: (i["start"], i["end"]))
            for a, b in zip(ordered, ordered[1:]):
                if b["start"] <= a["end"]:
                    _LOGGER.info("Schulferien für die Schweiz nicht eindeutig (%s / %s) – werden nicht angezeigt",
                                 a["name"], b["name"])
                    return []
        return [{k: v for k, v in i.items() if not k.startswith("_")} for i in items]

    def between(self, start: date, end: date) -> list[dict[str, str]]:
        if not self.supported:
            return []
        s, e = start.isoformat(), (end - timedelta(days=1)).isoformat()
        return [{"start": i["start"], "end": i["end"], "name": i["name"]} for i in self.items
                if i["start"] <= e and i["end"] >= s]
