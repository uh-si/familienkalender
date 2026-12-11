"""Personen und Zeitangaben aus gesprochenen Fragen lesen (de, en, hu, es, fr, it).

Reines Python, keine Home-Assistant-Abhängigkeit.
"""
from __future__ import annotations

import re
from datetime import date, timedelta

from .query import fold, tokens

WEEKDAYS = {
    "de": [["montag"], ["dienstag"], ["mittwoch"], ["donnerstag"], ["freitag"], ["samstag", "sonnabend"], ["sonntag"]],
    "en": [["monday"], ["tuesday"], ["wednesday"], ["thursday"], ["friday"], ["saturday"], ["sunday"]],
    "hu": [["hetfo"], ["kedd"], ["szerda"], ["csutortok"], ["pentek"], ["szombat"], ["vasarnap"]],
    "es": [["lunes"], ["martes"], ["miercoles"], ["jueves"], ["viernes"], ["sabado"], ["domingo"]],
    "fr": [["lundi"], ["mardi"], ["mercredi"], ["jeudi"], ["vendredi"], ["samedi"], ["dimanche"]],
    "it": [["lunedi"], ["martedi"], ["mercoledi"], ["giovedi"], ["venerdi"], ["sabato"], ["domenica"]],
}
MONTHS = {
    "de": ["januar", "februar", "marz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"],
    "en": ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"],
    "hu": ["januar", "februar", "marcius", "aprilis", "majus", "junius", "julius", "augusztus", "szeptember", "oktober", "november", "december"],
    "es": ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
    "fr": ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"],
    "it": ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"],
}
# Eindeutiger Monatsanfang: fr „juin“/„juillet“, es/it „marzo“ vs. „martes“/„martedì“ – erst der 4. Buchstabe trennt
MONTH_STEM = {"fr": 4, "es": 4, "it": 4}
REL = {
    "de": {"heute": 0, "morgen": 1, "ubermorgen": 2},
    "en": {"today": 0, "tonight": 0, "tomorrow": 1},
    "hu": {"ma": 0, "ma este": 0, "holnap": 1, "holnaputan": 2},
    "es": {"hoy": 0, "esta noche": 0, "esta manana": 0, "esta tarde": 0, "manana": 1, "pasado manana": 2},
    "fr": {"aujourd hui": 0, "ce soir": 0, "demain": 1, "apres demain": 2},
    "it": {"oggi": 0, "stasera": 0, "domani": 1, "dopodomani": 2},
}
WEEK = {
    "de": {"this": ["diese woche", "dieser woche"], "next": ["nachste woche", "nachsten woche", "kommende woche"],
           "weekend": ["wochenende"]},
    "en": {"this": ["this week"], "next": ["next week"], "weekend": ["weekend"]},
    "hu": {"this": ["a heten", "ezen a heten", "ezen a het"], "next": ["jovo heten", "jovo het", "kovetkezo heten"],
           "weekend": ["hetvegen", "hetvege"]},
    "es": {"this": ["esta semana"], "next": ["la proxima semana", "proxima semana", "la semana que viene", "semana que viene"],
           "weekend": ["fin de semana", "finde"]},
    "fr": {"this": ["cette semaine"], "next": ["la semaine prochaine", "semaine prochaine"], "weekend": ["week end", "weekend"]},
    "it": {"this": ["questa settimana"], "next": ["la prossima settimana", "prossima settimana", "la settimana prossima", "settimana prossima"],
           "weekend": ["fine settimana", "weekend"]},
}
# „nächster Montag“ in den anderen Sprachen (Wochentag als {d})
NEXT_WD = {"de": ["nachsten {d}"], "en": ["next {d}"], "es": ["proximo {d}", "{d} que viene", "{d} proximo"],
           "fr": ["{d} prochain"], "it": ["{d} prossimo", "prossimo {d}"]}
# Wörter für „alle/wir“ – keine bestimmte Person
ALL_WORDS = {"wir", "uns", "ich", "mich", "mir", "we", "us", "i", "me", "mi", "nekunk", "nekem", "en", "familie", "family", "csalad",
             "nosotros", "nos", "yo", "familia", "nous", "je", "moi", "on", "famille", "noi", "ci", "io", "famiglia"}


def detect_lang(text: str, fallback: str = "de") -> str:
    t = f" {_norm(text)} "
    # Zuerst die romanischen Sprachen mit eindeutigen Wörtern (Ungarisch „mi“/„ma“ kommt dort auch vor)
    if re.search(r" (qu|quand|quel|quelle|quels|demain|aujourd|ecole|prochain|prochaine|est ce|il y a|rendez vous)\b", t):
        return "fr"
    if re.search(r" (cosa|quando|domani|oggi|dopodomani|scuola|prossimo|prossima|che ora|c e|impegni|appuntamento)\b", t):
        return "it"
    if re.search(r" (que|cuando|cual|hay|hoy|manana|colegio|clases|proximo|proxima|cita|cumpleanos)\b", t):
        return "es"
    if re.search(r" (mi|mikor|milyen|hany|lesz|van|holnap|ma|programja|orarend|tanitas|iskola)\b", t):
        return "hu"
    if re.search(r" (what|when|which|does|do|is|today|tomorrow|school|next)\b", t):
        return "en"
    if re.search(r" (was|wann|welche|hat|haben|heute|morgen|schule|nachste)\b", t):
        return "de"
    return fallback


