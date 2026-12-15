"""Prüft, dass der Code der Integration keine Kommentare und Docstrings enthält."""
import os as _os; FK = _os.environ.get("FK_ROOT") or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
import ast, glob, io, re, sys, tokenize as pytok

KW_BEFORE_REGEX = {"return", "typeof", "instanceof", "in", "of", "new", "delete", "void", "throw", "case", "do", "else", "yield", "await"}

def tokenize(s):
    """Liefert Token (art, text). Arten: ws, nl, comment, str, tmpl, regex, word, num, punct."""
    toks = []; i = 0; n = len(s)
    stack = []                      # offene Template-Literale: Klammertiefe beim Eintritt in ${
    depth = 0
    def last_sig():
        for k, t in reversed(toks):
            if k not in ("ws", "nl", "comment"):
                return k, t
        return None, None
    def regex_allowed():
        k, t = last_sig()
        if k is None: return True
        if k in ("num", "str", "tmpl", "regex"): return False
        if k == "word": return t in KW_BEFORE_REGEX
        if k == "punct": return t not in (")", "]", "}")
        return True
    def read_template(i):
        # i zeigt hinter ` oder hinter } (Rückkehr aus ${…}); liest bis ` oder ${
        start = i
        while i < n:
            c = s[i]
            if c == "\\": i += 2; continue
            if c == "`": return i + 1, False
            if c == "$" and i + 1 < n and s[i + 1] == "{": return i + 2, True
            i += 1
        raise ValueError("Template-Literal nicht geschlossen")
    while i < n:
        c = s[i]
        if c == "\n":
            toks.append(("nl", c)); i += 1; continue
        if c in " \t\r":
            j = i
            while j < n and s[j] in " \t\r": j += 1
            toks.append(("ws", s[i:j])); i = j; continue
        if s.startswith("//", i):
            j = s.find("\n", i); j = n if j < 0 else j
            toks.append(("comment", s[i:j])); i = j; continue
        if s.startswith("/*", i):
            j = s.find("*/", i + 2)
            if j < 0: raise ValueError("Blockkommentar nicht geschlossen")
            toks.append(("comment", s[i:j + 2])); i = j + 2; continue
        if c in "'\"":
            j = i + 1
            while j < n and s[j] != c:
                if s[j] == "\\": j += 1
                elif s[j] == "\n": raise ValueError(f"Zeilenumbruch in Zeichenkette bei {i}")
                j += 1
            toks.append(("str", s[i:j + 1])); i = j + 1; continue
        if c == "`":
            j, opened = read_template(i + 1)
            toks.append(("tmpl", s[i:j])); i = j
            if opened: stack.append(depth); depth += 1
            continue
        if c == "}" and stack and depth - 1 == stack[-1]:
            stack.pop(); depth -= 1
            j, opened = read_template(i + 1)
            toks.append(("tmpl", s[i:j])); i = j
            if opened: stack.append(depth); depth += 1
            continue
        if c == "/" and regex_allowed():
            j = i + 1; in_cls = False
            while j < n:
                d = s[j]
                if d == "\\": j += 2; continue
                if d == "\n": raise ValueError(f"Zeilenumbruch in Regex bei {i}")
                if in_cls:
                    if d == "]": in_cls = False
                elif d == "[": in_cls = True
                elif d == "/": break
                j += 1
            j += 1
            while j < n and (s[j].isalpha()): j += 1
            toks.append(("regex", s[i:j])); i = j; continue
        if c.isalpha() or c in "_$":
            j = i
            while j < n and (s[j].isalnum() or s[j] in "_$"): j += 1
            toks.append(("word", s[i:j])); i = j; continue
        if c.isdigit() or (c == "." and i + 1 < n and s[i + 1].isdigit()):
            j = i
            while j < n and (s[j].isalnum() or s[j] in "._"): j += 1
            toks.append(("num", s[i:j])); i = j; continue
        if c in "{([":
            depth += 1
        elif c in "})]":
            depth -= 1
        toks.append(("punct", c)); i += 1
    if stack: raise ValueError("Template-Literal nicht geschlossen (Ende)")
    return toks



C = FK + "/custom_components/familienkalender"
bad = []
for f in sorted(glob.glob(C + "/*.py")):
    src = open(f, encoding="utf-8").read()
    name = _os.path.basename(f)
    for t in pytok.generate_tokens(io.StringIO(src).readline):
        if t.type == pytok.COMMENT:
            bad.append(f"{name}:{t.start[0]} Kommentar")
    for n in ast.walk(ast.parse(src)):
        if isinstance(n, (ast.Module, ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)) and ast.get_docstring(n, clean=False) is not None:
            bad.append(f"{name}:{n.body[0].lineno} Docstring")
for f in sorted(glob.glob(C + "/frontend/*.js")):
    src = open(f, encoding="utf-8").read()
    name = _os.path.basename(f)
    for k, t in tokenize(src):
        if k == "comment" or (k == "tmpl" and re.search(r"/\*.*?\*/", t, re.S)):
            bad.append(f"{name}: {t.strip()[:50]!r}")
for b in bad[:20]:
    print("FEHLER", b)
print("KOMMENTAR-PRÜFUNG OK" if not bad else f"KOMMENTAR-PRÜFUNG FEHLGESCHLAGEN ({len(bad)})")
sys.exit(1 if bad else 0)
