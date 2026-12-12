"""Österreich und Schweiz: Feiertage (offline), Schulferien (OpenHolidays-Filter), Auswahl und Übersetzungen."""
import os as _os; FK = _os.environ.get("FK_ROOT") or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
import sys, asyncio, json, re
sys.path.insert(0, FK + "/test/stubs"); sys.path.insert(0, FK + "/custom_components"); sys.path.insert(0, FK + "/test/i18n")
import make
from datetime import date, datetime
from make import NOW, TZ
from familienkalender import holidays_de as H, school as S, i18n as I
import regions

ERR = []
def check(name, got, want):
    if got != want:
        ERR.append(name); print(f"FEHLER {name}: {got!r} ≠ {want!r}")

def hol(state, y=2026):
    return {d.isoformat(): n for d, n in H.holidays(y, state).items()}

# ---------- Österreich ----------
at = hol("AT-9")
check("AT Anzahl", len(at), 13)
for d, n in {"2026-01-06": "Heilige Drei Könige", "2026-04-06": "Ostermontag", "2026-05-01": "Staatsfeiertag",
             "2026-05-14": "Christi Himmelfahrt", "2026-05-25": "Pfingstmontag", "2026-06-04": "Fronleichnam",
             "2026-08-15": "Mariä Himmelfahrt", "2026-10-26": "Nationalfeiertag", "2026-11-01": "Allerheiligen",
             "2026-12-08": "Mariä Empfängnis", "2026-12-25": "Christtag", "2026-12-26": "Stefanitag"}.items():
    check(f"AT {d}", at.get(d), n)
check("AT kein Karfreitag (seit 2019)", "2026-04-03" in at, False)
check("AT alle Bundesländer gleich", all(hol(k) == at for k in H.AT_STATES), True)

# ---------- Schweiz ----------
ch = {k: hol(k) for k in H.CH_CANTONS}
check("CH 26 Kantone", len(ch), 26)
check("CH 1. August überall", all(v.get("2026-08-01") == "Bundesfeiertag" for v in ch.values()), True)
check("CH Neujahr/Auffahrt/Weihnachten überall",
      all(v.get("2026-01-01") == "Neujahr" and v.get("2026-05-14") == "Auffahrt" and v.get("2026-12-25") == "Weihnachtstag"
          for v in ch.values()), True)
check("ZH ohne Berchtoldstag, mit 1. Mai", ("2026-01-02" in ch["CH-ZH"], ch["CH-ZH"].get("2026-05-01")), (False, "Tag der Arbeit"))
check("BE Berchtoldstag", ch["CH-BE"].get("2026-01-02"), "Berchtoldstag")
check("TI ohne Karfreitag, Peter und Paul", ("2026-04-03" in ch["CH-TI"], ch["CH-TI"].get("2026-06-29")), (False, "Peter und Paul"))
check("VS ohne Karfreitag, Josefstag", ("2026-04-03" in ch["CH-VS"], ch["CH-VS"].get("2026-03-19")), (False, "Josefstag"))
check("LU Fronleichnam", ch["CH-LU"].get("2026-06-04"), "Fronleichnam")
check("GL Näfelser Fahrt 2026 (Karwoche → +1 Woche)", ch["CH-GL"].get("2026-04-09"), "Näfelser Fahrt")
check("GL Näfelser Fahrt 2025", hol("CH-GL", 2025).get("2025-04-03"), "Näfelser Fahrt")
check("GL Näfelser Fahrt 2023 (Karwoche)", hol("CH-GL", 2023).get("2023-04-13"), "Näfelser Fahrt")
check("GL Näfelser Fahrt 2024", hol("CH-GL", 2024).get("2024-04-04"), "Näfelser Fahrt")
check("VD Bettagsmontag 2026", ch["CH-VD"].get("2026-09-21"), "Bettagsmontag")
check("VD Bettagsmontag 2025", hol("CH-VD", 2025).get("2025-09-22"), "Bettagsmontag")
check("VD ohne Stephanstag", "2026-12-26" in ch["CH-VD"], False)
check("GE Jeûne genevois 2026", ch["CH-GE"].get("2026-09-10"), "Genfer Bettag")
check("GE Jeûne genevois 2025", hol("CH-GE", 2025).get("2025-09-11"), "Genfer Bettag")
check("GE Restauration 31.12.", ch["CH-GE"].get("2026-12-31"), "Wiederherstellung der Republik (Genf)")
check("NE 1. März", ch["CH-NE"].get("2026-03-01"), "Ausrufung der Republik (Neuenburg)")
check("NE 2.1./26.12. nur wenn Sonntag davor (2026 nein)", ("2026-01-02" in ch["CH-NE"], "2026-12-26" in ch["CH-NE"]), (False, False))
check("NE 2023: 2.1. (1.1. = Sonntag)", hol("CH-NE", 2023).get("2023-01-02"), "Berchtoldstag")
check("NE 2022: 26.12. (25.12. = Sonntag)", hol("CH-NE", 2022).get("2022-12-26"), "Stephanstag")
check("NE 2022: kein 2.1. (1.1. = Samstag)", "2022-01-02" in hol("CH-NE", 2022), False)
check("JU 23. Juni", ch["CH-JU"].get("2026-06-23"), "Fest der Unabhängigkeit (Jura)")
check("OW Bruder Klaus", ch["CH-OW"].get("2026-09-25"), "Bruder-Klausen-Fest")
check("AI Mauritiustag", ch["CH-AI"].get("2026-09-22"), "Mauritiustag")
check("AR 2026 ohne Stephanstag (25.12. = Freitag)", "2026-12-26" in ch["CH-AR"], False)
check("AR 2027 mit Stephanstag (25.12. = Samstag)", hol("CH-AR", 2027).get("2027-12-26"), "Stephanstag")
check("AI 2028 ohne Stephanstag (25.12. = Montag)", "2028-12-26" in hol("CH-AI", 2028), False)
check("Eingabe klein geschrieben", hol("ch-zh"), ch["CH-ZH"])

