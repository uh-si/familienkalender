"""Fragen über den Sprachassistenten (Assist) beantworten.

Beispiele: „Was steht morgen an?“, „Welche Termine hat Lena am Freitag?“,
„Wann hat Max morgen Schluss?“, „Wann ist der nächste Elternabend?“,
„Wann hat Oma Geburtstag?“ – auf Deutsch, Englisch, Ungarisch, Spanisch, Französisch und Italienisch.

Die Sätze werden wie Satz-Auslöser (Automationen) beim Standard-Agenten von
Assist angemeldet. Die Antwort wird gesprochen bzw. im Assist-Fenster angezeigt.
"""
from __future__ import annotations

import logging
import re
from datetime import date, datetime, timedelta
from typing import Callable

from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util

from .model import Occurrence
from .nlp import ALL_WORDS, detect_lang, find_persons, parse_when, strip_words
from .query import Query, tokens
from .reminders import (
    MONTHS_DE, MONTHS_EN, MONTHS_ES, MONTHS_FR, MONTHS_HU, MONTHS_IT, _es_time, _fr_time, _hu_day, _hu_time, _it_time,
)
from .query import fold

_LOGGER = logging.getLogger(__name__)

# Tagesangaben nach dem Platzhalter (z. B. „What does Lena have tomorrow“) – geschlossene Liste, damit fremde Befehle nicht hängen bleiben
_EN_WD = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
_EN_D = "(" + "|".join(["today", "tomorrow", "the day after tomorrow", "this week", "next week", "this weekend", "at the weekend", "on the weekend"]
                       + _EN_WD + ["on " + w for w in _EN_WD] + ["next " + w for w in _EN_WD]) + ")"
_ES_D = "(" + "|".join(["hoy", "mañana", "pasado mañana", "esta semana", "la próxima semana", "la semana que viene", "este fin de semana"]
                       + ["el " + w for w in ("lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo")]) + ")"
_FR_D = "(" + "|".join(["aujourd'hui", "demain", "après-demain", "cette semaine", "la semaine prochaine", "ce week-end",
                        "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"]) + ")"
_DE_D = "(" + "|".join(["heute", "morgen", "übermorgen"] + ["am " + w for w in ("montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag")]) + ")"

