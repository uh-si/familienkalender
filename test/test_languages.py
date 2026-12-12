"""Statische Sprachprüfung aller sechs Sprachen (de, en, hu, es, fr, it).

1. Karte: gleiche Schlüssel, gleiche Listenlängen, jede Textfunktion liefert für Beispielwerte
   einen Text ohne „undefined“/„NaN“; Mehrzahl stimmt (1 vs. 2 vs. 0 im Französischen).
2. Französische Typografie: geschütztes Leerzeichen vor : ; ? ! und innerhalb « », keine
   normalen Leerzeichen davor (Karte, HA-Übersetzung, Python-Texte).
3. Home-Assistant-Übersetzungen: gleiche Schlüssel, gleiche Platzhalter {…} wie Englisch.
4. Feiertagsnamen: Tabelle in Python und Karte identisch, jede Sprache vollständig.
5. Feiertage ES/FR/IT/HU 2026/2027 gegen die amtlichen Listen.
6. Backend-Texte: Erinnerung (Push + Ansage), Abendnachricht Stundenplan, Assist-Antworten,
   Zeitangaben-Erkennung in jeder Sprache.
"""
import os as _os; FK = _os.environ.get("FK_ROOT") or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
import json, re, subprocess, sys, importlib.util
from datetime import date, datetime, timedelta, timezone
sys.path.insert(0, FK + "/test/stubs"); sys.path.insert(0, FK + "/custom_components")
import make  # noqa: F401  (HA-Attrappen)

C = FK + "/custom_components/familienkalender"
LANGS = ["de", "en", "hu", "es", "fr", "it"]
FAILS = []
def check(name, ok, info=""):
    print(("OK  " if ok else "FEHLER ") + name + ("" if ok else f"\n     {info}"))
    if not ok:
        FAILS.append(name)

NB, NNB = " ", " "
def fr_typo(text: str) -> list[str]:
    """Verstöße gegen die französische Typografie in einem Text."""
    bad = []
    t = re.sub(r"(?:https?|webcal)://\S*|\d+:\d+|notify\.\S+|/config/\S+|\{[^}]*\}|<[^>]+>", " ", text)
    for m in re.finditer(r"(.)([:;?!»])", t):
        prev, ch = m.group(1), m.group(2)
        if ch == "»":
            if prev != NB:
                bad.append(t[max(0, m.start() - 12):m.end() + 2])
        elif prev not in (NB, NNB):
            bad.append(t[max(0, m.start() - 12):m.end() + 2])
    for m in re.finditer(r"«(.)", t):
        if m.group(1) != NB:
            bad.append(t[m.start():m.end() + 12])
    return bad

# ------------------------------------------------------------------ 1. Karte
node = r"""
const fs=require("fs"); const src=fs.readFileSync(process.argv[2],"utf8");
const a=src.indexOf("const cap1"); const b=src.indexOf("\n};\n", src.indexOf("const I18N"))+3;
const I18N=new Function(src.slice(a,b)+"; return I18N;")();
const d1=new Date(2026,11,1), d8=new Date(2026,11,8), d24=new Date(2026,11,24), d2=new Date(2027,0,2);
const out={};
for (const [l,T] of Object.entries(I18N)) {
  const r={keys:Object.keys(T).sort(), srv:Object.keys(T.srv).sort(), lens:{}, texts:[], calls:{}};
  for (const [k,v] of Object.entries(T)) {
    if (Array.isArray(v)) r.lens[k]=v.length;
    if (typeof v==="string") r.texts.push(v);
    if (Array.isArray(v)) v.flat(3).forEach(x=>typeof x==="string"&&r.texts.push(x));
    if (typeof v==="function") {
      const res=[];
      const argsets={monthTitle:[["dezember",2026]],longDate:[["Dienstag",1,"dezember",2026]],shortDate:[["Di",8,"dez"]],dayTitle:[[1,"dezember"],[8,"dezember"]],
        span:[["nov","dez",2026]],listUntil:[[d1],[d8]],until:[[d1],[d8],[new Date(2026,11,11)]],sheetWeek:[[d1,new Date(2026,11,7)],[new Date(2026,10,30),new Date(2026,11,6)],[new Date(2026,11,28),new Date(2027,0,3)]],
        sheetDay:[[d1]],printedOn:[["11.12.2026"]],confOne:[[["Lena"],"Di 8 Dez","15:00","Zahnarzt","15:00–16:00",""],[["Lena","Max"],"Di 8 Dez","15:00","Zahnarzt","15:00–16:00","Abo"],[[],"Di 8 Dez","15:00","X","15:00–16:00",""]],
        every:[[2,"weekly"],[3,"monthly"]],ttCellTitle:[["Montag",1,""],["Montag",3,"A"]],ttGridCopy:[["Lena"]],q:[["X"]],subFrom:[["Müll"]],subTip:[["Müll"]],
        delRec:[["X"]],delFinal:[["X"]],bulkInfo:[["abc"]],bulkRange:[["1. Dez.","24. Dez."]],pdfSendTo:[["Lena"]],pdfSent:[["Lena"]],ttSheetTitle:[["Lena"]]};
      const sets=argsets[k]||[[0],[1],[2],[5]];
      for (const a of sets) { try { res.push(String(v(...a))); } catch(e) { res.push("THROW "+e.message); } }
      r.calls[k]=res; res.forEach(x=>r.texts.push(x));
    }
  }
  Object.values(T.srv).forEach(x=>r.texts.push(x));
  out[l]=r;
}
console.log(JSON.stringify(out));
"""
open("/tmp/lang_dump.js", "w").write(node)
res = subprocess.run(["node", "/tmp/lang_dump.js", C + "/frontend/familienkalender-card.js"], capture_output=True, text=True)
D = json.loads(res.stdout)
for l in LANGS:
    check(f"Karte {l}: Sprache vorhanden", l in D)
