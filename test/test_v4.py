"""Version 4: Countdown-Termine, Packliste (Mitbringen je Wochentag) und Brücke zu HA Chat."""
import os as _os; FK = _os.environ.get("FK_ROOT") or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
import sys, asyncio, types, logging, copy
sys.path.insert(0, FK + "/test/stubs"); sys.path.insert(0, FK + "/custom_components")
import make
from make import NOW, TZ, DISK
from datetime import date, datetime, timedelta
logging.basicConfig(level=logging.CRITICAL)

TIMERS = []
def call_later(hass, delay, action):
    t = {"delay": delay, "action": action, "on": True}
    TIMERS.append(t)
    def cancel(): t["on"] = False
    return cancel
sys.modules["homeassistant.helpers.event"].async_call_later = call_later

import familienkalender as fk
from familienkalender import data as D, websocket as W, timetable as TT, reminders as R, notify_changes as N, chat as C
from familienkalender.model import clean_event
from familienkalender.const import *

ERR = []
def check(name, got, want):
    if got != want:
        ERR.append(name); print(f"FEHLER {name}\n   bekommen: {got!r}\n   erwartet: {want!r}")
    else:
        print("OK  " + name)

class Services:
    def __init__(self): self.calls, self.chat, self.broken = [], True, False
    def async_services_for_domain(self, d): return {"mobile_app_papa": 1, "mobile_app_mama": 1, "send_message": 1} if d == "notify" else {}
    def has_service(self, d, n):
        if d == "ha_chat": return self.chat and n == "send_message"
        return d == "notify" and n.startswith("mobile_app_")
    async def async_call(self, d, n, data, blocking=False):
        if d == "ha_chat" and self.broken: raise RuntimeError("Chat kaputt")
        self.calls.append((d, n, copy.deepcopy(data)))
class States:
    def __init__(self): self.s = {"person.papa": types.SimpleNamespace(attributes={"user_id": "hP"}),
                                  "person.mama": types.SimpleNamespace(attributes={"user_id": "hM"})}
    def get(self, e): return self.s.get(e)
    def async_all(self, d=None): return []
class Auth:
    USERS = {"hM": "Mama", "hP": "Papa", "hT": "Wandtablet"}
    async def async_get_user(self, uid):
        return types.SimpleNamespace(name=self.USERS[uid]) if uid in self.USERS else None
class Hass:
    def __init__(self):
        self.services, self.states, self.auth, self.tasks = Services(), States(), Auth(), []
        self.config = types.SimpleNamespace(language="de", components={"ha_chat"})
    def async_create_task(self, coro): t = asyncio.ensure_future(coro); self.tasks.append(t); return t
    async def async_add_executor_job(self, f, *a): return f(*a)
class User:
    def __init__(self, id, admin=True): self.id, self.is_admin = id, admin
class Conn:
    def __init__(self, user): self.user, self.out, self.subscriptions = user, [], {}
    def send_result(self, i, r=None): self.out.append(("ok", r))
    def send_error(self, i, code, m): self.out.append(("err", code, m))

def calls(hass, domain=None):
    out = [c for c in hass.services.calls if domain is None or c[0] == domain]
    hass.services.calls.clear(); return out