# Satz-Vorlagen (Assist-Syntax: [optional], (a|b), {platzhalter} = beliebige Wörter)
SENTENCES = {
    "events": [
        # Deutsch
        "was steht an", "was steht {q} an", "was (ist|gibt es) {q} [alles] im kalender", "was (hat|haben|habe) {q} vor",
        "welche termine (hat|haben|habe|gibt es|stehen) {q}", "(hat|haben|habe) {q} [einen|irgendwelche] (termin|termine)",
        # Englisch
        "what is on {q}", "what's on {q}", "what is happening {q}", "what's happening {q}",
        "what (does|do) {q} have [planned|on]", "what (does|do) {q} have [planned|on] " + _EN_D, "what (is|are) {q} doing " + _EN_D, "what's {q} doing " + _EN_D, "what (events|appointments) (does|do|are there|are) {q}",
        "(do|does) {q} have (anything|any events|any appointments|plans)",
        # Ungarisch
        "mi a program", "mi a program {q}", "milyen (programja|programunk|programjuk|programom|eseménye|eseményünk|időpontja) van {q}",
        "mi van {q} a naptárban", "milyen események vannak {q}",
        # Spanisch
        "qué (hay|tengo|tenemos) [en el calendario|en la agenda] " + _ES_D,
        "qué (hay|tengo|tenemos) (en el calendario|en la agenda|planeado|previsto) {q}", "qué planes (hay|tengo|tenemos|tiene|tienen) {q}",
        "qué (tiene|tienen) {q} (hoy|mañana|pasado mañana|esta semana|la próxima semana|la semana que viene|este fin de semana|el lunes|el martes|el miércoles|el jueves|el viernes|el sábado|el domingo)",
        "qué (tiene|tienen) {q} (en el calendario|en la agenda|planeado|previsto)", "qué (citas|eventos) (hay|tengo|tenemos|tiene|tienen) {q}",
        "(tengo|tenemos|tiene|tienen) {q} (algo|alguna cita|algún evento|planes) [hoy|mañana|esta semana|este fin de semana]",
        # Französisch
        "qu'est-ce qu'on a {q}", "qu'est-ce qu'il y a [au calendrier|à l'agenda|dans l'agenda|de prévu] {q}", "qu'est-ce qui est prévu {q}",
        "quel est le programme {q}", "quel est le programme", "quels sont les (rendez-vous|événements) {q}",
        "quels (rendez-vous|événements) (a|ont|avons-nous|ai-je) {q}", "qu'est-ce que {q} a de prévu", "qu'est-ce que {q} a de prévu " + _FR_D,
        "est-ce qu'il y a (quelque chose|des rendez-vous|un rendez-vous) [de prévu] {q}", "est-ce que {q} a (quelque chose|des rendez-vous|un rendez-vous) [de prévu]",
        # Italienisch
        "(cosa|che cosa|che) c'è [in calendario|in agenda|in programma] {q}", "(cosa|che cosa|che) (abbiamo|ho|ha|hanno) in programma {q}",
        "(cosa|che cosa|che) (abbiamo|ho|ha|hanno) (oggi|domani|dopodomani|questa settimana|la prossima settimana|questo fine settimana|nel fine settimana)",
        "(cosa|che cosa|che) (ha|hanno) {q} (oggi|domani|dopodomani|questa settimana|la prossima settimana|questo fine settimana|in programma|lunedì|martedì|mercoledì|giovedì|venerdì|sabato|domenica)",
        "quali (impegni|appuntamenti|eventi) (ci sono|ho|abbiamo|ha|hanno) {q}", "(ho|abbiamo|ha|hanno) {q} (impegni|appuntamenti|qualcosa in programma)",
    ],
    "school_end": [
        "wann ist schulschluss", "wann hat {q} schluss", "wann (hat|ist) {q} (schule aus|schulschluss|aus)", "wann endet {q} die schule",
        "wann ist {q} die schule aus", "wann ist bei {q} schulschluss",
        "when (does|do) {q} (finish|end) school", "when (does|do) {q} (finish|end) school " + _EN_D, "when (does|is) school (over|out|finished|end|ending) {q}",
        "when does school (end|finish) for {q}", "when does school (end|finish)",
        "mikor (végez|végeznek) {q} (az iskolában|a suliban)", "mikor van vége {q} (a tanításnak|az iskolának|a sulinak)",
        "mikor van vége a tanításnak",
        "mikor ér véget {q} a tanítás",
        "a qué hora (sale|salen|termina|terminan) {q} (del colegio|de clase|de la escuela|las clases) [hoy|mañana|pasado mañana|el lunes|el martes|el miércoles|el jueves|el viernes|el sábado|el domingo|el próximo lunes|el próximo martes|el próximo miércoles|el próximo jueves|el próximo viernes]", "a qué hora terminan las clases",
        "a qué hora terminan las clases de {q}", "cuándo (sale|salen|termina|terminan) {q} (del colegio|de clase|de la escuela) [hoy|mañana|pasado mañana|el lunes|el martes|el miércoles|el jueves|el viernes|el sábado|el domingo|el próximo lunes|el próximo martes|el próximo miércoles|el próximo jueves|el próximo viernes]",
        "à quelle heure (finit|se termine) l'école {q}", "à quelle heure (finit|se termine) l'école",
        "à quelle heure (finit|finissent|termine|terminent|sort|sortent) {q} (l'école|les cours|de l'école|de classe|les classes)",
        "à quelle heure (finissent|se terminent) les cours {q}",
        "à quelle heure {q} (finit|finissent|termine|terminent|sort|sortent) (l'école|les cours|de l'école|de classe) [" + _FR_D[1:-1] + "]", "quand (finit|se termine) l'école {q}",
        "a che ora (esce|escono|finisce|finiscono) {q} (da scuola|di scuola) [oggi|domani|dopodomani|lunedì|martedì|mercoledì|giovedì|venerdì|sabato|domenica|lunedì prossimo|martedì prossimo|mercoledì prossimo|giovedì prossimo|venerdì prossimo]", "a che ora (finisce|termina) la scuola {q}",
        "a che ora (finisce|termina) la scuola", "a che ora (finiscono|terminano) le lezioni {q}", "quando (esce|escono) {q} da scuola [oggi|domani|dopodomani|lunedì|martedì|mercoledì|giovedì|venerdì|sabato|domenica|lunedì prossimo|martedì prossimo|mercoledì prossimo|giovedì prossimo|venerdì prossimo]",
    ],
    "school_start": [
        "wann (beginnt|startet|fängt) {q} die schule [an]", "wann (beginnt|fängt) die schule {q} an",
        "wann muss {q} in die schule", "wann (beginnt|startet|fängt) " + _DE_D + " die schule für {q} [an]", "wann (beginnt|startet|fängt) die schule für {q} [an]", "wann hat {q} die erste stunde", "wann ist {q} die erste stunde",
        "when (does|do) {q} (start|begin) school", "when (does|do) {q} (start|begin) school " + _EN_D, "when does school (start|begin) for {q}",
        "when does school (start|begin) " + _EN_D + " for {q}",
        "what time does {q} (start|begin) school",
        "mikor kezdődik {q} a tanítás", "mikor kell {q} iskolába menni", "mikor (megy|mennek) {q} iskolába",
        "a qué hora (entra|entran|empieza|empiezan) {q} (al colegio|a clase|en el colegio|la escuela|las clases)", "a qué hora empiezan las clases",
        "a qué hora empiezan las clases de {q}", "cuándo (empieza|empiezan|entra|entran) {q} (al colegio|a clase|las clases)",
        "à quelle heure commence l'école {q}", "à quelle heure commence l'école", "à quelle heure commencent les cours {q}",
        "à quelle heure (commence|commencent|entre|entrent) {q} (l'école|les cours|à l'école|en classe)",
        "à quelle heure {q} (commence|commencent|entre|entrent) (l'école|les cours|à l'école|en classe) [" + _FR_D[1:-1] + "]", "quand commence l'école {q}",
        "a che ora (entra|entrano|inizia|iniziano|comincia|cominciano) {q} (a scuola|la scuola|le lezioni)", "a che ora (inizia|comincia) la scuola {q}",
        "a che ora (inizia|comincia) la scuola", "a che ora (iniziano|cominciano) le lezioni {q}", "quando (entra|entrano) {q} a scuola",
    ],
    "lessons": [
        "welche (fächer|stunden) hat {q}", "was hat {q} (in der schule|für fächer|für stunden)", "wie sieht {q} stundenplan aus",
        "what (lessons|subjects|classes) (does|do) {q} have", "what (lessons|subjects|classes) (does|do) {q} have " + _EN_D, "what does {q} have at school",
        "milyen órái vannak {q}", "milyen óráik vannak {q}", "milyen órák vannak {q}", "mi az órarend {q}",
        "qué (asignaturas|clases|materias) (tiene|tienen) {q}", "qué horario (tiene|tienen) {q}", "qué (tiene|tienen) {q} en el colegio",
        "quels cours (a|ont) {q}", "quelles matières (a|ont) {q}", "quel est l'emploi du temps {q}",
        "qu'est-ce que {q} a (à l'école|comme cours)",
        "(che|quali) (materie|lezioni) (ha|hanno) {q}", "che orario (ha|hanno) {q}", "cosa (ha|hanno) {q} a scuola",
    ],
    "next_event": [
        "(was|wann) ist der nächste termin", "(was|wann) ist der nächste termin [von|für|bei] {q}", "(was|wann) (hat|haben) {q} den nächsten termin",
        "what is the next (event|appointment)", "what is the next (event|appointment) [for] {q}", "when is the next (event|appointment) [for] {q}",
        "what's (the|my) next (event|appointment) {q}", "what is {q} next (event|appointment)", "what's {q} next (event|appointment)", "when is {q} next (event|appointment)",
        "mi a következő (program|esemény|időpont)", "mi a következő (program|esemény|időpont) {q}", "mikor van {q} következő (programja|eseménye|időpontja)",
        "mikor lesz {q} következő (programja|eseménye|időpontja)",
        "cuál es (la próxima|la siguiente) cita", "cuál es (el próximo|el siguiente) evento", "cuál es (la próxima|la siguiente) cita de {q}",
        "cuál es (el próximo|el siguiente) evento de {q}", "cuándo es (la próxima|la siguiente) cita de {q}", "cuándo tiene {q} (la próxima|la siguiente) cita",
        "quel est le prochain (rendez-vous|événement)", "quel est le prochain (rendez-vous|événement) {q}",
        "quand est le prochain (rendez-vous|événement) {q}", "c'est quand le prochain (rendez-vous|événement) {q}",
        "qual è il prossimo (appuntamento|impegno|evento)", "qual è il prossimo (appuntamento|impegno|evento) (di|per) {q}",
        "quando è il prossimo (appuntamento|impegno|evento) [di|per] {q}",
    ],
    "find": [
        "wann ist [der|die|das] nächste {q}", "wann findet {q} statt", "wann (hat|haben) {q} geburtstag",
        "wann ist {q} geburtstag",
        "when is [the] next {q}", "when is {q} birthday",
        "mikor lesz [a] következő {q}", "mikor van [a] következő {q}", "mikor van {q} születésnapja", "mikor lesz {q} születésnapja",
        "cuándo es (el próximo|la próxima|el siguiente|la siguiente) {q}", "cuándo es el cumpleaños de {q}", "cuándo cumple años {q}",
        "cuándo (es|será) {q}",
        "quand (est|a lieu) (le prochain|la prochaine) {q}", "quand a lieu {q}", "c'est quand (le prochain|la prochaine) {q}",
        "quand est l'anniversaire {q}", "c'est quand l'anniversaire {q}",
        "quando (è|c'è) (il prossimo|la prossima|il|la) {q}", "quando è il compleanno di {q}", "quando compie gli anni {q}",
    ],
}

