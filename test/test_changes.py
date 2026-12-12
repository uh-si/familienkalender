"""Push bei neuen und geänderten Terminen (notify_changes.py) – Ablauf über die echten WebSocket-Befehle."""
import os as _os; FK = _os.environ.get("FK_ROOT") or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
import sys, asyncio, types, logging
sys.path.insert(0, FK + "/test/stubs"); sys.path.insert(0, FK + "/custom_components")
import make
from make import NOW, TZ
from datetime import datetime
logging.basicConfig(level=logging.CRITICAL)

# Zeitgeber von Hand auslösen
TIMERS = []
def call_later(hass, delay, action):
    t = {"delay": delay, "action": action, "on": True}
    TIMERS.append(t)
    def cancel(): t["on"] = False
    return cancel
sys.modules["homeassistant.helpers.event"].async_call_later = call_later

import familienkalender as fk
from familienkalender import data as D, websocket as W, notify_changes as N
from familienkalender.const import *

ERR = []
def check(name, got, want):
    if got != want:
        ERR.append(name); print(f"FEHLER {name}\n   bekommen: {got!r}\n   erwartet: {want!r}")
    else:
        print("OK  " + name)

class Services:
    def __init__(self): self.calls, self.broken = [], set()
    def has_service(self, d, n): return d == "notify" and n.startswith("mobile_app_")
    async def async_call(self, d, n, data, blocking=False):
        if n in self.broken: raise RuntimeError("kaputt")
        self.calls.append((n, data))
class Auth:
    USERS = {"hM": "Mama", "hP": "Papa", "hT": "Wandtablet"}
    async def async_get_user(self, uid):
        return types.SimpleNamespace(name=self.USERS[uid]) if uid in self.USERS else None
class Hass:
    def __init__(self):
        self.services, self.auth, self.tasks = Services(), Auth(), []
        mob = [types.SimpleNamespace(data={"user_id": "hM", "device_name": "Mama Handy"}),
               types.SimpleNamespace(data={"user_id": "hP", "device_name": "Papa iPhone"}),
               types.SimpleNamespace(data={"user_id": "hT", "device_name": "Küchen-Tablet"})]
        self._mob = mob
    def async_create_task(self, coro): t = asyncio.ensure_future(coro); self.tasks.append(t); return t
    async def async_add_executor_job(self, f, *a): return f(*a)
class User:
    def __init__(self, id): self.id, self.is_admin = id, True
class Conn:
    def __init__(self, user): self.user, self.out = user, []
    def send_result(self, i, r=None): self.out.append(("ok", r))
    def send_error(self, i, code, m): self.out.append(("err", code, m))

