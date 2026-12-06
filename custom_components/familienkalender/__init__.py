"""Familienkalender – eigenständiger Kalender für die ganze Familie."""
from __future__ import annotations

import logging
from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import Any
from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.typing import ConfigType
from homeassistant.util import dt as dt_util

from .backup import IcsBackup
from .const import (
    CARD_FILE, DOMAIN, OPT_ASSIST, OPT_ASSUMPTION_BY, OPT_BACKUP, OPT_BACKUP_KEEP, OPT_SHOW_SCHOOL, OPT_STATE, OPT_SUBS,
    OPT_TT, OPT_TT_REMIND, SIGNAL_CHANGED, URL_BASE, VERSION,
)
from .holidays_de import holidays_between
from .data import CalendarData
from .pdf import PdfView
from .reminders import ReminderService
from .school import SchoolHolidays
from .subs import Subscriptions, normalize_subs
from .timetable import Timetable
from .websocket import async_register

_LOGGER = logging.getLogger(__name__)
PLATFORMS = [Platform.CALENDAR, Platform.SENSOR]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


@dataclass
class Runtime:
    data: CalendarData
    school: SchoolHolidays
    reminders: ReminderService
    backup: IcsBackup
    timetable: Timetable | None = None
    subs: Subscriptions | None = None
    hub: Any = None


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Karte ausliefern und WebSocket-Befehle registrieren (einmal pro Start)."""
    await hass.http.async_register_static_paths([
        StaticPathConfig(URL_BASE, str(Path(__file__).parent / "frontend"), False)
    ])
    add_extra_js_url(hass, f"{URL_BASE}/{CARD_FILE}?v={VERSION}")
    async_register(hass)
    hass.http.register_view(PdfView(hass))
    return True


def _resources(hass: HomeAssistant):
    """Ressourcen-Sammlung der Dashboards (nur im UI-Modus vorhanden)."""
    ll = hass.data.get("lovelace")
    res = ll.get("resources") if isinstance(ll, dict) else getattr(ll, "resources", None)
    return res if res is not None and hasattr(res, "async_create_item") else None


async def _async_register_resource(hass: HomeAssistant) -> None:
    """Karte als Dashboard-Ressource eintragen bzw. auf die aktuelle Version bringen.

    So taucht sie zuverlässig in der Kartenauswahl jedes Dashboards auf.
    """
    url = f"{URL_BASE}/{CARD_FILE}?v={VERSION}"
    try:
        res = _resources(hass)
        if res is None:
            _LOGGER.info("Dashboards im YAML-Modus: Ressource ggf. manuell eintragen: %s (Typ: module)", url)
            return
        if not getattr(res, "loaded", True):
            await res.async_load()
            res.loaded = True
        mine = [i for i in res.async_items() if str(i.get("url", "")).split("?")[0] == url.split("?")[0]]
        if not mine:
            await res.async_create_item({"res_type": "module", "url": url})
            _LOGGER.info("Familienkalender-Karte als Dashboard-Ressource eingetragen")
        else:
            if mine[0].get("url") != url:
                await res.async_update_item(mine[0]["id"], {"res_type": "module", "url": url})
            for extra in mine[1:]:
                await res.async_delete_item(extra["id"])
    except Exception as err:  # noqa: BLE001 – darf den Start nie verhindern
        _LOGGER.warning("Familienkalender: Dashboard-Ressource konnte nicht eingetragen werden: %s", err)


async def _async_remove_resource(hass: HomeAssistant) -> None:
    try:
        res = _resources(hass)
        if res is None:
            return
        if not getattr(res, "loaded", True):
            await res.async_load()
            res.loaded = True
        for item in list(res.async_items()):
            if str(item.get("url", "")).startswith(URL_BASE + "/"):
                await res.async_delete_item(item["id"])
    except Exception as err:  # noqa: BLE001
        _LOGGER.warning("Familienkalender: Dashboard-Ressource konnte nicht entfernt werden: %s", err)


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    # Erst eintragen, wenn Home Assistant vollständig gestartet ist (Dashboards sind dann bereit)
    async def _register_when_started(_hass: HomeAssistant) -> None:
        await _async_register_resource(hass)

    entry.async_on_unload(async_at_started(hass, _register_when_started))
    data = CalendarData(hass, dict(entry.options))
    await data.async_load()

    school = SchoolHolidays(hass, entry.options.get(OPT_STATE, "BY"))
    await school.async_load()

    reminders = ReminderService(hass, data)
    backup = IcsBackup(hass, data, entry.options.get(OPT_BACKUP_KEEP, 8))
    timetable = Timetable(hass)
    await timetable.async_load()
    # Abonnierte Kalender: zuerst aus dem Zwischenspeicher, abrufen im Hintergrund
    subs = Subscriptions(hass, data, normalize_subs(entry.options.get(OPT_SUBS), data.user_ids))
    await subs.async_load()
    entry.runtime_data = Runtime(data, school, reminders, backup, timetable, subs)

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    reminders.start()
    entry.async_on_unload(reminders.stop)
    if entry.options.get(OPT_TT, True):
        state, assume = entry.options.get(OPT_STATE, "BY"), entry.options.get(OPT_ASSUMPTION_BY, True)

        def _free(day) -> bool:
            # Kein Unterricht: Feiertag oder Schulferien
            nxt = day + timedelta(days=1)
            return bool(holidays_between(day, nxt, state, assume)) or bool(school.between(day, nxt))

        timetable.start(entry.options.get(OPT_TT_REMIND, "19:00"), _free, lambda: data.users)
        entry.async_on_unload(timetable.stop)
    if subs.subs:
        entry.async_create_background_task(hass, subs.async_refresh(), "familienkalender_abos")
        subs.start()
        entry.async_on_unload(subs.stop)
    if entry.options.get(OPT_ASSIST, True):
        from .assist import async_setup_assist

        unload_assist = async_setup_assist(hass, entry, entry.runtime_data)
        if unload_assist:
            entry.async_on_unload(unload_assist)
    if entry.options.get(OPT_BACKUP, True):
        backup.start()
        entry.async_on_unload(backup.stop)

    async def _update_school(_now=None) -> None:
        if not entry.options.get(OPT_SHOW_SCHOOL, True):
            ir.async_delete_issue(hass, DOMAIN, "school_failed")
            return
        if await school.async_update():
            async_dispatcher_send(hass, SIGNAL_CHANGED, {"changed": True})
        _school_issue(hass, school)

    # Im Hintergrund laden, damit der Start nicht vom Internet abhängt
    entry.async_create_background_task(hass, _update_school(), "familienkalender_schulferien")
    entry.async_on_unload(async_track_time_interval(hass, _update_school, timedelta(hours=24)))
    entry.async_on_unload(entry.add_update_listener(_options_updated))

    # Offene Karten neu laden lassen (z. B. nach Änderung der Personen)
    async_dispatcher_send(hass, SIGNAL_CHANGED, {"config_changed": True})
    return True


def _school_issue(hass: HomeAssistant, school: SchoolHolidays) -> None:
    """Schulferien seit über einer Woche nicht aktualisiert → Hinweis unter „Reparaturen“."""
    try:
        last = datetime.fromisoformat(school.last_update) if school.last_update else None
    except (TypeError, ValueError):
        last = None
    stale = last is None or dt_util.utcnow() - dt_util.as_utc(last) > timedelta(days=7)
    if school.failures and stale:
        ir.async_create_issue(
            hass, DOMAIN, "school_failed", is_fixable=False, is_persistent=False,
            severity=ir.IssueSeverity.WARNING, translation_key="school_failed",
            translation_placeholders={"since": dt_util.as_local(last).strftime("%d.%m.%Y") if last else "–"},
        )
    elif not school.failures:
        ir.async_delete_issue(hass, DOMAIN, "school_failed")


async def _options_updated(hass: HomeAssistant, entry: ConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if ok:
        await entry.runtime_data.data.async_flush()
    return ok


async def async_remove_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Beim Entfernen bleiben die Termine absichtlich erhalten.

    So gehen bei einer Neuinstallation keine Daten verloren. Vollständiges
    Löschen erledigt der Installer (Deinstallieren → „Termine löschen“) oder
    man löscht /config/.storage/familienkalender.* von Hand.
    """
    await _async_remove_resource(hass)
    _LOGGER.info("Familienkalender entfernt – Termine bleiben in .storage erhalten")