TXT = {
    "de": {
        "none_events": lambda when, who: f"{when} steht {who}nichts im Kalender.",
        "events": lambda when, who, n, items: f"{when} {'hat' if who else 'gibt es'} {who}{n} {'Termin' if n == 1 else 'Termine'}: {items}.",
        "who_bei": lambda n: f"bei {n} ", "who": lambda n: f"{n} ",
        "and": " und ", "more": lambda n: f" und {n} weitere", "at": lambda t: f"um {t} Uhr", "allday": "ganztägig",
        "today": "Heute", "tomorrow": "Morgen", "dayafter": "Übermorgen", "week": "Diese Woche", "nextweek": "Nächste Woche",
        "weekend": "Am Wochenende", "on": lambda wd, d: f"Am {wd}, {d.day}. {MONTHS_DE[d.month - 1]}",
        "wd": ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"],
        "end": lambda who, when, t: f"{who} hat {when} um {t} Uhr Schluss",
        "start": lambda who, when, t, s: f"{who} hat {when} um {t} Uhr Schule" + (f", zuerst {s}" if s else ""),
        "lessons": lambda who, when, ls: f"{who} hat {when}: {ls}",
        "free": lambda who, when, why: f"{who} hat {when} keine Schule" + (f" – {why}" if why else ""),
        "weekend_r": "Wochenende", "none_r": "kein Unterricht laut Plan",
        "noplan": "Für niemanden ist ein Stundenplan angelegt.", "noplan_who": lambda who: f"Für {who} ist kein Stundenplan angelegt.",
        "next": lambda who, when, title: f"Der nächste Termin {who}ist {when}: {title}.",
        "next_none": lambda who: f"Ich finde keinen weiteren Termin {who}.", "von": lambda n: f"von {n} ",
        "found": lambda title, when: f"{title}: {when}.", "notfound": lambda q: f"Ich finde keinen Termin „{q}“.",
        "age": lambda n: f" (wird {n})", "when_day": lambda d, rel: rel or f"am {['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'][d.weekday()]}, {d.day}. {MONTHS_DE[d.month - 1]}",
        "rel": ["heute", "morgen", "übermorgen"], "lessons_none": "keine Stunden eingetragen",
        "sub": " (Vertretung)", "cancelled": lambda s: f"; {s} entfällt",
    },
    "en": {
        "none_events": lambda when, who: f"{when} there is nothing in the calendar{who}.",
        "events": lambda when, who, n, items: f"{when}{who} {'there is' if n == 1 else 'there are'} {n} {'event' if n == 1 else 'events'}: {items}.",
        "who_bei": lambda n: f" for {n}", "who": lambda n: f" for {n}",
        "and": " and ", "more": lambda n: f" and {n} more", "at": lambda t: f"at {t}", "allday": "all day",
        "today": "Today", "tomorrow": "Tomorrow", "dayafter": "The day after tomorrow", "week": "This week", "nextweek": "Next week",
        "weekend": "This weekend", "on": lambda wd, d: f"On {wd}, {d.day} {MONTHS_EN[d.month - 1]}",
        "wd": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        "end": lambda who, when, t: f"{who} finishes school {when} at {t}",
        "start": lambda who, when, t, s: f"{who} starts school {when} at {t}" + (f" with {s}" if s else ""),
        "lessons": lambda who, when, ls: f"{who} has {when}: {ls}",
        "free": lambda who, when, why: f"{who} has no school {when}" + (f" – {why}" if why else ""),
        "weekend_r": "it's the weekend", "none_r": "no lessons in the timetable",
        "noplan": "No timetable has been set up.", "noplan_who": lambda who: f"There is no timetable for {who}.",
        "next": lambda who, when, title: f"The next event{who} is {when}: {title}.",
        "next_none": lambda who: f"I can't find any upcoming event{who}.", "von": lambda n: f" for {n}",
        "found": lambda title, when: f"{title}: {when}.", "notfound": lambda q: f"I can't find an event called “{q}”.",
        "age": lambda n: f" (turns {n})", "when_day": lambda d, rel: rel or f"on {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][d.weekday()]}, {d.day} {MONTHS_EN[d.month - 1]}",
        "rel": ["today", "tomorrow", "the day after tomorrow"], "lessons_none": "no lessons entered",
        "sub": " (substitute)", "cancelled": lambda s: f"; {s} is cancelled",
    },
    "hu": {
        "none_events": lambda when, who: f"{when} {who}nincs semmi a naptárban.",
        "events": lambda when, who, n, items: f"{when} {who}{n} esemény van: {items}.",
        "who_bei": lambda n: f"{n} számára ", "who": lambda n: f"{n} számára ",
        "and": " és ", "more": lambda n: f" és még {n}", "at": lambda t: _hu_time(t), "allday": "egész nap",
        "today": "Ma", "tomorrow": "Holnap", "dayafter": "Holnapután", "week": "Ezen a héten", "nextweek": "Jövő héten",
        "weekend": "Hétvégén", "on": lambda wd, d: f"{MONTHS_HU[d.month - 1].capitalize()} {_hu_day(d.day)}, {wd}",
        "wd": ["hétfőn", "kedden", "szerdán", "csütörtökön", "pénteken", "szombaton", "vasárnap"],
        "end": lambda who, when, t: f"{who} {when} {_hu_time(t)} végez",
        "start": lambda who, when, t, s: f"{who} {when} {_hu_time(t)} kezd" + (f", az első óra: {s}" if s else ""),
        "lessons": lambda who, when, ls: f"{who} {when} órái: {ls}",
        "free": lambda who, when, why: f"{who} {when} nem megy iskolába" + (f" – {why}" if why else ""),
        "weekend_r": "hétvége", "none_r": "az órarend szerint nincs tanítás",
        "noplan": "Még nincs órarend.", "noplan_who": lambda who: f"{who} számára nincs órarend.",
        "next": lambda who, when, title: f"{who}A következő esemény {when}: {title}.",
        "next_none": lambda who: f"{who}Nem találok következő eseményt.", "von": lambda n: f"{n}: ",
        "found": lambda title, when: f"{title}: {when}.", "notfound": lambda q: f"Nem találok „{q}” nevű eseményt.",
        "age": lambda n: f" ({n} éves lesz)", "when_day": lambda d, rel: rel or f"{MONTHS_HU[d.month - 1]} {_hu_day(d.day)}, {['hétfőn', 'kedden', 'szerdán', 'csütörtökön', 'pénteken', 'szombaton', 'vasárnap'][d.weekday()]}",
        "rel": ["ma", "holnap", "holnapután"], "lessons_none": "nincsenek órák beírva",
        "sub": " (helyettesítés)", "cancelled": lambda s: f"; {s} elmarad",
    },
}
def _fr_who(n: str) -> str:
    """„Lena a “ / „Lena et Max ont “ (Plural bei mehreren Personen)."""
    return f"{n} ont " if " et " in n or ", " in n else f"{n} a "


