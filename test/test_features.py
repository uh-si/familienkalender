"""2.3.0: Kalender-Abos, Sensoren, Sprachfragen (Assist)."""
import os as _os; FK = _os.environ.get("FK_ROOT") or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
import sys, asyncio, types
sys.path.insert(0, FK + "/test/stubs"); sys.path.insert(0, FK + "/custom_components")
import make
from make import DISK, SIG, NOW, TZ, TRIGGERS
from datetime import date, datetime, timedelta
import familienkalender as fk
from familienkalender import data as D, websocket as W, timetable as TT, school as S, reminders as R
from familienkalender import subs as SU, sensor as SE, assist as A, query as Q, nlp as N
from familienkalender.const import *

FAILS = []
def check(name, got, want):
    ok = got == want
    print(("OK  " if ok else "FEHLER ") + name + ("" if ok else f"\n     bekommen: {got!r}\n     erwartet: {want!r}"))
    if not ok: FAILS.append(name)
def has(name, text, *parts):
    ok = all(p in text for p in parts)
    print(("OK  " if ok else "FEHLER ") + name + ("" if ok else f"\n     Text: {text!r}\n     fehlt: {[p for p in parts if p not in text]}"))
    if not ok: FAILS.append(name)

ICS = """BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
UID:rest-1
SUMMARY:Restmüll
DTSTART;VALUE=DATE:20261118
DTEND;VALUE=DATE:20261119
END:VEVENT
BEGIN:VEVENT
UID:papier
SUMMARY:Papier
DTSTART;VALUE=DATE:20261103
RRULE:FREQ=WEEKLY;INTERVAL=4
EXDATE;VALUE=DATE:20261201
END:VEVENT
BEGIN:VEVENT
UID:sitzung
SUMMARY:Vereinssitzung
DTSTART;TZID=Europe/Berlin:20260113T193000
DTEND;TZID=Europe/Berlin:20260113T213000
RRULE:FREQ=MONTHLY;BYDAY=2TU
LOCATION:Vereinsheim
END:VEVENT
BEGIN:VEVENT
UID:sitzung
RECURRENCE-ID;TZID=Europe/Berlin:20261208T193000
SUMMARY:Vereinssitzung (Weihnachtsfeier)
DTSTART;TZID=Europe/Berlin:20261208T180000
DTEND;TZID=Europe/Berlin:20261208T230000
END:VEVENT
BEGIN:VEVENT
UID:abgesagt
SUMMARY:Abgesagt
STATUS:CANCELLED
DTSTART:20261120T100000Z
END:VEVENT
BEGIN:VEVENT
UID:ferien
SUMMARY:Schulfest
DTSTART:20261127T140000Z
DURATION:PT3H
END:VEVENT
BEGIN:VEVENT
UID:alt
SUMMARY:Uralt
DTSTART;VALUE=DATE:20200101
END:VEVENT
END:VCALENDAR
"""


class Hass:
    def __init__(self):
        self.calls = []; self.services = self
        self.config = types.SimpleNamespace(language="de", time_zone="Europe/Berlin")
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


