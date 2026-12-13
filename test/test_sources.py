"""3.4.0: Abo aus einem Home-Assistant-Kalender (calendar.get_events) und aus einer ICS-Datei."""
import os as _os; FK = _os.environ.get("FK_ROOT") or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
import sys, asyncio, types, tempfile, logging
from pathlib import Path
sys.path.insert(0, FK + "/test/stubs"); sys.path.insert(0, FK + "/custom_components")
import make
from make import DISK, NOW, TZ, ISSUES, STARTED, UPLOADS, REG_ENTRIES
from datetime import date, datetime, timedelta
logging.basicConfig(level=logging.CRITICAL)
import familienkalender as fk
from familienkalender import data as D, subs as SU, config_flow as CF
from familienkalender.const import *

FAILS = []
def check(name, got, want):
    ok = got == want
    print(("OK  " if ok else "FEHLER ") + name + ("" if ok else f"\n     bekommen: {got!r}\n     erwartet: {want!r}"))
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
UID:bio-1
SUMMARY:Biotonne
DTSTART;VALUE=DATE:20261120
END:VEVENT
END:VCALENDAR
"""
ICS2 = ICS.replace("Biotonne", "Biotonne (verschoben)").replace("20261120", "20261121")

TMP = Path(tempfile.mkdtemp(prefix="fk-src-"))
CONFIG = TMP / "config"; MEDIA = TMP / "media"; OUTSIDE = TMP / "outside"
for d in (CONFIG, MEDIA, OUTSIDE, CONFIG / ".storage"): d.mkdir(parents=True)


class States:
    def __init__(self): self.d = {}
    def get(self, eid): return self.d.get(eid)


class Services:
    def __init__(self): self.calls, self.events, self.err = [], {}, None
    async def async_call(self, domain, service, data=None, blocking=False, context=None, target=None, return_response=False):
        self.calls.append((domain, service, dict(data or {}), blocking, return_response))
        if self.err: raise self.err
        eid = data["entity_id"]
        return {eid: {"events": list(self.events.get(eid, []))}}


class Hass:
    def __init__(self):
        self.config = types.SimpleNamespace(language="de", time_zone="Europe/Berlin", config_dir=str(CONFIG),
                                            media_dirs={"local": str(MEDIA)},
                                            path=lambda *p: str(CONFIG.joinpath(*p)))
        self.states = States(); self.services = Services()
        self.jobs = 0
    async def async_add_executor_job(self, f, *a):
        self.jobs += 1; return f(*a)
    def async_create_task(self, coro): return asyncio.ensure_future(coro)


def code(fn, *a):
    try:
        fn(*a); return None
    except SU.SubError as e:
        return e.code


async def main():
    NOW[0] = datetime(2026, 11, 16, 10, 0, tzinfo=TZ)
    hass = Hass()
    users = D.normalize_users([{"id": "u1", "name": "Papa", "active": True}, {"id": "u3", "name": "Lena", "active": True}])
    uids = {u["id"] for u in users}

    # ---------- Einstellungen prüfen (normalize_subs)
    norm = SU.normalize_subs([
        {"id": "a1", "name": "Alt", "url": "webcal://x.example/k.ics"},                     # altes Abo ohne „kind“
        {"id": "a2", "name": "Schule", "kind": "entity", "entity": "calendar.lena_arbeiten", "user": "u3"},
        {"id": "a3", "name": "Müll", "kind": "file", "path": "/config/muell.ics"},
        {"id": "b1", "kind": "entity", "entity": "sensor.x"},                                # keine Kalender-Entität
        {"id": "b2", "kind": "file", "path": "/config/secrets.yaml"},                       # keine .ics-Datei
        {"id": "b3", "kind": "weird", "url": "ftp://x"},                                    # unbekannte Art → Link, ungültig
        {"id": "a4", "kind": "file", "path": "x.ics", "reminders": ["abc", 1440, "60"], "hours": "zz"},
    ], uids)
    check("Abo-Arten erkannt", [(s["id"], s["kind"]) for s in norm], [("a1", "url"), ("a2", "entity"), ("a3", "file"), ("a4", "file")])
    check("Quelle je Art", (norm[0].get("url"), norm[1].get("entity"), norm[2].get("path"), "url" in norm[1], "url" in norm[2]),
          ("https://x.example/k.ics", "calendar.lena_arbeiten", "/config/muell.ics", False, False))
    check("fehlerhafte Werte bereinigt", (norm[3]["reminders"], norm[3]["hours"]), ([60, 1440], 6))

    # ---------- Datei: erlaubte Pfade
    (CONFIG / "muell.ics").write_text(ICS, encoding="utf-8")
    (MEDIA / "schule.ics").write_text(ICS, encoding="utf-8")
    (OUTSIDE / "x.ics").write_text(ICS, encoding="utf-8")
    (CONFIG / ".storage" / "y.ics").write_text(ICS, encoding="utf-8")
    (CONFIG / "nicht.ics").write_text("<html>Login</html>", encoding="utf-8")
    (CONFIG / "gross.ics").write_bytes(b"BEGIN:VCALENDAR\n" + b"x" * (SU.MAX_BYTES + 10))
    (CONFIG / "link.ics").symlink_to(OUTSIDE / "x.ics")
    check("relativer Pfad → /config", str(SU.resolve_path(hass, "muell.ics")), str((CONFIG / "muell.ics").resolve()))
    check("Medienordner erlaubt", str(SU.resolve_path(hass, str(MEDIA / "schule.ics"))), str((MEDIA / "schule.ics").resolve()))
    check("außerhalb abgelehnt", code(SU.resolve_path, hass, str(OUTSIDE / "x.ics")), "abo_path")
    check("../ abgelehnt", code(SU.resolve_path, hass, "../outside/x.ics"), "abo_path")
    check("Verknüpfung nach außen abgelehnt", code(SU.resolve_path, hass, "link.ics"), "abo_path")
    check(".storage abgelehnt", code(SU.resolve_path, hass, ".storage/y.ics"), "abo_path")
    check("andere Endung abgelehnt", code(SU.resolve_path, hass, "configuration.yaml"), "abo_path")
    check("leerer Pfad", code(SU.resolve_path, hass, "  "), "abo_file_missing")
    check("fehlende Datei", code(SU.read_file, hass, "fehlt.ics"), "abo_file")
    check("keine ICS-Datei", code(SU.read_file, hass, "nicht.ics"), "abo_ics")
    check("zu groß", code(SU.read_file, hass, "gross.ics"), "abo_big")
    text, stamp = SU.read_file(hass, "muell.ics")
    check("Datei gelesen", ("Restmüll" in text, isinstance(stamp, list) and len(stamp) == 2), (True, True))
    check("Stempel ohne Datei", SU.file_stamp(hass, "fehlt.ics"), None)

    # ---------- Home-Assistant-Kalender: Umwandeln
    sub_e = {**norm[1], "hours": 1}
    items = [
        {"start": "2026-11-20", "end": "2026-11-21", "summary": "Mathearbeit"},
        {"start": "2026-11-23", "end": "2026-11-25", "summary": "Klassenfahrt", "location": "Harz", "description": "Rucksack"},
        {"start": "2026-11-24T08:00:00+01:00", "end": "2026-11-24T09:30:00+01:00", "summary": "Elternabend"},
        {"start": "2026-11-24T07:00:00+00:00", "end": "2026-11-24T08:00:00+00:00", "summary": "UTC-Termin"},
        {"start": "2026-11-25T10:00:00", "summary": "Ohne Ende und Zone"},
        {"start": "2026-11-26T10:00:00+01:00", "end": "2026-11-26T10:00:00+01:00", "summary": "Null Minuten"},
        {"start": "2026-11-27", "summary": ""},
        {"start": "2026-11-28", "end": "2026-11-29", "summary": "Doppelt"},
        {"start": "2026-11-28", "end": "2026-11-29", "summary": "Doppelt"},
        {"start": "2020-01-01", "end": "2020-01-02", "summary": "Uralt"},
        {"start": "kaputt", "summary": "Kaputt"}, "kein dict", {"summary": "ohne Start"},
    ]
    evs = SU.expand_entity(items, TZ, sub_e, date(2026, 11, 16))
    by = {e["title"]: e for e in evs}
    check("ganztägig", (by["Mathearbeit"]["all_day"], by["Mathearbeit"]["start"], by["Mathearbeit"]["end"]), (True, "2026-11-20", "2026-11-21"))
    check("mehrtägig mit Ort und Notiz", (by["Klassenfahrt"]["end"], by["Klassenfahrt"]["location"], by["Klassenfahrt"]["description"]), ("2026-11-25", "Harz", "Rucksack"))
    check("mit Uhrzeit", (by["Elternabend"]["start"], by["Elternabend"]["end"]), ("2026-11-24T08:00:00+01:00", "2026-11-24T09:30:00+01:00"))
    check("UTC → Ortszeit", by["UTC-Termin"]["start"], "2026-11-24T08:00:00+01:00")
    check("ohne Ende/Zone: 1 Stunde, Ortszeit", (by["Ohne Ende und Zone"]["start"], by["Ohne Ende und Zone"]["end"]), ("2026-11-25T10:00:00+01:00", "2026-11-25T11:00:00+01:00"))
    check("Dauer 0 wird zulässig", "Null Minuten" in by, True)
    check("ohne Titel", "(ohne Titel)" in by, True)
    check("Doppelte bekommen eigene IDs", len({e["uid"] for e in evs if e["title"] == "Doppelt"}), 2)
    check("alt/kaputt übersprungen", ("Uralt" in by, "Kaputt" in by, "ohne Start" in by), (False, False, False))
    check("Abo-Kennung und Person", (by["Mathearbeit"]["sub"], by["Mathearbeit"]["users"], by["Mathearbeit"]["uid"].startswith("abo")), ("a2", ["u3"], True))
    check("stabile IDs", [e["uid"] for e in evs] == [e["uid"] for e in SU.expand_entity(items, TZ, sub_e, date(2026, 11, 16))], True)

    # ---------- Home-Assistant-Kalender: Abruf über calendar.get_events
    hass.services.events["calendar.lena_arbeiten"] = items[:3]
    try:
        await SU.async_fetch_entity(hass, "calendar.lena_arbeiten", TZ, sub_e, date(2026, 11, 16))
        check("fehlende Entität", "kein Fehler", "abo_entity_missing")
    except SU.SubError as e:
        check("fehlende Entität", e.code, "abo_entity_missing")
    hass.states.d["calendar.lena_arbeiten"] = types.SimpleNamespace(attributes={"friendly_name": "Lena Arbeiten"})
    got = await SU.async_fetch_entity(hass, "calendar.lena_arbeiten", TZ, sub_e, date(2026, 11, 16))
    call = hass.services.calls[-1]
    check("Dienstaufruf", (call[0], call[1], call[2]["entity_id"], call[3], call[4]), ("calendar", "get_events", "calendar.lena_arbeiten", True, True))
    check("Zeitraum", (call[2]["start_date_time"][:10], call[2]["end_date_time"][:10]), ("2026-10-16", "2027-12-21"))
    check("Termine erhalten", [e["title"] for e in got], ["Mathearbeit", "Klassenfahrt", "Elternabend"])
    hass.services.err = RuntimeError("Google nicht erreichbar")
    try:
        await SU.async_fetch_entity(hass, "calendar.lena_arbeiten", TZ, sub_e, date(2026, 11, 16))
        check("Fehler der anderen Integration abgefangen", "kein Fehler", "abo_entity")
    except SU.SubError as e:
        check("Fehler der anderen Integration abgefangen", e.code, "abo_entity")
    hass.services.err = None

    # ---------- Laden im Hintergrund: Datei und Kalender
    opts = {OPT_STATE: "BY", OPT_USERS: users, OPT_DEFAULT_PERMISSION: PERM_FULL, OPT_ALLDAY_TIME: "18:00"}
    data = D.CalendarData(hass, opts); await data.async_load()
    sub_f = {**norm[2], "path": "muell.ics"}
    subs = SU.Subscriptions(hass, data, [sub_f, sub_e]); await subs.async_load()
    STARTED.clear()
    subs.start()
    changed = await subs.async_refresh()
    titles = sorted({e["title"] for e in data.extra.values()})
    check("vor dem Start: nur die Datei", (changed, titles), (True, ["Biotonne", "Restmüll"]))
    check("Kalender wartet auf den Start", "a2" in subs.cache, False)
    for cb in STARTED: await cb(hass)
    titles = sorted({e["title"] for e in data.extra.values()})
    check("nach dem Start: auch der Kalender", titles, ["Biotonne", "Elternabend", "Klassenfahrt", "Mathearbeit", "Restmüll"])
    st = {s["id"]: s for s in subs.status()}
    check("Status mit Art", (st["a3"]["kind"], st["a3"]["count"], st["a2"]["kind"], st["a2"]["count"]), ("file", 2, "entity", 3))
    n_calls = len(hass.services.calls)
    NOW[0] += timedelta(minutes=20)
    changed = await subs.async_refresh()
    check("unveränderte Datei, Kalender nicht fällig: nichts neu", (changed, len(hass.services.calls) == n_calls), (False, True))
    os_stat_before = SU.file_stamp(hass, "muell.ics")
    (CONFIG / "muell.ics").write_text(ICS2, encoding="utf-8")
    _os.utime(CONFIG / "muell.ics", ns=(os_stat_before[0] + 5_000_000_000, os_stat_before[0] + 5_000_000_000))
    changed = await subs.async_refresh()
    titles = sorted({e["title"] for e in data.extra.values() if e["sub"] == "a3"})
    check("geänderte Datei sofort übernommen", (changed, titles), (True, ["Biotonne (verschoben)", "Restmüll"]))
    NOW[0] += timedelta(hours=1, minutes=5)
    hass.services.events["calendar.lena_arbeiten"] = items[:2]
    changed = await subs.async_refresh()
    check("Kalender nach 1 Stunde neu gelesen", (changed, sorted({e["title"] for e in data.extra.values() if e["sub"] == "a2"})),
          (True, ["Klassenfahrt", "Mathearbeit"]))
    # Datei verschwindet → Fehler, Termine bleiben; nach 3 Versuchen Hinweis
    (CONFIG / "muell.ics").unlink()
    for i in range(3):
        NOW[0] += timedelta(minutes=31)
        await subs.async_refresh()
    st = {s["id"]: s for s in subs.status()}
    check("Datei fehlt: Fehler, Termine bleiben", (st["a3"]["ok"], st["a3"]["error"], st["a3"]["count"]), (False, "abo_file", 2))
    check("Hinweis unter Reparaturen", ("familienkalender", "abo_a3") in ISSUES, True)
    (CONFIG / "muell.ics").write_text(ICS, encoding="utf-8")
    await subs.async_refresh()
    check("Datei wieder da → sofort geladen, Hinweis weg", ({s["id"]: s for s in subs.status()}["a3"]["ok"], ("familienkalender", "abo_a3") in ISSUES), (True, False))
    # Kalender liefert Fehler → alte Termine bleiben
    hass.services.err = RuntimeError("x")
    NOW[0] += timedelta(hours=2)
    await subs.async_refresh()
    st = {s["id"]: s for s in subs.status()}
    check("Kalender-Fehler: Termine bleiben", (st["a2"]["ok"], st["a2"]["error"], st["a2"]["count"]), (False, "abo_entity", 2))
    hass.services.err = None
    check("Zwischenspeicher mit Stempel", isinstance(DISK["familienkalender.abos"]["cache"]["a3"].get("stamp"), list), True)
    subs.stop()
    check("Zeitpläne beendet", (subs._unsub, subs._unsub_started), (None, None))

    # ---------- Einstellungen (Options-Flow)
    entry = types.SimpleNamespace(entry_id="E1", options={**opts, OPT_SUBS: [{"id": "a1", "name": "Alt", "url": "https://x.example/k.ics"}]},
                                  runtime_data=None)
    REG_ENTRIES[:] = [types.SimpleNamespace(entity_id="calendar.familienkalender_papa", config_entry_id="E1"),
                      types.SimpleNamespace(entity_id="calendar.andere", config_entry_id="E2")]
    hass.states.d["calendar.familienkalender_papa"] = types.SimpleNamespace(attributes={})
    fl = CF.FamilienkalenderOptionsFlow(); fl.hass = hass; fl.config_entry = entry
    fl.async_show_form = lambda **k: {"type": "form", **k}
    fl.async_show_menu = lambda **k: {"type": "menu", **k}
    fl.async_create_entry = lambda data: {"type": "create", "data": data}
    r = await fl.async_step_abos({"abo": "new"})
    check("neues Abo: Auswahl der Art", (r["type"], r["step_id"], r["menu_options"]), ("menu", "abo_neu", ["abo", "abo_kalender", "abo_datei"]))
    r = await fl.async_step_abo_kalender()
    check("Kalender-Formular", (r["type"], r["step_id"]), ("form", "abo_kalender"))
    check("eigene Kalender ausgeblendet", fl._own_calendars(), ["calendar.familienkalender_papa"])
    base = {"user": "u3", "hours": "1", "reminders": ["1440"], "active": True}
    r = await fl.async_step_abo_kalender({**base, "entity": "calendar.gibtsnicht"})
    check("unbekannter Kalender", r["errors"], {"entity": "abo_entity_missing"})
    r = await fl.async_step_abo_kalender({**base, "entity": "calendar.familienkalender_papa"})
    check("eigener Kalender abgelehnt", r["errors"], {"entity": "abo_own"})
    hass.services.err = RuntimeError("x")
    r = await fl.async_step_abo_kalender({**base, "entity": "calendar.lena_arbeiten"})
    check("Kalender liefert nichts", r["errors"], {"entity": "abo_entity"})
    hass.services.err = None
    r = await fl.async_step_abo_kalender({**base, "entity": "calendar.lena_arbeiten", "name": ""})
    new = [s for s in r["data"][OPT_SUBS] if s["kind"] == "entity"]
    check("Kalender-Abo gespeichert, Name vom Kalender", (r["type"], new[0]["entity"], new[0]["name"], new[0]["user"], new[0]["hours"], new[0]["reminders"]),
          ("create", "calendar.lena_arbeiten", "Lena Arbeiten", "u3", 1, [1440]))
    check("altes Link-Abo bleibt", [s["id"] for s in r["data"][OPT_SUBS] if s["kind"] == "url"], ["a1"])
    entry.options = r["data"]; kid = new[0]["id"]
    r = await fl.async_step_abos({"abo": kid})
    check("bestehendes Kalender-Abo öffnet das richtige Formular", r["step_id"], "abo_kalender")
    r = await fl.async_step_abos({"abo": "a1"})
    check("bestehendes Link-Abo öffnet das Link-Formular", r["step_id"], "abo")
    fl._abo = kid
    r = await fl.async_step_abo_kalender({**base, "entity": "calendar.lena_arbeiten", "name": "Arbeiten", "active": False})
    check("Kalender-Abo geändert", [(s["name"], s["active"]) for s in r["data"][OPT_SUBS] if s["id"] == kid], [("Arbeiten", False)])
    entry.options = r["data"]

    # Datei: hochladen
    fl._abo = None
    up = TMP / "Abfuhrkalender 2027.ics"; up.write_text(ICS, encoding="utf-8")
    UPLOADS["f-1"] = str(up)
    fb = {"user": "hh", "reminders": [], "active": True}
    r = await fl.async_step_abo_datei({**fb, "upload": "f-1"})
    new = [s for s in r["data"][OPT_SUBS] if s["kind"] == "file"]
    target = CONFIG / "familienkalender_abos" / f"{new[0]['id']}.ics"
    check("Upload gespeichert", (r["type"], new[0]["name"], new[0]["path"], target.read_text(encoding="utf-8") == ICS),
          ("create", "Abfuhrkalender 2027", str(target), True))
    check("Upload-Datei verbraucht", "f-1" in UPLOADS, False)
    entry.options = r["data"]; fid = new[0]["id"]
    r = await fl.async_step_abos({"abo": fid})
    check("bestehendes Datei-Abo öffnet das Datei-Formular", (r["step_id"], r["description_placeholders"]["folder"]),
          ("abo_datei", str(CONFIG / "familienkalender_abos")))
    # neue Datei für das nächste Jahr hochladen → ersetzt die alte
    (TMP / "neu.ics").write_text(ICS2, encoding="utf-8"); UPLOADS["f-2"] = str(TMP / "neu.ics")
    r = await fl.async_step_abo_datei({**fb, "upload": "f-2", "path": str(target), "name": "Müll"})
    check("neue Datei ersetzt die alte", ("verschoben" in target.read_text(encoding="utf-8"), [s["name"] for s in r["data"][OPT_SUBS] if s["id"] == fid]), (True, ["Müll"]))
    entry.options = r["data"]
    # ungültige Uploads
    fl._abo = None
    (TMP / "kaputt.ics").write_text("<html/>", encoding="utf-8"); UPLOADS["f-3"] = str(TMP / "kaputt.ics")
    r = await fl.async_step_abo_datei({**fb, "upload": "f-3"})
    check("Upload ohne Kalender", r["errors"], {"upload": "abo_file_ics"})
    check("ungültiger Upload wird nicht gespeichert", sorted(p.name for p in (CONFIG / "familienkalender_abos").iterdir()), [f"{fid}.ics"])
    r = await fl.async_step_abo_datei({**fb, "upload": "f-weg"})
    check("Upload abgelaufen", r["errors"], {"upload": "abo_file"})
    # Pfad
    r = await fl.async_step_abo_datei({**fb, "path": ""})
    check("weder Datei noch Pfad", r["errors"], {"path": "abo_file_missing"})
    r = await fl.async_step_abo_datei({**fb, "path": str(OUTSIDE / "x.ics")})
    check("Pfad außerhalb", r["errors"], {"path": "abo_path"})
    r = await fl.async_step_abo_datei({**fb, "path": "fehlt.ics"})
    check("Pfad ohne Datei", r["errors"], {"path": "abo_file"})
    r = await fl.async_step_abo_datei({**fb, "path": "nicht.ics"})
    check("Pfad ohne Kalender", r["errors"], {"path": "abo_file_ics"})
    r = await fl.async_step_abo_datei({**fb, "path": "fehlt.ics", "active": False, "name": "Später"})
    check("inaktiv: Datei darf noch fehlen", r["type"], "create")
    r = await fl.async_step_abo_datei({**fb, "path": "muell.ics"})
    new = [s for s in r["data"][OPT_SUBS] if s["kind"] == "file" and s["id"] != fid]
    check("Pfad-Abo gespeichert", (r["type"], new[0]["path"], new[0]["name"]), ("create", str((CONFIG / "muell.ics").resolve()), "muell"))
    # löschen entfernt die hochgeladene Datei, aber nie eine fremde
    fl._abo = fid
    r = await fl.async_step_abo_datei({**fb, "delete": True})
    check("Datei-Abo gelöscht samt Upload", (fid in [s["id"] for s in r["data"][OPT_SUBS]], target.exists()), (False, False))
    SU.remove_upload(hass, str(CONFIG / "muell.ics"))
    check("fremde Datei bleibt", (CONFIG / "muell.ics").exists(), True)

    if FAILS: print("FEHLER:", FAILS)
    print("ABO-QUELLEN OK" if not FAILS else "ABO-QUELLEN FEHLER")

asyncio.run(main())
sys.exit(1 if FAILS else 0)