ref = D["de"]
for l in LANGS[1:]:
    check(f"Karte {l}: gleiche Schlüssel wie de", D[l]["keys"] == ref["keys"] and D[l]["srv"] == ref["srv"],
          set(ref["keys"]) ^ set(D[l]["keys"]))
    check(f"Karte {l}: gleiche Listenlängen", D[l]["lens"] == ref["lens"],
          {k: (ref["lens"].get(k), D[l]["lens"].get(k)) for k in set(ref["lens"]) | set(D[l]["lens"]) if ref["lens"].get(k) != D[l]["lens"].get(k)})
for l in LANGS:
    bad = [x for x in D[l]["texts"] if re.search(r"undefined|NaN|\[object|THROW|\$\{", x)]
    check(f"Karte {l}: alle Textfunktionen liefern sauberen Text", not bad, bad[:5])
    blank = [k for k, v in D[l]["calls"].items() if any(not x.strip() for x in v) and k not in ("uhr",)]
    check(f"Karte {l}: keine leeren Texte", not blank, blank)
# Mehrzahl
calls = {l: D[l]["calls"] for l in LANGS}
check("Mehrzahl es: nEvents(1/2)", calls["es"]["nEvents"][1:3] == ["1 evento", "2 eventos"], calls["es"]["nEvents"])
check("Mehrzahl fr: nEvents(0/1/2) – 0 und 1 Einzahl", calls["fr"]["nEvents"][0:3] == ["0 événement", "1 événement", "2 événements"], calls["fr"]["nEvents"])
check("Mehrzahl it: nEvents(1/2)", calls["it"]["nEvents"][1:3] == ["1 evento", "2 eventi"], calls["it"]["nEvents"])
check("fr: 1er im Datum", calls["fr"]["dayTitle"][0] == "1er dezember" and calls["fr"]["until"][0].startswith("jusqu'au 1er"), calls["fr"]["dayTitle"])
check("it: Elision „all'8“/„all'11“, sonst „al“", calls["it"]["until"][1].startswith("fino all'8") and calls["it"]["until"][2].startswith("fino all'11")
      and calls["it"]["until"][0].startswith("fino al 1º"), calls["it"]["until"])
check("es: „hasta el 1 de diciembre de 2026“", calls["es"]["until"][0] == "hasta el 1 de diciembre de 2026", calls["es"]["until"])
check("es/fr/it: Überschneidung Einzahl/Mehrzahl", " ya tiene " in calls["es"]["confOne"][0] and " ya tienen " in calls["es"]["confOne"][1]
      and " a déjà " in calls["fr"]["confOne"][0] and " ont déjà " in calls["fr"]["confOne"][1]
      and " ha già " in calls["it"]["confOne"][0] and " hanno già " in calls["it"]["confOne"][1], [calls[l]["confOne"][:2] for l in ("es", "fr", "it")])
