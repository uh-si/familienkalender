"""Gesetzliche Feiertage, offline berechnet.

Deutschland je Bundesland; Österreich (bundesweit, Auswahl je Bundesland wegen der Schulferien);
Schweiz je Kanton (Hauptregel); Spanien, Frankreich, Italien und Ungarn landesweit
(regionale Feiertage dieser Länder sind bewusst nicht enthalten).
Namen sind deutsch – die Übersetzung in die Anzeigesprache macht i18n.tr_name bzw. die Karte.
Reines Python, keine Home-Assistant-Abhängigkeit.

Quellen (Stand 12/2026):
- ES: Estatuto de los Trabajadores art. 37.2, RD 2001/1983 art. 45; Resolución DG Trabajo
  17.10.2025 (BOE 28.10.2025): 6. Januar in allen Comunidades festgelegt.
- FR: Code du travail art. L3133-1 (11 fêtes légales).
- IT: Legge 260/1949 art. 2 (+ L. 54/1977), Legge 151/2025: 4. Oktober ab 2026.
- HU: Mt. (2012. évi I. tv.) 102. § (1); 24. Dezember ab 2026 (2026. évi LXXII. tv.).
- AT: Feiertagsruhegesetz 1957 § 1 (Karfreitag seit 2019 kein allgemeiner Feiertag mehr).
- CH: Bundesamt für Justiz, „Gesetzliche Feiertage in der Schweiz“ (gesetzliche Feiertage und
  Tage, die wie gesetzliche Feiertage behandelt werden; Hauptregel je Kanton). Abweichend davon
  nach kantonalem Recht: ZH Ruhetags- und Ladenöffnungsgesetz § 1 (kein Berchtoldstag),
  AG VV Arbeitsgesetz (Regel der Bezirke Aarau, Brugg, Kulm, Lenzburg, Zofingen), NE Loi sur le
  dimanche et les jours fériés art. 3. In einigen Kantonen gelten je Bezirk oder Gemeinde andere
  Tage (z. B. katholische Gemeinden im Aargau, Bucheggberg SO, Le Landeron NE) – die zeigt der
  Kalender nicht; man trägt sie bei Bedarf als jährlichen Termin ein.
"""
from __future__ import annotations

from datetime import date, timedelta

STATES = {
    "BW": "Baden-Württemberg",
    "BY": "Bayern",
    "BE": "Berlin",
    "BB": "Brandenburg",
    "HB": "Bremen",
    "HH": "Hamburg",
    "HE": "Hessen",
    "MV": "Mecklenburg-Vorpommern",
    "NI": "Niedersachsen",
    "NW": "Nordrhein-Westfalen",
    "RP": "Rheinland-Pfalz",
    "SL": "Saarland",
    "SN": "Sachsen",
    "ST": "Sachsen-Anhalt",
    "SH": "Schleswig-Holstein",
    "TH": "Thüringen",
}


# Länder mit landesweiten Feiertagen (Schlüssel wie Bundesländer zweistellig, kollidiert nicht)
COUNTRIES = {"ES": "Spanien", "FR": "Frankreich", "IT": "Italien", "HU": "Ungarn"}

# Österreich: Bundesländer (ISO 3166-2:AT) → Code der OpenHolidays API
AT_STATES = {
    "AT-1": ("Burgenland", "AT-BL"), "AT-2": ("Kärnten", "AT-KÄ"), "AT-3": ("Niederösterreich", "AT-NÖ"),
    "AT-4": ("Oberösterreich", "AT-OÖ"), "AT-5": ("Salzburg", "AT-SB"), "AT-6": ("Steiermark", "AT-SM"),
    "AT-7": ("Tirol", "AT-TI"), "AT-8": ("Vorarlberg", "AT-VA"), "AT-9": ("Wien", "AT-WI"),
}

