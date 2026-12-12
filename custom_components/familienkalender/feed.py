"""Abo-Link für Handy-Kalender (iPhone, Android/Google, Outlook …): nur lesbarer ICS-Feed.

Sicherheit
- Aus, bis ein Admin den Link für eine Person einschaltet. Jeder Link enthält einen zufälligen,
  geheimen Schlüssel (256 Bit) und zeigt nur die Termine dieser Person (bzw. „Alle“).
- Ein neuer Link macht den alten sofort ungültig; ausgeschaltet → nicht mehr abrufbar.
- Nur lesen (GET). Keine Anmeldung nötig – deshalb darf der Link nicht weitergegeben werden.
- Unbekannte Schlüssel: immer dieselbe Antwort „nicht gefunden“ (verrät nichts); viele Fehlversuche
  kurz hintereinander werden gebremst. Bewusst KEINE IP-Sperre von Home Assistant: ein altes, noch
  eingetragenes Abo auf dem eigenen Handy würde sonst das Handy aussperren.
- Schlüssel werden nie protokolliert und nicht in der Diagnose ausgegeben.
"""
from __future__ import annotations

import copy
import hmac
import re
import secrets
import time
from datetime import date, timedelta
from http import HTTPStatus
from typing import Any

from aiohttp import web

from homeassistant.components.http import HomeAssistantView
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.helpers.network import NoURLAvailableError, get_url
from homeassistant.util import dt as dt_util

from .const import CELEBRATION_ID, DOMAIN, HOUSEHOLD_ID, OPT_FEEDS
from .i18n import CALENDAR_NAME

FEED_URL = "/api/familienkalender/feed"
ALL = "all"
TOKEN_RE = re.compile(r"^[A-Za-z0-9_-]{43}$")
KEEP_PAST = timedelta(days=365)   # ältere, abgeschlossene Termine nicht mehr ausliefern
MAX_EVENTS = 3000
FAIL_WINDOW, FAIL_LIMIT = 60.0, 30  # höchstens 30 falsche Schlüssel pro Minute, danach „429“
ALL_NAME = {"de": "Alle", "en": "Everyone", "hu": "Mindenki", "es": "Todos", "fr": "Tous", "it": "Tutti"}


def new_token() -> str:
    return secrets.token_urlsafe(32)  # 43 Zeichen


def normalize_feeds(raw: Any, user_ids: set[str]) -> dict[str, str]:
    """{person_id|"all": schlüssel} – nur gültige Schlüssel und vorhandene Personen."""
    out: dict[str, str] = {}
    if isinstance(raw, dict):
        for k, v in raw.items():
            if (k == ALL or k in user_ids) and isinstance(v, str) and TOKEN_RE.match(v):
                out[k] = v
    return out


def feed_path(token: str) -> str:
    return f"{FEED_URL}/{token}.ics"


def feed_url(hass: HomeAssistant, token: str) -> tuple[str, bool]:
    """Vollständiger Link und ob er von unterwegs erreichbar ist (externe Adresse/Home Assistant Cloud)."""
    try:
        return get_url(hass, allow_internal=False, prefer_external=True) + feed_path(token), True
    except NoURLAvailableError:
        pass
    try:
        return get_url(hass, prefer_external=True) + feed_path(token), False
    except NoURLAvailableError:
        return feed_path(token), False


def _relevant(ev: dict[str, Any], today: date) -> bool:
    """Termin noch interessant? (nicht länger als ein Jahr vorbei)"""
    limit = today - KEEP_PAST
    rec = ev.get("recurrence")
    if rec:
        until = rec.get("until")
        return not until or date.fromisoformat(until) >= limit
    return date.fromisoformat(str(ev.get("end") or ev["start"])[:10]) >= limit