# Jeder Name muss in allen Sprachen übersetzt sein (nicht nur über den allgemeinen Ersatz)
names = set()
for y in range(2024, 2032):
    for k in list(H.AT_STATES) + list(H.CH_CANTONS):
        names |= set(H.holidays(y, k).values())
missing = sorted(n for n in names if n not in I.HOLIDAY_NAMES)
check("alle AT/CH-Feiertage übersetzt", missing, [])

# ---------- Schulferien: welche Gebiete ----------
check("has_school DE/AT", (H.has_school("BY"), H.has_school("at-2")), (True, True))
check("has_school CH (einheitlich)", [k for k in sorted(H.CH_CANTONS) if H.has_school(k)],
      ["CH-BL", "CH-GE", "CH-GL", "CH-JU", "CH-LU", "CH-NE", "CH-NW", "CH-OW", "CH-SH", "CH-TI", "CH-UR", "CH-VD", "CH-ZG"])
check("keine Schulferien ES/FR/IT/HU", [H.has_school(k) for k in H.COUNTRIES], [False] * 4)
check("API-Codes", (H.school_code("by"), H.school_code("AT-2"), H.school_code("AT-6"), H.school_code("ch-lu"), H.school_code("CH-ZH")),
      (("DE", "DE-BY"), ("AT", "AT-KÄ"), ("AT", "AT-SM"), ("CH", "CH-LU"), None))

# ---------- Schulferien: Filter (Daten wie von der API, Stand Dezember 2026) ----------
def item(i, s, e, name, groups=(), tags=(), comment=None, typ="School"):
    d = {"id": f"00000000-0000-0000-0000-{i:012d}", "startDate": s, "endDate": e, "type": typ,
         "name": [{"language": "DE", "text": name}], "groups": [{"code": g, "shortName": g} for g in groups], "tags": list(tags)}
    if comment: d["comment"] = comment
    return d

def run_filter(country, sub, raw):
    sh = S.SchoolHolidays(None, "X")
    return [(i["start"], i["end"], i["name"]) for i in sh._filter(country, sub, [p for p in (sh._parse(r) for r in raw) if p])]

# Zürich-Art: Volksschule und Berufs-/Mittelschulen doppelt, Weihnachten ohne Gruppe
zh = [item(1, "2025-12-22", "2026-01-03", "Weihnachtsferien"),
      item(2, "2026-04-03", "2026-04-06", "Ostern", ["CH-ZH-VS"], ["Recommended"]),
      item(3, "2026-04-03", "2026-04-06", "Ostern", ["CH-ZH-BS", "CH-ZH-MS"]),
      item(4, "2026-05-14", "2026-05-16", "Auffahrtsbrücke", ["CH-ZH-BS", "CH-ZH-MS"]),
      item(5, "2026-07-13", "2026-08-15", "Sommerferien", ["CH-ZH-VS"], ["Recommended"])]
