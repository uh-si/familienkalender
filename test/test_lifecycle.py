"""Lebenszyklus-Test: Einrichten → Einstellungen ändern (Neuladen) → Entladen.

Die Abläufe sind dem echten Home Assistant 2026.11.3 nachgebaut (config_entries.py:
ConfigEntry.async_unload / _async_process_on_unload / async_create_background_task,
ConfigEntries.async_update_entry / async_reload; helpers/entity.py: _call_on_remove_callbacks).
Besonders wichtig: Home Assistant behandelt einen „wahren“ Rückgabewert einer Aufräum-
Funktion als Aufgabe (Coroutine). Alles andere führt zu „Entladen fehlgeschlagen“ – genau
der Fehler aus 2.3.0–2.5.1, der nur durch einen Neustart zu beheben war.

Geprüft wird:
- jede Einstellung einzeln umschalten → Integration bleibt geladen
- keine liegen gebliebenen Zeitgeber, Signal-Empfänger oder Assist-Sätze (keine „Lecks“)
- Termine überstehen jedes Neuladen
- Fehler in Nebenfunktionen (Abos, Assist, Erinnerungen, Sicherung …) legen nichts lahm
"""
import os as _os; FK = _os.environ.get("FK_ROOT") or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
import sys, asyncio, types, inspect, importlib, logging, json
sys.path.insert(0, FK + "/test/stubs"); sys.path.insert(0, FK + "/custom_components")
import make
from make import SIG, TRIGGERS, ISSUES, DISK, ConfigEntryState

logging.basicConfig(level=logging.CRITICAL)  # erwartete Fehler im Chaos-Test nicht ausgeben

# ---------------------------------------------------------------- Zeitgeber mit Buchführung
ACTIVE: dict[object, str] = {}
ORIGIN: dict[object, str] = {}
def _tracked(kind):
    def f(hass, action, *a, **k):
        key = object(); fr = sys._getframe(1)
        ACTIVE[key] = kind; ORIGIN[key] = f"{kind} ← {fr.f_code.co_filename.split('/')[-1]}:{fr.f_code.co_name}"
        def unsub() -> None:
            ACTIVE.pop(key, None)
        return unsub
    return f
ev = sys.modules["homeassistant.helpers.event"]
ev.async_track_time_change = _tracked("time_change")
ev.async_track_time_interval = _tracked("time_interval")
ev.async_call_later = _tracked("call_later")
sys.modules["homeassistant.helpers.start"].async_at_started = _tracked("at_started")

class _FailSession:
    def get(self, *a, **k):
        raise make.ClientError("offline (Test)")
sys.modules["homeassistant.helpers.aiohttp_client"].async_get_clientsession = lambda hass: _FailSession()

# ---------------------------------------------------------------- Entitäten wie in helpers/entity.py
def _on_remove(self, func):
    if getattr(self, "_on_remove", None) is None:
        self._on_remove = []
    self._on_remove.append(func)
def _call_on_remove(self):
    while getattr(self, "_on_remove", None):
        self._on_remove.pop()()
for cls in (make.CalendarEntity, make.SensorEntity):
    cls.async_on_remove = _on_remove
    cls._call_on_remove_callbacks = _call_on_remove

import familienkalender as fk
from familienkalender import safety
from familienkalender.const import *

FAILS = []
def check(name, got, want):
    ok = got == want
    print(("OK  " if ok else "FEHLER ") + name + ("" if ok else f"\n     bekommen: {got!r}\n     erwartet: {want!r}"))
    if not ok: FAILS.append(name)

# ---------------------------------------------------------------- Home Assistant (Ausschnitt)
FAILED_UNLOAD, SETUP_ERROR, NOT_LOADED = "failed_unload", "setup_error", ConfigEntryState.NOT_LOADED

class Http:
    async def async_register_static_paths(self, paths): pass
    def register_view(self, view): pass