# Schweiz: Kantone (ISO 3166-2:CH, gleich wie bei der OpenHolidays API)
CH_CANTONS = {
    "CH-AG": "Aargau", "CH-AI": "Appenzell Innerrhoden", "CH-AR": "Appenzell Ausserrhoden", "CH-BE": "Bern",
    "CH-BL": "Basel-Landschaft", "CH-BS": "Basel-Stadt", "CH-FR": "Freiburg", "CH-GE": "Genf", "CH-GL": "Glarus",
    "CH-GR": "Graubünden", "CH-JU": "Jura", "CH-LU": "Luzern", "CH-NE": "Neuenburg", "CH-NW": "Nidwalden",
    "CH-OW": "Obwalden", "CH-SG": "St. Gallen", "CH-SH": "Schaffhausen", "CH-SO": "Solothurn", "CH-SZ": "Schwyz",
    "CH-TG": "Thurgau", "CH-TI": "Tessin", "CH-UR": "Uri", "CH-VD": "Waadt", "CH-VS": "Wallis", "CH-ZG": "Zug",
    "CH-ZH": "Zürich",
}
# Kantone mit kantonsweit einheitlichen Schulferien der Volksschule (EDK/IDES-Übersicht ohne „kommunal“
# und ohne „Daten variabel“; BL und OW nur mit dokumentierten Ausnahmen, die school.py herausfiltert).
# In den übrigen Kantonen legen Gemeinden oder Regionen die Ferien fest – dort zeigt der Kalender keine.
CH_SCHOOL = {"CH-BL", "CH-GE", "CH-GL", "CH-JU", "CH-LU", "CH-NE", "CH-NW", "CH-OW", "CH-SH", "CH-TI",
             "CH-UR", "CH-VD", "CH-ZG"}


def is_germany(state: str) -> bool:
    """True für deutsche Bundesländer."""
    return str(state or "").upper() in STATES


def has_school(state: str) -> bool:
    """Gibt es Schulferien (OpenHolidays API) für diese Auswahl? DE, AT und Kantone mit einheitlichen Ferien."""
    return school_code(state) is not None


def school_code(state: str) -> tuple[str, str] | None:
    """(Land, Gebietscode) für die OpenHolidays API, z. B. ("AT", "AT-WI")."""
    s = str(state or "").upper()
    if s in STATES:
        return "DE", f"DE-{s}"
    if s in AT_STATES:
        return "AT", AT_STATES[s][1]
    if s in CH_SCHOOL:
        return "CH", s
    return None


def easter(year: int) -> date:
    """Ostersonntag (Gauß/Meeus, gregorianisch)."""
    a = year % 19
    b, c = divmod(year, 100)
    d, e = divmod(b, 4)
    f = (b + 8) // 25
    g = (b - f + 1) // 3
    h = (19 * a + b - d - g + 15) % 30
    i, k = divmod(c, 4)
    l = (32 + 2 * e + 2 * i - h - k) % 7
    m = (a + 11 * h + 22 * l) // 451
    month, day = divmod(h + l - 7 * m + 114, 31)
    return date(year, month, day + 1)


