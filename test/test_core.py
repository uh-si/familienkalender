import os as _os; FK = _os.environ.get("FK_ROOT") or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
import sys, types
from datetime import date, datetime, timedelta, time
from zoneinfo import ZoneInfo
pkg = types.ModuleType("familienkalender"); pkg.__path__ = [FK + "/custom_components/familienkalender"]
sys.modules["familienkalender"] = pkg
from familienkalender import recurrence as r, holidays_de as h, model as m, ics
TZ = ZoneInfo("Europe/Berlin")

# Feiertage
assert h.easter(2026) == date(2026, 4, 5) and h.easter(2027) == date(2027, 3, 28) and h.easter(2024) == date(2024, 3, 31)
by = h.holidays(2026, "BY")
assert by[date(2026, 6, 4)] == "Fronleichnam" and date(2026, 8, 15) in by and date(2026, 10, 31) not in by
sn = h.holidays(2026, "SN"); assert sn[date(2026, 11, 18)] == "Buß- und Bettag"
assert h.holidays(2025, "SN")[date(2025, 11, 19)] == "Buß- und Bettag"
assert date(2026, 3, 8) in h.holidays(2026, "BE") and date(2026, 3, 8) in h.holidays(2026, "MV")
assert len(h.holidays(2026, "HH")) == 10 and len(h.holidays(2026, "BY")) == 13

# Wiederholung
assert list(r.iter_dates(date(2026, 1, 31), "monthly", until=date(2026, 6, 30))) == [date(2026, 1, 31), date(2026, 3, 31), date(2026, 5, 31)]
assert list(r.iter_dates(date(2024, 2, 29), "yearly", until=date(2032, 12, 31))) == [date(2024, 2, 29), date(2028, 2, 29), date(2032, 2, 29)]
assert len(list(r.iter_dates(date(2026, 1, 1), "daily", count=10))) == 10
assert r.occurrences(date(2026, 1, 5), 1, "weekly", date(2026, 2, 1), date(2026, 3, 1)) == [date(2026, 2, 2), date(2026, 2, 9), date(2026, 2, 16), date(2026, 2, 23)]

# Termine + Sommerzeit: Wöchentlich 17:00 bleibt 17:00 über die Zeitumstellung
ev = m.clean_event({"title": "Training", "users": ["u1"], "start": "2026-03-23T17:00:00+01:00", "end": "2026-03-23T18:30:00+01:00",
                    "recurrence": {"freq": "weekly"}, "reminders": [30]}, {"u1"}, TZ)
ev["uid"] = "x"
occ = m.expand(ev, datetime(2026, 3, 20, tzinfo=TZ), datetime(2026, 4, 10, tzinfo=TZ), TZ)
assert [o.start.strftime("%d.%m %H:%M %z") for o in occ] == ["23.03 17:00 +0100", "30.03 17:00 +0200", "06.04 17:00 +0200"], [o.start for o in occ]
ev["exdates"] = ["2026-03-30"]
assert len(m.expand(ev, datetime(2026, 3, 20, tzinfo=TZ), datetime(2026, 4, 10, tzinfo=TZ), TZ)) == 2
# Ganztägig mehrtägig, Überlappung am Rand
ad = m.clean_event({"title": "Urlaub", "users": ["u1"], "all_day": True, "start": "2026-11-03", "end": "2026-11-06"}, {"u1"}, TZ); ad["uid"] = "y"
assert len(m.expand(ad, datetime(2026, 11, 5, tzinfo=TZ), datetime(2026, 11, 6, tzinfo=TZ), TZ)) == 1
assert len(m.expand(ad, datetime(2026, 11, 6, tzinfo=TZ), datetime(2026, 11, 7, tzinfo=TZ), TZ)) == 0
# Validierung
for bad in [{"title": "", "users": ["u1"], "start": "2026-01-01"}, {"title": "a", "users": ["zz"], "start": "2026-01-01"}, {"title": "a", "users": ["u1"], "start": "kaputt"}]:
    try: m.clean_event(bad, {"u1"}, TZ); raise SystemExit("hätte scheitern müssen")
    except m.EventError: pass

# ICS Rundreise
ev2 = dict(ev); ev2["recurrence"] = {"freq": "weekly", "interval": 1, "until": "2026-06-30"}; ev2["description"] = "Halle 2, Eingang; Süd"
txt = ics.build_ics([ev2, ad], {"u1": "Papa"}, TZ)
assert "RRULE:FREQ=WEEKLY;INTERVAL=1;UNTIL=20260630T215959Z" in txt, txt
back = ics.parse_ics(txt, TZ)
assert back[0]["title"] == "Training" and back[0]["recurrence"]["until"] == "2026-06-30" and back[0]["start"] == "2026-03-23T17:00:00+01:00", back[0]
assert back[0]["exdates"] == ["2026-03-30"] and back[0]["reminders"] == [30]
assert back[1]["all_day"] and back[1]["end"] == "2026-11-06"
assert "Halle 2, Eingang; Süd" in back[0]["description"]

