"""Fragen über den Sprachassistenten (Assist) beantworten.

Beispiele: „Was steht morgen an?“, „Welche Termine hat Lena am Freitag?“,
„Wann hat Max morgen Schluss?“, „Wann ist der nächste Elternabend?“,
„Wann hat Oma Geburtstag?“ – auf Deutsch, Englisch und Ungarisch.

Die Sätze werden wie Satz-Auslöser (Automationen) beim Standard-Agenten von
Assist angemeldet. Die Antwort wird gesprochen bzw. im Assist-Fenster angezeigt.
"""
from __future__ import annotations

import logging
from datetime import date, datetime, timedelta
from typing import Any, Callable

from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util

from .model import Occurrence
from .nlp import ALL_WORDS, detect_lang, find_persons, parse_when, strip_words
from .query import Query, tokens
from .reminders import MONTHS_DE, MONTHS_EN, MONTHS_HU, _hu_day, _hu_time

_LOGGER = logging.getLogger(__name__)

# Satz-Vorlagen (Assist-Syntax: [optional], (a|b), {platzhalter} = beliebige Wörter)
SENTENCES = {
    "events": [
        # Deutsch
        "was steht an", "was steht {q} an", "was (ist|gibt es) {q} [alles] im kalender", "was (hat|haben|habe) {q} vor",
        "welche termine (hat|haben|habe|gibt es|stehen) {q}", "(hat|haben|habe) {q} [einen|irgendwelche] (termin|termine)",
        # Englisch
        "what is on {q}", "what's on {q}", "what is happening {q}", "what's happening {q}",
        "what (does|do) {q} have [planned|on]", "what (events|appointments) (does|do|are there|are) {q}",
        "(do|does) {q} have (anything|any events|any appointments|plans)",
        # Ungarisch
        "mi a program", "mi a program {q}", "milyen (programja|programunk|programjuk|programom|eseménye|eseményünk|időpontja) van {q}",
        "mi van {q} a naptárban", "milyen események vannak {q}",
    ],
    "school_end": [
        "wann ist schulschluss", "wann hat {q} schluss", "wann (hat|ist) {q} (schule aus|schulschluss|aus)", "wann endet {q} die schule",
        "wann ist {q} die schule aus", "wann ist bei {q} schulschluss",
        "when (does|do) {q} (finish|end) school", "when (does|is) school (over|out|finished|end|ending) {q}",
        "when does school (end|finish) for {q}", "when does school (end|finish)",
        "mikor (végez|végeznek) {q} (az iskolában|a suliban)", "mikor van vége {q} (a tanításnak|az iskolának|a sulinak)",
        "mikor van vége a tanításnak",
        "mikor ér véget {q} a tanítás",
    ],
    "school_start": [
        "wann (beginnt|startet|fängt) {q} die schule [an]", "wann (beginnt|fängt) die schule {q} an",
        "wann muss {q} in die schule", "wann hat {q} die erste stunde", "wann ist {q} die erste stunde",
        "when (does|do) {q} (start|begin) school", "when does school (start|begin) for {q}",
        "what time does {q} (start|begin) school",
        "mikor kezdődik {q} a tanítás", "mikor kell {q} iskolába menni", "mikor (megy|mennek) {q} iskolába",
    ],
    "lessons": [
        "welche (fächer|stunden) hat {q}", "was hat {q} (in der schule|für fächer|für stunden)", "wie sieht {q} stundenplan aus",
        "what (lessons|subjects|classes) (does|do) {q} have", "what does {q} have at school",
        "milyen órái vannak {q}", "milyen óráik vannak {q}", "milyen órák vannak {q}", "mi az órarend {q}",
    ],
    "next_event": [
        "(was|wann) ist der nächste termin", "(was|wann) ist der nächste termin [von|für|bei] {q}", "(was|wann) (hat|haben) {q} den nächsten termin",
        "what is the next (event|appointment)", "what is the next (event|appointment) [for] {q}", "when is the next (event|appointment) [for] {q}",
        "what's (the|my) next (event|appointment) {q}", "when is {q} next (event|appointment)",
        "mi a következő (program|esemény|időpont)", "mi a következő (program|esemény|időpont) {q}", "mikor van {q} következő (programja|eseménye|időpontja)",
        "mikor lesz {q} következő (programja|eseménye|időpontja)",
    ],
    "find": [
        "wann ist [der|die|das] nächste {q}", "wann findet {q} statt", "wann (hat|haben) {q} geburtstag",
        "wann ist {q} geburtstag",
        "when is [the] next {q}", "when is {q} birthday",
        "mikor lesz [a] következő {q}", "mikor van [a] következő {q}", "mikor van {q} születésnapja", "mikor lesz {q} születésnapja",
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
# Füllwörter, die bei der Titelsuche ignoriert werden
STOP = ["der", "die", "das", "den", "dem", "des", "ein", "eine", "einen", "nachste", "nachster", "nachstes", "nachsten",
        "von", "fur", "bei", "am", "im", "statt", "termin", "the", "next", "a", "an", "for", "of", "s", "is",
        "a", "az", "kovetkezo", "lesz", "van", "mikor", "wann", "ist", "when", "sind", "findet", "hat", "haben",
        "does", "do", "has", "have", "is", "are"]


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
    return ", ".join(parts[:-1]) + t["and"] + parts[-1]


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
                parts.append(t["wd"][o.day.weekday()] if lang != "de" else "am " + t["wd"][o.day.weekday()])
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
        bday = {"de": "geburtstag", "en": "birthday", "hu": "szuletesnap"}[lang]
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
                return {"de": "Das konnte ich leider nicht nachsehen.", "hu": "Ezt sajnos nem tudtam megnézni."}.get(
                    (getattr(user_input, "language", "") or "")[:2], "Sorry, I couldn't look that up.")
        try:
            unsubs.append(get_agent_manager(hass).register_trigger(sentences=list(sentences), trigger_callback=_cb))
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