async def main():
    NOW[0] = datetime(2027, 1, 11, 10, 0, tzinfo=TZ)
    hass = Hass()
    users = D.normalize_users([
        {"id": "u1", "name": "Papa", "active": True, "notify": ["notify.mobile_app_papa"], "chat": "person.papa"},
        {"id": "u2", "name": "Mama", "active": True, "notify": ["notify.mobile_app_mama"], "chat": "person.mama", "chat_only": True},
        {"id": "u3", "name": "Lena", "active": True, "lang": "en"},
        {"id": "u4", "name": "Max", "active": True, "notify": ["notify.mobile_app_max"], "chat": "licht.kueche", "chat_only": True},
    ])
    check("Personen: HA-Chat-Felder", [(u["chat"], u["chat_only"]) for u in users[:4]],
          [("person.papa", False), ("person.mama", True), ("", False), ("", False)])
    check("alte Daten ohne Chat-Felder", [(u["chat"], u["chat_only"]) for u in D.normalize_users([{"id": "u1", "name": "X", "active": True}])[:1]], [("", False)])
    opts = {OPT_STATE: "BY", OPT_SHOW_HOLIDAYS: True, OPT_SHOW_SCHOOL: False, OPT_USERS: users, OPT_DEFAULT_PERMISSION: PERM_FULL,
            OPT_ALLDAY_TIME: "08:00"}
    data = D.CalendarData(hass, opts); await data.async_load()
    tt = TT.Timetable(hass); await tt.async_load()
    rem = R.ReminderService(hass, data)
    rt = fk.Runtime(data, None, rem, None, tt)
    rt.changes = N.ChangeNotifier(hass, data)
    entry = types.SimpleNamespace(options=opts, state=make.ConfigEntryState.LOADED, runtime_data=rt, entry_id="E1")
    hass.config_entries = types.SimpleNamespace(async_entries=lambda d=None: [] if d == "mobile_app" else [entry])

    async def ws(cmd, user="hT", **msg):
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

    r = await ws(W.ws_config)
    check("config: HA Chat verfügbar", r[1]["chat"], True)
    check("config: Chat je Person", [u["chat"] for u in r[1]["users"][:4]], [True, True, False, False])
    hass.services.chat = False
    r = await ws(W.ws_config)
    check("config ohne HA Chat", (r[1]["chat"], [u["chat"] for u in r[1]["users"][:2]]), (False, [False, False]))
    check("ohne HA Chat: Push trotz „nur Chat“", C.push_services(hass, users[1]), ["notify.mobile_app_mama"])
    hass.services.chat = True
    check("mit HA Chat: „nur Chat“ ohne Push", C.push_services(hass, users[1]), [])

    # ---------- Countdown
    ev = lambda **k: {"title": "Urlaub", "users": ["u1", "u3"], "all_day": True, "start": "2027-02-06", "end": "2027-02-14",
                      "recurrence": None, "reminders": [], "location": "", "description": "", **k}
    r = await ws(W.ws_create, event=ev(countdown=True)); uid = r[1]["uid"]
    check("Countdown gespeichert", data.events[uid]["countdown"], True)
    r = await ws(W.ws_events, start="2027-02-01", end="2027-02-10")
    check("Countdown in der Antwort", [e["countdown"] for e in r[1]["events"] if e["uid"] == uid], [True])
    await ws(W.ws_update, uid=uid, event=ev(title="Skiurlaub"))
    check("Änderung ohne Feld behält Countdown", (data.events[uid]["title"], data.events[uid]["countdown"]), ("Skiurlaub", True))
    await ws(W.ws_update, uid=uid, event=ev(countdown=False))
    check("Countdown ausschalten", data.events[uid]["countdown"], False)
    r = await ws(W.ws_create, event=ev(title="Normal")); uid2 = r[1]["uid"]
    check("Standard: kein Countdown", data.events[uid2]["countdown"], False)
    src = open(W.__file__, encoding="utf-8").read()
    check("Schema: Countdown nur als bool, ohne Standardwert", 'vol.Optional("countdown"): bool,' in src, True)
    ser = ev(title="Training", countdown=True, all_day=False, start="2027-01-12T17:00:00+01:00", end="2027-01-12T18:00:00+01:00",
             recurrence={"freq": "weekly", "interval": 1, "until": None})
    r = await ws(W.ws_create, event=ser); suid = r[1]["uid"]
    r = await ws(W.ws_update, uid=suid, occurrence="2027-01-19", event={k: v for k, v in ser.items() if k != "countdown"} | {"recurrence": None, "start": "2027-01-19T18:00:00+01:00", "end": "2027-01-19T19:00:00+01:00"})
    check("Einzeltermin einer Serie erbt Countdown", data.events[r[1]["uid"]]["countdown"], True)
    check("Laden aus dem Speicher behält Countdown", clean_event(data.events[suid], data.user_ids, data.tz)["countdown"], True)
    check("alte Termine ohne Feld", clean_event({k: v for k, v in data.events[uid2].items() if k != "countdown"}, data.user_ids, data.tz)["countdown"], False)

    # ---------- Packliste
    r = await ws(W.ws_tt_subjects_save, subjects=[{"name": "Mathe", "color": "#1e88e5"}, {"name": "Sport", "color": "#43a047", "note": "Sportzeug"},
                                               {"name": "Musik", "color": "#8e24aa", "note": "Flöte"}, {"name": "Kunst", "color": "#fb8c00", "note": "Malkasten"}])
    M, S, Mu, K = (x["id"] for x in r[1]["subjects"])
    periods = [{"start": a, "end": b} for a, b in TT.DEFAULT_PERIODS[:6]]
    plan = {"user": "u3", "days": 5, "periods": periods, "ab": False,
            "lessons": {"A": {"0-0": {"s": M}, "0-1": {"s": S}, "0-2": {"s": S}, "1-0": {"s": Mu}, "1-1": {"s": M}, "4-0": {"s": M}}},
            "notify": ["u1", "u2", "u3", "u4"],
            "bring": {"0": "  Bücherei-Bücher ", "4": "Obst für die Klasse", "5": "Samstag?", "x": "kaputt", "2": "   ", "1": "L" * 300}}
    r = await ws(W.ws_tt_plan_save, plan=plan); p = r[1]["plan"]
    check("Mitbringen: bereinigt", p["bring"], {"0": "Bücherei-Bücher", "4": "Obst für die Klasse", "1": "L" * 120})
    r = await ws(W.ws_tt_plan_save, plan={**plan, "id": p["id"], "bring": ["kein", "dict"]})
    check("Mitbringen: falscher Typ", r[1]["plan"]["bring"], {})
    r = await ws(W.ws_tt_plan_save, plan={**plan, "id": p["id"]}); p = r[1]["plan"]
    check("Packliste Montag", tt.pack_items(p, date(2027, 1, 11)), ["Sport: Sportzeug", "Bücherei-Bücher"])
    check("Packliste Dienstag", tt.pack_items(p, date(2027, 1, 12)), ["Musik: Flöte", "L" * 120])
    check("Packliste Mittwoch (kein Unterricht)", tt.pack_items(p, date(2027, 1, 13)), [])
    check("Packliste Freitag", tt.pack_items(p, date(2027, 1, 15)), ["Obst für die Klasse"])
    await ws(W.ws_tt_change, plan=p["id"], date="2027-01-18", p=1, change={"kind": "cancel"})
    check("eine Sportstunde fällt aus → Sport bleibt", tt.pack_items(p, date(2027, 1, 18)), ["Sport: Sportzeug", "Bücherei-Bücher"])
    await ws(W.ws_tt_change, plan=p["id"], date="2027-01-18", p=2, change={"kind": "cancel"})
    check("beide Sportstunden fallen aus", tt.pack_items(p, date(2027, 1, 18)), ["Bücherei-Bücher"])
    await ws(W.ws_tt_change, plan=p["id"], date="2027-01-18", p=0, change={"kind": "sub", "s": K})
    check("Vertretung Kunst", tt.pack_items(p, date(2027, 1, 18)), ["Kunst: Malkasten", "Bücherei-Bücher"])
    for i in range(3):
        await ws(W.ws_tt_change, plan=p["id"], date="2027-01-25", p=i, change={"kind": "cancel"})
    check("alles fällt aus → nichts mitbringen", tt.pack_items(p, date(2027, 1, 25)), [])
    title, text = tt.evening_message(p, date(2027, 1, 11), "Lena", "de")
    check("Abend-Nachricht mit Packliste", (title, text), ("🎒 Morgen (Mo): Lena", "Schule 08:00–10:40 Uhr\nSport: Sportzeug\nBücherei-Bücher"))

    # ---------- Abend-Hinweis: Push und HA Chat
    NOW[0] = datetime(2027, 1, 10, 19, 0, tzinfo=TZ)
    n = await tt.async_send_evening(lambda d: False, data.users)
    c = calls(hass)
    check("Abend: HA Chat an Papa und Mama", sorted(x[2]["user"] for x in c if x[0] == "ha_chat"), ["person.mama", "person.papa"])
    check("Abend: Push an Papa und Max (nicht Mama)", sorted(x[1] for x in c if x[0] == "notify"), ["mobile_app_max", "mobile_app_papa"])
    check("Abend: Anzahl", n, 4)
    chat = next(x[2] for x in c if x[0] == "ha_chat")
    check("Chat-Nachricht: Titel und Text", (chat["title"], chat["message"].split("\n")[0], "Bücherei-Bücher" in chat["message"]),
          ("🎒 Morgen (Mo): Lena", "🎒 Morgen (Mo): Lena", True))
    hass.services.broken = True
    n = await tt.async_send_evening(lambda d: False, data.users)
    c = calls(hass)
    check("Chat kaputt: Push geht trotzdem", (n, sorted(x[1] for x in c if x[0] == "notify")), (2, ["mobile_app_max", "mobile_app_papa"]))
    hass.services.broken = False
    check("Ferien: nichts", (await tt.async_send_evening(lambda d: True, data.users), calls(hass)), (0, []))

    # ---------- Erinnerungen
    NOW[0] = datetime(2027, 1, 11, 10, 0, tzinfo=TZ)
    r = await ws(W.ws_create, event=ev(title="Zahnarzt", users=["u1", "u2", "u4"], all_day=False, start="2027-01-12T15:00:00+01:00",
                                       end="2027-01-12T16:00:00+01:00", reminders=[30], location="Dr. Weber"))
    zid = r[1]["uid"]; calls(hass)
    s, e = data.range_from_dates("2027-01-12", "2027-01-13")
    o = next(x for x in data.occurrences(s, e) if x.event["uid"] == zid)
    await rem._send(o, 30)
    c = calls(hass)
    check("Erinnerung: Chat an Papa und Mama", sorted(x[2]["user"] for x in c if x[0] == "ha_chat"), ["person.mama", "person.papa"])
    check("Erinnerung: Push an Papa und Max", sorted(x[1] for x in c if x[0] == "notify"), ["mobile_app_max", "mobile_app_papa"])
    chat = next(x[2] for x in c if x[0] == "ha_chat")
    check("Erinnerung: Chat-Text", (chat["title"], chat["message"].startswith("📅 Zahnarzt\n"), "Dr. Weber" in chat["message"]), ("📅 Zahnarzt", True, True))
    push = next(x[2] for x in c if x[0] == "notify")
    check("Erinnerung: Push unverändert", (push["title"], push["data"]["tag"].startswith("familienkalender-")), ("📅 Zahnarzt", True))
    hass.services.chat = False
    await rem._send(o, 30)
    c = calls(hass)
    check("ohne HA Chat: normale Push an alle drei", sorted(x[1] for x in c), ["mobile_app_mama", "mobile_app_max", "mobile_app_papa"])
    hass.services.chat = True

    # ---------- Änderungen
    calls(hass); TIMERS.clear()
    await ws(W.ws_create, user="hT", event=ev(title="Elternabend", users=["u1", "u2", "u4"]))
    await fire(); c = calls(hass)
    check("Änderung: Chat an Papa und Mama", sorted(x[2]["user"] for x in c if x[0] == "ha_chat"), ["person.mama", "person.papa"])
    check("Änderung: Push an Papa und Max", sorted(x[1] for x in c if x[0] == "notify"), ["mobile_app_max", "mobile_app_papa"])
    chat = next(x[2] for x in c if x[0] == "ha_chat")
    check("Änderung: Chat-Titel", chat["title"], "📅 Neu: Elternabend")
    await ws(W.ws_create, user="hM", event=ev(title="Kino", users=["u1", "u2"]))
    await fire(); c = calls(hass)
    check("Mama trägt ein → Mama bekommt keinen Chat", [x[2]["user"] for x in c if x[0] == "ha_chat"], ["person.papa"])

    # ---------- Termin in HA Chat teilen
    r = await ws(W.ws_chat_share, uid=zid, day="2027-01-12")
    c = calls(hass)
    check("Teilen: Antwort", r, ("ok", {"ok": True}))
    check("Teilen: an Home (ohne Empfänger)", [("user" in x[2], x[2]["title"]) for x in c], [(False, "📅 Zahnarzt")])
    check("Teilen: Text", c[0][2]["message"].split("\n")[1:], ["Morgen, 15:00–16:00 Uhr", "Für: Papa, Mama, Max", "Dr. Weber"])
    r = await ws(W.ws_chat_share, uid=zid, day="2027-01-13")
    check("Teilen: falscher Tag", r[:2], ("err", "fk_gone"))
    r = await ws(W.ws_chat_share, uid="gibtsnicht", day="2027-01-12")
    check("Teilen: unbekannter Termin", r[:2], ("err", "fk_gone"))
    r = await ws(W.ws_chat_share, uid=zid, day="2027-13-45")
    check("Teilen: ungültiges Datum", r[:2], ("err", "fk_date"))
    hass.services.chat = False
    r = await ws(W.ws_chat_share, uid=zid, day="2027-01-12")
    check("Teilen ohne HA Chat", r[:2], ("err", "fk_chat"))
    hass.services.chat = True; hass.services.broken = True
    r = await ws(W.ws_chat_share, uid=zid, day="2027-01-12")
    check("Teilen: Chat-Fehler", r[:2], ("err", "fk_chat"))
    hass.services.broken = False
    hass.config.language = "fr"
    await ws(W.ws_chat_share, uid=zid, day="2027-01-12"); c = calls(hass)
    check("Teilen: Sprache von Home Assistant", c[0][2]["message"].split("\n")[2], "Pour\u00a0: Papa, Mama, Max")
    hass.config.language = "pt-BR"
    await ws(W.ws_chat_share, uid=zid, day="2027-01-12"); c = calls(hass)
    check("Teilen: unbekannte Sprache → Englisch", c[0][2]["message"].split("\n")[2], "For: Papa, Mama, Max")
    r = await ws(W.ws_create, event=ev(title="Oma", users=["fe"], recurrence={"freq": "yearly", "interval": 1, "until": None},
                                       start="1950-01-14", end="1950-01-15", birth_year=1950, description="Kuchen mitbringen"))
    hass.config.language = "de"
    await ws(W.ws_chat_share, uid=r[1]["uid"], day="2027-01-14"); c = calls(hass)
    check("Teilen: Geburtstag mit Alter und Notiz", (c[0][2]["title"], c[0][2]["message"].endswith("Kuchen mitbringen")), ("📅 Oma (77)", True))

    # ---------- Einstellungen: Person
    from familienkalender import config_flow as CF
    fl = CF.FamilienkalenderOptionsFlow()
    fl.hass = hass; fl.config_entry = entry
    fl.async_show_form = lambda **k: {"type": "form", **k}
    fl.async_create_entry = lambda data: {"type": "create", "data": data}
    fl._slot = "u3"
    r = await fl.async_step_person()
    check("Einstellungen: HA-Chat-Felder sichtbar", [k for k in r["data_schema"].a[0] if k in ("chat", "chat_only")], ["chat", "chat_only"])
    base = {"name": "Lena", "color": [142, 36, 170], "active": True, "notify": [], "lang": "en", "notify_changes": True, "speak_media": [], "speak_alexa": []}
    r = await fl.async_step_person({**base, "chat": "person.mama", "chat_only": True})
    u3 = next(u for u in r["data"][OPT_USERS] if u["id"] == "u3")
    check("Einstellungen: gespeichert", (u3["chat"], u3["chat_only"]), ("person.mama", True))
    r = await fl.async_step_person({**base, "chat_only": True})
    u3 = next(u for u in r["data"][OPT_USERS] if u["id"] == "u3")
    check("Einstellungen: Chat geleert → „nur Chat“ aus", (u3["chat"], u3["chat_only"]), ("", False))
    entry.options = {**opts, OPT_USERS: D.normalize_users([{**u, "chat": "person.papa"} if u["id"] == "u3" else u for u in users])}
    hass.config.components = set()
    r = await fl.async_step_person()
    check("ohne HA Chat: Felder ausgeblendet", [k for k in r["data_schema"].a[0] if k in ("chat", "chat_only")], [])
    r = await fl.async_step_person(base)
    u3 = next(u for u in r["data"][OPT_USERS] if u["id"] == "u3")
    check("ohne HA Chat: Einstellung bleibt erhalten", u3["chat"], "person.papa")
    tr = {l: __import__("json").load(open(f"{FK}/custom_components/familienkalender/translations/{l}.json", encoding="utf-8")) for l in ("de", "en", "hu", "es", "fr", "it")}
    check("Übersetzungen der neuen Felder", all(all(k in t["options"]["step"]["person"]["data"] and k in t["options"]["step"]["person"]["data_description"]
                                                     for k in ("chat", "chat_only")) for t in tr.values()), True)

    print("V4-TEST", "OK" if not ERR else f"FEHLGESCHLAGEN {ERR}")
    sys.exit(1 if ERR else 0)

asyncio.run(main())
