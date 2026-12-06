"""Abgleich mit dem echten Home-Assistant-Quellcode (Standard: 2026.11.3 unter /home/claude/hacore/core).

Prüft für jede Datei der Integration:
1. Jeder Import aus ``homeassistant.*`` existiert wirklich (Modul und Name).
2. Aufrufe dieser Funktionen/Klassen nutzen nur Schlüsselwort-Argumente, die es gibt,
   und nicht mehr Positions-Argumente als erlaubt.
3. Methoden-Aufrufe auf ``entry.`` (ConfigEntry), ``hass.config_entries.`` (ConfigEntries)
   und ``self.hass.`` / ``hass.`` (HomeAssistant) existieren und passen zur Signatur.
4. Klassen, die von HA-Entitäten erben, überschreiben keine HA-Methode mit falschen Parametern.

Unsere Test-Attrappen bilden Home Assistant nur nach – diese Prüfung deckt auf, wenn sie
von der Wirklichkeit abweichen (so wurden z. B. fehlende Schema-Felder und falsche
Rückgabewerte übersehen).
"""
import os as _os; FK = _os.environ.get("FK_ROOT") or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
import ast, sys, os, glob

HA = os.environ.get("HA_SRC", "/home/claude/hacore/core")
COMP = sys.argv[1] if len(sys.argv) > 1 else FK + "/custom_components/familienkalender"
if not os.path.isdir(os.path.join(HA, "homeassistant")):
    print(f"HA-Quellcode fehlt unter {HA} – Prüfung übersprungen"); sys.exit(0)

FAILS = []
def fail(msg):
    FAILS.append(msg); print("FEHLER " + msg)

_mod_cache = {}
def ha_module(name):
    """AST des HA-Moduls (Datei oder Paket) oder None."""
    if name in _mod_cache:
        return _mod_cache[name]
    base = os.path.join(HA, *name.split("."))
    for path in (base + ".py", os.path.join(base, "__init__.py")):
        if os.path.isfile(path):
            tree = ast.parse(open(path, encoding="utf-8").read())
            _mod_cache[name] = (tree, path)
            return _mod_cache[name]
    _mod_cache[name] = None
    return None

def defined(tree):
    """Namen auf Modulebene → AST-Knoten (Funktion/Klasse) oder True."""
    out = {}
    for n in tree.body:
        if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            out[n.name] = n
        elif type(n).__name__ == "TypeAlias":  # type X = …
            out[n.name.id] = True
        elif isinstance(n, (ast.Assign, ast.AnnAssign)):
            for t in (n.targets if isinstance(n, ast.Assign) else [n.target]):
                for x in ast.walk(t):
                    if isinstance(x, ast.Name):
                        out[x.id] = True
        elif isinstance(n, (ast.Import, ast.ImportFrom)):
            for a in n.names:
                out[(a.asname or a.name).split(".")[0]] = ("import", n, a)
        elif isinstance(n, ast.If):  # z. B. if TYPE_CHECKING
            for m in ast.walk(n):
                if isinstance(m, (ast.FunctionDef, ast.ClassDef)):
                    out.setdefault(m.name, m)
                if isinstance(m, (ast.Import, ast.ImportFrom)):
                    for a in m.names:
                        out.setdefault((a.asname or a.name).split(".")[0], ("import", m, a))
    return out

def resolve(modname, name, depth=0):
    """Definition von ``name`` in ``modname`` – folgt Re-Exporten."""
    m = ha_module(modname)
    if m is None or depth > 6:
        return None
    d = defined(m[0]).get(name)
    if isinstance(d, tuple) and d[0] == "import":
        _, node, alias = d
        if isinstance(node, ast.ImportFrom):
            src = node.module or ""
            if node.level:
                pkg = modname if m[1].endswith("__init__.py") else modname.rpartition(".")[0]
                for _ in range(node.level - 1):
                    pkg = pkg.rpartition(".")[0]
                src = pkg + ("." + src if src else "")
            if not src.startswith("homeassistant"):
                return True  # Fremdpaket – existiert
            r = resolve(src, alias.name, depth + 1)
            if r is None and ha_module(src + "." + alias.name):
                return True  # Untermodul
            return r
        return True
    if d is None and ha_module(modname + "." + name):
        return True
    return d

def class_methods(cls_node, modname, depth=0):
    """Methoden einer HA-Klasse inkl. Basisklassen aus homeassistant.*"""
    out = {}
    if depth > 8 or not isinstance(cls_node, ast.ClassDef):
        return out
    mtree = ha_module(modname)[0]
    for b in cls_node.bases:
        bname = b.id if isinstance(b, ast.Name) else (b.attr if isinstance(b, ast.Attribute) else None)
        if not bname:
            continue
        d = defined(mtree).get(bname)
        bmod = modname
        if isinstance(d, tuple):
            _, node, alias = d
            if isinstance(node, ast.ImportFrom):
                src = node.module or ""
                if node.level:
                    pkg = modname if ha_module(modname)[1].endswith("__init__.py") else modname.rpartition(".")[0]
                    for _ in range(node.level - 1):
                        pkg = pkg.rpartition(".")[0]
                    src = pkg + ("." + src if src else "")
                if src.startswith("homeassistant"):
                    bmod, d = src, resolve(src, alias.name)
                    # Modul der Definition suchen
                    while isinstance(d, tuple):
                        d = None
        if isinstance(d, ast.ClassDef):
            # Modul ermitteln, in dem die Basisklasse definiert ist
            for cand in (bmod,):
                out.update(class_methods(d, cand, depth + 1))
    for n in cls_node.body:
        if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef)):
            out[n.name] = n
        elif isinstance(n, (ast.Assign, ast.AnnAssign)):
            for t in (n.targets if isinstance(n, ast.Assign) else [n.target]):
                if isinstance(t, ast.Name):
                    out.setdefault(t.id, True)
    return out

