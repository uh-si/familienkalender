"""Prüft translations/*.json nach den Regeln von hassfest (translations.py, Stand core 2026.11)."""
import os as _os; FK = _os.environ.get("FK_ROOT") or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
import json, re, string, sys, pathlib
P = pathlib.Path(FK + "/custom_components/familienkalender/translations")
RE_KEY = re.compile(r"^(?!.+[_-]{2})(?![_-])[a-z0-9-_]+(?<![_-])$")
RE_URL = re.compile(r"(((ftp|ftps|scp|http|https|mqtt|mqtts|socket|socks5):\/\/|www\.)[a-z0-9]+([\-\.]{1}[a-z0-9]+)*\.[a-z]{2,5}(:[0-9]{1,5})?(\/.*)?)", re.I)
RE_HTML = re.compile(r"<[a-zA-Z/][^>]*>")
TOP = {"title", "config", "options", "selector", "entity", "device", "exceptions", "issues", "services"}
STEP = {"title", "description", "data", "data_description", "menu_options", "menu_option_descriptions", "submit", "sections"}
FLOW = {"step", "error", "abort", "progress", "create_entry", "initiate_flow", "flow_title"}
errs = []
def val(path, v, allow_ph=True):
    if not isinstance(v, str): errs.append(f"{path}: kein Text"); return
    if RE_HTML.search(v): errs.append(f"{path}: HTML")
    if re.search(r"'{\w+}'", v): errs.append(f"{path}: Platzhalter in einfachen Anführungszeichen")
    try:
        for _, f, _, _ in string.Formatter().parse(v):
            if f:
                if not allow_ph: errs.append(f"{path}: Platzhalter nicht erlaubt")
                elif not f.isidentifier(): errs.append(f"{path}: ungültiger Platzhalter {f}")
    except ValueError as e: errs.append(f"{path}: Formatfehler {e}")
    if re.search(r"(.+\[%)|(%\].+)", v): errs.append(f"{path}: kombinierte Referenz")
    if v != v.strip(): errs.append(f"{path}: Leerzeichen am Rand")
    if RE_URL.search(v): errs.append(f"{path}: URL im Text")
def key(path, k):
    if not RE_KEY.match(k): errs.append(f"{path}: ungültiger Schlüssel '{k}'")
def flow(path, d):
    for k in d:
        if k not in FLOW and k != "title": errs.append(f"{path}.{k}: unbekannter Abschnitt")
    for sid, st in d.get("step", {}).items():
        for k, v in st.items():
            if k not in STEP: errs.append(f"{path}.step.{sid}.{k}: unbekannter Schlüssel")
            elif isinstance(v, dict):
                for kk, vv in v.items(): val(f"{path}.step.{sid}.{k}.{kk}", vv)
            else: val(f"{path}.step.{sid}.{k}", v)
        for k in st.get("data_description", {}):
            if k not in st.get("data", {}): errs.append(f"{path}.step.{sid}: data_description '{k}' fehlt in data")
    for sec in ("error", "abort", "progress", "create_entry"):
        for k, v in d.get(sec, {}).items(): val(f"{path}.{sec}.{k}", v)
for f in sorted(P.glob("*.json")):
    d = json.loads(f.read_text(encoding="utf-8")); n = f.name
    for k in d:
        if k not in TOP: errs.append(f"{n}: unbekannter Abschnitt {k}")
    if "title" in d: val(f"{n}.title", d["title"])
    for fl in ("config", "options"):
        if fl in d: flow(f"{n}.{fl}", d[fl])
    for s, v in d.get("selector", {}).items():
        key(f"{n}.selector", s)
        for o, t in v.get("options", {}).items(): key(f"{n}.selector.{s}.options", o); val(f"{n}.selector.{s}.options.{o}", t)
    for plat, ents in d.get("entity", {}).items():
        for k, v in ents.items():
            key(f"{n}.entity.{plat}", k); val(f"{n}.entity.{plat}.{k}.name", v.get("name"))  # Platzhalter erlaubt (translation_placeholders, seit HA 2024.2)
    for k, v in d.get("device", {}).items():
        key(f"{n}.device", k); val(f"{n}.device.{k}.name", v.get("name"))
de = json.loads((P / "de.json").read_text(encoding="utf-8"))
def flat(o, p=""):
    r = set()
    for k, v in o.items():
        r |= flat(v, p + k + ".") if isinstance(v, dict) else {p + k}
    return r
for f in ("en.json", "hu.json"):
    other = json.loads((P / f).read_text(encoding="utf-8"))
    miss = flat(de) - flat(other)
    if miss: errs.append(f"{f}: fehlende Schlüssel {sorted(miss)[:10]}")
print("\n".join(errs) if errs else "ÜBERSETZUNGEN OK (hassfest-Regeln)")
sys.exit(1 if errs else 0)