check("Filter: nur Volksschule", run_filter("CH", "CH-ZH", zh),
      [("2025-12-22", "2026-01-03", "Weihnachtsferien"), ("2026-04-03", "2026-04-06", "Osterferien"), ("2026-07-13", "2026-08-15", "Sommerferien")])
# Bern-Art: VS und EO überlappen → nur VS
be = [item(1, "2026-07-04", "2026-08-09", "Sommerferien", ["CH-BE-VS"]), item(2, "2026-07-06", "2026-08-14", "Sommerferien", ["CH-BE-EO"])]
check("Filter: Bern nur VS", run_filter("CH", "CH-BE", be), [("2026-07-04", "2026-08-09", "Sommerferien")])
# Basel-Landschaft: Ausnahme des Gymnasiums entfällt
bl = [item(1, "2026-06-27", "2026-08-09", "Sommerferien", ["CH-BL"]),
      item(2, "2026-07-04", "2026-08-09", "Sommerferien", ["CH-BL"], ["Exception"], "Ausnahmeregelung für das Gym. Laufental-Thierstein"),
      item(3, "2026-05-25", "2026-05-25", "Auffahrtsbrücke", ["CH-BL"])]
check("Filter: BL Ausnahme", run_filter("CH", "CH-BL", bl),
      [("2026-06-27", "2026-08-09", "Sommerferien"), ("2026-05-25", "2026-05-25", "Auffahrtsbrücke")])
# Obwalden: Engelberg entfällt, „Alle Schulen ausser Engelberg“ bleibt, Kurznamen vereinheitlicht
ow = [item(1, "2026-02-07", "2026-02-22", "Sport", ["CH-OW"], comment="Alle Schulen ausser Engelberg"),
      item(2, "2026-02-12", "2026-02-22", "Sport", ["CH-OW"], comment="Ausnahmeregelung für Gemeinde Engelberg"),
      item(3, "2026-04-03", "2026-04-19", "Frühling", ["CH-OW"], comment="Alle Schulen ausser Engelberg"),
      item(4, "2026-09-25", "2026-10-11", "Herbst", ["CH-OW"], comment="Alle Schulen ausser Engelberg"),
      item(5, "2026-12-24", "2027-01-06", "Winter", ["CH-OW"], comment="Alle Schulen ausser Engelberg")]
check("Filter: OW ohne Engelberg", run_filter("CH", "CH-OW", ow),
      [("2026-02-07", "2026-02-22", "Sportferien"), ("2026-04-03", "2026-04-19", "Frühlingsferien"),
       ("2026-09-25", "2026-10-11", "Herbstferien"), ("2026-12-24", "2027-01-06", "Winterferien")])
# Solothurn-Art: nur Berufs-/Mittelschulen → nichts
so = [item(1, "2026-07-06", "2026-08-07", "Sommerferien", ["CH-SO-BS", "CH-SO-MS"])]
check("Filter: nur Berufs-/Mittelschulen → keine", run_filter("CH", "CH-SO", so), [])
# Genf: „Weihnachtsferien und Neujahr“, „Osternferien“; Schulbeginn entfällt
ge = [item(1, "2025-12-22", "2026-01-02", "Weihnachtsferien und Neujahr", ["CH-GE"]),
      item(2, "2026-04-03", "2026-04-17", "Osternferien", ["CH-GE"]),
      item(3, "2026-08-24", "2026-08-24", "Schulbeginn", ["CH-GE"], typ="BackToSchool")]
check("Filter: Genf Namen, ohne Schulbeginn", run_filter("CH", "CH-GE", ge),
      [("2025-12-22", "2026-01-02", "Weihnachtsferien"), ("2026-04-03", "2026-04-17", "Osterferien")])
# Unklare Lage (überlappende Einträge ohne erkennbare Regel) → keine Ferien statt falscher
amb = [item(1, "2026-07-04", "2026-08-09", "Sommerferien", ["CH-XX"]), item(2, "2026-07-11", "2026-08-16", "Sommerferien", ["CH-XX"])]
check("Filter: Überlappung → keine", run_filter("CH", "CH-XX", amb), [])
# Österreich: landesweite und Landes-Einträge, keine Filterung
atr = [item(1, "2026-02-09", "2026-02-14", "Semesterferien"), item(2, "2026-03-19", "2026-03-19", "St. Josef"),
       item(3, "2026-03-28", "2026-04-06", "Osterferien"), item(4, "2026-11-02", "2026-11-02", "Allerseelen")]
