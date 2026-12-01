"""Gemeinsame Auswertungen für Sensoren und Sprachfragen (Assist).

- Termine eines Tages / Zeitraums, optional nur für bestimmte Personen
- nächster Termin je Person, nächster Termin mit passendem Titel
- Schultag eines Kindes: Beginn, Schluss, Stunden – oder der Grund, warum frei ist
"""
from __future__ import annotations

import re
import unicodedata
from datetime import date, datetime, time, timedelta
from typing import Any

from homeassistant.util import dt as dt_util

from .const import OPT_ASSUMPTION_BY, OPT_STATE, OPT_TT
from .holidays_de import holidays_between
from .i18n import tr_name
from .model import Occurrence

LOOKAHEAD_DAYS = 400


def fold(s: str) -> str:
    """Kleinschreibung ohne Akzente/Umlaute-Unterschiede („Schüler“ ≈ „schuler“)."""
    s = unicodedata.normalize("NFKD", str(s or "").lower().replace("ß", "ss"))
    return "".join(ch for ch in s if not unicodedata.combining(ch))


def tokens(s: str) -> list[str]:
    return [t for t in re.split(r"[^0-9a-z]+", fold(s)) if t]


def _tok_match(q: str, w: str) -> bool:
    if q == w:
        return True
    n = min(len(q), len(w))
    # Wortanfang genügt (Endungen: „Omas“, „Lenának“, „születésnapja“)
    return n >= 3 and (w.startswith(q) or q.startswith(w))


def title_matches(query: list[str], title: str) -> bool:
    words = tokens(title)
    return bool(query) and all(any(_tok_match(q, w) for w in words) for q in query)


class Query:
    def __init__(self, entry, rt) -> None:
        self.entry = entry
        self.rt = rt

    @property
    def data(self):
        return self.rt.data

    @property
    def tz(self):
        return self.rt.data.tz

    # ---------------------------------------------------------- Kalender
    def occurrences(self, start: date, end: date, users: set[str] | None = None) -> list[Occurrence]:
        s, e = dt_util.start_of_local_day(start), dt_util.start_of_local_day(end)
        out = self.data.occurrences(s, e)
        if users:
            out = [o for o in out if users & set(o.event["users"])]
        return out

    def day(self, d: date, users: set[str] | None = None) -> list[Occurrence]:
        return self.occurrences(d, d + timedelta(days=1), users)

    def next_by_user(self, now: datetime) -> dict[str, Occurrence]:
        """Nächster (noch nicht begonnener) Termin je Person."""
        out: dict[str, Occurrence] = {}
        active = self.data.active_ids
        end = now + timedelta(days=LOOKAHEAD_DAYS)
        for o in self.data.occurrences(now - timedelta(days=1), end):
            if o.start_dt(self.tz) <= now:
                continue
            for u in o.event["users"]:
                if u in active and u not in out:
                    out[u] = o
            if len(out) >= len(active):
                break
        return out

    def next_matching(self, words: list[str], now: datetime, users: set[str] | None = None) -> Occurrence | None:
        for o in self.data.occurrences(now - timedelta(days=1), now + timedelta(days=LOOKAHEAD_DAYS)):
            if o.end_dt(self.tz) <= now:
                continue
            if users and not users & set(o.event["users"]):
                continue
            if title_matches(words, o.event["title"]):
                return o
        return None

    # ---------------------------------------------------------- Schule
    def free_reason(self, d: date, lang: str = "de") -> str | None:
        """Name des Feiertags bzw. der Ferien an diesem Tag – sonst None."""
        o = self.entry.options
        nxt = d + timedelta(days=1)
        hol = holidays_between(d, nxt, o.get(OPT_STATE, "BY"), o.get(OPT_ASSUMPTION_BY, True))
        if hol:
            return tr_name(hol[0]["name"], lang)
        sch = self.rt.school.between(d, nxt)
        if sch:
            return tr_name(sch[0]["name"], lang)
        return None

    def plans(self) -> dict[str, dict]:
        tt = self.rt.timetable
        if tt is None or not self.entry.options.get(OPT_TT, True):
            return {}
        active = self.data.active_ids
        return {p["user"]: p for p in tt.plans if p["user"] in active}

    def school_day(self, user: str, d: date, lang: str = "de") -> dict[str, Any] | None:
        """{start, end, lessons, first, last, cancelled, reason} – None, wenn die Person keinen Plan hat."""
        plan = self.plans().get(user)
        if plan is None:
            return None
        res: dict[str, Any] = {"date": d, "start": None, "end": None, "lessons": [], "cancelled": [], "reason": None,
                               "first": None, "last": None}
        if d.weekday() >= plan["days"]:
            res["reason"] = "weekend"
            return res
        free = self.free_reason(d, lang)
        if free:
            res["reason"] = free
            return res
        lessons = self.rt.timetable.day_lessons(plan, d)
        held = [x for x in lessons if x["kind"] != "cancel"]
        res["cancelled"] = [((x["orig"] or x["subject"] or {}).get("name") or "?") for x in lessons if x["kind"] == "cancel"]
        if not held:
            res["reason"] = "none"
            return res

        def at(hm: str) -> datetime:
            h, m = (int(x) for x in hm.split(":"))
            return datetime.combine(d, time(h, m), tzinfo=self.tz)

        res.update({
            "start": at(held[0]["start"]), "end": at(held[-1]["end"]),
            "lessons": [{"p": x["p"] + 1, "subject": (x["subject"] or {}).get("name") or "?", "start": x["start"],
                         "end": x["end"], "sub": x["kind"] == "sub"} for x in held],
            "first": (held[0]["subject"] or {}).get("name"), "last": (held[-1]["subject"] or {}).get("name"),
        })
        return res

    def next_school_day(self, user: str, now: datetime, lang: str = "de") -> dict[str, Any] | None:
        """Heute, solange der Unterricht noch läuft – sonst der nächste Tag mit Unterricht (max. 3 Wochen)."""
        today = now.astimezone(self.tz).date()
        for i in range(21):
            r = self.school_day(user, today + timedelta(days=i), lang)
            if r is None:
                return None
            if r["end"] and (i > 0 or r["end"] > now):
                return r
        return None