def _fr_when_day(d: date, rel: str | None) -> str:
    wd = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"][d.weekday()]
    return rel or f"le {wd} {'1er' if d.day == 1 else d.day} {MONTHS_FR[d.month - 1]}"


def _plural(s: str, one: str, many: str, sep: str) -> str:
    """Einzahl/Mehrzahl je nachdem, ob eine Aufzählung („A und B“) übergeben wurde."""
    return many if sep in s or ", " in s else one


_IT_THERE = {True: "c'è ", False: "ci sono "}

TXT.update({
    "es": {
        "none_events": lambda when, who: f"{when} no hay nada en el calendario{who}.",
        "events": lambda when, who, n, items: f"{when} {who or 'hay '}{n} {'evento' if n == 1 else 'eventos'}: {items}.",
        "who_bei": lambda n: f" para {n}", "who": lambda n: f"{n} {_plural(n, 'tiene', 'tienen', ' y ')} ",
        "and": " y ", "more": lambda n: f" y {n} más", "at": lambda t: _es_time(t), "allday": "todo el día",
        "today": "Hoy", "tomorrow": "Mañana", "dayafter": "Pasado mañana", "week": "Esta semana", "nextweek": "La próxima semana",
        "weekend": "Este fin de semana", "on": lambda wd, d: f"El {wd} {d.day} de {MONTHS_ES[d.month - 1]}",
        "wd": ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"], "wd_item": lambda wd: f"el {wd}",
        "end": lambda who, when, t: f"{who} {_plural(who, 'sale', 'salen', ' y ')} del colegio {when} {_es_time(t)}",
        "start": lambda who, when, t, s: f"{who} {_plural(who, 'entra', 'entran', ' y ')} al colegio {when} {_es_time(t)}"
                                          + (f"; la primera clase es {s}" if s else ""),
        "lessons": lambda who, when, ls: f"{who} tiene {when}: {ls}",
        "free": lambda who, when, why: f"{who} no tiene clase {when}" + (f" – {why}" if why else ""),
        "weekend_r": "es fin de semana", "none_r": "no hay clases según el horario",
        "noplan": "Todavía no se ha creado ningún horario.", "noplan_who": lambda who: f"No hay ningún horario para {who}.",
        "next": lambda who, when, title: f"El próximo evento{who} es {when}: {title}.",
        "next_none": lambda who: f"No encuentro ningún evento próximo{who}.", "von": lambda n: f" de {n}",
        "found": lambda title, when: f"{title}: {when}.", "notfound": lambda q: f"No encuentro ningún evento llamado «{q}».",
        "age": lambda n: f" (cumple {n} año)" if n == 1 else f" (cumple {n} años)",
        "when_day": lambda d, rel: rel or f"el {['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'][d.weekday()]} {d.day} de {MONTHS_ES[d.month - 1]}",
        "rel": ["hoy", "mañana", "pasado mañana"], "lessons_none": "no hay clases registradas",
        "sub": " (sustitución)", "cancelled": lambda s: f"; {_plural(s, 'se suspende', 'se suspenden', ' y ')} {s}",
    },
    "fr": {
        "none_events": lambda when, who: f"{when}, il n'y a rien dans le calendrier{who}.",
        "events": lambda when, who, n, items: f"{when}, {who or 'il y a '}{n} {'événement' if n == 1 else 'événements'}\u00a0: {items}.",
        "who_bei": lambda n: f" pour {n}", "who": _fr_who,
        "and": " et ", "more": lambda n: f" et {n} autre{'s' if n > 1 else ''}", "at": lambda t: _fr_time(t), "allday": "toute la journée",
        "today": "Aujourd'hui", "tomorrow": "Demain", "dayafter": "Après-demain", "week": "Cette semaine", "nextweek": "La semaine prochaine",
        "weekend": "Ce week-end", "on": lambda wd, d: f"Le {wd} {'1er' if d.day == 1 else d.day} {MONTHS_FR[d.month - 1]}",
        "wd": ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"], "wd_item": lambda wd: wd,
        "end": lambda who, when, t: f"{who} {_plural(who, 'finit', 'finissent', ' et ')} l'école {when} {_fr_time(t)}",
        "start": lambda who, when, t, s: f"{who} {_plural(who, 'commence', 'commencent', ' et ')} l'école {when} {_fr_time(t)}"
                                          + (f", premier cours\u00a0: {s}" if s else ""),
        "lessons": lambda who, when, ls: f"{who} a {when}\u00a0: {ls}",
        "free": lambda who, when, why: f"{who} n'a pas école {when}" + (f" – {why}" if why else ""),
        "weekend_r": "c'est le week-end", "none_r": "pas de cours selon l'emploi du temps",
        "noplan": "Aucun emploi du temps n'a encore été créé.", "noplan_who": lambda who: f"Il n'y a pas d'emploi du temps pour {who}.",
        "next": lambda who, when, title: f"Le prochain événement{who} est {when}\u00a0: {title}.",
        "next_none": lambda who: f"Je ne trouve aucun événement à venir{who}.", "von": lambda n: f" pour {n}",
        "found": lambda title, when: f"{title}\u00a0: {when}.", "notfound": lambda q: f"Je ne trouve aucun événement intitulé «\u00a0{q}\u00a0».",
        "age": lambda n: f" (aura {n} an)" if n == 1 else f" (aura {n} ans)",
        "when_day": _fr_when_day,
        "rel": ["aujourd'hui", "demain", "après-demain"], "lessons_none": "aucun cours enregistré",
        "sub": " (remplacement)", "cancelled": lambda s: f"\u202f; {_plural(s, 'cours annulé', 'cours annulés', ' et ')}\u00a0: {s}",
    },
    "it": {
        "none_events": lambda when, who: f"{when} non c'è niente in calendario{who}.",
        "events": lambda when, who, n, items: f"{when} {who or _IT_THERE[n == 1]}{n} {'evento' if n == 1 else 'eventi'}: {items}.",
        "who_bei": lambda n: f" per {n}", "who": lambda n: f"{n} {_plural(n, 'ha', 'hanno', ' e ')} ",
        "and": " e ", "more": lambda n: f" e {'un altro' if n == 1 else f'altri {n}'}", "at": lambda t: _it_time(t), "allday": "tutto il giorno",
        "today": "Oggi", "tomorrow": "Domani", "dayafter": "Dopodomani", "week": "Questa settimana", "nextweek": "La prossima settimana",
        "weekend": "Questo fine settimana", "on": lambda wd, d: f"{wd.capitalize()} {'1º' if d.day == 1 else d.day} {MONTHS_IT[d.month - 1]}",
        "wd": ["lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato", "domenica"], "wd_item": lambda wd: wd,
        "end": lambda who, when, t: f"{who} {_plural(who, 'esce', 'escono', ' e ')} da scuola {when} {_it_time(t)}",
        "start": lambda who, when, t, s: f"{who} {_plural(who, 'entra', 'entrano', ' e ')} a scuola {when} {_it_time(t)}"
                                          + (f", prima ora: {s}" if s else ""),
        "lessons": lambda who, when, ls: f"{who} ha {when}: {ls}",
        "free": lambda who, when, why: f"{who} non ha scuola {when}" + (f" – {why}" if why else ""),
        "weekend_r": "è il fine settimana", "none_r": "nessuna lezione secondo l'orario",
        "noplan": "Non è ancora stato creato nessun orario.", "noplan_who": lambda who: f"Non c'è nessun orario per {who}.",
        "next": lambda who, when, title: f"Il prossimo evento{who} è {when}: {title}.",
        "next_none": lambda who: f"Non trovo nessun evento in programma{who}.", "von": lambda n: f" per {n}",
        "found": lambda title, when: f"{title}: {when}.", "notfound": lambda q: f"Non trovo nessun evento chiamato «{q}».",
        "age": lambda n: f" (compie {n} anno)" if n == 1 else f" (compie {n} anni)",
        "when_day": lambda d, rel: rel or f"{['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'][d.weekday()]} {'1º' if d.day == 1 else d.day} {MONTHS_IT[d.month - 1]}",
        "rel": ["oggi", "domani", "dopodomani"], "lessons_none": "nessuna lezione inserita",
        "sub": " (supplenza)", "cancelled": lambda s: f"; {_plural(s, 'lezione annullata', 'lezioni annullate', ' e ')}: {s}",
    },
})
for _l, _w in (("de", lambda wd: "am " + wd), ("en", lambda wd: wd), ("hu", lambda wd: wd)):
    TXT[_l]["wd_item"] = _w


