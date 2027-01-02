from __future__ import annotations

import logging
from typing import Any

from homeassistant.core import HomeAssistant

_LOGGER = logging.getLogger(__name__)

CHAT_DOMAIN = "ha_chat"
CHAT_SERVICE = "send_message"


def chat_ready(hass: HomeAssistant) -> bool:
    return hass.services.has_service(CHAT_DOMAIN, CHAT_SERVICE)


def uses_chat(hass: HomeAssistant, user: dict[str, Any]) -> bool:
    return bool(user.get("chat")) and chat_ready(hass)


def push_services(hass: HomeAssistant, user: dict[str, Any]) -> list[str]:
    if user.get("chat_only") and uses_chat(hass, user):
        return []
    return list(user.get("notify") or [])


def chat_user_id(hass: HomeAssistant, user: dict[str, Any]) -> str | None:
    state = hass.states.get(user.get("chat") or "")
    return state.attributes.get("user_id") if state else None


async def chat_send(hass: HomeAssistant, target: str | None, title: str, message: str) -> bool:
    if not chat_ready(hass):
        return False
    data: dict[str, Any] = {"title": title[:200], "message": f"{title}\n{message}" if message else title}
    if target:
        data["user"] = target
    try:
        await hass.services.async_call(CHAT_DOMAIN, CHAT_SERVICE, data, blocking=True)
    except Exception as err:
        _LOGGER.warning("Familienkalender: Nachricht an HA Chat (%s) fehlgeschlagen: %s", target or "Home", err)
        return False
    return True
