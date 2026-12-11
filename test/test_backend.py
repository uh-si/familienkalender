import os as _os; FK = _os.environ.get("FK_ROOT") or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
import sys, asyncio, types
sys.path.insert(0, FK + "/test/stubs"); sys.path.insert(0, FK + "/custom_components")
import make
from make import DISK, SIG, CMDS, NOW, TZ
from datetime import datetime, timedelta
import familienkalender as fk
from familienkalender import data as D, websocket as W, reminders as R, school as S, calendar as C, config_flow as CF, const
from familienkalender.const import *

class Hass:
    def __init__(self): self.calls = []; self.services = self
    def has_service(self, d, n): return n == "mobile_app_papa"
    async def async_call(self, d, n, data, blocking=False): self.calls.append((d, n, data))
    def async_create_task(self, coro): return asyncio.ensure_future(coro)
    async def async_add_executor_job(self, f, *a): return f(*a)
class User:
    def __init__(self, id, admin=False): self.id, self.is_admin = id, admin
class Conn:
    def __init__(self, user): self.user, self.out, self.subscriptions = user, [], {}
    def send_result(self, i, r=None): self.out.append(("ok", r))
    def send_error(self, i, code, m): self.out.append(("err", code, m))
    def send_message(self, m): self.out.append(("msg", m))