def _with_unaccented(sentences: list[str]) -> list[str]:
    """Spanisch/Französisch/Italienisch: zusätzlich ohne Akzente (getippt oft „que“ statt „qué“)."""
    out = []
    for x in sentences:
        out.append(x)
        plain = fold(x).replace("ñ", "n")
        if plain != x and plain not in out:
            out.append(plain)
    return out


# Füllwörter, die bei der Titelsuche ignoriert werden
STOP = ["der", "die", "das", "den", "dem", "des", "ein", "eine", "einen", "nachste", "nachster", "nachstes", "nachsten",
        "von", "fur", "bei", "am", "im", "statt", "termin", "the", "next", "a", "an", "for", "of", "s", "is",
        "a", "az", "kovetkezo", "lesz", "van", "mikor", "wann", "ist", "when", "sind", "findet", "hat", "haben",
        "does", "do", "has", "have", "is", "are",
        # Spanisch, Französisch, Italienisch
        "el", "la", "los", "las", "un", "una", "del", "proximo", "proxima", "siguiente", "cuando", "es", "sera", "que", "cita",
        "le", "les", "l", "une", "du", "des", "d", "prochain", "prochaine", "quand", "est", "lieu", "c", "qu", "ce",
        "il", "lo", "i", "gli", "di", "della", "prossimo", "prossima", "quando", "e", "c", "compie", "anni"]