def _norm(text: str) -> str:
    """Kleinschreibung ohne Akzente; Apostroph, Bindestrich und Satzzeichen werden zu Leerzeichen
    („aujourd'hui ?“ → „aujourd hui“). Punkt und Schrägstrich bleiben (Datum „3.12.“ / „3/12“)."""
    return re.sub(r"\s+", " ", re.sub(r"['’\-?!¿¡,;:\"«»“”„()]", " ", fold(text))).strip()


def parse_when(text: str, lang: str, today: date) -> tuple[date, date, str] | None:
    """Zeitraum aus der Frage: (start, ende_exklusiv, art) – art: day | week | weekend."""
    t = f" {_norm(text)} "
    for phrase, off in sorted(REL.get(lang, {}).items(), key=lambda x: -len(x[0])):
        if f" {phrase} " in t:
            d = today + timedelta(days=off)
            return d, d + timedelta(days=1), "day"
    w = WEEK.get(lang, {})
    monday = today - timedelta(days=today.weekday())
    if any(f" {p} " in t for p in w.get("next", [])):
        return monday + timedelta(days=7), monday + timedelta(days=14), "week"
    if any(f" {p} " in t for p in w.get("this", [])):
        return today, monday + timedelta(days=7), "week"
    if any(f" {p}" in t for p in w.get("weekend", [])):
        sat = monday + timedelta(days=5)
        if today > sat + timedelta(days=1):
            sat += timedelta(days=7)
        return max(today, sat), sat + timedelta(days=2), "weekend"
    # Datum „3.12.“ / „3. Dezember“ / „december 3“ / „3 december“
    m = re.search(r"\b(\d{1,2})[./]\s?(\d{1,2})(?:[./](\d{2,4}))?\b", t)
    d: date | None = None
    if m:
        try:
            y = int(m.group(3)) if m.group(3) else today.year
            d = date(y + 2000 if y < 100 else y, int(m.group(2)), int(m.group(1)))
            if not m.group(3) and d < today - timedelta(days=30):
                d = d.replace(year=d.year + 1)
        except ValueError:
            d = None
    if d is None:
        for i, mon in enumerate(MONTHS.get(lang, [])):
            stem = mon[:MONTH_STEM.get(lang, 3)]
            for pat in (rf"\b(\d{{1,2}})(?:er|º|o)?\.?\s+(?:de\s+)?{stem}[a-z]*\.?", rf"\b{stem}[a-z]*\.?\s+(\d{{1,2}})\b"):
                mm = re.search(pat, t)
                if mm:
                    try:
                        d = date(today.year, i + 1, int(mm.group(1)))
                        if d < today - timedelta(days=30):
                            d = d.replace(year=d.year + 1)
                    except ValueError:
                        d = None
                    break
            if d:
                break
    if d:
        return d, d + timedelta(days=1), "day"
    # Wochentag (nächstes Vorkommen, heute eingeschlossen); Ungarisch mit Endung (kedden, szerdán …)
    words = tokens(text)
    for i, names in enumerate(WEEKDAYS.get(lang, [])):
        for n in names:
            stem = n[:4] if lang == "hu" else n
            if any(wd == n or (lang != "en" and wd.startswith(stem) and len(wd) <= len(n) + 3) for wd in words):
                diff = (i - today.weekday()) % 7
                if any(f" {pat.format(d=n)} " in t for pat in NEXT_WD.get(lang, [])):
                    diff = diff or 7
                dd = today + timedelta(days=diff)
                return dd, dd + timedelta(days=1), "day"
    return None


def find_persons(text: str, users: list[dict], names: dict[str, str]) -> list[str]:
    """Personen-IDs, deren Name in der Frage vorkommt (auch mit Endung: „Lenas“, „Lenának“)."""
    words = tokens(text)
    found = []
    for u in users:
        if not u.get("active"):
            continue
        name_tokens = tokens(names.get(u["id"], "") if not u.get("name") else u["name"])
        if not name_tokens:
            continue
        first = name_tokens[0]
        for w in words:
            if w == first or (len(first) >= 3 and w.startswith(first) and len(w) - len(first) <= 5):
                found.append(u["id"])
                break
    return found


def strip_words(text: str, drop: list[str]) -> list[str]:
    """Suchwörter für Titel: Füllwörter, Personen und Zeitwörter entfernen."""
    d = {fold(x) for x in drop}
    return [w for w in tokens(text) if w not in d and len(w) > 1]