async def main():
    hass = Hass()
    opts = {OPT_STATE: "BY", OPT_SHOW_HOLIDAYS: True, OPT_SHOW_SCHOOL: True, OPT_ASSUMPTION_BY: True,
            OPT_USERS: D.normalize_users([{"id": "u1", "name": "Papa", "active": True, "color": "#1e88e5", "notify": ["notify.mobile_app_papa"]},
                                          {"id": "u2", "name": "Mama", "active": True, "color": "javascript:alert(1)"},
                                          {"id": "u3", "name": "", "active": True}]),
            OPT_PERMISSIONS: {"leser": PERM_READ, "schreiber": PERM_WRITE}, OPT_DEFAULT_PERMISSION: PERM_FULL,
            OPT_DEFAULT_REMINDERS: [30], OPT_ALLDAY_TIME: "08:00"}
    assert opts[OPT_USERS][1]["color"] == "#e53980", "ungültige Farbe muss ersetzt werden"
    assert opts[OPT_USERS][2]["active"] is False, "ohne Namen nicht aktiv"
    data = D.CalendarData(hass, opts); await data.async_load()
    school = S.SchoolHolidays(hass, "BY"); school.items = [{"id": "a", "start": "2026-11-18", "end": "2026-11-18", "name": "Buß- und Bettag"}]
    rem = R.ReminderService(hass, data)
    entry = types.SimpleNamespace(options=opts, state=make.ConfigEntryState.LOADED, runtime_data=fk.Runtime(data, school, rem, None), entry_id="E1")
    hass.config_entries = types.SimpleNamespace(async_entries=lambda d: [entry])

    async def ws(cmd, user, **msg):
        c = Conn(user); msg = {"id": 1, **msg}
        r = cmd(hass, c, msg)
        if asyncio.iscoroutine(r): await r
        return c.out[-1] if c.out else None

    admin, leser, schreiber, neu = User("admin", True), User("leser"), User("schreiber"), User("neu")
    r = await ws(W.ws_config, leser); assert r[1]["permissions"] == {"write": False, "delete": False, "admin": False}, r
    r = await ws(W.ws_config, schreiber); assert r[1]["permissions"]["write"] and not r[1]["permissions"]["delete"]
    r = await ws(W.ws_config, neu); assert r[1]["permissions"]["delete"], "Standard = voll"
    ev = {"title": "Zahnarzt <script>", "users": ["u1", "u2"], "all_day": False, "start": "2026-11-16T15:00:00+01:00",
          "end": "2026-11-16T16:00:00+01:00", "recurrence": None, "reminders": [30], "location": "", "description": ""}
    r = await ws(W.ws_create, leser, event=ev); assert r[0] == "err" and r[1] == "unauthorized", r
    r = await ws(W.ws_create, schreiber, event=ev); assert r[0] == "ok", r; uid = r[1]["uid"]
    r = await ws(W.ws_delete, schreiber, uid=uid); assert r[1] == "unauthorized"
    r = await ws(W.ws_delete_many, schreiber, uids=[uid]); assert r[1] == "unauthorized" and uid in data.events
    r = await ws(W.ws_restore_many, schreiber, events=[{"uid": uid}]); assert r[1] == "unauthorized"
    r = await ws(W.ws_create, admin, event={**ev, "users": ["u9"]}); assert r[0] == "err" and r[1] == "fk_person", r
    wk = {**ev, "title": "Training", "users": ["u2"], "start": "2026-11-02T17:00:00+01:00", "end": "2026-11-02T18:30:00+01:00",
          "recurrence": {"freq": "weekly", "interval": 1, "until": None}}
    r = await ws(W.ws_create, admin, event=wk); wuid = r[1]["uid"]
    r = await ws(W.ws_events, leser, start="2026-10-26", end="2026-12-07"); res = r[1]
    titles = sorted(e["title"] for e in res["events"])
    assert titles.count("Training") == 5 and "Zahnarzt <script>" in titles, titles
    assert any(h["name"] == "Allerheiligen" for h in res["holidays"]) and res["school_holidays"][0]["name"] == "Buß- und Bettag"
    occ = [e for e in res["events"] if e["title"] == "Training"][2]
    r = await ws(W.ws_delete, admin, uid=wuid, occurrence=occ["start"][:10]); assert r[0] == "ok"
    r = await ws(W.ws_events, leser, start="2026-10-26", end="2026-12-07")
    assert sum(e["title"] == "Training" for e in r[1]["events"]) == 4
    # Personen-Kalender (Entität)
    pc = C.PersonCalendar(entry, opts[OPT_USERS][1]); pc._refresh()
    assert pc.event and pc.event.summary == "Zahnarzt <script>", pc.event.summary
    hc = C.HolidayCalendar(entry); evs = await hc.async_get_events(hass, datetime(2026,12,1,tzinfo=TZ), datetime(2027,1,1,tzinfo=TZ))
    assert [e.summary for e in evs] == ["1. Weihnachtsfeiertag", "2. Weihnachtsfeiertag"]
    # Erinnerung 30 Min vorher -> 14:30
    NOW[0] = datetime(2026, 11, 16, 14, 29, 5, tzinfo=TZ); rem._last = NOW[0]
    NOW[0] = datetime(2026, 11, 16, 14, 30, 5, tzinfo=TZ); rem._tick(NOW[0]); await asyncio.sleep(0.01)
    assert len(hass.calls) == 1 and hass.calls[0][1] == "mobile_app_papa", hass.calls
    assert "Heute, 15:00–16:00 Uhr" in hass.calls[0][2]["message"], hass.calls[0][2]
    rem._tick(datetime(2026, 11, 16, 14, 31, 5, tzinfo=TZ)); await asyncio.sleep(0.01); assert len(hass.calls) == 1, "keine Doppel-Erinnerung"
    # Export/Import Rundreise mit Duplikaterkennung
    r = await ws(W.ws_export, leser); ics = r[1]["ics"]; assert r[1]["count"] == 2
    r = await ws(W.ws_import, leser, ics=ics, users=["u1"]); assert r[1] == "unauthorized"
    r = await ws(W.ws_import, schreiber, ics=ics, users=["u1"]); assert r[1]["imported"] == 2, r
    r = await ws(W.ws_import, schreiber, ics=ics, users=["u1"]); assert len(data.events) == 4, "Reimport darf nicht verdoppeln"
    r = await ws(W.ws_import, schreiber, ics="kein kalender", users=["u1"]); assert r[0] == "err"
    # Persistenz + Neustart + beschädigte Daten
    await data.async_flush()
    DISK["familienkalender.termine"]["events"]["kaputt"] = {"title": "", "users": []}
    d2 = D.CalendarData(hass, opts); await d2.async_load()
    assert len(d2.events) == 4 and any(k.startswith("familienkalender.termine.defekt_") for k in DISK), list(DISK)
    # Abo-Ereignis
    c = Conn(admin); W.ws_subscribe(hass, c, {"id": 7}); data.create(ev, None); assert any(o[0] == "msg" for o in c.out)
    # Schulferien-Parser
    p = school._parse({"id": "fae75443-4eb3-4720-9ba2-3dcca3553820", "startDate": "2025-12-22", "endDate": "2026-01-05",
                       "name": [{"language": "DE", "text": "Weihnachtsferien"}]})
    assert p["name"] == "Weihnachtsferien"
    assert school._parse({"id": "<x>", "startDate": "2026-01-01", "endDate": "2026-01-02", "name": []}) is None
    o = data.occurrences(datetime(2026,11,16,tzinfo=TZ), datetime(2026,11,17,tzinfo=TZ))[0]
    NOW[0] = datetime(2026, 11, 16, 9, 0, tzinfo=TZ)
    assert rem._text(o, "hu").startswith("Ma, 15:00–16:00"), rem._text(o, "hu")
    assert rem._text(o, "en").splitlines()[1].startswith("For: "), rem._text(o, "en")
    r = await ws(W.ws_export, leser, lang="hu"); assert "Kinek: " in r[1]["ics"].replace("\r\n ", "")
    r = await ws(W.ws_update, schreiber, uid="gibtsnicht", event=ev); assert r[1] == "fk_gone", r
    # --- 1.3: Haushalt, Einzeländerung, Rückgängig, Geburtstag, Wandtablet, Sicherung
    assert any(u["id"] == "hh" and u["active"] for u in data.users), "Haushalt standardmäßig aktiv"
    r = await ws(W.ws_config, leser); assert any(u["household"] for u in r[1]["users"]) and r[1]["kiosk"]["enabled"] is False
    opts[OPT_KIOSK] = {"leser": True}; r = await ws(W.ws_config, leser); assert r[1]["kiosk"]["enabled"] is True
    r = await ws(W.ws_create, admin, event={**ev, "title": "Müll", "users": ["hh"]}); assert r[0] == "ok", r
    assert data.user_names("hu")["hh"] == "Háztartás"
    r = await ws(W.ws_events, leser, start="2026-11-09", end="2026-11-16")
    occ = [e for e in r[1]["events"] if e["uid"] == wuid][0]
    r = await ws(W.ws_update, schreiber, uid=occ["uid"], occurrence=occ["start"][:10],
                 event={**wk, "start": "2026-11-12T18:00:00+01:00", "end": "2026-11-12T19:00:00+01:00"})
    assert r[0] == "ok" and r[1]["uid"] != occ["uid"], r
    r = await ws(W.ws_events, leser, start="2026-11-09", end="2026-11-16")
    tr = [(e["start"], e["recurrence"]) for e in r[1]["events"] if e["uid"] == wuid or e.get("start") == "2026-11-12T18:00:00+01:00"]
    assert tr == [("2026-11-12T18:00:00+01:00", None)], tr
    # Rückgängig: ganzer Termin und einzelnes Vorkommen
    n_before = len(data.events)
    r = await ws(W.ws_delete, admin, uid=occ["uid"]); snap = r[1]["restore"]; assert len(data.events) == n_before - 1
    r = await ws(W.ws_restore, schreiber, event=snap); assert r[1] == "unauthorized"
    r = await ws(W.ws_restore, admin, event=snap); assert r[0] == "ok" and len(data.events) == n_before
    r = await ws(W.ws_delete, admin, uid=occ["uid"], occurrence="2026-11-23"); snap = r[1]["restore"]
    assert "2026-11-23" in data.events[occ["uid"]]["exdates"]
    await ws(W.ws_restore, admin, event=snap); assert "2026-11-23" not in data.events[occ["uid"]]["exdates"]
    # Geburtstag mit Alter
    r = await ws(W.ws_create, admin, event={**ev, "title": "Oma", "all_day": True, "start": "2026-11-20", "end": "2026-11-21",
                 "recurrence": {"freq": "yearly", "interval": 1, "until": None}, "birth_year": 1946})
    r = await ws(W.ws_events, leser, start="2027-11-15", end="2027-11-22")
    oma = [e for e in r[1]["events"] if e["title"] == "Oma"][0]; assert oma["age"] == 81, oma
    r = await ws(W.ws_create, admin, event={**ev, "birth_year": 3000}); assert r[1] == "fk_birth_year", r
    # Sicherung
    import tempfile, os
    tmp = tempfile.mkdtemp(); hass.config = types.SimpleNamespace(path=lambda *p: os.path.join(tmp, *p))
    from familienkalender.backup import IcsBackup
    b = IcsBackup(hass, data, keep=2)
    assert (await b.async_run()) is not None and (await b.async_run()) is None, "höchstens 1x pro Woche"
    for d in ("2026-10-01", "2026-10-08"): open(os.path.join(tmp, "familienkalender_backup", "ics", f"familienkalender-{d}.ics"), "w").write("x")
    await b.async_run(force=True); assert len(os.listdir(os.path.join(tmp, "familienkalender_backup", "ics"))) == 2
    # --- 1.4: Sprachansagen
    from familienkalender.announce import Announcer, in_quiet_time
    calls = []
    class Svc:
        def has_service(self, d, n): return n in ("alexa_media_kueche", "mobile_app_papa")
        async def async_call(self, d, n, data, blocking=False):
            if d == "tts" and data.get("language") == "hu": raise ValueError("Sprache nicht unterstützt")
            calls.append((d, n, data))
    class States:
        def get(self, e): return object() if e in ("notify.echo_wohnzimmer_announce", "tts.piper") else None
        def async_all(self, dom): return [types.SimpleNamespace(entity_id="tts.piper")] if dom == "tts" else []
    h2 = types.SimpleNamespace(services=Svc(), states=States())
    users = [{"lang": "de", "speak_media": ["media_player.kueche"], "speak_alexa": ["notify.echo_wohnzimmer_announce"]},
             {"lang": "hu", "speak_media": ["media_player.kinderzimmer"], "speak_alexa": ["notify.alexa_media_kueche"]}]
    NOW[0] = datetime(2026, 11, 16, 14, 30, tzinfo=TZ)
    n = await Announcer(h2, {"quiet_start": "21:00", "quiet_end": "07:00"}).async_announce(users, {"de": "Hallo", "hu": "Szia"})
    assert n == 4, (n, calls)
    tts = [c for c in calls if c[0] == "tts"]
    assert tts[0][2]["language"] == "de" and tts[0][2]["entity_id"] == "tts.piper" and "language" not in tts[1][2], tts
    assert ("notify", "send_message", {"entity_id": "notify.echo_wohnzimmer_announce", "message": "Hallo"}) in calls
    assert ("notify", "alexa_media_kueche", {"message": "Szia", "data": {"type": "announce"}}) in calls
    assert in_quiet_time({}, datetime(2026, 11, 16, 22, 0, tzinfo=TZ)) and in_quiet_time({}, datetime(2026, 11, 16, 6, 0, tzinfo=TZ))
    assert not in_quiet_time({}, datetime(2026, 11, 16, 12, 0, tzinfo=TZ))
    NOW[0] = datetime(2026, 11, 16, 23, 0, tzinfo=TZ); calls.clear()
    assert await Announcer(h2, {}).async_announce(users, {"de": "x", "hu": "y"}) == 0 and not calls, "Ruhezeit"
    NOW[0] = datetime(2026, 11, 16, 9, 0, tzinfo=TZ)
    o = [x for x in data.occurrences(datetime(2026,11,16,tzinfo=TZ), datetime(2026,11,17,tzinfo=TZ)) if x.event["title"].startswith("Zahnarzt")][0]
    assert rem._speech(o, "de") == "Erinnerung für Papa und Mama: Zahnarzt <script>, heute um 15:00 Uhr.", rem._speech(o, "de")
    assert rem._speech(o, "hu") == "Emlékeztető, Papa és Mama: Zahnarzt <script>, ma 15 órakor.", rem._speech(o, "hu")
    assert [R._hu_day(n) for n in (1, 2, 11, 12, 18, 20, 21, 22, 23, 31)] == ["1-jén", "2-án", "11-én", "12-én", "18-án", "20-án", "21-én", "22-én", "23-án", "31-én"]
    assert R._hu_time("08:05") == "8 óra 5 perckor"
    o3 = [x for x in data.occurrences(datetime(2027,11,20,tzinfo=TZ), datetime(2027,11,21,tzinfo=TZ)) if x.event["title"] == "Oma"][0]
    assert rem._speech(o3, "hu").startswith("Emlékeztető, Papa és Mama: Oma – 81 éves lesz, november 20-án, szombaton"), rem._speech(o3, "hu")
    assert rem._text(o3, "hu").startswith("nov. 20., szombat (egész nap)"), rem._text(o3, "hu")
    from familienkalender.i18n import tr_name
    assert tr_name("Herbstferien", "hu") == "Őszi szünet" and tr_name("Herbstferien Bayern", "hu") == "Őszi szünet Bayern"
    assert tr_name("Sonderferien", "hu") == "Iskolai szünet" and tr_name("Neujahr", "de") == "Neujahr" and tr_name("Neujahr", "en") == "New Year's Day"
    hass.config.language = "hu"
    hc2 = C.HolidayCalendar(entry); hc2.hass = hass
    evs2 = await hc2.async_get_events(hass, datetime(2026,12,1,tzinfo=TZ), datetime(2027,1,1,tzinfo=TZ))
    assert [e.summary for e in evs2] == ["Karácsony", "Karácsony másnapja"], [e.summary for e in evs2]
    del hass.config.language
    o2 = [x for x in data.occurrences(datetime(2027,11,20,tzinfo=TZ), datetime(2027,11,21,tzinfo=TZ)) if x.event["title"] == "Oma"][0]
    assert rem._speech(o2, "en").startswith("Reminder for Papa and Mama: Oma – turns 81, on Saturday, 20 November"), rem._speech(o2, "en")
    # Kategorie Geburts- & Festtage
from familienkalender.data import normalize_users as _nu
_us = _nu([{"id": "u1", "name": "Papa", "active": True}])
_fe = [u for u in _us if u["id"] == "fe"]
assert len(_us) == 12 and _fe and _fe[0]["active"] and _fe[0]["celebration"] and not _fe[0]["household"], _fe
assert _nu([{"id": "fe", "active": False, "color": "#123456"}])[-1]["active"] is False
print("BACKEND-TESTS OK")
asyncio.run(main())
