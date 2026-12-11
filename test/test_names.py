"""Findet Namen, die verwendet, aber nirgends definiert oder importiert werden (z. B. vergessener Import).

Solche Fehler fallen sonst erst auf, wenn genau diese Stelle in Home Assistant läuft
(z. B. eine selten genutzte Einstellungsseite).
"""
import os as _os; FK = _os.environ.get("FK_ROOT") or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
import ast, builtins, glob, sys

bad = []
for path in sorted(glob.glob(FK + "/custom_components/familienkalender/*.py")):
    tree = ast.parse(open(path, encoding="utf-8").read())
    bound = set(dir(builtins)) | {"__file__", "__name__", "__package__"}
    for n in ast.walk(tree):
        if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            bound.add(n.name)
        if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.Lambda)):
            a = n.args
            for x in a.posonlyargs + a.args + a.kwonlyargs + ([a.vararg] if a.vararg else []) + ([a.kwarg] if a.kwarg else []):
                bound.add(x.arg)
        elif isinstance(n, (ast.Import, ast.ImportFrom)):
            for al in n.names:
                bound.add((al.asname or al.name).split(".")[0])
        elif isinstance(n, ast.Name) and isinstance(n.ctx, (ast.Store, ast.Del)):
            bound.add(n.id)
        elif isinstance(n, ast.ExceptHandler) and n.name:
            bound.add(n.name)
        elif isinstance(n, (ast.Global, ast.Nonlocal)):
            bound.update(n.names)
        elif isinstance(n, ast.MatchAs) and n.name:
            bound.add(n.name)
    for n in ast.walk(tree):
        if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Load) and n.id not in bound:
            bad.append(f"{path.rsplit('/', 1)[1]}:{n.lineno}: „{n.id}“ ist nicht definiert/importiert")
for b in bad:
    print("FEHLER", b)
print("NAMEN-PRÜFUNG", "OK" if not bad else f"FEHLGESCHLAGEN ({len(bad)})")
sys.exit(1 if bad else 0)