async def main():
    NOW[0] = datetime(2026, 11, 16, 10, 0, tzinfo=TZ)
    hass = Hass()
    sub = {"id": "m1", "name": "Müllabfuhr", "url": "webcal://abfall.example/kalender.ics", "user": "hh", "hours": 6,
           "reminders": [1440], "active": True}
    check("webcal → https", SU.normalize_url(sub["url"]), "https://abfall.example/kalender.ics")
    try:
        SU.normalize_url("ftp://x"); check("ftp abgelehnt", False, True)
    except SU.SubError as e:
        check("ftp abgelehnt", e.code, "abo_url")
    users = D.normalize_users([
        {"id": "u1", "name": "Papa", "active": True, "notify": ["notify.mobile_app_papa"], "lang": "de"},
        {"id": "u2", "name": "Mama", "active": True},
        {"id": "u3", "name": "Lena", "active": True}, {"id": "u4", "name": "Max", "active": True}])
    norm = SU.normalize_subs([sub, {"id": "BAD!", "url": "https://x"}, {**sub, "id": "m2", "user": "u99", "hours": 5}], {u["id"] for u in users})
    check("Abos geprüft", [(s["id"], s["user"], s["hours"]) for s in norm], [("m1", "hh", 6), ("m2", "hh", 6)])

    # ---------- Auflösen
    evs = SU.expand_feed(ICS, TZ, norm[0], date(2026, 11, 16))
    by = {}
    for e in evs: by.setdefault(e["title"], []).append(e["start"])
    check("Restmüll einmalig", by.get("Restmüll"), ["2026-11-18"])
    check("Papier alle 4 Wochen ohne 1.12.", [x for x in by["Papier"] if x < "2027-01-01"], ["2026-11-03", "2026-12-29"])
    sitz = [x[:10] for x in by["Vereinssitzung"] if "2026-10-01" < x < "2027-03-01"]
    check("Vereinssitzung jeden 2. Dienstag, Dezember verlegt", sitz, ["2026-11-10", "2027-01-12", "2027-02-09"])
    check("Weihnachtsfeier als Einzeltermin", by.get("Vereinssitzung (Weihnachtsfeier)"), ["2026-12-08T18:00:00+01:00"])
    check("Abgesagt fehlt, Uralt außerhalb", ("Abgesagt" in by, "Uralt" in by), (False, False))
    check("Dauer aus DURATION (UTC → lokal)", [e["end"] for e in evs if e["title"] == "Schulfest"], ["2026-11-27T18:00:00+01:00"])
    check("Abo-Kennung", (evs[0]["sub"], evs[0]["users"], evs[0]["reminders"]), ("m1", ["hh"], [1440]))
    check("stabile IDs", [e["uid"] for e in evs] == [e["uid"] for e in SU.expand_feed(ICS, TZ, norm[0], date(2026, 11, 16))], True)

    # ---------- Laden, Zwischenspeicher, Fehlerfall
    opts = {OPT_STATE: "BY", OPT_SHOW_HOLIDAYS: True, OPT_SHOW_SCHOOL: True, OPT_ASSUMPTION_BY: True, OPT_USERS: users,
            OPT_DEFAULT_PERMISSION: PERM_FULL, OPT_ALLDAY_TIME: "18:00", OPT_SUBS: norm[:1]}
    data = D.CalendarData(hass, opts); await data.async_load()
    school = S.SchoolHolidays(hass, "BY"); school.items = [{"id": "w", "start": "2026-12-23", "end": "2027-01-05", "name": "Weihnachtsferien"}]
    tt = TT.Timetable(hass); await tt.async_load()
    subs = SU.Subscriptions(hass, data, norm[:1]); await subs.async_load()
    rem = R.ReminderService(hass, data)
    entry = types.SimpleNamespace(options=opts, state=make.ConfigEntryState.LOADED, entry_id="E1",
                                  runtime_data=fk.Runtime(data, school, rem, None, tt, subs))
    hass.config_entries = types.SimpleNamespace(async_entries=lambda d: [entry])
    feed = {"text": ICS, "err": None}
    async def fake_fetch(h, url):
        if feed["err"]: raise SU.SubError("x", feed["err"])
        return feed["text"]
    SU.async_fetch = fake_fetch
    seen = []; make.SIG.setdefault(SIGNAL_CHANGED, []).append(lambda p: seen.append(p))
    changed = await subs.async_refresh()
    check("Abruf ändert Termine", (changed, len(data.extra) == len(evs), bool(seen)), (True, True, True))
    check("im Speicher", len(DISK["familienkalender.abos"]["cache"]["m1"]["events"]), len(evs))

    async def ws(cmd, user="admin", **msg):
        c = Conn(User(user, user == "admin")); r = cmd(hass, c, {"id": 1, **msg})
        if asyncio.iscoroutine(r): await r
        return c.out[-1]
    r = await ws(W.ws_events, start="2026-11-16", end="2026-11-23")
    rm = [e for e in r[1]["events"] if e["title"] == "Restmüll"]
    check("Karte bekommt Abo-Termin", (len(rm), rm[0].get("sub"), rm[0].get("sub_name")), (1, "m1", "Müllabfuhr"))
    r = await ws(W.ws_update, uid=rm[0]["uid"], event={"title": "x", "users": ["hh"], "all_day": True, "start": "2026-11-18", "end": "2026-11-19"})
    check("Abo-Termin nicht änderbar", r[:2], ("err", "fk_readonly"))
    r = await ws(W.ws_delete, uid=rm[0]["uid"]); check("Abo-Termin nicht löschbar", r[:2], ("err", "fk_readonly"))
    r = await ws(W.ws_export); check("Export ohne Abo-Termine", r[1]["count"], 0)

    # ---------- Mehrere Termine auf einmal löschen („Alle Treffer löschen“)
    mk = lambda t, d, rec=None: data.create({"title": t, "users": ["hh"], "all_day": True, "start": d, "end": d[:8] + f"{int(d[8:]) + 1:02d}",
                                            **({"recurrence": rec} if rec else {})}, None)["uid"]
    m1, m2, m3 = mk("Abholung Müll", "2026-11-03"), mk("Abholung Müll", "2026-11-17"), mk("Abholung Müll", "2026-12-01")
    ser = mk("Abholung Müll", "2026-11-05", {"freq": "weekly", "interval": 2})
    keep = mk("Arzt", "2026-11-10")
    n0, v0 = len(data.events), data.version
    r = await ws(W.ws_delete_many, uids=[m1, m2, m3, ser, m1, rm[0]["uid"], "f" * 32])
    check("Mehrfach löschen: Ergebnis", (r[0], r[1]["deleted"], r[1]["skipped"]), ("ok", 4, 2))
    check("Mehrfach löschen: nur die Treffer weg", (len(data.events), keep in data.events, ser in data.events), (n0 - 4, True, False))
    check("Mehrfach löschen: einmal gespeichert", data.version, v0 + 1)
    check("Abo-Termine bleiben", len(data.extra) == len(evs), True)
    snaps = r[1]["restore"]
    r = await ws(W.ws_restore_many, events=[*snaps[:2], {"uid": "kaputt"}])
    check("Rückgängig mit kaputten Daten: nichts halb", (r[:2], len(data.events)), (("err", "fk_invalid"), n0 - 4))
    r = await ws(W.ws_restore_many, events=snaps)
    check("Rückgängig: alle wieder da", (r[0], r[1]["restored"], len(data.events), data.events[ser].get("recurrence", {}).get("freq")), ("ok", 4, n0, "weekly"))
    for u in (m1, m2, m3, ser, keep):
        data.events.pop(u, None)

    # Fehler beim nächsten Abruf → alte Termine bleiben
    subs.cache["m1"]["fetched"] = "2026-01-01T00:00:00+00:00"
    feed["err"] = "abo_fetch"
    await subs.async_refresh()
    st = subs.status()[0]
    check("Fehler gemeldet, Termine bleiben", (st["ok"], st["error"], st["count"] == len(evs), len(data.extra) == len(evs)), (False, "abo_fetch", True, True))
    # Neustart: aus dem Zwischenspeicher
    data2 = D.CalendarData(hass, opts); subs2 = SU.Subscriptions(hass, data2, norm[:1]); await subs2.async_load()
    check("nach Neustart aus Zwischenspeicher", len(data2.extra), len(evs))
    # Abo aus → keine Termine
    subs3 = SU.Subscriptions(hass, D.CalendarData(hass, opts), [{**norm[0], "active": False}]); await subs3.async_load()
    check("inaktives Abo zeigt nichts", len(subs3.data.extra), 0)

    # Erinnerung „1 Tag vorher“ um 18:00 (Uhrzeit ganztägig) für den Haushalt → niemand mit Push … für Papa umhängen
    subs.subs[0]["user"] = "u1"; subs._apply()
    NOW[0] = datetime(2026, 11, 17, 17, 59, 30, tzinfo=TZ); rem._last = NOW[0]
    NOW[0] = datetime(2026, 11, 17, 18, 0, 5, tzinfo=TZ); rem._tick(NOW[0]); await asyncio.sleep(0.01)
    check("Erinnerung für Abo-Termin", [c[2]["title"] for c in hass.calls], ["📅 Restmüll"])
    subs.subs[0]["user"] = "hh"; subs._apply()

    # ---------- Eigene Termine + Stundenplan für Sensoren und Assist
    NOW[0] = datetime(2026, 11, 16, 10, 0, tzinfo=TZ)
    mk = lambda **k: data.create({"recurrence": None, "reminders": [], "location": "", "description": "", **k}, "admin")
    mk(title="Zahnarzt", users=["u3"], all_day=False, start="2026-11-16T15:00:00+01:00", end="2026-11-16T16:00:00+01:00")
    mk(title="Elternabend", users=["u1", "u2"], all_day=False, start="2026-11-24T19:30:00+01:00", end="2026-11-24T21:00:00+01:00")
    mk(title="Volleyball", users=["u3"], all_day=False, start="2026-11-17T17:00:00+01:00", end="2026-11-17T18:30:00+01:00")
    mk(title="Oma Geburtstag", users=["fe"], all_day=True, start="2026-03-12", end="2026-03-13",
       recurrence={"freq": "yearly", "interval": 1, "until": None}, birth_year=1946)
    mk(title="Lena Geburtstag", users=["fe"], all_day=True, start="2026-12-05", end="2026-12-06",
       recurrence={"freq": "yearly", "interval": 1, "until": None}, birth_year=2014)
    tt.save_subjects([{"id": "ma", "name": "Mathematik"}, {"id": "de", "name": "Deutsch"}, {"id": "sp", "name": "Sport"}])
    plan = tt.save_plan({"user": "u3", "days": 5, "periods": [{"start": "08:00", "end": "08:45"}, {"start": "08:50", "end": "09:35"},
                         {"start": "09:55", "end": "10:40"}, {"start": "10:45", "end": "11:30"}, {"start": "11:45", "end": "12:30"}],
                         "lessons": {"A": {"0-0": {"s": "ma"}, "0-1": {"s": "ma"}, "0-2": {"s": "de"}, "1-1": {"s": "de"},
                                           "1-2": {"s": "sp"}, "1-3": {"s": "sp"}, "1-4": {"s": "ma"}, "2-0": {"s": "de"}}}},
                        {u["id"] for u in users})
    tt.set_change(plan["id"], "2026-11-17", 4, {"kind": "cancel"})

    # ---------- Sensoren
    hub = SE.Hub(hass, entry); entry.runtime_data.hub = hub
    hub.refresh(force=True)
    names = data.user_names("de")
    nl = SE.NextEventSensor(hub, "u3", names)
    check("Sensor Lena nächster Termin", (nl.native_value.isoformat(), nl.extra_state_attributes["title"]), ("2026-11-16T15:00:00+01:00", "Zahnarzt"))
    check("Name-Platzhalter", nl._attr_translation_placeholders, {"person": "Lena"})
    nh = SE.NextEventSensor(hub, "hh", names)
    check("Haushalt: nächster Abo-Termin", (nh.extra_state_attributes["title"], nh.extra_state_attributes["subscription"], nh._attr_translation_placeholders["person"]),
          ("Restmüll", "Müllabfuhr", "Haushalt"))
    nf = SE.NextEventSensor(hub, "fe", names)
    check("Geburtstage: nächster", nf.extra_state_attributes["title"], "Lena Geburtstag")
    today, tomorrow = SE.DaySensor(hub, 0), SE.DaySensor(hub, 1)
    check("Termine heute/morgen", (today.native_value, tomorrow.native_value,
                                   [e["title"] for e in tomorrow.extra_state_attributes["events"]]), (1, 1, ["Volleyball"]))
    s_end = SE.SchoolSensor(hub, "u3", "school_end_tomorrow", names)
    s_start = SE.SchoolSensor(hub, "u3", "school_start_today", names)
    check("Schulschluss morgen (5. Std. entfällt)", (s_end.native_value.isoformat(), s_end.extra_state_attributes["cancelled"]),
          ("2026-11-17T11:30:00+01:00", ["Mathematik"]))
    check("Schulbeginn heute + erste Stunde", (s_start.native_value.isoformat(), s_start.extra_state_attributes["first_subject"]),
          ("2026-11-16T08:00:00+01:00", "Mathematik"))
    check("Max ohne Plan: kein Schul-Sensor verfügbar", SE.SchoolSensor(hub, "u4", "school_end_today", names).available, False)
    # Zahnarzt beginnt → nächster Termin springt weiter
    NOW[0] = datetime(2026, 11, 16, 15, 0, 30, tzinfo=TZ); hub._tick()
    check("nach Beginn: nächster Termin weiter", nl.extra_state_attributes["title"], "Volleyball")
    # Feiertag/Ferien
    check("Ferien-Grund", Q.Query(entry, entry.runtime_data).school_day("u3", date(2026, 12, 28))["reason"], "Weihnachtsferien")
    check("Buß- und Bettag frei (Sachsen nein, Bayern: schulfrei über Ferien)", Q.Query(entry, entry.runtime_data).free_reason(date(2026, 11, 18)), None)

    # ---------- Assist
    NOW[0] = datetime(2026, 11, 16, 10, 0, tzinfo=TZ)
    ans = A.Answers(entry, entry.runtime_data)
    a = lambda kind, text, lang: ans.answer(kind, text, lang, NOW[0])
    has("de: was steht heute an", a("events", "Was steht heute an", "de"), "Heute gibt es 1 Termin", "um 15 Uhr Zahnarzt (Lena)")
    has("de: morgen Lena", a("events", "Welche Termine hat Lena morgen", "de"), "Morgen hat Lena 1 Termin", "um 17 Uhr Volleyball")
    has("de: Mittwoch = übermorgen (Abo)", a("events", "Was steht am Mittwoch an", "de"), "Übermorgen gibt es 1 Termin: Restmüll")
    has("de: Datum", a("events", "Was steht am 24.11. an", "de"), "Am Dienstag, 24. November gibt es 1 Termin: um 19:30 Uhr Elternabend (Papa, Mama)")
    has("de: Schluss morgen", a("school_end", "Wann hat Lena morgen Schluss", "de"), "Lena hat morgen um 11:30 Uhr Schluss")
    has("de: Schluss ohne Tag (heute läuft noch)", a("school_end", "Wann hat Lena Schluss", "de"), "Lena hat heute um 10:40 Uhr Schluss")
    has("de: Schulbeginn morgen", a("school_start", "Wann beginnt morgen für Lena die Schule", "de"), "morgen um 8:50 Uhr Schule", "zuerst Deutsch")
    has("de: Fächer morgen", a("lessons", "Welche Fächer hat Lena morgen", "de"), "Deutsch, Sport und Sport", "Mathematik entfällt")
    has("de: Samstag frei", a("school_end", "Wann hat Lena am Samstag Schluss", "de"), "keine Schule – Wochenende")
    has("de: Max ohne Plan", a("school_end", "Wann hat Max morgen Schluss", "de"), "Für Max ist kein Stundenplan angelegt")
    has("de: nächster Elternabend", a("find", "Wann ist der nächste Elternabend", "de"), "Elternabend: am Dienstag, 24. November um 19:30 Uhr")
    has("de: Omas Geburtstag", a("find", "Wann ist Omas Geburtstag", "de"), "Oma Geburtstag (wird 81): am Freitag, 12. März")
    has("de: Lena Geburtstag", a("find", "Wann hat Lena Geburtstag", "de"), "Lena Geburtstag (wird 12): am Samstag, 5. Dezember")
    has("de: nicht gefunden", a("find", "Wann ist der nächste Zirkus", "de"), "keinen Termin „Zirkus“")
    has("de: nächster Termin Papa", a("next_event", "Was ist der nächste Termin von Papa", "de"), "Der nächste Termin von Papa ist am Dienstag, 24. November um 19:30 Uhr: Elternabend")
    has("de: nichts", a("events", "Was steht am Sonntag bei Max an", "de"), "steht bei Max nichts im Kalender")
    has("en: tomorrow", a("events", "What's on tomorrow", "en"), "Tomorrow there is 1 event", "at 17:00 Volleyball (Lena)")
    has("en: school end", a("school_end", "When does Lena finish school tomorrow", "en"), "Lena finishes school tomorrow at 11:30")
    has("en: birthday", a("find", "When is grandma birthday", "en"), "can't find")
    has("hu: holnap", a("events", "Mi a program holnap", "hu"), "Holnap 1 esemény van: 17 órakor Volleyball (Lena)")
    has("hu: Lena kedden végez", a("school_end", "Mikor végez Lena kedden az iskolában", "hu"), "Lena holnap 11 óra 30 perckor végez")
    has("hu: órák holnap", a("lessons", "Milyen órái vannak Lenának holnap", "hu"), "Lena holnap órái: Deutsch, Sport és Sport", "Mathematik elmarad")
    has("hu: következő szülői", a("find", "Mikor lesz a következő Elternabend", "hu"), "Elternabend: november 24-én, kedden 19 óra 30 perckor")
    has("Sprache erkennen ohne Angabe", a("events", "Was steht morgen an", None), "Morgen")

    # Anmeldung bei Assist
    TRIGGERS.clear()
    un = A.async_setup_assist(hass, entry, entry.runtime_data)
    check("Satzgruppen angemeldet", len(TRIGGERS), len(A.SENTENCES))
    ui = types.SimpleNamespace(text="Was steht morgen an", language="de")
    cb = [t for t in TRIGGERS if "was steht {q} an" in t[0]][0][1]
    has("Rückruf liefert Antwort", await cb(ui, None), "Morgen gibt es 1 Termin")
    un(); check("abgemeldet", len(TRIGGERS), 0)
    # Satz-Vorlagen: keine Satzzeichen am Rand, nur bekannte Platzhalter, Klammern ausgeglichen
    bad = [s for ss in A.SENTENCES.values() for s in ss
           if s.strip() != s or s[-1] in ".?!," or s.count("(") != s.count(")") or s.count("[") != s.count("]")
           or any(p not in ("q",) for p in __import__("re").findall(r"\{(\w+)\}", s)) or "{q} {" in s]
    check("Satz-Vorlagen sauber", bad, [])

    # NLP Kleinigkeiten
    t0 = date(2026, 11, 16)
    check("de nächste Woche", N.parse_when("was steht nächste Woche an", "de", t0)[:2], (date(2026, 11, 23), date(2026, 11, 30)))
    check("de Datum 3.12.", N.parse_when("was ist am 3.12.", "de", t0)[0], date(2026, 12, 3))
    check("de 3. Januar → nächstes Jahr", N.parse_when("am 3. Januar", "de", t0)[0], date(2027, 1, 3))
    check("en december 3", N.parse_when("what's on december 3", "en", t0)[0], date(2026, 12, 3))
    check("hu pénteken", N.parse_when("mi a program pénteken", "hu", t0)[0], date(2026, 11, 20))
    check("hu holnapután", N.parse_when("mi lesz holnapután", "hu", t0)[0], date(2026, 11, 18))
    check("Person mit Endung", N.find_persons("Milyen órái vannak Lenának", users, names), ["u3"])
    check("Haushalt erkennen", N.find_persons("Was hat der Haushalt morgen", users, names), ["hh"])

    # ---------- Überschneidungen (2.4.0)
    tev = lambda **k: {"recurrence": None, "reminders": [], "location": "", "description": "", "all_day": False, **k}
    r = await ws(W.ws_conflicts, event=tev(title="Arzt", users=["u3"], start="2026-11-17T17:30:00+01:00", end="2026-11-17T18:00:00+01:00"))
    check("Konflikt Lena mit Volleyball", (r[1]["count"], r[1]["items"][0]["title"], r[1]["items"][0]["users"]), (1, "Volleyball", ["u3"]))
    r = await ws(W.ws_conflicts, event=tev(title="Arzt", users=["u2"], start="2026-11-17T17:30:00+01:00", end="2026-11-17T18:00:00+01:00"))
    check("Mama: kein Konflikt (Volleyball ist Lenas)", r[1]["count"], 0)
    r = await ws(W.ws_conflicts, event=tev(title="Arzt", users=["u3"], start="2026-11-17T18:30:00+01:00", end="2026-11-17T19:00:00+01:00"))
    check("direkt danach: kein Konflikt", r[1]["count"], 0)
    r = await ws(W.ws_conflicts, event=tev(title="Urlaub", users=["u3"], all_day=True, start="2026-11-17", end="2026-11-18"))
    check("ganztägig: keine Prüfung", r[1]["count"], 0)
    r = await ws(W.ws_conflicts, event=tev(title="Feier", users=["hh"], start="2026-12-08T20:00:00+01:00", end="2026-12-08T21:00:00+01:00"))
    check("Konflikt mit Abo-Termin", (r[1]["count"], r[1]["items"][0]["title"], r[1]["items"][0]["sub_name"]), (1, "Vereinssitzung (Weihnachtsfeier)", "Müllabfuhr"))
    r = await ws(W.ws_conflicts, event=tev(title="Probe", users=["u1", "u3"], start="2026-11-10T19:00:00+01:00", end="2026-11-10T20:00:00+01:00",
                                           recurrence={"freq": "weekly", "interval": 1, "until": None, "byday": [1]}))
    check("Serie: Konflikte gezählt (Papa Elternabend 24.11.)", (r[1]["count"], r[1]["items"][0]["title"], r[1]["items"][0]["date"]), (1, "Elternabend", "2026-11-24"))
    volley = next(u for u, e in data.events.items() if e["title"] == "Volleyball")
    r = await ws(W.ws_conflicts, uid=volley, event=tev(title="Volleyball", users=["u3"], start="2026-11-17T17:15:00+01:00", end="2026-11-17T18:30:00+01:00"))
    check("Bearbeiten: nicht mit sich selbst", r[1]["count"], 0)
    # Server-Prüfung muss alle Felder kennen, die die Karte schickt (Wochentage!)
    import re as _re
    wsrc = open(FK + "/custom_components/familienkalender/websocket.py", encoding="utf-8").read()
    rec_block = wsrc[wsrc.index('vol.Optional("recurrence")'):wsrc.index('vol.Optional("reminders"')]
    keys = set(_re.findall(r'vol\.(?:Required|Optional)\("(\w+)"', rec_block))
    card = open(FK + "/custom_components/familienkalender/frontend/familienkalender-card.js", encoding="utf-8").read()
    frm = card[card.index("  _recFromDraft(x) {"):card.index("\n  }\n", card.index("  _recFromDraft(x) {"))]
    sent = set(_re.findall(r"(\w+):\s", " ".join(_re.findall(r"\{[^{}]*freq[^{}]*\}", frm)))) | set(_re.findall(r"r\.(\w+) =", frm))
    check("Schema kennt alle Wiederholungs-Felder der Karte", sorted(sent - keys), [])

    # ---------- 2.5.0: Reparatur-Hinweise
    from make import ISSUES
    ISSUES.clear()
    subs.cache["m1"]["fails"] = 0
    feed["err"] = "abo_fetch"
    for i in range(3):
        subs.cache["m1"]["fetched"] = "2026-01-01T00:00:00+00:00"
        await subs.async_refresh()
    iss = ISSUES.get(("familienkalender", "abo_m1"))
    check("Abo 3× fehlgeschlagen → Hinweis", (bool(iss), iss and iss["translation_key"], iss and iss["translation_placeholders"]["name"]), (True, "abo_failed", "Müllabfuhr"))
    feed["err"] = None; subs.cache["m1"]["fetched"] = "2026-01-01T00:00:00+00:00"
    await subs.async_refresh()
    check("Abruf klappt wieder → Hinweis weg", ("familienkalender", "abo_m1") in ISSUES, False)
    ISSUES[("familienkalender", "abo_alt")] = {}
    s4 = SU.Subscriptions(hass, D.CalendarData(hass, opts), norm[:1]); await s4.async_load()
    check("Hinweis zu gelöschtem Abo wird aufgeräumt", ("familienkalender", "abo_alt") in ISSUES, False)
    school.failures = 2; school.last_update = "2026-11-01T00:00:00+00:00"
    fk._school_issue(hass, school)
    check("Schulferien > 7 Tage alt + Fehler → Hinweis", ("familienkalender", "school_failed") in ISSUES, True)
    school.failures = 0; fk._school_issue(hass, school)
    check("Schulferien wieder ok → Hinweis weg", ("familienkalender", "school_failed") in ISSUES, False)
    school.failures = 1; school.last_update = (NOW[0] - timedelta(days=2)).isoformat()
    fk._school_issue(hass, school)
    check("kurzer Ausfall → kein Hinweis", ("familienkalender", "school_failed") in ISSUES, False)

    # ---------- 2.5.0: Diagnose
    from familienkalender import diagnostics as DG
    hass.config.version = None
    dg = await DG.async_get_config_entry_diagnostics(hass, entry)
    txt = __import__("json").dumps(dg, ensure_ascii=False, default=str)
    check("Diagnose: keine Namen, Links, Titel, Benachrichtigungen",
          [w for w in ("Papa", "Lena", "abfall.example", "Zahnarzt", "mobile_app_papa", "Müllabfuhr") if w in txt], [])
    check("Diagnose: Zahlen", (dg["version"], dg["events"]["total"] == len(data.events), dg["subscriptions"][0]["events"] > 0,
                               dg["timetable"]["plans"], dg["users"][0]["notify_targets"]), (fk.VERSION if hasattr(fk, "VERSION") else dg["version"], True, True, 1, 1))

    # ---------- 2.5.0: Kalender-Entitäten rechnen nur bei Änderungen neu
    from familienkalender import calendar as CAL
    pc = CAL.PersonCalendar(entry, next(u for u in data.users if u["id"] == "u3"))
    pc.hass = hass
    calls = {"n": 0}
    orig = data.occurrences
    def counting(*a, **k):
        calls["n"] += 1; return orig(*a, **k)
    data.occurrences = counting
    pc._refresh(); pc._tick(None); pc._tick(None); pc._tick(None)
    check("Kalender: 1× rechnen bei 4 Aufrufen", calls["n"], 1)
    mk(title="Neu", users=["u3"], all_day=False, start="2026-11-16T19:00:00+01:00", end="2026-11-16T20:00:00+01:00")
    pc._tick(None)
    check("nach Änderung neu gerechnet", calls["n"], 2)
    data.occurrences = orig
    rcalls = {"n": 0}
    def counting2(*a, **k):
        rcalls["n"] += 1; return orig(*a, **k)
    data.occurrences = counting2
    rem._fkey = None
    for i in range(5):
        rem._tick(NOW[0] + timedelta(minutes=i))
    check("Erinnerungen: 1× rechnen bei 5 Minuten", rcalls["n"], 1)
    data.occurrences = orig

    # ---------- Einstellungen: Abo anlegen, Fehler, löschen
    from familienkalender import config_flow as CF
    fl = CF.FamilienkalenderOptionsFlow()
    fl.hass = hass; fl.config_entry = entry
    fl.async_show_form = lambda **k: {"type": "form", **k}
    fl.async_create_entry = lambda data: {"type": "create", "data": data}
    fl.async_show_menu = lambda **k: {"type": "menu", **k}
    async def no_service(): return []
    hass.async_add_executor_job = lambda f, *a: asyncio.sleep(0, f(*a))
    r = await fl.async_step_abos()
    has("Status im Abo-Menü", r["description_placeholders"]["status"], "Müllabfuhr", "Termine")
    r = await fl.async_step_abos({"abo": "new"})
    check("neues Abo: Auswahl der Art", (r["type"], r["step_id"]), ("menu", "abo_neu"))
    r = await fl.async_step_abo()
    check("neues Abo: Formular", (r["type"], r["step_id"]), ("form", "abo"))
    feed["err"] = None
    r = await fl.async_step_abo({"name": "Schule", "url": "webcal://schule.example/k.ics", "user": "u3", "hours": "24", "reminders": ["1440"], "active": True})
    new = [x for x in r["data"][OPT_SUBS] if x["name"] == "Schule"]
    check("neues Abo gespeichert", (r["type"], new[0]["url"], new[0]["user"], new[0]["hours"], new[0]["reminders"]),
          ("create", "https://schule.example/k.ics", "u3", 24, [1440]))
    feed["text"] = "<html>Login</html>"
    fl._abo = None
    r = await fl.async_step_abo({"name": "", "url": "https://kaputt.example/x", "user": "u3", "hours": "6", "active": True})
    check("kein Kalender + kein Name", r["errors"], {"url": "abo_ics", "name": "abo_name"})
    r = await fl.async_step_abo({"name": "X", "url": "ftp://x", "user": "u3", "hours": "6", "active": True})
    check("ungültiger Link", r["errors"], {"url": "abo_url"})
    fl._abo = "m1"
    r = await fl.async_step_abo({"name": "Müllabfuhr", "url": "https://abfall.example/kalender.ics", "user": "hh", "hours": "6", "active": True, "delete": True})
    check("Abo gelöscht", r["data"][OPT_SUBS], [])
    feed["text"] = ICS

    if FAILS: print("FEHLER:", FAILS)
    print("NEUE-FUNKTIONEN OK" if not FAILS else "NEUE-FUNKTIONEN FEHLER")

asyncio.run(main())
sys.exit(1 if FAILS else 0)
