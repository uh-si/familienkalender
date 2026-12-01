"""Wiederholungsregeln (RRULE) aus fremden Kalendern vollständig auflösen.

Für abonnierte Kalender werden Serien in Einzeltermine umgerechnet – auch
Regeln, die der eigene Kalender nicht kennt (z. B. „jeden 2. Dienstag“,
„letzter Freitag im Monat“, BYMONTHDAY, BYSETPOS, COUNT).

Reines Python, keine Home-Assistant-Abhängigkeit.
"""
from __future__ import annotations

import calendar
from datetime import date, datetime, timedelta
from typing import Iterator

WD = {"MO": 0, "TU": 1, "WE": 2, "TH": 3, "FR": 4, "SA": 5, "SU": 6}
MAX_PERIODS = 20000


def _ints(v: str | None) -> list[int]:
    out = []
    for x in (v or "").split(","):
        x = x.strip()
        if x and x.lstrip("+-").isdigit():
            out.append(int(x))
    return out


def _byday(v: str | None) -> list[tuple[int | None, int]]:
    """„2TU,-1FR,MO“ → [(2, 1), (-1, 4), (None, 0)]"""
    out = []
    for x in (v or "").split(","):
        x = x.strip().upper()
        if len(x) >= 2 and x[-2:] in WD:
            n = x[:-2]
            out.append((int(n) if n.lstrip("+-").isdigit() else None, WD[x[-2:]]))
    return out


def _nth_weekdays(days: list[date], wd: int, n: int | None) -> list[date]:
    hits = [d for d in days if d.weekday() == wd]
    if n is None:
        return hits
    idx = n - 1 if n > 0 else n
    return [hits[idx]] if -len(hits) <= idx < len(hits) else []


def _month_days(y: int, m: int) -> list[date]:
    return [date(y, m, d) for d in range(1, calendar.monthrange(y, m)[1] + 1)]


def _apply_monthday(days: list[date], md: list[int]) -> list[date]:
    if not md:
        return days
    n = len(days)
    want = {(x - 1) if x > 0 else n + x for x in md if x != 0}
    return [d for i, d in enumerate(days) if i in want]


def _candidates(freq: str, period: date, first: date, rule: dict) -> list[date]:
    months = _ints(rule.get("BYMONTH"))
    mdays = _ints(rule.get("BYMONTHDAY"))
    bd = _byday(rule.get("BYDAY"))
    if freq == "DAILY":
        c = [period]
    elif freq == "WEEKLY":
        week = [period + timedelta(days=i) for i in range(7)]
        c = [d for d in week if d.weekday() in {w for _, w in bd}] if bd else [period + timedelta(days=first.weekday())]
    elif freq == "MONTHLY":
        days = _month_days(period.year, period.month)
        if bd or mdays:
            c = _apply_monthday(days, mdays) if mdays else days
            if bd:
                c = sorted({x for n, w in bd for x in _nth_weekdays(days, w, n)} & set(c))
        else:
            c = [d for d in days if d.day == first.day]
    else:  # YEARLY
        y = period.year
        if bd and not months and any(n is not None for n, _ in bd):
            ydays = [date(y, 1, 1) + timedelta(days=i) for i in range(366 if calendar.isleap(y) else 365)]
            c = sorted({x for n, w in bd for x in _nth_weekdays(ydays, w, n)})
        else:
            c = []
            for m in months or [first.month]:
                days = _month_days(y, m)
                if bd or mdays:
                    cm = _apply_monthday(days, mdays) if mdays else days
                    if bd:
                        cm = sorted({x for n, w in bd for x in _nth_weekdays(days, w, n)} & set(cm))
                    c.extend(cm)
                else:
                    c.extend(d for d in days if d.day == first.day)
    # BYMONTH / BYDAY als Filter, wo sie nicht schon die Kandidaten erzeugt haben
    if months and freq in ("DAILY", "WEEKLY", "MONTHLY"):
        c = [d for d in c if d.month in months]
    if freq == "DAILY":
        if bd:
            c = [d for d in c if d.weekday() in {w for _, w in bd}]
        if mdays:
            c = [d for d in c if d in _apply_monthday(_month_days(d.year, d.month), mdays)]
    pos = _ints(rule.get("BYSETPOS"))
    if pos:
        c = sorted(c)
        c = sorted({c[p - 1 if p > 0 else p] for p in pos if p != 0 and -len(c) <= (p - 1 if p > 0 else p) < len(c)})
    return sorted(set(c))


def _period_start(freq: str, d: date) -> date:
    if freq == "WEEKLY":
        return d - timedelta(days=d.weekday())
    if freq == "MONTHLY":
        return d.replace(day=1)
    if freq == "YEARLY":
        return d.replace(month=1, day=1)
    return d


def _step(freq: str, p: date, n: int) -> date:
    if freq == "DAILY":
        return p + timedelta(days=n)
    if freq == "WEEKLY":
        return p + timedelta(weeks=n)
    if freq == "MONTHLY":
        m = p.month - 1 + n
        return date(p.year + m // 12, m % 12 + 1, 1)
    return date(p.year + n, 1, 1)


def expand_dates(first: date, rule: dict, window_end: date, until: date | None = None) -> Iterator[date]:
    """Alle Vorkommen (Tage) ab `first` bis `window_end` (exklusiv) bzw. UNTIL/COUNT.

    `rule` ist das RRULE-Dict mit Großbuchstaben-Schlüsseln (FREQ, INTERVAL, BYDAY …).
    Der erste Termin (DTSTART) zählt immer mit, wie im Standard.
    """
    freq = rule.get("FREQ")
    if freq not in ("DAILY", "WEEKLY", "MONTHLY", "YEARLY"):
        yield first
        return
    interval = max(1, _ints(rule.get("INTERVAL"))[0] if _ints(rule.get("INTERVAL")) else 1)
    count = _ints(rule.get("COUNT"))
    count_left = count[0] if count else None
    end = window_end if until is None else min(window_end, until + timedelta(days=1))
    if first >= end:
        return
    # DTSTART ist immer das erste Vorkommen (RFC 5545), danach die Regel
    yield first
    if count_left is not None:
        count_left -= 1
        if count_left <= 0:
            return
    p = _period_start(freq, first)
    for _ in range(MAX_PERIODS):
        if p >= end:
            return
        for d in _candidates(freq, p, first, rule):
            if d <= first:
                continue
            if d >= end:
                return
            yield d
            if count_left is not None:
                count_left -= 1
                if count_left <= 0:
                    return
        p = _step(freq, p, interval)


def parse_until(v: str | None, tz) -> date | None:
    """UNTIL als Datum (lokal)."""
    if not v:
        return None
    v = v.strip()
    try:
        if len(v) == 8:
            return datetime.strptime(v, "%Y%m%d").date()
        dt = datetime.strptime(v.rstrip("Z")[:15], "%Y%m%dT%H%M%S")
        if v.endswith("Z"):
            from datetime import timezone
            return dt.replace(tzinfo=timezone.utc).astimezone(tz).date()
        return dt.date()
    except ValueError:
        return None
