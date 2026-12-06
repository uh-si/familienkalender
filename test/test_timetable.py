"""Stundenplan: Speichern, Prüfen, A/B-Wochen, Ausfall/Vertretung, Vorabend-Erinnerung."""
import os as _os; FK = _os.environ.get("FK_ROOT") or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
import sys, asyncio, types
sys.path.insert(0, FK + "/test/stubs"); sys.path.insert(0, FK + "/custom_components")
import make
from make import DISK, SIG, NOW
from datetime import date, datetime
import familienkalender as fk
from familienkalender import data as D, websocket as W, timetable as TT
from familienkalender.const import *

class Hass:
    def __init__(self): self.calls = []; self.services = self
    def has_service(self, d, n): return n in ("mobile_app_papa", "mobile_app_lena")
    async def async_call(self, d, n, data, blocking=False): self.calls.append((d, n, data))
    async def async_add_executor_job(self, f, *a): return f(*a)
class User:
    def __init__(self, id, admin=False): self.id, self.is_admin = id, admin
class Conn:
    def __init__(self, user): self.user, self.out, self.subscriptions = user, [], {}
    def send_result(self, i, r=None): self.out.append(("ok", r))
    def send_error(self, i, code, m): self.out.append(("err", code, m))

async def main():
    hass = Hass()
    opts = {OPT_STATE: "BY", OPT_USERS: D.normalize_users([
        {"id": "u1", "name": "Papa", "active": True, "notify": ["notify.mobile_app_papa"], "lang": "de"},
        {"id": "u3", "name": "Lena", "active": True, "notify": ["notify.mobile_app_lena"], "lang": "hu"},
        {"id": "u4", "name": "Max", "active": True}]),
        OPT_PERMISSIONS: {"leser": PERM_READ, "schreiber": PERM_WRITE}, OPT_DEFAULT_PERMISSION: PERM_FULL}
    data = D.CalendarData(hass, opts); await data.async_load()
    tt = TT.Timetable(hass); await tt.async_load()
    entry = types.SimpleNamespace(options=opts, state=make.ConfigEntryState.LOADED, runtime_data=fk.Runtime(data, None, None, None, tt), entry_id="E1")
    hass.config_entries = types.SimpleNamespace(async_entries=lambda d: [entry])
    async def ws(cmd, user="admin", **msg):
        c = Conn(User(user, user == "admin")); await cmd(hass, c, {"id": 1, **msg}); return c.out[-1]

    r = await ws(W.ws_config); assert r[1]["timetable"] == {"enabled": True, "blocks": True}, r
    assert (await ws(W.ws_tt_get, user="leser"))[1] == {"plans": [], "subjects": [], "changes": []}

    # Fächer
    r = await ws(W.ws_tt_subjects_save, subjects=[{"name": "Mathe", "short": "M", "color": "#1e88e5"},
        {"name": "Sport", "color": "javascript:x", "note": "Sportsachen einpacken"}, {"name": "Deutsch", "short": "D", "color": "#e53935"}, {"name": ""}])
    assert r[1] == "fk_tt_invalid", r
    r = await ws(W.ws_tt_subjects_save, subjects=[{"name": "Mathe", "short": "M", "color": "#1e88e5"},
        {"name": "Sport", "color": "javascript:x", "note": "Sportsachen einpacken"}, {"name": "Deutsch", "short": "D", "color": "#e53935"}])
    subj = r[1]["subjects"]; M, S, Dt = (x["id"] for x in subj)
    assert subj[1]["color"] == "#78909c" and subj[1]["short"] == "Spo"
    assert (await ws(W.ws_tt_subjects_save, user="leser", subjects=[]))[1] == "unauthorized"

    periods = [{"start": a, "end": b} for a, b in TT.DEFAULT_PERIODS[:6]]
    plan = {"user": "u3", "label": "7b", "days": 5, "periods": periods, "ab": True, "ab_ref": "2026-11-18",
            "lessons": {"A": {"0-0": {"s": M, "r": "204"}, "0-1": {"s": M}, "1-2": {"s": S}, "4-5": {"s": Dt}, "9-0": {"s": M}, "0-9": {"s": M}, "0-3": {"s": "weg"}},
                        "B": {"0-0": {"s": Dt}, "1-0": {"s": S}}},
            "notify": ["u1", "u3", "zz"]}
    r = await ws(W.ws_tt_plan_save, plan=plan); assert r[0] == "ok", r
    p = r[1]["plan"]; pid = p["id"]
    assert p["ab_ref"] == "2026-11-16", "Referenz auf Montag"
    assert set(p["lessons"]["A"]) == {"0-0", "0-1", "1-2", "4-5"}, p["lessons"]["A"]
    assert p["notify"] == ["u1", "u3"]
    assert (await ws(W.ws_tt_plan_save, plan={**plan}))[1] == "fk_tt_exists"
    assert (await ws(W.ws_tt_plan_save, plan={**plan, "id": pid, "periods": [{"start": "09:00", "end": "08:00"}]}))[1] == "fk_tt_time"
    assert (await ws(W.ws_tt_plan_save, plan={**plan, "id": pid, "periods": [{"start": "08:00", "end": "09:00"}, {"start": "08:30", "end": "09:30"}]}))[1] == "fk_tt_time"
    assert (await ws(W.ws_tt_plan_save, plan={**plan, "user": "x"}))[1] == "fk_tt_invalid"
    assert (await ws(W.ws_tt_plan_save, user="leser", plan=plan))[1] == "unauthorized"

    # A/B
    assert TT.week_type(p, date(2026, 11, 16)) == "A" and TT.week_type(p, date(2026, 11, 25)) == "B" and TT.week_type(p, date(2026, 11, 30)) == "A"
    assert TT.week_type(p, date(2026, 11, 9)) == "B"

    # Ausfall / Vertretung
    assert (await ws(W.ws_tt_change, plan=pid, date="2026-11-30", p=0, change={"kind": "cancel"}))[0] == "ok"
    assert (await ws(W.ws_tt_change, plan=pid, date="2026-11-30", p=2, change={"kind": "sub", "s": S, "r": "Halle"}))[0] == "ok"
    assert (await ws(W.ws_tt_change, plan=pid, date="2026-11-29", p=0, change={"kind": "cancel"}))[1] == "fk_tt_invalid", "Sonntag"
    assert (await ws(W.ws_tt_change, plan=pid, date="2026-11-30", p=7, change={"kind": "cancel"}))[1] == "fk_tt_invalid"
    les = tt.day_lessons(tt.plans[0], date(2026, 11, 30))
    assert [(x["p"], x["kind"], x["subject"]["name"]) for x in les] == [(0, "cancel", "Mathe"), (1, None, "Mathe"), (2, "sub", "Sport")], les
    title, msg = tt.evening_message(tt.plans[0], date(2026, 11, 30), "Lena", "de")
    assert title == "🎒 Morgen (Mo): Lena", title
    assert msg.split("\n") == ["Schule 08:50–10:40 Uhr", "1. Std. Mathe entfällt", "3. Std. Vertretung: Sport", "Sport: Sportsachen einpacken"], msg
    assert tt.evening_message(tt.plans[0], date(2026, 11, 28), "Lena", "de") is None, "Samstag"
    t_hu = tt.evening_message(tt.plans[0], date(2026, 11, 30), "Lena", "hu")
    assert t_hu[0] == "🎒 Holnap (H): Lena" and "elmarad" in t_hu[1]
    # Änderung aufheben
    await ws(W.ws_tt_change, plan=pid, date="2026-11-30", p=0, change=None)
    assert len(tt.changes) == 1

    # Vorabend: heute = So 29.11. → morgen Mo 30.11.
    NOW[0] = datetime(2026, 11, 29, 19, 0, tzinfo=make.TZ)
    n = await tt.async_send_evening(lambda d: False, data.users)
    assert n == 2, n
    (_, n1, m1), (_, n2, m2) = hass.calls[-2:]
    assert n1 == "mobile_app_papa" and m1["title"] == "🎒 Morgen (Mo): Lena"
    assert n2 == "mobile_app_lena" and m2["title"] == "🎒 Holnap (H): Lena"
    assert await tt.async_send_evening(lambda d: True, data.users) == 0, "Ferien"
    NOW[0] = datetime(2026, 11, 27, 19, 0, tzinfo=make.TZ)
    assert await tt.async_send_evening(lambda d: False, data.users) == 0, "Samstag"
    NOW[0] = datetime(2026, 11, 16, 10, 0, tzinfo=make.TZ)

    # Fach löschen entfernt es aus dem Plan
    await ws(W.ws_tt_subjects_save, subjects=[x for x in subj if x["id"] != S])
    assert all(c["s"] != S for w in tt.plans[0]["lessons"].values() for c in w.values())
    assert not tt.changes, "Vertretung mit gelöschtem Fach entfernt"

    # Raster kürzen entfernt Änderungen außerhalb
    await ws(W.ws_tt_change, plan=pid, date="2026-12-04", p=5, change={"kind": "cancel"})
    await ws(W.ws_tt_plan_save, plan={**tt.plans[0], "periods": periods[:3]})
    assert not tt.changes and "4-5" not in tt.plans[0]["lessons"]["A"]

    # Löschen nur mit Löschrecht
    assert (await ws(W.ws_tt_plan_delete, user="schreiber", id=pid))[1] == "unauthorized"
    assert (await ws(W.ws_tt_plan_delete, id=pid))[0] == "ok" and not tt.plans
    assert DISK[TT.STORAGE_KEY_TT]["plans"] == []
    print("STUNDENPLAN-BACKEND OK")

asyncio.run(main())