check("Filter: Österreich unverändert", len(run_filter("AT", "AT-KÄ", atr)), 4)
# Deutschland unverändert (gleich lange Namen, keine Gruppen)
check("Filter: Deutschland unverändert", run_filter("DE", "DE-BY", [item(1, "2026-11-18", "2026-11-18", "Buß- und Bettag")]),
      [("2026-11-18", "2026-11-18", "Buß- und Bettag")])

# ---------- Schulferien: Abruf (Parameter an die API) ----------
class Resp:
    def __init__(self, data): self.data = data
    async def __aenter__(self): return self
    async def __aexit__(self, *a): return False
    def raise_for_status(self): pass
    async def json(self, content_type=None): return self.data
class Session:
    def __init__(self, data): self.data, self.calls = data, []
    def get(self, url, params=None, headers=None):
        self.calls.append(params)
        y = params["validFrom"][:4]
        return _Await(Resp([d for d in self.data if d["startDate"][:4] == y]))
class _Await:
    def __init__(self, r): self.r = r
    def __await__(self):
        async def f(): return self.r
        return f().__await__()

async def fetch(state, data):
    sess = Session(data)
    S.async_get_clientsession = lambda h: sess
    sh = S.SchoolHolidays(None, state)
    ok = await sh.async_update()
    return sh, sess, ok

async def main():
    NOW[0] = datetime(2026, 12, 12, 10, 0, tzinfo=TZ)
    sh, sess, ok = await fetch("AT-2", atr)
    check("AT Abruf: Land/Code", (sess.calls[0]["countryIsoCode"], sess.calls[0]["subdivisionCode"]), ("AT", "AT-KÄ"))
    check("AT Abruf: 3 Jahre", [c["validFrom"] for c in sess.calls], ["2026-01-01", "2027-01-01", "2028-01-01"])
    check("AT Abruf: Einträge", len(sh.items), 4)
    sh, sess, ok = await fetch("CH-OW", ow)
    check("CH Abruf: Code", sess.calls[0]["subdivisionCode"], "CH-OW")
    check("CH Abruf: Engelberg gefiltert", [i["name"] for i in sh.items], ["Sportferien", "Frühlingsferien", "Herbstferien", "Winterferien"])
    check("CH Abruf: keine Hilfsfelder gespeichert", all(set(i) == {"id", "start", "end", "name"} for i in sh.items), True)
    sh, sess, ok = await fetch("CH-ZH", zh)  # ZH: Ferien je Gemeinde → kein Abruf
    check("ZH: kein Abruf", (sess.calls, sh.items, sh.supported), ([], [], False))
    sh, sess, ok = await fetch("ES", zh)
    check("ES: kein Abruf", sess.calls, [])
asyncio.run(main())

# ---------- Auswahl: Werte, Übersetzungen ----------
TR = FK + "/custom_components/familienkalender/translations"
want = [k.lower() for k in sorted(H.STATES, key=lambda k: H.STATES[k])] + regions.order() + [k.lower() for k in H.COUNTRIES]
expect_regions = [k.lower() for k in sorted(H.AT_STATES, key=lambda k: H.AT_STATES[k][0])] + \
                 [k.lower() for k in sorted(H.CH_CANTONS, key=lambda k: H.CH_CANTONS[k])]
check("Reihenfolge Regionen = holidays_de", regions.order(), expect_regions)
for L in ("de", "en", "hu", "es", "fr", "it"):
    o = json.load(open(f"{TR}/{L}.json", encoding="utf-8"))["selector"]["state"]["options"]
    check(f"{L}: Auswahl vollständig und geordnet", list(o), want)
    check(f"{L}: Schlüssel gültig", all(re.fullmatch(r"[a-z0-9-_]+", k) for k in o), True)
    check(f"{L}: Texte eindeutig", len(set(o.values())), len(o))
de = json.load(open(f"{TR}/de.json", encoding="utf-8"))["selector"]["state"]["options"]
for k, v in H.AT_STATES.items():
    check(f"de-Name {k}", de[k.lower()], f"Österreich – {v[0]}")
for k, v in H.CH_CANTONS.items():
    check(f"de-Name {k}", de[k.lower()], f"Schweiz – {v}")
# config_flow baut dieselbe Liste
src = open(FK + "/custom_components/familienkalender/config_flow.py", encoding="utf-8").read()
check("config_flow nutzt AT_STATES und CH_CANTONS", ("AT_STATES.items()" in src and "CH_CANTONS.items()" in src), True)

print("REGIONEN OK" if not ERR else f"FEHLGESCHLAGEN: {len(ERR)}")