class Hass:
    def __init__(self):
        self.data = {}
        self.config = types.SimpleNamespace(language="de", time_zone="Europe/Berlin", config_dir="/tmp/fk-lifecycle",
                                            path=lambda *p: "/tmp/fk-lifecycle/" + "/".join(p))
        self.http = Http()
        self.config_entries = Entries(self)
        self.tasks: set = set()
        self.errors: list = []
    def async_create_task(self, target, name=None, eager_start=True):
        # wie hass.async_create_task_internal → create_eager_task: nur Coroutinen erlaubt
        if not inspect.iscoroutine(target):
            raise TypeError(f"a coroutine was expected, got {target!r}")
        t = asyncio.ensure_future(target); self.tasks.add(t); t.add_done_callback(self._done); return t
    def async_create_background_task(self, target, name, eager_start=True):
        return self.async_create_task(target, name)
    def _done(self, t):
        self.tasks.discard(t)
        if not t.cancelled() and t.exception():
            self.errors.append(t.exception())
    async def async_add_executor_job(self, fn, *a):
        return fn(*a)
    async def settle(self):
        for _ in range(20):
            await asyncio.sleep(0)
            if self.tasks:
                done, pend = await asyncio.wait(list(self.tasks), timeout=5)
                if pend:
                    raise AssertionError(f"Aufgaben hängen: {[t.get_coro() for t in pend]}")

class Entry:
    def __init__(self, options):
        self.entry_id, self.domain, self.title, self.source = "e1", DOMAIN, "Familienkalender", "user"
        self.options, self.data = dict(options), {}
        self.state, self.reason = NOT_LOADED, None
        self._on_unload, self._tasks, self._background_tasks = None, set(), set()
        self.update_listeners = []
        self.setup_lock = asyncio.Lock()
    def async_on_unload(self, func):
        if self._on_unload is None:
            self._on_unload = []
        self._on_unload.append(func)
    def async_create_task(self, hass, target, name=None, eager_start=True):
        t = hass.async_create_task(target, name); self._tasks.add(t); t.add_done_callback(self._tasks.discard); return t
    def async_create_background_task(self, hass, target, name, eager_start=True):
        t = hass.async_create_background_task(target, name); self._background_tasks.add(t)
        t.add_done_callback(self._background_tasks.discard); return t
    def add_update_listener(self, listener):
        self.update_listeners.append(listener)
        return lambda: self.update_listeners.remove(listener)
    async def _async_process_on_unload(self, hass):
        # 1:1 nach config_entries.py (2026.11.3)
        if self._on_unload is not None:
            while self._on_unload:
                if job := self._on_unload.pop()():
                    self.async_create_task(hass, job, eager_start=True)
        if self._tasks or self._background_tasks:
            for task in self._background_tasks:
                task.cancel("unloading")
            await asyncio.wait([*self._tasks, *self._background_tasks], timeout=10)

class Entries:
    def __init__(self, hass):
        self.hass, self.entries, self.ents = hass, [], {}
    def async_entries(self, domain=None):
        return list(self.entries)
    async def async_forward_entry_setups(self, entry, platforms):
        for p in platforms:
            mod = importlib.import_module(f"familienkalender.{p}")
            added, pending = [], []
            def add(new, update_before_add=False, _added=added, _pending=pending):
                for e in new:
                    e.hass = self.hass; e.platform = p; _added.append(e)
                    _pending.append(e.async_added_to_hass())
            try:
                await mod.async_setup_entry(self.hass, entry, add)
            except Exception as err:  # HA protokolliert „Error while setting up … platform“ und macht weiter
                self.hass.errors.append(err)
            for coro in pending:
                try:
                    await coro
                except Exception as err:  # HA: Fehler beim Hinzufügen einer Entität wird protokolliert
                    self.hass.errors.append(err)
            self.ents[p] = added
    async def async_unload_platforms(self, entry, platforms):
        for p in platforms:
            for e in self.ents.pop(p, []):
                e._call_on_remove_callbacks()
        return True
    async def setup(self, entry):
        try:
            ok = await fk.async_setup_entry(self.hass, entry)
            entry.state = ConfigEntryState.LOADED if ok else SETUP_ERROR
        except Exception as err:
            entry.state, entry.reason = SETUP_ERROR, repr(err)
    async def unload(self, entry):
        if entry.state is not ConfigEntryState.LOADED:
            return entry.state is NOT_LOADED
        try:
            res = await fk.async_unload_entry(self.hass, entry)
            if not isinstance(res, bool):
                raise ValueError("async_unload_entry muss True/False liefern")
            await entry._async_process_on_unload(self.hass)
            if hasattr(entry, "runtime_data"):
                del entry.runtime_data
            entry.state = NOT_LOADED
            return res
        except Exception as err:
            entry.state, entry.reason = FAILED_UNLOAD, repr(err)
            return False
    async def async_reload(self, entry_id):
        entry = self.entries[0]
        if entry.state == FAILED_UNLOAD:
            return False  # in HA: nicht wiederherstellbar → Neustart nötig
        async with entry.setup_lock:  # wie in HA: Neuladen läuft nie parallel
            if not await self.unload(entry):
                return False
            await self.setup(entry)
            return entry.state is ConfigEntryState.LOADED
    def async_schedule_reload(self, entry_id):
        self.hass.async_create_task(self.async_reload(entry_id))
    async def update(self, entry, options):
        # wie async_update_entry: Update-Listener als Aufgabe starten
        entry.options = dict(options)
        for listener in list(entry.update_listeners):
            self.hass.async_create_task(listener(self.hass, entry))
        await self.hass.settle()

