from __future__ import annotations

import inspect
import logging
from typing import Any, Awaitable, Callable

_LOGGER = logging.getLogger(__package__)


def guarded(fn: Callable[[], Any] | None, what: str) -> Callable[[], None]:
    def _run() -> None:
        if fn is None:
            return None
        try:
            res = fn()
            if inspect.iscoroutine(res):
                res.close()
        except Exception:
            _LOGGER.exception("Familienkalender: Fehler beim Beenden von „%s“ (wird ignoriert)", what)
        return None
    return _run


def on_unload(entry: Any, fn: Callable[[], Any] | None, what: str) -> None:
    if fn is not None:
        entry.async_on_unload(guarded(fn, what))


def optional(what: str, fn: Callable[..., Any], *args: Any, **kwargs: Any) -> Any:
    try:
        return fn(*args, **kwargs)
    except Exception:
        _LOGGER.exception("Familienkalender: „%s“ konnte nicht gestartet werden – der Kalender läuft ohne weiter", what)
        return None


async def optional_async(what: str, fn: Callable[..., Awaitable[Any]], *args: Any, **kwargs: Any) -> Any:
    try:
        return await fn(*args, **kwargs)
    except Exception:
        _LOGGER.exception("Familienkalender: „%s“ ist fehlgeschlagen – der Kalender läuft ohne weiter", what)
        return None