def find_class(modname, name):
    d = resolve(modname, name)
    if isinstance(d, ast.ClassDef):
        # Modul der Klasse finden (für Basisklassen-Auflösung)
        for mod in list(_mod_cache):
            m = _mod_cache[mod]
            if m and any(n is d for n in m[0].body):
                return d, mod
        return d, modname
    return None, None

def check_call(label, fn, call, bound):
    """Argumente eines Aufrufs gegen die Signatur prüfen."""
    if isinstance(fn, ast.ClassDef):
        init = next((n for n in fn.body if isinstance(n, ast.FunctionDef) and n.name == "__init__"), None)
        if init is None:
            return
        fn, bound = init, True
    if not isinstance(fn, (ast.FunctionDef, ast.AsyncFunctionDef)):
        return
    a = fn.args
    params = [p.arg for p in a.posonlyargs + a.args]
    if bound and params and params[0] in ("self", "cls"):
        params = params[1:]
    kwonly = [p.arg for p in a.kwonlyargs]
    for kw in call.keywords:
        if kw.arg is None:
            continue
        if kw.arg not in params + kwonly and a.kwarg is None:
            fail(f"{label}: unbekanntes Argument „{kw.arg}=“ für {fn.name}() (erlaubt: {params + kwonly})")
    npos = len([x for x in call.args if not isinstance(x, ast.Starred)])
    if a.vararg is None and npos > len(params):
        fail(f"{label}: {npos} Positions-Argumente für {fn.name}(), erlaubt {len(params)}")
    # Pflichtargumente vorhanden?
    nreq = len(params) - len(a.defaults)
    given = set(params[:npos]) | {kw.arg for kw in call.keywords}
    missing = [p for p in params[:nreq] if p not in given]
    reqkw = [p.arg for p, d in zip(a.kwonlyargs, a.kw_defaults) if d is None and p.arg not in given]
    if (missing or reqkw) and not any(isinstance(x, ast.Starred) for x in call.args) and not any(k.arg is None for k in call.keywords):
        fail(f"{label}: Pflichtargument(e) fehlen für {fn.name}(): {missing + reqkw}")

CE, cemod = find_class("homeassistant.config_entries", "ConfigEntry")
CES, _ = find_class("homeassistant.config_entries", "ConfigEntries")
HASS, hmod = find_class("homeassistant.core", "HomeAssistant")
RECEIVERS = {
    "entry": class_methods(CE, "homeassistant.config_entries"),
    "config_entry": class_methods(CE, "homeassistant.config_entries"),
    "self.entry": class_methods(CE, "homeassistant.config_entries"),
    "hass.config_entries": class_methods(CES, "homeassistant.config_entries"),
    "self.hass.config_entries": class_methods(CES, "homeassistant.config_entries"),
    "hass": class_methods(HASS, "homeassistant.core"),
    "self.hass": class_methods(HASS, "homeassistant.core"),
}
# Attribute, die per __init__/Slots gesetzt werden (keine Methoden)
ATTRS_OK = {"entry_id", "options", "data", "title", "state", "runtime_data", "domain", "unique_id", "version",
            "config", "data", "loop", "http", "config_entries", "states", "services", "bus", "async_add_executor_job"}

def dotted(node):
    parts = []
    while isinstance(node, ast.Attribute):
        parts.append(node.attr); node = node.value
    if isinstance(node, ast.Name):
        parts.append(node.id); return ".".join(reversed(parts))
    return None