async def main():
    NOW[0] = datetime(2026, 12, 12, 10, 0, tzinfo=TZ)
    hass = Hass()
    users = D.normalize_users([
        {"id": "u1", "name": "Papa", "active": True, "notify": ["notify.mobile_app_papa_iphone"]},
        {"id": "u2", "name": "Mama", "active": True, "notify": ["notify.mobile_app_mama_handy"]},
        {"id": "u3", "name": "Lena", "active": True, "notify": ["notify.mobile_app_lena"], "lang": "fr"},
        {"id": "u4", "name": "Max", "active": True, "notify": ["notify.mobile_app_max"], "notify_changes": False},
        {"id": "u5", "name": "Oma", "active": False, "notify": ["notify.mobile_app_oma"]},
        {"id": "u6", "name": "Tom", "active": True, "notify": ["notify.mobile_app_tom"], "lang": "en"},
    ])
    check("Standard: Push bei Änderungen an", [u["notify_changes"] for u in users[:6]], [True, True, True, False, True, True])
    opts = {OPT_STATE: "BY", OPT_USERS: users, OPT_DEFAULT_PERMISSION: PERM_FULL}
    data = D.CalendarData(hass, opts); await data.async_load()
    rt = fk.Runtime(data, None, None, None)
    rt.changes = N.ChangeNotifier(hass, data)
    entry = types.SimpleNamespace(options=opts, state=make.ConfigEntryState.LOADED, runtime_data=rt, entry_id="E1")
    hass.config_entries = types.SimpleNamespace(
        async_entries=lambda d=None: hass._mob if d == "mobile_app" else [entry])

    async def ws(cmd, user, **msg):
        c = Conn(User(user)); r = cmd(hass, c, {"id": 1, **msg})
        if asyncio.iscoroutine(r): await r
        return c.out[-1]
    async def fire():
        for t in list(TIMERS):
            if t["on"]:
                t["on"] = False; t["action"](NOW[0])
        TIMERS.clear()
        while hass.tasks:
            await hass.tasks.pop(0)
    def sent():
        out = list(hass.services.calls); hass.services.calls.clear(); return out
    ev = lambda **k: {"title": "Zahnarzt", "users": ["u1", "u3"], "all_day": False, "start": "2026-12-15T15:00:00+01:00",
                      "end": "2026-12-15T16:00:00+01:00", "recurrence": None, "reminders": [], "location": "", "description": "", **k}

    # 1) Mama trägt für Papa und Lena ein
    r = await ws(W.ws_create, "hM", event=ev()); uid = r[1]["uid"]
    check("Zeitgeber 10 s", [t["delay"] for t in TIMERS], [10])
    check("vor Ablauf nichts gesendet", sent(), [])
    await fire(); c = dict(sent())
    check("Empfänger: Papa und Lena", sorted(c), ["mobile_app_lena", "mobile_app_papa_iphone"])
    check("Titel de", c["mobile_app_papa_iphone"]["title"], "📅 Neu: Zahnarzt")
    check("Text de", c["mobile_app_papa_iphone"]["message"], "Di, 15.12., 15:00–16:00 Uhr\nFür: Papa, Lena\nEingetragen von Mama")
    check("Titel fr (geschütztes Leerzeichen)", c["mobile_app_lena"]["title"], "📅 Nouveau : Zahnarzt")
    check("Text fr", c["mobile_app_lena"]["message"], "mar. 15 déc., 15:00–16:00\nPour : Papa, Lena\nAjouté par Mama")
    check("Tag je Termin", c["mobile_app_lena"]["data"]["tag"], f"familienkalender-change-{uid}")

    # 2) Papa trägt für sich selbst ein (eigenes Handy) → nichts
    await ws(W.ws_create, "hP", event=ev(users=["u1"])); await fire()
    check("eigener Termin: kein Push", sent(), [])
    # 3) Papa trägt für sich und Mama ein → nur Mama
    await ws(W.ws_create, "hP", event=ev(users=["u1", "u2"])); await fire()
    check("Papa für Papa+Mama → nur Mama", [n for n, _ in sent()], ["mobile_app_mama_handy"])
    # 4) Wandtablet (Konto ohne Person) trägt für Papa ein → Papa bekommt es, „Eingetragen von Wandtablet“
    await ws(W.ws_create, "hT", event=ev(users=["u1"])); await fire(); c = sent()
    check("Wandtablet → Papa", [n for n, _ in c], ["mobile_app_papa_iphone"])
    check("… mit Konto-Namen", c[0][1]["message"].endswith("Eingetragen von Wandtablet"), True)
    # 5) Anlegen + gleich korrigieren → eine Nachricht „Neu“ mit dem neuen Stand
    r = await ws(W.ws_create, "hM", event=ev(users=["u1"])); u2 = r[1]["uid"]
    await ws(W.ws_update, "hM", uid=u2, event=ev(users=["u1"], title="Zahnarzt Dr. Weiß"))
    check("zusammengefasst: ein aktiver Zeitgeber", sum(1 for t in TIMERS if t["on"]), 1)
    await fire(); c = sent()
    check("… eine Nachricht „Neu“", [(n, d["title"]) for n, d in c], [("mobile_app_papa_iphone", "📅 Neu: Zahnarzt Dr. Weiß")])
    # 6) Anlegen + sofort löschen → nichts
    r = await ws(W.ws_create, "hM", event=ev(users=["u1"])); u3 = r[1]["uid"]
    await ws(W.ws_delete, "hM", uid=u3); await fire()
    check("angelegt und gelöscht: kein Push", sent(), [])
    # 7) Nur Notiz/Erinnerung geändert → nichts
    await ws(W.ws_update, "hM", uid=uid, event=ev(description="Karte mitnehmen", reminders=[30])); await fire()
    check("nur Notiz/Erinnerung: kein Push", sent(), [])
    # 8) Uhrzeit geändert → „Geändert“ mit „Vorher“
    await ws(W.ws_update, "hM", uid=uid, event=ev(start="2026-12-16T09:00:00+01:00", end="2026-12-16T10:00:00+01:00")); await fire()
    c = dict(sent())
    check("geändert: Titel", c["mobile_app_papa_iphone"]["title"], "✏️ Geändert: Zahnarzt")
    check("geändert: Text", c["mobile_app_papa_iphone"]["message"],
          "Mi, 16.12., 09:00–10:00 Uhr\nFür: Papa, Lena\nVorher: Di, 15.12., 15:00–16:00 Uhr\nGeändert von Mama")
    check("geändert fr", c["mobile_app_lena"]["message"],
          "mer. 16 déc., 09:00–10:00\nPour : Papa, Lena\nAvant : mar. 15 déc., 15:00–16:00\nModifié par Mama")
    # 9) Person entfernt → die entfernte Person erfährt es auch
    await ws(W.ws_update, "hM", uid=uid, event=ev(users=["u1"], start="2026-12-16T09:00:00+01:00", end="2026-12-16T10:00:00+01:00"))
    await fire()
    check("Lena entfernt → Lena und Papa", sorted(n for n, _ in sent()), ["mobile_app_lena", "mobile_app_papa_iphone"])
    # 10) Option aus / inaktiv → nichts
    await ws(W.ws_create, "hM", event=ev(users=["u4"])); await fire()
    check("Max hat Option aus: kein Push", sent(), [])
    # 11) Vergangenheit → nichts
    await ws(W.ws_create, "hM", event=ev(users=["u1"], start="2026-12-01T15:00:00+01:00", end="2026-12-01T16:00:00+01:00")); await fire()
    check("vergangener Termin: kein Push", sent(), [])
    # 12) Englisch, ganztägig, Ort
    await ws(W.ws_create, "hM", event=ev(users=["u6"], all_day=True, start="2026-12-13", end="2026-12-14", location="Gym")); await fire()
    c = sent()
    check("en ganztägig + Ort", (c[0][1]["title"], c[0][1]["message"]), ("📅 New: Zahnarzt", "Tomorrow (all day)\nFor: Tom\nGym\nAdded by Mama"))
    # 13) Serie: nur ein Vorkommen verschoben → „Geändert“ mit Vorher; unverändert gespeichert → nichts
    wk = ev(users=["u6"], title="Training", start="2026-12-14T17:00:00+01:00", end="2026-12-14T18:00:00+01:00",
            recurrence={"freq": "weekly", "interval": 1, "until": None})
    r = await ws(W.ws_create, "hM", event=wk); sw = r[1]["uid"]; await fire(); sent()
    await ws(W.ws_update, "hM", uid=sw, occurrence="2026-12-21", event={**wk, "recurrence": None,
             "start": "2026-12-21T17:00:00+01:00", "end": "2026-12-21T18:00:00+01:00"}); await fire()
    check("Vorkommen unverändert: kein Push", sent(), [])
    await ws(W.ws_update, "hM", uid=sw, occurrence="2026-12-28", event={**wk, "recurrence": None,
             "start": "2026-12-28T18:00:00+01:00", "end": "2026-12-28T19:00:00+01:00"}); await fire()
    c = sent()
    check("Vorkommen verschoben", c[0][1]["message"] if c else None, "Mon, 28 Dec, 18:00–19:00\nFor: Tom\nBefore: Mon, 28 Dec, 17:00–18:00\nChanged by Mama")
    # 14) Ein defekter Dienst stoppt die anderen nicht
    hass.services.broken.add("mobile_app_papa_iphone")
    await ws(W.ws_create, "hM", event=ev()); await fire()
    check("defekter Dienst: Lena bekommt es trotzdem", [n for n, _ in sent()], ["mobile_app_lena"])
    hass.services.broken.clear()
    # 15) Fehler im Benachrichtiger stört das Speichern nicht
    class Boom:
        def note_create(self, *a): raise RuntimeError("x")
        def note_update(self, *a): raise RuntimeError("x")
    good = rt.changes; rt.changes = Boom()
    r = await ws(W.ws_create, "hM", event=ev(title="Trotzdem gespeichert"))
    check("Fehler beim Vormerken: Termin trotzdem gespeichert", (r[0], any(e["title"] == "Trotzdem gespeichert" for e in data.events.values())), ("ok", True))
    rt.changes = good
    # 16) Beim Entladen: Zeitgeber aufgeräumt, nichts mehr gesendet
    await ws(W.ws_create, "hM", event=ev()); rt.changes.stop()
    check("Entladen: Zeitgeber gestoppt", [t["on"] for t in TIMERS], [False])
    await fire(); check("Entladen: nichts gesendet", sent(), [])
    # 17) Abo-, Import-, Wiederherstellen-Wege lösen nichts aus (nur create/update rufen den Benachrichtiger)
    import inspect
    src = inspect.getsource(W)
    check("nur create/update merken vor", (src.count("_note_change(rt, \"create\""), src.count("_note_change(rt, \"update\"")), (1, 1))

asyncio.run(main())
print("PUSH-BEI-ÄNDERUNG OK" if not ERR else f"FEHLGESCHLAGEN: {ERR}")