def _names(rt, lang: str) -> dict[str, str]:
    return rt.data.user_names(lang)


def _hm(dt: datetime, lang: str) -> str:
    """Uhrzeit zum Vorlesen: de „8:50“/„15“ (… Uhr), en „8:50“, hu „8:50“ (→ „8 óra 50 perckor“)."""
    h, m = dt.hour, dt.minute
    if lang == "de" and m == 0:
        return str(h)
    return f"{h}:{m:02d}"


def _join(parts: list[str], t: dict) -> str:
    if len(parts) <= 1:
        return "".join(parts)
    conj, last = t["and"], parts[-1]
    if conj == " y " and re.match(r"(?i)h?[iíï](?!e)", last):      # Spanisch: „Lengua e Inglés“
        conj = " e "
    elif conj == " e " and re.match(r"(?i)[eèé]", last):          # Italienisch: „Matematica ed Educazione fisica“
        conj = " ed "
    return ", ".join(parts[:-1]) + conj + last


class Answers:
    """Antworten erzeugen – getrennt vom Anmelden, damit sie sich gut testen lassen."""

    def __init__(self, entry, rt) -> None:
        self.rt = rt
        self.q = Query(entry, rt)

    def _rel(self, d: date, now: datetime, t: dict) -> str | None:
        diff = (d - now.date()).days
        return t["rel"][diff] if 0 <= diff <= 2 else None

    def _when(self, o: Occurrence, now: datetime, lang: str) -> str:
        t = TXT[lang]
        rel = self._rel(o.day, now, t)
        day = t["when_day"](o.day, rel)
        if o.all_day:
            return day
        return f"{day} {t['at'](_hm(o.start.astimezone(self.q.tz), lang))}"  # type: ignore[union-attr]

    def answer(self, kind: str, text: str, lang: str | None, now: datetime | None = None) -> str:
        now = now or dt_util.now()
        lang = (lang or "")[:2]
        if lang not in TXT:
            lang = detect_lang(text)
        users = self.rt.data.users
        names = _names(self.rt, lang)
        who = find_persons(text, users, names)
        if kind == "events":
            return self._events(text, lang, now, who, names)
        if kind in ("school_end", "school_start", "lessons"):
            return self._school(kind, text, lang, now, who, names)
        if kind == "next_event":
            return self._next(lang, now, who, names)
        return self._find(text, lang, now, who, names)

    # ---------------------------------------------------------------- Termine
    def _events(self, text, lang, now, who, names) -> str:
        t = TXT[lang]
        today = now.date()
        when = parse_when(text, lang, today) or (today, today + timedelta(days=1), "day")
        s, e, art = when
        if art == "week":
            label = t["nextweek"] if s > today + timedelta(days=6 - today.weekday()) else t["week"]
        elif art == "weekend":
            label = t["weekend"]
        else:
            rel = (s - today).days
            label = [t["today"], t["tomorrow"], t["dayafter"]][rel] if 0 <= rel <= 2 else t["on"](t["wd"][s.weekday()], s)
        occ = self.q.occurrences(s, e, set(who) or None)
        if s == today:
            occ = [o for o in occ if o.all_day or o.end_dt(self.q.tz) > now]
        wname = _join([names.get(u, u) for u in who], t)
        whostr = t["who_bei"](wname) if who else ""
        if not occ:
            return t["none_events"](label, whostr)
        items = []
        multi_day = (e - s).days > 1
        for o in occ[:6]:
            parts = []
            if multi_day:
                parts.append(t["wd_item"](t["wd"][o.day.weekday()]))
            if not o.all_day:
                parts.append(t["at"](_hm(o.start.astimezone(self.q.tz), lang)))  # type: ignore[union-attr]
            parts.append(o.event["title"])
            if not who:
                persons = [names.get(u, u) for u in o.event["users"] if u not in ("hh", "fe")]
                if persons:
                    parts[-1] += f" ({', '.join(persons)})"
            items.append(" ".join(parts))
        more = t["more"](len(occ) - 6) if len(occ) > 6 else ""
        return t["events"](label, t["who"](wname) if who else "", len(occ), _join(items, t) + more)

    # ---------------------------------------------------------------- Schule
    def _school(self, kind, text, lang, now, who, names) -> str:
        t = TXT[lang]
        plans = self.q.plans()
        if not plans:
            return t["noplan"]
        kids = [u for u in who if u in plans] or ([] if who else list(plans))
        if not kids:
            return t["noplan_who"](_join([names.get(u, u) for u in who], t))
        when = parse_when(text, lang, now.date())
        out = []
        for u in kids:
            nm = names.get(u, u)
            if when:
                r = self.q.school_day(u, when[0], lang)
            else:
                r = self.q.next_school_day(u, now, lang) or self.q.school_day(u, now.date(), lang)
            if r is None:
                continue
            rel = self._rel(r["date"], now, t)
            day = t["when_day"](r["date"], rel)
            if not r["start"]:
                why = {"weekend": t["weekend_r"], "none": t["none_r"]}.get(r["reason"], r["reason"])
                out.append(t["free"](nm, day, why))
                continue
            if kind == "school_end":
                out.append(t["end"](nm, day, _hm(r["end"], lang)))
            elif kind == "school_start":
                out.append(t["start"](nm, day, _hm(r["start"], lang), r["first"]))
            else:
                ls = [x["subject"] + (t["sub"] if x["sub"] else "") for x in r["lessons"]]
                text_ls = _join(ls, t) if ls else t["lessons_none"]
                if r["cancelled"]:
                    text_ls += t["cancelled"](_join(r["cancelled"], t))
                out.append(t["lessons"](nm, day, text_ls))
        return ". ".join(out) + "." if out else t["noplan"]

    # ---------------------------------------------------------------- Nächster Termin
    def _next(self, lang, now, who, names) -> str:
        t = TXT[lang]
        users = set(who) or None
        best: Occurrence | None = None
        for o in self.q.data.occurrences(now - timedelta(days=1), now + timedelta(days=400)):
            if o.start_dt(self.q.tz) <= now:
                continue
            if users and not users & set(o.event["users"]):
                continue
            best = o
            break
        wname = _join([names.get(u, u) for u in who], t)
        whostr = t["von"](wname) if who else ""
        if not best:
            return t["next_none"](whostr)
        return t["next"](whostr, self._when(best, now, lang), self._title(best, lang))

    def _title(self, o: Occurrence, lang: str) -> str:
        title = o.event["title"]
        if o.event.get("birth_year"):
            title += TXT[lang]["age"](o.day.year - o.event["birth_year"])
        return title

    # ---------------------------------------------------------------- Suche nach Titel
    def _find(self, text, lang, now, who, names) -> str:
        t = TXT[lang]
        when = parse_when(text, lang, now.date())
        drop = STOP + [w for u in who for w in tokens(names.get(u, ""))]
        words = strip_words(text, drop)
        for w in list(words):
            if w in ALL_WORDS:
                words.remove(w)
        # „Omas Geburtstag“ → „oma“ + „geburtstag“; Geburtstag/birthday/születésnap immer mitsuchen
        bday = {"de": "geburtstag", "en": "birthday", "hu": "szuletesnap", "es": "cumpleanos", "fr": "anniversaire",
                "it": "compleanno"}[lang]
        if f" {bday[:8]}" in " " + " ".join(tokens(text)) and bday not in words and not any(w.startswith(bday[:8]) for w in words):
            words.append(bday)
        o = None
        if words:
            if who:
                # „Wann hat Lena Geburtstag?“ – zuerst Titel mit Namen, dann Termine der Person
                o = self.q.next_matching(words + [w for u in who for w in tokens(names.get(u, ""))[:1]], now) \
                    or self.q.next_matching(words, now, set(who))
            else:
                o = self.q.next_matching(words, now)
        if o is None and who and not words:
            return self._next(lang, now, who, names)
        if o is None:
            # Suchbegriff so zeigen, wie er gesagt wurde (nicht kleingeschrieben)
            want = set(words)
            shown = [x.strip("?!.,;:") for x in text.split() if tokens(x) and tokens(x)[0] in want]
            return t["notfound"](" ".join(shown) or " ".join(words) or text)
        return t["found"](self._title(o, lang), self._when(o, now, lang))


