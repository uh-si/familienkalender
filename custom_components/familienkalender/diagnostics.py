"""Diagnose-Download (Einstellungen → Geräte & Dienste → Familienplaner → ⋮ → Diagnose herunterladen).

Enthält nur technische Angaben für Fehlermeldungen: Versionen, Einstellungen,
Anzahlen und Zustände. Keine Termin-Inhalte, keine Namen, keine Benachrichtigungs-
Ziele, keine Abo-Links.
"""
from __future__ import annotations

from collections import Counter
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import __version__ as HA_VERSION
from homeassistant.core import HomeAssistant

from .const import (
    OPT_ASSIST, OPT_DAY_END, OPT_DAY_START, OPT_SHOW_HOLIDAYS, OPT_SHOW_SCHOOL, OPT_STATE, OPT_TT, OPT_TT_BLOCKS, VERSION,
)

# Einstellungen, die unverändert in die Diagnose dürfen (alles andere nur als „gesetzt/nicht gesetzt“)
SAFE_OPTIONS = (OPT_STATE, OPT_SHOW_HOLIDAYS, OPT_SHOW_SCHOOL, OPT_TT, OPT_TT_BLOCKS, OPT_DAY_START, OPT_DAY_END, OPT_ASSIST,
                "assumption_by", "default_permission", "default_reminders", "allday_reminder_time", "kiosk_timeout",
                "kiosk_night", "kiosk_solid", "quiet_start", "quiet_end", "ics_backup", "ics_backup_keep",
                "timetable_remind_time")


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: ConfigEntry) -> dict[str, Any]:
    rt = getattr(entry, "runtime_data", None)
    if rt is None:
        # Integration nicht geladen (z. B. nach einem Fehler) – gerade dann soll die Diagnose funktionieren
        return {"version": VERSION, "home_assistant": HA_VERSION, "language": hass.config.language,
                "loaded": False, "state": str(getattr(entry, "state", "")), "reason": getattr(entry, "reason", None),
                "options_set": sorted(entry.options)}
    data = rt.data
    o = entry.options
    users = data.users
    events = list(data.events.values())
    per_user = Counter(u for ev in events for u in ev["users"])
    rec = Counter((ev.get("recurrence") or {}).get("freq") or "none" for ev in events)
    subs = rt.subs.status() if rt.subs else []
    tt = rt.timetable
    return {
        "version": VERSION,
        "home_assistant": HA_VERSION,
        "language": hass.config.language,
        "time_zone": hass.config.time_zone,
        "options": {k: o[k] for k in SAFE_OPTIONS if k in o},
        "options_set": sorted(k for k in o if k not in SAFE_OPTIONS),
        "users": [{"id": u["id"], "active": u["active"], "named": bool(u.get("name")), "color": u.get("color"),
                   "notify_targets": len(u.get("notify") or []), "speakers": len(u.get("speak_media") or []),
                   "lang": u.get("lang"), "events": per_user.get(u["id"], 0)} for u in users],
        "permissions": {"users_configured": len(o.get("permissions") or {}), "kiosk_users": len(o.get("kiosk_users") or {})},
        "events": {
            "total": len(events),
            "all_day": sum(1 for ev in events if ev["all_day"]),
            "recurrence": dict(rec),
            "with_byday": sum(1 for ev in events if (ev.get("recurrence") or {}).get("byday")),
            "with_reminders": sum(1 for ev in events if ev.get("reminders")),
            "with_exceptions": sum(1 for ev in events if ev.get("exdates")),
            "birthdays": sum(1 for ev in events if ev.get("birth_year")),
        },
        "subscriptions": [{"id": s["id"], "kind": s.get("kind", "url"), "active": s["active"], "ok": s["ok"], "error": s["error"],
                           "events": s["count"], "last_fetch": s["fetched"]} for s in subs],
        "school_holidays": {"state": rt.school.state, "periods": len(rt.school.items),
                            "last_update": rt.school.last_update, "failures": getattr(rt.school, "failures", 0)},
        "timetable": {"plans": len(tt.plans) if tt else 0, "subjects": len(tt.subjects) if tt else 0,
                      "changes": len(tt.changes) if tt else 0,
                      "plan_days": [p.get("days") for p in tt.plans] if tt else [],
                      "ab_weeks": [bool(p.get("ab")) for p in tt.plans] if tt else []},
        "sensors_active": rt.hub is not None,
        "loaded": True,
    }