def holidays(year: int, state: str, assumption_by: bool = True) -> dict[date, str]:
    """Feiertage eines Jahres für ein Bundesland.

    assumption_by: Mariä Himmelfahrt in Bayern mitzählen (gilt in Gemeinden
    mit überwiegend katholischer Bevölkerung, also in den meisten).
    """
    state = str(state or "BY").upper()
    if state in COUNTRIES:
        return _country(year, state)
    if state in AT_STATES:
        return _austria(year)
    if state in CH_CANTONS:
        return _switzerland(year, state)
    e = easter(year)
    h: dict[date, str] = {
        date(year, 1, 1): "Neujahr",
        e - timedelta(days=2): "Karfreitag",
        e + timedelta(days=1): "Ostermontag",
        date(year, 5, 1): "Tag der Arbeit",
        e + timedelta(days=39): "Christi Himmelfahrt",
        e + timedelta(days=50): "Pfingstmontag",
        date(year, 10, 3): "Tag der Deutschen Einheit",
        date(year, 12, 25): "1. Weihnachtsfeiertag",
        date(year, 12, 26): "2. Weihnachtsfeiertag",
    }
    if state in ("BW", "BY", "ST"):
        h[date(year, 1, 6)] = "Heilige Drei Könige"
    if (state == "BE" and year >= 2019) or (state == "MV" and year >= 2023):
        h[date(year, 3, 8)] = "Internationaler Frauentag"
    if state == "BB":
        h[e] = "Ostersonntag"
        h[e + timedelta(days=49)] = "Pfingstsonntag"
    if state in ("BW", "BY", "HE", "NW", "RP", "SL"):
        h[e + timedelta(days=60)] = "Fronleichnam"
    if state == "SL" or (state == "BY" and assumption_by):
        h[date(year, 8, 15)] = "Mariä Himmelfahrt"
    if state == "TH" and year >= 2019:
        h[date(year, 9, 20)] = "Weltkindertag"
    reformation = {"BB", "MV", "SN", "ST", "TH"}
    if year >= 2018:
        reformation |= {"HB", "HH", "NI", "SH"}
    if state in reformation or year == 2017:
        h[date(year, 10, 31)] = "Reformationstag"
    if state in ("BW", "BY", "NW", "RP", "SL"):
        h[date(year, 11, 1)] = "Allerheiligen"
    if state == "SN":
        # Mittwoch vor dem 23. November
        d = date(year, 11, 22)
        while d.weekday() != 2:
            d -= timedelta(days=1)
        h[d] = "Buß- und Bettag"
    return h


def _country(year: int, c: str) -> dict[date, str]:
    """Landesweite gesetzliche Feiertage von Spanien, Frankreich, Italien, Ungarn."""
    e = easter(year)
    if c == "ES":
        return {
            date(year, 1, 1): "Neujahr",
            date(year, 1, 6): "Heilige Drei Könige",
            e - timedelta(days=2): "Karfreitag",
            date(year, 5, 1): "Tag der Arbeit",
            date(year, 8, 15): "Mariä Himmelfahrt",
            date(year, 10, 12): "Spanischer Nationalfeiertag",
            date(year, 11, 1): "Allerheiligen",
            date(year, 12, 6): "Tag der Verfassung (Spanien)",
            date(year, 12, 8): "Mariä Empfängnis",
            date(year, 12, 25): "1. Weihnachtsfeiertag",
        }
    if c == "FR":
        return {
            date(year, 1, 1): "Neujahr",
            e + timedelta(days=1): "Ostermontag",
            date(year, 5, 1): "Tag der Arbeit",
            date(year, 5, 8): "Tag des Sieges 1945",
            e + timedelta(days=39): "Christi Himmelfahrt",
            e + timedelta(days=50): "Pfingstmontag",
            date(year, 7, 14): "Französischer Nationalfeiertag",
            date(year, 8, 15): "Mariä Himmelfahrt",
            date(year, 11, 1): "Allerheiligen",
            date(year, 11, 11): "Waffenstillstand 1918",
            date(year, 12, 25): "1. Weihnachtsfeiertag",
        }
    if c == "IT":
        h = {
            date(year, 1, 1): "Neujahr",
            date(year, 1, 6): "Heilige Drei Könige",
            e: "Ostersonntag",
            e + timedelta(days=1): "Ostermontag",
            date(year, 4, 25): "Tag der Befreiung (Italien)",
            date(year, 5, 1): "Tag der Arbeit",
            date(year, 6, 2): "Tag der Republik (Italien)",
            date(year, 8, 15): "Mariä Himmelfahrt",
            date(year, 11, 1): "Allerheiligen",
            date(year, 12, 8): "Mariä Empfängnis",
            date(year, 12, 25): "1. Weihnachtsfeiertag",
            date(year, 12, 26): "2. Weihnachtsfeiertag",
        }
        if year >= 2026:
            h[date(year, 10, 4)] = "Franz von Assisi"
        return h
    if c == "HU":
        h = {
            date(year, 1, 1): "Neujahr",
            date(year, 3, 15): "Ungarischer Nationalfeiertag (15. März)",
            e - timedelta(days=2): "Karfreitag",
            e + timedelta(days=1): "Ostermontag",
            date(year, 5, 1): "Tag der Arbeit",
            e + timedelta(days=50): "Pfingstmontag",
            date(year, 8, 20): "Staatsgründungsfeiertag (Ungarn)",
            date(year, 10, 23): "Ungarischer Nationalfeiertag (23. Oktober)",
            date(year, 11, 1): "Allerheiligen",
            date(year, 12, 25): "1. Weihnachtsfeiertag",
            date(year, 12, 26): "2. Weihnachtsfeiertag",
        }
        if year >= 2026:
            h[date(year, 12, 24)] = "Heiligabend"
        return h
    return {}