# ---------------------------------------------------------------- Testdaten
def users():
    us = __import__("familienkalender.const", fromlist=["x"]).default_users()
    for i, n in enumerate(["Anna", "Ben", "Lena"]):
        us[i].update(name=n, active=True)
    return us

BASE = {
    OPT_USERS: users(), OPT_STATE: "BY", OPT_SHOW_HOLIDAYS: True, OPT_SHOW_SCHOOL: True, OPT_TT: True,
    OPT_TT_BLOCKS: True, OPT_ASSIST: True, OPT_BACKUP: True,
    OPT_SUBS: [{"id": "a1", "name": "Müll", "url": "https://example.invalid/muell.ics", "users": ["u1"], "active": True,
                "color": "#888888", "hours": 6}],
}

def snapshot(hass):
    kinds = {}
    for k in ACTIVE:
        kinds[ORIGIN[k]] = kinds.get(ORIGIN[k], 0) + 1
    return {"timer": kinds, "signal": len(SIG.get(SIGNAL_CHANGED, [])), "assist": len(TRIGGERS),
            "entities": sum(len(v) for v in hass.config_entries.ents.values())}

def entity_contracts(hass):
    """Anforderungen, die Home Assistant zur Laufzeit an Entitäten stellt."""
    import datetime as _dt, re as _re
    tr = {l: json.load(open(f"{FK}/custom_components/familienkalender/translations/{l}.json", encoding="utf-8"))
          for l in ("de", "en", "hu")}
    ids, probs = [], []
    for plat, ents in hass.config_entries.ents.items():
        for e in ents:
            uid = getattr(e, "_attr_unique_id", None)
            ids.append(uid)
            key = getattr(e, "_attr_translation_key", None)
            if key:
                for l, t in tr.items():
                    name = t.get("entity", {}).get(plat, {}).get(key, {}).get("name")
                    if name is None:
                        probs.append(f"{l}: entity.{plat}.{key}.name fehlt")
                        continue
                    need = set(_re.findall(r"{(\w+)}", name))
                    have = set((getattr(e, "_attr_translation_placeholders", None) or {}).keys())
                    if need - have:
                        probs.append(f"{l}: {plat}.{key} braucht Platzhalter {need - have}")
            elif not getattr(e, "_attr_name", None):
                probs.append(f"{plat} {uid}: weder Name noch Übersetzungsschlüssel")
            if plat == "sensor":
                if getattr(e, "_attr_device_class", None) == make.SensorDeviceClass.TIMESTAMP:
                    v = e.native_value
                    if v is not None and (not isinstance(v, _dt.datetime) or v.tzinfo is None):
                        probs.append(f"{uid}: Zeitstempel ohne Zeitzone: {v!r}")
                attrs = getattr(e, "extra_state_attributes", None)
                try:
                    json.dumps(attrs, default=lambda o: o.isoformat() if hasattr(o, "isoformat") else list(o))
                except TypeError as err:
                    probs.append(f"{uid}: Attribute nicht speicherbar: {err}")
            if plat == "calendar":
                ev = e.event
                if ev is not None and not (ev.start < ev.end if type(ev.start) is type(ev.end) else False):
                    probs.append(f"{uid}: Termin mit Ende vor Beginn oder gemischten Typen")
    check("Entitäten: eindeutige IDs", len(ids) == len(set(ids)) and None not in ids, True)
    check("Entitäten: Übersetzungen, Zeitstempel, Attribute", probs, [])


