"""Schutzmechanismen gegen Folgefehler.

Grundsatz: Ein Fehler in einer Nebenfunktion (Abos, Assist, Erinnerungen, Sicherung,
Schulferien, Sensoren …) darf die Integration nie lahmlegen – weder beim Start noch beim
Neuladen nach einer Einstellungsänderung.

Wichtig beim Entladen: Home Assistant ruft jede mit ``entry.async_on_unload`` registrierte
Funktion auf und behandelt einen „wahren“ Rückgabewert als Aufgabe, die es noch ausführen
soll. Gibt eine Aufräum-Funktion versehentlich etwas anderes zurück (z. B. eine Liste) oder
wirft sie einen Fehler, bricht Home Assistant das Entladen ab („Entladen fehlgeschlagen“) –
dann hilft nur noch ein Neustart. Deshalb laufen alle Aufräum-Funktionen über
:func:`on_unload`: Fehler werden protokolliert, zurückgegeben wird immer ``None``.
"""
from __future__ import annotations

import inspect
import logging
from typing import Any, Awaitable, Callable

_LOGGER = logging.getLogger(__package__)


def guarded(fn: Callable[[], Any] | None, what: str) -> Callable[[], None]:
    """Aufräum-Funktion, die nie einen Fehler wirft und immer ``None`` zurückgibt."""
    def _run() -> None:
        if fn is None:
            return None
        try:
            res = fn()
            if inspect.iscoroutine(res):
                res.close()  # versehentlich zurückgegebene Coroutine nicht hängen lassen
        except Exception:  # noqa: BLE001 – Aufräumen darf das Entladen nie abbrechen
            _LOGGER.exception("Familienkalender: Fehler beim Beenden von „%s“ (wird ignoriert)", what)
        return None
    return _run


def on_unload(entry: Any, fn: Callable[[], Any] | None, what: str) -> None:
    """Aufräum-Funktion sicher beim Config-Entry anmelden."""
    if fn is not None:
        entry.async_on_unload(guarded(fn, what))


def optional(what: str, fn: Callable[..., Any], *args: Any, **kwargs: Any) -> Any:
    """Nebenfunktion starten; ein Fehler wird protokolliert, der Rest läuft weiter."""
    try:
        return fn(*args, **kwargs)
    except Exception:  # noqa: BLE001
        _LOGGER.exception("Familienkalender: „%s“ konnte nicht gestartet werden – der Kalender läuft ohne weiter", what)
        return None


async def optional_async(what: str, fn: Callable[..., Awaitable[Any]], *args: Any, **kwargs: Any) -> Any:
    """Wie :func:`optional`, für Coroutinen."""
    try:
        return await fn(*args, **kwargs)
    except Exception:  # noqa: BLE001
        _LOGGER.exception("Familienkalender: „%s“ ist fehlgeschlagen – der Kalender läuft ohne weiter", what)
        return None
