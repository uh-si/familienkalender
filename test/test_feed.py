"""Abo-Link für Handy-Kalender (feed.py): Schlüssel, Auswahl, Sicherheit, Inhalt, Einstellungen."""
import os as _os; FK = _os.environ.get("FK_ROOT") or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
import sys, asyncio, types, re, logging
sys.path.insert(0, FK + "/test/stubs"); sys.path.insert(0, FK + "/custom_components")
import make
from make import NOW, TZ
from datetime import datetime, date
logging.basicConfig(level=logging.CRITICAL)
import familienkalender as fk
from familienkalender import data as D, feed as F, ics, config_flow as CF
from familienkalender.const import *

ERR = []
def check(name, got, want):
    if got != want:
        ERR.append(name); print(f"FEHLER {name}\n   bekommen: {got!r}\n   erwartet: {want!r}")
    else:
        print("OK  " + name)

class Hass:
    def __init__(self):
        self.config = types.SimpleNamespace(language="de")
        self.services = types.SimpleNamespace(async_services_for_domain=lambda d: {})
    async def async_add_executor_job(self, f, *a): return f(*a)

async def main():
    NOW[0] = datetime(2026, 12, 12, 10, 0, tzinfo=TZ)
    hass = Hass()
    users = D.normalize_users([
        {"id": "u1", "name": "Papa", "active": True, "lang": "de"},
        {"id": "u2", "name": "Mama", "active": True, "lang": "en"},
        {"id": "u3", "name": "Lena", "active": False},
    ])
    t1, t2, ta = F.new_token(), F.new_token(), F.new_token()
    check("Schlüssel: 43 Zeichen, URL-sicher", all(re.fullmatch(r"[A-Za-z0-9_-]{43}", t) for t in (t1, t2, ta)), True)
    check("Schlüssel: zufällig", len({t1, t2, ta}), 3)
    opts = {OPT_STATE: "BY", OPT_USERS: users, OPT_FEEDS: {"u1": t1, "u3": t2, "all": ta}}
    check("normalize_feeds: ungültige raus", F.normalize_feeds({"u1": t1, "u9": t2, "all": ta, "u2": "kurz", "x": 5}, {"u1", "u2"}),
          {"u1": t1, "all": ta})
    data = D.CalendarData(hass, opts); await data.async_load()
    mk = lambda **k: data.create({"title": "T", "users": ["u1"], "all_day": False, "start": "2026-12-15T15:00:00+01:00",
                                  "end": "2026-12-15T16:00:00+01:00", "recurrence": None, "reminders": [30], "location": "",
                                  "description": "", **k}, None)
    mk(title="Zahnarzt Papa", location="Praxis; 1. OG")
    mk(title="Yoga Mama", users=["u2"])
    mk(title="Müll", users=["hh"], all_day=True, start="2026-12-17", end="2026-12-18")
    mk(title="Oma Geburtstag", users=["fe"], all_day=True, start="1950-03-02", end="1950-03-03",
       recurrence={"freq": "yearly", "interval": 1, "until": None})
    mk(title="Uralt", start="2024-01-10T10:00:00+01:00", end="2024-01-10T11:00:00+01:00")
    mk(title="Serie vorbei", start="2023-01-02T10:00:00+01:00", end="2023-01-02T11:00:00+01:00",
       recurrence={"freq": "weekly", "interval": 1, "until": "2024-06-30"})
    mk(title="Serie läuft", start="2025-01-06T18:00:00+01:00", end="2025-01-06T19:00:00+01:00",
       recurrence={"freq": "weekly", "interval": 1, "until": None})
    titles = lambda key: sorted(e["title"] for e in F.select_events(list(data.events.values()), key, date(2026, 12, 12)))
    check("Papa: eigene + Haushalt + Geburtstage, ohne Altes",
          titles("u1"), ["Müll", "Oma Geburtstag", "Serie läuft", "Zahnarzt Papa"])
    check("Mama: ohne Papas Termine", titles("u2"), ["Müll", "Oma Geburtstag", "Yoga Mama"])
    check("Alle", titles("all"), ["Müll", "Oma Geburtstag", "Serie läuft", "Yoga Mama", "Zahnarzt Papa"])

    entry = types.SimpleNamespace(options=opts, state=make.ConfigEntryState.LOADED, runtime_data=fk.Runtime(data, None, None, None),
                                  entry_id="E1")
    hass.config_entries = types.SimpleNamespace(async_entries=lambda d=None: [entry])
    view = F.FeedView(hass)
    check("Ansicht ohne Anmeldung, nur GET", (view.requires_auth, view.url, hasattr(view, "post")),
          (False, "/api/familienkalender/feed/{token}", False))

    r = await view.get(None, t1 + ".ics")
    check("gültiger Link: 200, text/calendar", (r.status, r.content_type, r.charset), (200, "text/calendar", "utf-8"))
    body = r.body.decode()
    check("nicht öffentlich zwischenspeichern", r.headers.get("Cache-Control"), "private, max-age=300")
    check("Kalendername", "X-WR-CALNAME:Familienkalender – Papa" in body, True)
    check("stündlich neu abrufen", ("REFRESH-INTERVAL;VALUE=DURATION:PT1H" in body, "X-PUBLISHED-TTL:PT1H" in body), (True, True))
    check("keine Alarme (Push kommt schon vom Familienkalender)", "VALARM" in body, False)
    check("Ort maskiert", "LOCATION:Praxis\\; 1. OG" in body, True)
    check("kein Fremdtermin", "Yoga Mama" in body, False)
    parsed = ics.parse_ics(body, TZ)
    check("Rücklesen: 4 Termine", sorted(e["title"] for e in parsed), ["Müll", "Oma Geburtstag", "Serie läuft", "Zahnarzt Papa"])
    r = await view.get(None, t1)
    check("auch ohne .ics", r.status, 200)
    r = await view.get(None, ta + ".ics")
    check("„Alle“: Name in HA-Sprache", "X-WR-CALNAME:Familienkalender – Alle" in r.body.decode(), True)
    hass.config.language = "fr"
    r = await view.get(None, ta)
    check("„Alle“ französisch", "X-WR-CALNAME:Calendrier familial – Tous" in r.body.decode(), True)
    # Sicherheit
    r = await view.get(None, t2)
    check("Person inaktiv → 404", r.status, 404)
    r = await view.get(None, F.new_token())
    check("unbekannter Schlüssel → 404", (r.status, r.body), (404, None))
    for bad in ("", "x", "../../etc/passwd", t1[:-1], t1 + "A", t1.replace(t1[0], "%"), "<script>"):
        r = await view.get(None, bad)
        if r.status != 404: check(f"ungültig {bad!r}", r.status, 404)
    entry.state = make.ConfigEntryState.NOT_LOADED
    r = await view.get(None, t1)
    check("nicht geladen → 503", r.status, 503)
    entry.state = make.ConfigEntryState.LOADED
    entry.options = {**opts, OPT_FEEDS: {"all": ta}}
    r = await view.get(None, t1)
    check("Link ausgeschaltet → sofort 404", r.status, 404)
    entry.options = opts
    view2 = F.FeedView(hass)
    st = [(await view2.get(None, F.new_token())).status for _ in range(35)]
    check("viele Fehlversuche → gebremst (429)", (st[:30].count(404), st[30:].count(429)), (30, 5))
    r = await view2.get(None, t1)
    check("… gültiger Link geht trotzdem", r.status, 200)
    src = open(FK + "/custom_components/familienkalender/feed.py", encoding="utf-8").read()
    check("Schlüsselvergleich in konstanter Zeit", "hmac.compare_digest" in src, True)
    check("keine Protokollierung", ("_LOGGER" in src, "process_wrong_login(" in src), (False, False))
    diag = open(FK + "/custom_components/familienkalender/diagnostics.py", encoding="utf-8").read()
    check("Diagnose ohne Schlüssel", "OPT_FEEDS" in diag, False)

    # Links fürs Handy
    hass.config.language = "de"
    url, ext = F.feed_url(hass, t1)
    check("Link mit externer Adresse", (url, ext), (f"https://haus.example/api/familienkalender/feed/{t1}.ics", True))
    make.INTERNAL_ONLY[0] = True
    url, ext = F.feed_url(hass, t1)
    check("nur interne Adresse → Hinweis", (url.startswith("http://homeassistant.local:8123/"), ext), (True, False))
    make.INTERNAL_ONLY[0] = False

    # Einstellungen
    fl = CF.FamilienkalenderOptionsFlow()
    fl.hass = hass; fl.config_entry = entry
    fl.async_show_form = lambda **k: {"type": "form", **k}
    fl.async_create_entry = lambda data: {"type": "create", "data": data}
    r = await fl.async_step_handy_abo()
    links = r["description_placeholders"]["links"]
    check("aktuelle Links angezeigt", (f"`https://haus.example/api/familienkalender/feed/{t1}.ics`" in links, "**Papa:**" in links,
                                        "**Alle:**" in links, t2 in links), (True, True, True, False))
    r = await fl.async_step_handy_abo({"feeds": ["u1", "u2", "all"], "renew": ["all"]})
    check("weiter zur Link-Übersicht", (r["type"], r["step_id"]), ("form", "handy_abo_links"))
    r = await fl.async_step_handy_abo_links({})
    new = r["data"][OPT_FEEDS]
    check("Papa behält Link, Mama neu, Alle erneuert",
          (new["u1"] == t1, bool(re.fullmatch(r"[A-Za-z0-9_-]{43}", new["u2"])), new["all"] != ta, sorted(new)),
          (True, True, True, ["all", "u1", "u2"]))
    check("inaktive Lena entfernt", "u3" in new, False)
    r = await fl.async_step_handy_abo({"feeds": [], "renew": []})
    r2 = await fl.async_step_handy_abo_links({})
    check("alle ausgeschaltet", r2["data"][OPT_FEEDS], {})
    check("ohne Links: Hinweistext", "kein Abo-Link" in r["description_placeholders"]["links"], True)
    r = await fl.async_step_handy_abo({"feeds": ["u1", "u9", "hh", "fe"], "renew": []})
    r2 = await fl.async_step_handy_abo_links({})
    check("nur erlaubte Schlüssel", sorted(r2["data"][OPT_FEEDS]), ["u1"])
    make.INTERNAL_ONLY[0] = True
    r = await fl.async_step_handy_abo()
    check("Warnung: nur Heimnetz", "nur im Heimnetz" in r["description_placeholders"]["links"], True)
    make.INTERNAL_ONLY[0] = False

asyncio.run(main())
print("ABO-LINK OK" if not ERR else f"FEHLGESCHLAGEN: {ERR}")