checked = 0
for path in sorted(glob.glob(os.path.join(COMP, "*.py"))):
    fname = os.path.basename(path)
    tree = ast.parse(open(path, encoding="utf-8").read())
    names = {}   # lokaler Name → (modul, name)
    mods = {}    # Alias → Modul
    for n in ast.walk(tree):
        if isinstance(n, ast.ImportFrom) and n.module and n.module.startswith("homeassistant"):
            if ha_module(n.module) is None:
                fail(f"{fname}: Modul {n.module} gibt es in HA nicht"); continue
            for a in n.names:
                checked += 1
                if ha_module(n.module + "." + a.name):
                    mods[a.asname or a.name] = n.module + "." + a.name
                    continue
                d = resolve(n.module, a.name)
                if d is None:
                    fail(f"{fname}: „from {n.module} import {a.name}“ – Name existiert in HA nicht")
                else:
                    names[a.asname or a.name] = (n.module, a.name, d)
        elif isinstance(n, ast.Import):
            for a in n.names:
                if a.name.startswith("homeassistant"):
                    if ha_module(a.name) is None:
                        fail(f"{fname}: Modul {a.name} gibt es in HA nicht")
    # Namen, die in einer Funktion lokal neu belegt werden (z. B. ``entry = {…}``), sind keine HA-Objekte
    local_shadow = set()
    for fn in ast.walk(tree):
        if isinstance(fn, (ast.FunctionDef, ast.AsyncFunctionDef)):
            for x in ast.walk(fn):
                if isinstance(x, (ast.Assign, ast.AnnAssign)):
                    for t in (x.targets if isinstance(x, ast.Assign) else [x.target]):
                        if isinstance(t, ast.Name):
                            local_shadow.add((id(fn), t.id))
            for prm in fn.args.args + fn.args.kwonlyargs:
                ann = ast.unparse(prm.annotation) if prm.annotation else ""
                if ann and "ConfigEntry" not in ann and "HomeAssistant" not in ann:
                    local_shadow.add((id(fn), prm.arg))
    owner = {}
    for fn in ast.walk(tree):
        if isinstance(fn, (ast.FunctionDef, ast.AsyncFunctionDef)):
            for x in ast.walk(fn):
                owner.setdefault(id(x), [])
                owner[id(x)].append(id(fn))
    for n in ast.walk(tree):
        if not isinstance(n, ast.Call):
            continue
        f = n.func
        label = f"{fname}:{n.lineno}"
        if isinstance(f, ast.Name) and f.id in names:
            checked += 1
            check_call(label, names[f.id][2], n, False)
        elif isinstance(f, ast.Attribute):
            recv = dotted(f.value)
            if recv in mods:
                checked += 1
                d = resolve(mods[recv], f.attr)
                if d is None:
                    fail(f"{label}: {recv}.{f.attr} existiert in HA nicht")
                else:
                    check_call(label, d, n, False)
            elif isinstance(f.value, ast.Call) and isinstance(f.value.func, ast.Name) and f.value.func.id in names \
                    and isinstance(names[f.value.func.id][2], (ast.FunctionDef, ast.AsyncFunctionDef)) \
                    and isinstance(names[f.value.func.id][2].returns, ast.Name):
                # z. B. get_agent_manager(hass).register_trigger(...) → Rückgabetyp auflösen
                modn = names[f.value.func.id][0]
                hc, hm = find_class(modn, names[f.value.func.id][2].returns.id)
                if hc is not None:
                    checked += 1
                    meth = class_methods(hc, hm).get(f.attr)
                    if meth is None:
                        fail(f"{label}: {hc.name}.{f.attr}() gibt es in HA nicht")
                    elif meth is not True:
                        check_call(label, meth, n, True)
            elif recv in RECEIVERS and RECEIVERS[recv] and not any(
                    (fid, recv.split(".")[0]) in local_shadow for fid in owner.get(id(n), [])):
                checked += 1
                meth = RECEIVERS[recv].get(f.attr)
                if meth is None and f.attr not in ATTRS_OK:
                    fail(f"{label}: {recv}.{f.attr}() gibt es in HA nicht")
                elif meth not in (None, True):
                    check_call(label, meth, n, True)
    # Entitäts-Klassen: überschriebene HA-Methoden mit passender Parameterzahl?
    for cls in [x for x in tree.body if isinstance(x, ast.ClassDef)]:
        for b in cls.bases:
            bn = b.id if isinstance(b, ast.Name) else None
            if bn in names and isinstance(names[bn][2], ast.ClassDef):
                hc, hm = find_class(names[bn][0], names[bn][1])
                meths = class_methods(hc, hm) if hc else {}
                for m in cls.body:
                    if isinstance(m, (ast.FunctionDef, ast.AsyncFunctionDef)) and isinstance(meths.get(m.name), (ast.FunctionDef, ast.AsyncFunctionDef)):
                        checked += 1
                        ha = meths[m.name]
                        if isinstance(ha, ast.AsyncFunctionDef) != isinstance(m, ast.AsyncFunctionDef):
                            fail(f"{fname}:{m.lineno}: {cls.name}.{m.name} – async/sync passt nicht zu HA")
                        if len(ha.args.args) != len(m.args.args) and not m.name.startswith("__"):
                            fail(f"{fname}:{m.lineno}: {cls.name}.{m.name} hat {len(m.args.args)} Parameter, HA erwartet {len(ha.args.args)}")

ver = next((l.split('"')[1] for l in open(os.path.join(HA, "homeassistant/const.py")) if l.startswith("PATCH_VERSION")), "?")
mm = [l.split("=")[1].strip() for l in open(os.path.join(HA, "homeassistant/const.py")) if l.startswith(("MAJOR_VERSION", "MINOR_VERSION"))]
print(f"HA-SCHNITTSTELLEN ({'.'.join(mm)}.{ver}): {checked} Stellen geprüft –", "OK" if not FAILS else f"{len(FAILS)} FEHLER")
sys.exit(1 if FAILS else 0)