def select_events(events: list[dict[str, Any]], key: str, today: date) -> list[dict[str, Any]]:
    """Termine eines Links: bei einer Person ihre eigenen + Haushalt + Geburts-/Festtage; „all“ = alle."""
    wanted = None if key == ALL else {key, HOUSEHOLD_ID, CELEBRATION_ID}
    out = [e for e in events if (wanted is None or wanted & set(e.get("users") or [])) and _relevant(e, today)]
    out.sort(key=lambda e: str(e.get("start")))
    return out[-MAX_EVENTS:]


class FeedView(HomeAssistantView):
    """GET /api/familienkalender/feed/<schlüssel>.ics"""

    url = FEED_URL + "/{token}"
    name = "api:familienkalender:feed"
    requires_auth = False

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self._fails: list[float] = []

    def _find(self, token: str) -> tuple[Any, str] | None:
        """Passenden Eintrag suchen; Vergleich in konstanter Zeit."""
        found = None
        for entry in self.hass.config_entries.async_entries(DOMAIN):
            feeds = (entry.options or {}).get(OPT_FEEDS) or {}
            if not isinstance(feeds, dict):
                continue
            for key, tok in feeds.items():
                if isinstance(tok, str) and hmac.compare_digest(tok.encode(), token.encode()):
                    found = (entry, key)
        return found

    def _not_found(self) -> web.Response:
        now = time.monotonic()
        self._fails = [t for t in self._fails if now - t < FAIL_WINDOW] + [now]
        if len(self._fails) > FAIL_LIMIT:
            return web.Response(status=HTTPStatus.TOO_MANY_REQUESTS, text="Too many requests")
        return web.Response(status=HTTPStatus.NOT_FOUND, text="Not found")

    async def get(self, request: web.Request, token: str) -> web.Response:
        if token.endswith(".ics"):
            token = token[:-4]
        if not TOKEN_RE.match(token):
            return self._not_found()
        hit = self._find(token)
        if hit is None:
            return self._not_found()
        entry, key = hit
        rt = getattr(entry, "runtime_data", None) if entry.state is ConfigEntryState.LOADED else None
        data = getattr(rt, "data", None)
        if data is None:  # Integration gerade nicht geladen
            return web.Response(status=HTTPStatus.SERVICE_UNAVAILABLE, text="Unavailable", headers={"Retry-After": "300"})
        lang = self.hass.config.language[:2] if self.hass.config.language else "de"
        if key != ALL:
            u = next((x for x in data.users if x["id"] == key), None)
            if u is None or not u["active"]:
                return self._not_found()
            lang, who = u.get("lang", "de"), u["name"]
        else:
            who = ALL_NAME.get(lang, ALL_NAME["en"])
        from .ics import build_ics  # spät importieren (Testumgebung)
        # Kopie: der Text entsteht in einem Hintergrund-Thread, während Termine sich ändern können
        events = copy.deepcopy(select_events(list(data.events.values()), key, dt_util.now().date()))
        calname = f"{CALENDAR_NAME.get(lang, CALENDAR_NAME['en'])} – {who}"
        text = await self.hass.async_add_executor_job(build_ics, events, data.user_names(lang), data.tz, lang, calname, False)
        return web.Response(body=text.encode("utf-8"), content_type="text/calendar", charset="utf-8", headers={
            "Cache-Control": "private, max-age=300",
            "Content-Disposition": 'inline; filename="familienkalender.ics"',
            "X-Content-Type-Options": "nosniff",
            "Referrer-Policy": "no-referrer",
        })


def links_text(hass: HomeAssistant, feeds: dict[str, str], users: list[dict[str, Any]], lang: str) -> tuple[str, bool]:
    """Liste der aktiven Links für die Einstellungen (Markdown) und ob alle von unterwegs erreichbar sind."""
    names = {u["id"]: u["name"] for u in users}
    lines, external = [], True
    order = [u["id"] for u in users if u["id"] in feeds] + ([ALL] if ALL in feeds else [])
    for key in order:
        url, ext = feed_url(hass, feeds[key])
        external = external and ext
        label = ALL_NAME.get(lang, ALL_NAME["en"]) if key == ALL else names.get(key) or key
        lines.append(f"**{label}:**\n`{url}`")
    return "\n\n".join(lines), external