# Fremde ICS (Google/Outlook-Stil)
g = """BEGIN:VCALENDAR\r\nVERSION:2.0\r\nBEGIN:VEVENT\r\nUID:abc@google.com\r\nDTSTART;TZID=W. Europe Standard Time:20261102T080000\r\nDTEND;TZID=W. Europe Standard Time:20261102T090000\r\nRRULE:FREQ=WEEKLY;BYDAY=MO,WE;COUNT=6\r\nSUMMARY:Schwimmen mit sehr langem Titel der umgebrochen wird weil er l\r\n änger ist\r\nBEGIN:VALARM\r\nTRIGGER:-PT15M\r\nEND:VALARM\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nUID:abc@google.com\r\nRECURRENCE-ID;TZID=Europe/Berlin:20261104T080000\r\nDTSTART;TZID=Europe/Berlin:20261104T100000\r\nDTEND;TZID=Europe/Berlin:20261104T110000\r\nSUMMARY:Schwimmen verschoben\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nUID:z@x\r\nDTSTART:20261224T170000Z\r\nDURATION:PT2H\r\nSUMMARY:Bescherung\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n"""
p = ics.parse_ics(g, TZ)
titles = [x["title"] for x in p]
assert titles[0].endswith("länger ist"), titles
assert len(p) == 3, p  # Mo+Mi-Serie (eine Serie mit Wochentagen), Bescherung, verschobenes
mo = p[0]
assert mo["start"].startswith("2026-11-02T08:00") and mo["exdates"] == ["2026-11-04"]
assert mo["recurrence"] == {"freq": "weekly", "interval": 1, "until": "2026-11-18", "byday": [0, 2]}, mo["recurrence"]
assert p[1]["start"] == "2026-12-24T18:00:00+01:00" and p[1]["end"] == "2026-12-24T20:00:00+01:00"
assert mo["reminders"] == [15]

# Benutzerdefinierte Wiederholungen
from datetime import date as _d
from familienkalender.recurrence import iter_dates as _it
L = lambda *a, **k: [x.isoformat() for x in _it(*a, **k)]
assert L(_d(2026, 11, 30), "weekly", 2, _d(2027, 1, 10)) == ["2026-11-30", "2026-12-14", "2026-12-28"]
assert L(_d(2026, 11, 30), "daily", 3, _d(2026, 12, 8)) == ["2026-11-30", "2026-12-03", "2026-12-06"]
assert L(_d(2026, 11, 30), "monthly", 3, _d(2027, 6, 30)) == ["2026-11-30", "2027-05-30"], "Feb hat keinen 30."
# alle 2 Wochen Di + Do, Start an einem Mittwoch: Di davor wird übersprungen
assert L(_d(2026, 12, 2), "weekly", 2, _d(2026, 12, 31), byday=[1, 3]) == ["2026-12-03", "2026-12-15", "2026-12-17", "2026-12-29", "2026-12-31"]
assert L(_d(2026, 12, 2), "weekly", 1, None, 3, byday=[0, 4]) == ["2026-12-04", "2026-12-07", "2026-12-11"], "COUNT mit Wochentagen"
# Prüfung und Grenzen
from familienkalender.model import clean_event as _ce
_ne = lambda raw, users: _ce(raw, set(users), TZ)
_b = {"title": "x", "users": ["u1"], "all_day": True, "start": "2026-11-30", "end": "2026-12-01"}
r = _ne({**_b, "recurrence": {"freq": "weekly", "interval": 500, "byday": [0, 2, 2, 9]}}, ["u1"])["recurrence"]
assert r == {"freq": "weekly", "interval": 99, "until": None, "byday": [0, 2]}, r
r = _ne({**_b, "recurrence": {"freq": "monthly", "interval": 2, "byday": [1]}}, ["u1"])["recurrence"]
assert r == {"freq": "monthly", "interval": 2, "until": None}, r
# Export mit BYDAY und wieder einlesen
ev = {"uid": "x1", "title": "Training", "users": [], "all_day": False, "start": "2026-12-01T17:00:00+01:00", "end": "2026-12-01T18:30:00+01:00",
      "recurrence": {"freq": "weekly", "interval": 2, "until": "2027-02-01", "byday": [1, 3]}, "exdates": [], "reminders": []}
txt = ics.build_ics([ev], {}, TZ)
if True:
    assert "RRULE:FREQ=WEEKLY;INTERVAL=2;BYDAY=TU,TH;UNTIL=" in txt, txt
    back = ics.parse_ics(txt, TZ)[0]["recurrence"]
    assert back["byday"] == [1, 3] and back["interval"] == 2, back
print("ALLE TESTS OK")