check("fr: 1re/3e heure", calls["fr"]["ttCellTitle"] == ["Montag, 1re heure", "Montag, 3e heure · A"], calls["fr"]["ttCellTitle"])
fr_bad = [b for x in D["fr"]["texts"] for b in fr_typo(x)]
check("fr Karte: Typografie (geschützte Leerzeichen, « »)", not fr_bad, fr_bad[:8])

# ------------------------------------------------------------------ 3. HA-Übersetzungen
def flat(d, p=""):
    out = {}
    for k, v in d.items():
        if isinstance(v, dict):
            out.update(flat(v, p + "." + k))
        else:
            out[p + "." + k] = v
    return out
tr = {l: flat(json.load(open(f"{C}/translations/{l}.json", encoding="utf-8"))) for l in LANGS}
for l in LANGS:
    check(f"HA {l}: gleiche Schlüssel wie en", set(tr[l]) == set(tr["en"]), set(tr[l]) ^ set(tr["en"]))
    ph = [k for k in tr["en"] if k in tr[l] and set(re.findall(r"\{\w+\}", tr["en"][k])) != set(re.findall(r"\{\w+\}", tr[l][k]))]
    check(f"HA {l}: gleiche Platzhalter", not ph, ph)
    empty = [k for k, v in tr[l].items() if not str(v).strip()]
    check(f"HA {l}: keine leeren Texte", not empty, empty)
fr_bad = [b for v in tr["fr"].values() for b in fr_typo(v)]
check("fr HA: Typografie", not fr_bad, fr_bad[:8])
for l in LANGS:
    opts = json.load(open(f"{C}/translations/{l}.json", encoding="utf-8"))["selector"]["language"]["options"]
    check(f"HA {l}: alle 6 Sprachen in der Auswahl", sorted(opts) == sorted(LANGS), sorted(opts))
    st = json.load(open(f"{C}/translations/{l}.json", encoding="utf-8"))["selector"]["state"]["options"]
    check(f"HA {l}: 16 Bundesländer + 9 AT + 26 CH + ES/FR/IT/HU", len(st) == 55 and all(k in st for k in ("es", "fr", "it", "hu", "at-9", "ch-zh")), len(st))

# ------------------------------------------------------------------ 4./5. Feiertage
from familienkalender import i18n, holidays_de as H
check("Feiertagsnamen: jede Sprache vollständig", all(set(v) == set(i18n.LANGS) for v in i18n.HOLIDAY_NAMES.values()),
      [k for k, v in i18n.HOLIDAY_NAMES.items() if set(v) != set(i18n.LANGS)])
card = open(C + "/frontend/familienkalender-card.js", encoding="utf-8").read()
blk = card[card.index("const HOLIDAY_NAMES = {"):card.index("};", card.index("const HOLIDAY_NAMES = {")) + 2]
card_tab = json.loads("{" + ",".join(l.strip().rstrip(",") for l in blk.splitlines()[1:-1]) + "}")
check("Feiertagsnamen: Karte = Python", card_tab == i18n.HOLIDAY_NAMES)
used = {n for y in (2026, 2027) for st in list(H.STATES) + list(H.COUNTRIES) for n in H.holidays(y, st).values()}
check("Alle berechneten Feiertage sind übersetzt", used <= set(i18n.HOLIDAY_NAMES), used - set(i18n.HOLIDAY_NAMES))
def days(c, y):
    return sorted(d.strftime("%m-%d") for d in H.holidays(y, c))
OFFICIAL = {  # Quellen siehe holidays_de.py
    ("ES", 2026): ["01-01", "01-06", "04-03", "05-01", "08-15", "10-12", "11-01", "12-06", "12-08", "12-25"],
    ("FR", 2026): ["01-01", "04-06", "05-01", "05-08", "05-14", "05-25", "07-14", "08-15", "11-01", "11-11", "12-25"],
    ("FR", 2027): ["01-01", "03-29", "05-01", "05-06", "05-08", "05-17", "07-14", "08-15", "11-01", "11-11", "12-25"],
    ("IT", 2026): ["01-01", "01-06", "04-05", "04-06", "04-25", "05-01", "06-02", "08-15", "10-04", "11-01", "12-08", "12-25", "12-26"],
    ("IT", 2025): ["01-01", "01-06", "04-20", "04-21", "04-25", "05-01", "06-02", "08-15", "11-01", "12-08", "12-25", "12-26"],
    ("HU", 2026): ["01-01", "03-15", "04-03", "04-06", "05-01", "05-25", "08-20", "10-23", "11-01", "12-24", "12-25", "12-26"],
    ("HU", 2025): ["01-01", "03-15", "04-18", "04-21", "05-01", "06-09", "08-20", "10-23", "11-01", "12-25", "12-26"],
    ("ES", 2027): ["01-01", "01-06", "03-26", "05-01", "08-15", "10-12", "11-01", "12-06", "12-08", "12-25"],
}
for (c, y), want in OFFICIAL.items():
    check(f"Feiertage {c} {y}", days(c, y) == want, (days(c, y), want))