def _austria(year: int) -> dict[date, str]:
    """Österreich: bundesweite gesetzliche Feiertage (Feiertagsruhegesetz § 1)."""
    e = easter(year)
    return {
        date(year, 1, 1): "Neujahr",
        date(year, 1, 6): "Heilige Drei Könige",
        e + timedelta(days=1): "Ostermontag",
        date(year, 5, 1): "Staatsfeiertag",
        e + timedelta(days=39): "Christi Himmelfahrt",
        e + timedelta(days=50): "Pfingstmontag",
        e + timedelta(days=60): "Fronleichnam",
        date(year, 8, 15): "Mariä Himmelfahrt",
        date(year, 10, 26): "Nationalfeiertag",
        date(year, 11, 1): "Allerheiligen",
        date(year, 12, 8): "Mariä Empfängnis",
        date(year, 12, 25): "Christtag",
        date(year, 12, 26): "Stefanitag",
    }


# Schweiz: Feiertage je Kanton (Hauptregel). Kürzel: NY Neujahr, B2 Berchtoldstag, E6 Dreikönigstag,
# J19 Josefstag, GF Karfreitag, EM Ostermontag, L1 1. Mai, A Auffahrt, WM Pfingstmontag, CC Fronleichnam,
# MH Mariä Himmelfahrt, AS Allerheiligen, IC Mariä Empfängnis, X Weihnachtstag, S Stephanstag.
# Der 1. August gilt überall. Besondere Tage stehen in _CH_SPECIAL.
_CH = {
    "CH-ZH": "NY GF EM L1 A WM X S",
    "CH-BE": "NY B2 GF EM A WM X S",
    "CH-LU": "NY B2 GF EM A WM CC MH AS IC X S",
    "CH-UR": "NY E6 J19 GF EM A WM CC MH AS IC X S",
    "CH-SZ": "NY E6 J19 GF EM A WM CC MH AS IC X S",
    "CH-OW": "NY B2 GF EM A WM CC MH AS IC X S",
    "CH-NW": "NY B2 J19 GF EM A WM CC MH AS IC X S",
    "CH-GL": "NY B2 GF EM A WM AS X S",
    "CH-ZG": "NY B2 GF EM A WM CC MH AS IC X S",
    "CH-FR": "NY B2 GF EM A WM CC MH AS IC X S",
    "CH-SO": "NY B2 GF EM A WM CC MH AS X S",
    "CH-BS": "NY GF EM L1 A WM X S",
    "CH-BL": "NY GF EM L1 A WM X S",
    "CH-SH": "NY B2 GF EM L1 A WM X S",
    "CH-AR": "NY GF EM A WM X S*",
    "CH-AI": "NY GF EM A WM CC MH AS IC X S*",
    "CH-SG": "NY B2 GF EM A WM AS X S",
    "CH-GR": "NY GF EM A WM X S",
    "CH-AG": "NY B2 GF EM A WM X S",
    "CH-TG": "NY B2 GF EM L1 A WM X S",
    "CH-TI": "NY E6 J19 EM L1 A WM CC MH AS IC X S",
    "CH-VD": "NY B2 GF EM A WM X",
    "CH-VS": "NY B2 J19 EM A WM CC MH AS IC X S",
    "CH-NE": "NY GF L1 A X",
    "CH-GE": "NY GF EM A WM X",
    "CH-JU": "NY B2 GF EM L1 A WM CC MH AS X",
}
_CH_NAMES = {
    "NY": "Neujahr", "B2": "Berchtoldstag", "E6": "Heilige Drei Könige", "J19": "Josefstag", "GF": "Karfreitag",
    "EM": "Ostermontag", "L1": "Tag der Arbeit", "A": "Auffahrt", "WM": "Pfingstmontag", "CC": "Fronleichnam",
    "MH": "Mariä Himmelfahrt", "AS": "Allerheiligen", "IC": "Mariä Empfängnis", "X": "Weihnachtstag", "S": "Stephanstag",
}