def async_setup_assist(hass: HomeAssistant, entry, rt) -> Callable[[], None] | None:
    """Sätze beim Assist-Standardagenten anmelden. Gibt die Abmelde-Funktion zurück."""
    try:
        from homeassistant.components.conversation.agent_manager import get_agent_manager
    except ImportError:
        _LOGGER.info("Familienkalender: Assist (conversation) nicht verfügbar – Sprachfragen deaktiviert")
        return None
    answers = Answers(entry, rt)
    unsubs = []
    for kind, sentences in SENTENCES.items():
        async def _cb(user_input, result, _kind=kind) -> str:
            try:
                return answers.answer(_kind, user_input.text, getattr(user_input, "language", None))
            except Exception as err:  # noqa: BLE001 – Assist soll nie hängen bleiben
                _LOGGER.warning("Familienkalender: Frage „%s“ konnte nicht beantwortet werden: %s", user_input.text, err)
                return {"de": "Das konnte ich leider nicht nachsehen.", "hu": "Ezt sajnos nem tudtam megnézni.",
                        "es": "Lo siento, no he podido consultarlo.", "fr": "Désolé, je n'ai pas pu vérifier.",
                        "it": "Mi dispiace, non sono riuscito a controllare."}.get(
                    (getattr(user_input, "language", "") or "")[:2], "Sorry, I couldn't look that up.")
        try:
            unsubs.append(get_agent_manager(hass).register_trigger(sentences=_with_unaccented(sentences), trigger_callback=_cb))
        except Exception as err:  # noqa: BLE001 – geänderte interne Schnittstelle darf den Start nicht verhindern
            _LOGGER.warning("Familienkalender: Sprachfragen konnten nicht angemeldet werden: %s", err)
            break

    def _unload() -> None:
        for u in unsubs:
            try:
                u()
            except Exception:  # noqa: BLE001
                pass
    return _unload