check("Bayern unverändert (2026: 13 Tage inkl. Mariä Himmelfahrt)", len(H.holidays(2026, "BY")) == 13, len(H.holidays(2026, "BY")))
check("Länder: keine Schulferien, Bundesländer: ja", not H.is_germany("ES") and not H.is_germany("hu") and H.is_germany("by"))
for l in i18n.LANGS:
    check(f"Übersetzung Feiertag ({l})", i18n.tr_name("Herbstferien Bayern", l).endswith(" Bayern") and i18n.tr_name("Neujahr", l) != "Neujahr")

# ------------------------------------------------------------------ 6. Backend-Texte
from familienkalender import reminders as R, timetable as TT, assist as A, nlp as N
d = date(2026, 12, 15)
for l in LANGS:
    sp = R.SPEAK[l]
    txt = f"{sp['intro']('Lena')}{R.COLON.get(l, ':')} Zahnarzt, {sp['at'](sp['on'](sp['wd'][d.weekday()], d), '15:00')}."
    check(f"Ansage {l}", "{" not in txt and "None" not in txt, txt)
    print("     ", l, "→", txt)
    if l == "fr":
        check("Ansage fr: Typografie", not fr_typo(txt), fr_typo(txt))
check("Ansage es: „a la 1:30“ / „a las 13:00“", R._es_time("1:30") == "a la 1:30" and R._es_time("13:00") == "a las 13:00")
check("Ansage fr: „à 15 h“ / „à 15 h 05“", R._fr_time("15:00") == "à 15 h" and R._fr_time("15:05") == "à 15 h 05")
check("Ansage it: „all'1:30“ / „alle 15:00“", R._it_time("1:30") == "all'1:30" and R._it_time("15:00") == "alle 15:00")
check("Ansage fr: 1er", "1er" in R.SPEAK["fr"]["on"]("mardi", date(2026, 12, 1)))
check("Ansage Alter (Einzahl/Mehrzahl)", R.SPEAK["es"]["age"](1) == "cumple 1 año" and R.SPEAK["es"]["age"](10) == "cumple 10 años"
      and R.SPEAK["fr"]["age"](1) == "aura 1 an" and R.SPEAK["it"]["age"](1) == "compie 1 anno")
check("Stundenplan fr: 1re heure, geschütztes Leerzeichen", TT.MSG["fr"]["cancel"](1, "Maths") == f"1re heure (Maths){NB}: cours annulé")
for l in LANGS:
    m = TT.MSG[l]
    check(f"Stundenplan-Nachricht {l}", all(k in m for k in ("title", "wd", "time", "cancel", "sub", "none", "free")) and len(m["wd"]) == 7)
for l in LANGS:
    t = A.TXT[l]
    keys = set(A.TXT["de"])
    check(f"Assist {l}: alle Antwort-Bausteine", set(t) == keys, keys ^ set(t))