def _nth_weekday(year: int, month: int, weekday: int, n: int) -> date:
    """n-ter Wochentag (0 = Mo) eines Monats."""
    d = date(year, month, 1)
    d += timedelta(days=(weekday - d.weekday()) % 7)
    return d + timedelta(days=7 * (n - 1))


def _switzerland(year: int, canton: str) -> dict[date, str]:
    """Schweiz: Feiertage eines Kantons (Hauptregel, siehe Modulbeschreibung)."""
    e = easter(year)
    fixed = {"NY": date(year, 1, 1), "B2": date(year, 1, 2), "E6": date(year, 1, 6), "J19": date(year, 3, 19),
             "GF": e - timedelta(days=2), "EM": e + timedelta(days=1), "L1": date(year, 5, 1),
             "A": e + timedelta(days=39), "WM": e + timedelta(days=50), "CC": e + timedelta(days=60),
             "MH": date(year, 8, 15), "AS": date(year, 11, 1), "IC": date(year, 12, 8),
             "X": date(year, 12, 25), "S": date(year, 12, 26)}
    h: dict[date, str] = {date(year, 8, 1): "Bundesfeiertag"}
    for code in _CH.get(canton, "NY A X").split():
        if code.endswith("*"):
            # AR, AI: Stephanstag nicht, wenn der Weihnachtstag auf einen Montag oder Freitag fällt
            code = code[:-1]
            if date(year, 12, 25).weekday() in (0, 4):
                continue
        h[fixed[code]] = _CH_NAMES[code]
    if canton == "CH-GL":
        # Näfelser Fahrt: erster Donnerstag im April, in der Karwoche eine Woche später
        d = _nth_weekday(year, 4, 3, 1)
        if d == e - timedelta(days=3):
            d += timedelta(days=7)
        h[d] = "Näfelser Fahrt"
    if canton == "CH-OW":
        h[date(year, 9, 25)] = "Bruder-Klausen-Fest"
    if canton == "CH-AI":
        h[date(year, 9, 22)] = "Mauritiustag"  # im inneren Landesteil
    if canton == "CH-TI":
        h[date(year, 6, 29)] = "Peter und Paul"
    if canton == "CH-VD":
        h[_nth_weekday(year, 9, 6, 3) + timedelta(days=1)] = "Bettagsmontag"  # Montag nach dem 3. Sonntag im September
    if canton == "CH-GE":
        h[_nth_weekday(year, 9, 6, 1) + timedelta(days=4)] = "Genfer Bettag"  # Donnerstag nach dem 1. Sonntag im September
        h[date(year, 12, 31)] = "Wiederherstellung der Republik (Genf)"
    if canton == "CH-NE":
        h[date(year, 3, 1)] = "Ausrufung der Republik (Neuenburg)"
        if date(year, 1, 1).weekday() == 6:
            h[date(year, 1, 2)] = "Berchtoldstag"
        if date(year, 12, 25).weekday() == 6:
            h[date(year, 12, 26)] = "Stephanstag"
    if canton == "CH-JU":
        h[date(year, 6, 23)] = "Fest der Unabhängigkeit (Jura)"
    return h


def holidays_between(start: date, end: date, state: str, assumption_by: bool = True) -> list[dict]:
    """Feiertage im Zeitraum [start, end) als Liste {date, name}."""
    out = []
    for y in range(start.year, end.year + 1):
        for d, n in holidays(y, state, assumption_by).items():
            if start <= d < end:
                out.append({"date": d.isoformat(), "name": n})
    return sorted(out, key=lambda x: x["date"])