async def main():
    hass = Hass()
    await fk.async_setup(hass, {})
    entry = Entry(BASE)
    hass.config_entries.entries.append(entry)
    await hass.config_entries.setup(entry); await hass.settle()
    check("Einrichten: geladen", entry.state, ConfigEntryState.LOADED)
    check("Einrichten: keine Fehler in Aufgaben", [repr(e) for e in hass.errors], [])
    base = snapshot(hass)
    check("Einrichten: Entitäten vorhanden", base["entities"] > 0, True)
    check("Einrichten: Assist-Sätze angemeldet", base["assist"] > 0, True)
    entity_contracts(hass)
    from familienkalender.diagnostics import async_get_config_entry_diagnostics as _diag
    d = await _diag(hass, entry)
    check("Diagnose bei geladener Integration", (d["loaded"], d["events"]["total"]), (True, 0))

    # einen Termin anlegen – muss jedes Neuladen überstehen
    rt = entry.runtime_data
    rt.data.create({"title": "Zahnarzt", "users": ["u1"], "all_day": False,
                    "start": "2026-11-20T10:00:00+01:00", "end": "2026-11-20T11:00:00+01:00"}, None)
    await rt.data.async_flush()
    # Push bei Änderung vorgemerkt (Zeitgeber 10 s) – das Neuladen muss ihn aufräumen
    rt.changes.note_create(next(iter(rt.data.events.values())), None)
    check("Push vorgemerkt: Zeitgeber läuft", sum(1 for k in ACTIVE if ACTIVE[k] == "call_later") >= 1, True)

    # --- jede Einstellung einzeln umschalten (aus → an), wie im Dialog „Konfigurieren“
    toggles = [OPT_SHOW_SCHOOL, OPT_SHOW_HOLIDAYS, OPT_TT, OPT_TT_BLOCKS, OPT_ASSIST, OPT_BACKUP]
    for key in toggles:
        for val in (False, True):
            await hass.config_entries.update(entry, {**entry.options, key: val})
            check(f"Einstellung {key}={val}: geladen", (entry.state, entry.reason), (ConfigEntryState.LOADED, None))
        check(f"Einstellung {key}: keine Lecks", snapshot(hass), base)
    for opts, label in (({**BASE, OPT_SUBS: []}, "Abos entfernt"), (BASE, "Abo wieder da"),
                        ({**BASE, OPT_DAY_START: 7, OPT_DAY_END: 19}, "Kernzeit"), ({**BASE, OPT_STATE: "NW"}, "Bundesland"), ({**BASE, OPT_STATE: "ES"}, "Spanien"), ({**BASE, OPT_STATE: "AT-2"}, "Österreich"),
                        ({**BASE, OPT_STATE: "CH-ZH"}, "Zürich"), ({**BASE, OPT_STATE: "CH-LU"}, "Luzern"), ({**BASE, OPT_STATE: "HU"}, "Ungarn"),
                        (BASE, "zurück")):
        await hass.config_entries.update(entry, opts)
        check(f"{label}: geladen", (entry.state, entry.reason), (ConfigEntryState.LOADED, None))
        if label in ("Spanien", "Ungarn", "Zürich"):
            cal_ids = [getattr(e, "_attr_unique_id", "") for e in hass.config_entries.ents.get("calendar", [])]
            check(f"{label}: kein Schulferien-Kalender", any("schul" in str(x) or "school" in str(x) for x in cal_ids), False)
        if label in ("Österreich", "Luzern"):
            cal_ids = [getattr(e, "_attr_unique_id", "") for e in hass.config_entries.ents.get("calendar", [])]
            check(f"{label}: Schulferien-Kalender vorhanden", any("schul" in str(x) or "school" in str(x) for x in cal_ids), True)
    check("Nach allen Änderungen: keine Lecks", snapshot(hass), base)

    # mehrfaches Neuladen hintereinander
    for i in range(5):
        await hass.config_entries.async_reload(entry.entry_id); await hass.settle()
    check("5× Neuladen: geladen", entry.state, ConfigEntryState.LOADED)
    check("5× Neuladen: keine Lecks", snapshot(hass), base)
    titles = [e["title"] for e in entry.runtime_data.data.events.values()]
    check("Termine überstehen das Neuladen", titles, ["Zahnarzt"])
    check("Keine Fehler in Hintergrund-Aufgaben", [repr(e) for e in hass.errors], [])

    # --- Gegenprobe: so wäre es mit dem alten Fehler gewesen (Aufräum-Funktion gibt Liste zurück)
    entry.async_on_unload(lambda: [None, None])
    await hass.config_entries.async_reload(entry.entry_id)
    check("Gegenprobe: alter Fehler → Entladen fehlgeschlagen", entry.state, FAILED_UNLOAD)
    entry.state, entry.reason, entry._on_unload, entry.update_listeners = ConfigEntryState.LOADED, None, [], []
    # Aufräumen der Gegenprobe: echte Neueinrichtung
    for k in list(ACTIVE): ACTIVE.pop(k)
    SIG.get(SIGNAL_CHANGED, []).clear(); TRIGGERS.clear(); hass.config_entries.ents.clear()
    await hass.config_entries.setup(entry)
    check("Gegenprobe über safety.on_unload → kein Fehler", entry.state, ConfigEntryState.LOADED)
    safety.on_unload(entry, lambda: [None, None], "Test")
    await hass.config_entries.async_reload(entry.entry_id)
    check("safety.on_unload fängt falschen Rückgabewert ab", (entry.state, entry.reason), (ConfigEntryState.LOADED, None))
    safety.on_unload(entry, lambda: 1 / 0, "Test")
    await hass.config_entries.async_reload(entry.entry_id)
    check("safety.on_unload fängt Fehler beim Aufräumen ab", (entry.state, entry.reason), (ConfigEntryState.LOADED, None))
    base = snapshot(hass)

    # --- Chaos-Test: Nebenfunktionen werfen Fehler → Kalender läuft trotzdem
    from familienkalender import subs as SU, reminders as R, backup as B, timetable as TT, school as S, assist as A
    boom = lambda *a, **k: (_ for _ in ()).throw(RuntimeError("Absichtlicher Testfehler"))
    async def aboom(*a, **k): raise RuntimeError("Absichtlicher Testfehler")
    patches = [(SU.Subscriptions, "async_load", aboom), (SU.Subscriptions, "start", boom), (SU.Subscriptions, "stop", boom),
               (SU.Subscriptions, "async_refresh", aboom), (R.ReminderService, "start", boom), (R.ReminderService, "stop", boom),
               (B.IcsBackup, "start", boom), (B.IcsBackup, "stop", boom), (TT.Timetable, "start", boom), (TT.Timetable, "stop", boom),
               (S.SchoolHolidays, "async_load", aboom), (S.SchoolHolidays, "async_update", aboom), (A, "async_setup_assist", boom)]
    saved = [(o, n, getattr(o, n)) for o, n, _ in patches]
    for o, n, f in patches:
        setattr(o, n, f)
    await hass.config_entries.async_reload(entry.entry_id)
    check("Chaos: trotz Fehlern in allen Nebenfunktionen geladen", (entry.state, entry.reason), (ConfigEntryState.LOADED, None))
    check("Chaos: Termine weiter da", [e["title"] for e in entry.runtime_data.data.events.values()], ["Zahnarzt"])
    await hass.config_entries.update(entry, {**entry.options, OPT_TT_BLOCKS: False})
    check("Chaos: Einstellung ändern klappt trotzdem", (entry.state, entry.reason), (ConfigEntryState.LOADED, None))
    for o, n, f in saved:
        setattr(o, n, f)
    hass.errors.clear()
    await hass.config_entries.update(entry, BASE)
    check("Nach dem Chaos wieder normal", (entry.state, entry.reason), (ConfigEntryState.LOADED, None))
    check("Nach dem Chaos: keine Lecks", snapshot(hass), base)

    # --- Entladen (z. B. Integration deaktivieren)
    await hass.config_entries.unload(entry)
    check("Entladen: Zustand", entry.state, NOT_LOADED)
    check("Entladen: alle Zeitgeber weg", sorted(ORIGIN[k] for k in ACTIVE), [])
    check("Entladen: keine Signal-Empfänger mehr", len(SIG.get(SIGNAL_CHANGED, [])), 0)
    check("Entladen: Assist-Sätze abgemeldet", len(TRIGGERS), 0)
    from familienkalender.diagnostics import async_get_config_entry_diagnostics as diag
    d = await diag(hass, entry)
    check("Diagnose auch ohne geladene Integration", (d["loaded"], d["version"]), (False, VERSION))
    check("Entladen: Termine gespeichert", [e["title"] for e in DISK[STORAGE_KEY_EVENTS]["events"].values()], ["Zahnarzt"])
    check("Keine Fehler in Hintergrund-Aufgaben", [repr(e) for e in hass.errors], [])

asyncio.run(main())
print("LEBENSZYKLUS-TEST", "OK" if not FAILS else f"FEHLGESCHLAGEN: {FAILS}")
sys.exit(1 if FAILS else 0)
