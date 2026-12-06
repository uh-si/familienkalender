"""PDF-Ablage, signierte Links und Push."""
import os as _os; FK = _os.environ.get("FK_ROOT") or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
import sys, asyncio, types, base64, tempfile, os, time
sys.path.insert(0, FK + "/test/stubs"); sys.path.insert(0, FK + "/custom_components")
import make
from make import CMDS, NOW
from pathlib import Path
import familienkalender as fk
from familienkalender import data as D, websocket as W, pdf as P
from familienkalender.const import *

tmp = tempfile.mkdtemp()
class Hass:
    def __init__(self):
        self.calls = []; self.services = self
        self.config = types.SimpleNamespace(media_dirs={"local": tmp}, path=lambda *a: os.path.join(tmp, *a))
    def has_service(self, d, n): return n in ("mobile_app_papa", "telegram")
    async def async_call(self, d, n, data, blocking=False): self.calls.append((d, n, data))
    async def async_add_executor_job(self, f, *a): return f(*a)
class User:
    def __init__(self, id, admin=False): self.id, self.is_admin = id, admin
class Conn:
    def __init__(self, user): self.user, self.out, self.subscriptions, self.refresh_token_id = user, [], {}, "RT1"
    def send_result(self, i, r=None): self.out.append(("ok", r))
    def send_error(self, i, code, m): self.out.append(("err", code, m))

PDF = b"%PDF-1.4\n" + b"x" * 1000 + b"\n%%EOF"
B64 = base64.b64encode(PDF).decode()

async def main():
    hass = Hass()
    opts = {OPT_STATE: "BY", OPT_USERS: D.normalize_users([
        {"id": "u1", "name": "Papa", "active": True, "notify": ["notify.mobile_app_papa", "notify.telegram", "notify.weg"], "lang": "hu"},
        {"id": "u2", "name": "Mama", "active": True}]), OPT_DEFAULT_PERMISSION: PERM_READ}
    data = D.CalendarData(hass, opts); await data.async_load()
    entry = types.SimpleNamespace(options=opts, state=make.ConfigEntryState.LOADED, runtime_data=fk.Runtime(data, None, None, None), entry_id="E1")
    hass.config_entries = types.SimpleNamespace(async_entries=lambda d: [entry])
    async def ws(cmd, **msg):
        c = Conn(User("leser")); await cmd(hass, c, {"id": 1, **msg}); return c.out[-1]

    r = await ws(W.ws_config)
    push = {u["id"]: u["push"] for u in r[1]["users"]}
    assert push["u1"] is True and push["u2"] is False, push

    r = await ws(W.ws_pdf_save, slug="2026-11", data=B64)
    assert r[0] == "ok", r
    name = r[1]["file"]
    assert P.NAME_RE.match(name), name
    assert r[1]["url"] == f"/api/familienkalender/pdf/{name}?authSig=SIG"
    assert make.SIGNED[-1][2] == "RT1" and make.SIGNED[-1][1].total_seconds() == 86400
    assert (Path(tmp) / "Familienkalender" / name).read_bytes() == PDF

    # Ungültiges
    assert (await ws(W.ws_pdf_save, slug="2026-11", data="kein base64!"))[1] == "fk_pdf_invalid"
    assert (await ws(W.ws_pdf_save, slug="2026-11", data=base64.b64encode(b"<html>").decode()))[1] == "fk_pdf_invalid"
    assert (await ws(W.ws_pdf_save, slug="../etc", data=B64))[1] == "fk_invalid"
    assert (await ws(W.ws_pdf_save, slug="x", data="A" * (P.MAX_PDF_B64 + 4)))[1] == "fk_pdf_too_big"

    # Aufräumen: nur 10 bleiben, gleiche Sekunde → eigener Name
    names = set()
    for i in range(12):
        r = await ws(W.ws_pdf_save, slug="2026-KW48", data=B64); names.add(r[1]["file"])
    assert len(names) >= 10
    files = sorted(os.listdir(Path(tmp) / "Familienkalender"))
    assert len(files) == 10 and not any(f.endswith(".tmp") for f in files), files
    fremd = Path(tmp) / "Familienkalender" / "eigenes.pdf"; fremd.write_bytes(b"x")
    await ws(W.ws_pdf_save, slug="2026-11", data=B64)
    assert fremd.exists(), "fremde Dateien nie löschen"
    newest = (await ws(W.ws_pdf_save, slug="2026-12", data=B64))[1]["file"]

    # Push
    r = await ws(W.ws_pdf_send, file=newest, user="u1", label="December 2026")
    assert r == ("ok", {"sent": 2}), r
    (d1, n1, m1), (d2, n2, m2) = hass.calls[-2:]
    url = f"https://haus.example/api/familienkalender/pdf/{newest}?authSig=SIG"
    assert n1 == "mobile_app_papa" and m1["data"]["clickAction"] == url and m1["data"]["url"] == url
    assert m1["title"] == "📄 Naptárlap" and "December 2026" in m1["message"] and url not in m1["message"]
    assert n2 == "telegram" and url in m2["message"]
    assert (await ws(W.ws_pdf_send, file=newest, user="u2", label="x"))[1] == "fk_no_push"
    assert (await ws(W.ws_pdf_send, file="../../secrets.yaml", user="u1", label="x"))[1] == "fk_pdf_gone"
    assert (await ws(W.ws_pdf_send, file="Familienkalender_2026-11_20200101-000000.pdf", user="u1"))[1] == "fk_pdf_gone"
    make.EXT_URL[0] = None
    await ws(W.ws_pdf_send, file=newest, user="u1", label="x")
    assert hass.calls[-1][2]["data"]["url"].startswith("/api/familienkalender/pdf/")

    # Auslieferung
    v = P.PdfView(hass)
    assert (await v.get(None, "../../secrets.yaml")).status == 404
    assert (await v.get(None, "eigenes.pdf")).status == 404
    resp = await v.get(None, newest)
    assert resp.status == 200 and resp.headers["Content-Type"] == "application/pdf" and str(resp.a[0]).endswith(newest)
    print("PDF-Backend OK")

asyncio.run(main())