# Assist-Antworten zusammensetzen (wie in Answers)
samples = {
    "es": [A.TXT["es"]["events"]("Mañana", A.TXT["es"]["who"]("Lena y Max"), 2, "a las 15:00 Dentista y a las 17:00 Fútbol"),
           A.TXT["es"]["end"]("Lena", "mañana", "13:20"), A.TXT["es"]["end"]("Lena y Max", "mañana", "13:20"),
           A.TXT["es"]["events"]("Hoy", "", 1, "Yoga")],
    "fr": [A.TXT["fr"]["events"]("Demain", A.TXT["fr"]["who"]("Lena et Max"), 2, "à 15 h Dentiste et à 17 h Foot"),
           A.TXT["fr"]["end"]("Lena", "demain", "13:20"), A.TXT["fr"]["free"]("Lena", "demain", "c'est le week-end"),
           A.TXT["fr"]["events"]("Aujourd'hui", "", 1, "Yoga")],
    "it": [A.TXT["it"]["events"]("Domani", A.TXT["it"]["who"]("Lena e Max"), 2, "alle 15:00 Dentista e alle 17:00 Calcio"),
           A.TXT["it"]["end"]("Lena", "domani", "13:20"), A.TXT["it"]["events"]("Oggi", "", 1, "Yoga"),
           A.TXT["it"]["events"]("Oggi", "", 3, "Yoga")],
}
want = {
    "es": ["Mañana Lena y Max tienen 2 eventos: a las 15:00 Dentista y a las 17:00 Fútbol.", "Lena sale del colegio mañana a las 13:20",
           "Lena y Max salen del colegio mañana a las 13:20", "Hoy hay 1 evento: Yoga."],
    "fr": [f"Demain, Lena et Max ont 2 événements{NB}: à 15 h Dentiste et à 17 h Foot.", "Lena finit l'école demain à 13 h 20",
           "Lena n'a pas école demain – c'est le week-end", f"Aujourd'hui, il y a 1 événement{NB}: Yoga."],
    "it": ["Domani Lena e Max hanno 2 eventi: alle 15:00 Dentista e alle 17:00 Calcio.", "Lena esce da scuola domani alle 13:20",
           "Oggi c'è 1 evento: Yoga.", "Oggi ci sono 3 eventi: Yoga."],
}
for l in ("es", "fr", "it"):
    for got, exp in zip(samples[l], want[l]):
        check(f"Assist {l}: „{exp[:45]}…“", got == exp, got)
fr_bad = [b for x in samples["fr"] for b in fr_typo(x)]
check("fr Assist: Typografie", not fr_bad, fr_bad)
# Satzmuster: ohne Akzente zusätzlich, keine doppelten
for kind, sent in A.SENTENCES.items():
    w = A._with_unaccented(sent)
    check(f"Assist-Sätze {kind}: Varianten ohne Akzent, keine Doppelten", len(w) == len(set(w)) and "que hay {q}" not in sent)
check("Assist-Sätze: ohne Akzent ergänzt", "que (hay|tengo|tenemos) (en el calendario|en la agenda|planeado|previsto) {q}" in A._with_unaccented(A.SENTENCES["events"]))
today = date(2026, 12, 11)
for l, q, exp in [("es", "¿Qué hay mañana?", date(2026, 12, 12)), ("es", "¿Qué tiene Lena el próximo lunes?", date(2026, 12, 14)),
                  ("fr", "Qu'est-ce qu'on a après-demain ?", date(2026, 12, 13)), ("fr", "Quel est le programme le 1er juillet ?", date(2027, 7, 1)),
                  ("it", "Cosa c'è venerdì prossimo?", date(2026, 12, 18)), ("it", "Cosa c'è il 3 marzo?", date(2027, 3, 3)),
                  ("de", "Was habe ich heute?", today), ("hu", "Mi a program holnap?", date(2026, 12, 12))]:
    r = N.parse_when(q, l, today)
    check(f"Zeitangabe {l}: {q}", r is not None and r[0] == exp, r)
    check(f"Sprache erkannt: {q}", N.detect_lang(q) == l, N.detect_lang(q))

# Wohlklang bei Aufzählungen: es „y“ → „e“ vor i-/hi-, it „e“ → „ed“ vor e-
check("es: „Lengua, Matemáticas e Inglés“", A._join(["Lengua", "Matemáticas", "Inglés"], A.TXT["es"]), "Lengua, Matemáticas e Inglés")
check("es: „Lena y Hielo“ (hie- bleibt y)", A._join(["Lena", "Hielo"], A.TXT["es"]), "Lena y Hielo")
check("it: „Italiano ed Educazione fisica“", A._join(["Italiano", "Educazione fisica"], A.TXT["it"]), "Italiano ed Educazione fisica")
check("it: „Lena e Max“", A._join(["Lena", "Max"], A.TXT["it"]), "Lena e Max")
print("SPRACH-TESTS", "OK" if not FAILS else f"FEHLGESCHLAGEN ({len(FAILS)}): {FAILS}")
sys.exit(1 if FAILS else 0)
