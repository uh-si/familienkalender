"""Prüft alle Assist-Satzmuster mit dem echten hassil-Parser (Quellcode unter HASSIL_SRC).

Wichtig: Home Assistant übersetzt die Satz-Auslöser aller Integrationen gemeinsam. Ein fehlerhaftes
Muster könnte daher auch fremde Sprachbefehle stören – deshalb wird jedes Muster einzeln geparst
und zusätzlich mit Beispielsätzen gegen die Muster abgeglichen.
"""
import os as _os; FK = _os.environ.get("FK_ROOT") or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
import importlib.util, sys, types, os
SRC = os.environ.get("HASSIL_SRC", "/home/claude/hacore/hassil")
if not os.path.isdir(os.path.join(SRC, "hassil")):
    print("hassil-Quellcode fehlt – Prüfung übersprungen"); sys.exit(0)
# Paket „hassil“ ohne __init__ laden (das braucht YAML usw.); nur Parser-Module
pkg = types.ModuleType("hassil"); pkg.__path__ = [os.path.join(SRC, "hassil")]; sys.modules["hassil"] = pkg
from hassil.parse_expression import parse_sentence  # noqa: E402
sys.path.insert(0, FK + "/test/stubs"); sys.path.insert(0, FK + "/custom_components")
import make  # noqa: F401,E402
from familienkalender import assist as A  # noqa: E402

bad, n = [], 0
for kind, sentences in A.SENTENCES.items():
    for s in A._with_unaccented(sentences):
        n += 1
        try:
            parse_sentence(s)
        except Exception as err:  # noqa: BLE001
            bad.append(f"{kind}: „{s}“ → {type(err).__name__}: {err}")
# --- Beispielfragen erkennen – wie Home Assistant (default_agent._rebuild_trigger_intents + recognize_all)
rbnf = types.ModuleType("unicode_rbnf")
class _Rbnf:  # nur für Zahlenbereiche nötig, die wir nicht verwenden
    def __init__(self, *a, **k): pass
    @classmethod
    def for_language(cls, *a, **k): return cls()
rbnf.RbnfEngine = _Rbnf; rbnf.FormatPurpose = types.SimpleNamespace(CARDINAL=1, ORDINAL=2, YEAR=3)
sys.modules["unicode_rbnf"] = rbnf
try:
    from hassil.intents import Intents, WildcardSlotList
    from hassil.recognize import recognize_all
    from hassil.expression import ListReference, Group
except Exception as err:  # noqa: BLE001
    print("hassil-Erkennung nicht ladbar:", err); recognize_all = None
SAMPLES = [
    ("events", "Was steht morgen an"), ("events", "Welche Termine hat Lena am Freitag"), ("events", "What's on tomorrow"),
    ("events", "Mi a program holnap"), ("events", "Qué hay mañana"), ("events", "que hay manana"), ("events", "Qué tiene Lena el martes"),
    ("events", "Qué tenemos este fin de semana"), ("events", "Qu'est-ce qu'on a demain"), ("events", "Qu'est-ce qu'il y a aujourd'hui"),
    ("events", "Quel est le programme de Lena demain"), ("events", "Cosa c'è domani"), ("events", "Che cosa ha Lena martedì"),
    ("events", "Cosa abbiamo in programma la prossima settimana"),
    ("school_end", "Wann hat Lena morgen Schluss"), ("school_end", "A qué hora sale Lena del colegio mañana"),
    ("school_end", "À quelle heure finit l'école demain"), ("school_end", "A che ora esce Lena da scuola domani"),
    ("school_start", "A qué hora empiezan las clases de Lena"), ("school_start", "À quelle heure commence l'école demain"),
    ("school_start", "A che ora inizia la scuola domani"),
    ("lessons", "Qué asignaturas tiene Lena mañana"), ("lessons", "Quels cours a Lena demain"), ("lessons", "Che materie ha Lena domani"),
    ("next_event", "Cuál es la próxima cita"), ("next_event", "Quel est le prochain rendez-vous de Lena"), ("next_event", "Qual è il prossimo appuntamento"),
    ("find", "Cuándo es el cumpleaños de la abuela"), ("find", "Quand est l'anniversaire de Mamie"), ("find", "Quando è il compleanno della nonna"),
    ("find", "Wann ist der nächste Elternabend"),
]
# Beispielfragen aus den Bedienungsanleitungen (Kapitel 13) – müssen genau so erkannt werden
SAMPLES += [
    ("events", "Was steht heute an"), ("events", "Was steht am Freitag an"), ("events", "Was steht nächste Woche an"), ("events", "Welche Termine hat Lena morgen"),
    ("events", "Was hat Max am Samstag vor"), ("school_end", "Wann ist Schulschluss"), ("school_start", "Wann muss Max in die Schule"),
    ("school_start", "Wann beginnt morgen die Schule für Lena"), ("lessons", "Welche Fächer hat Lena morgen"), ("next_event", "Was ist der nächste Termin von Papa"),
    ("find", "Wann hat Oma Geburtstag"),
    ("events", "What's on today"), ("events", "What's on Friday"), ("events", "What's on next week"), ("events", "What does Lena have tomorrow"),
    ("events", "What's Max doing on Saturday"), ("school_end", "When does Lena finish school tomorrow"), ("school_end", "When does school end"),
    ("school_start", "When does Max start school"), ("school_start", "When does school start tomorrow for Lena"), ("lessons", "What lessons does Lena have tomorrow"),
    ("next_event", "What is Dad's next event"), ("find", "When is the next parents' evening"), ("find", "When is Grandma's birthday"),
    # Ungarisch
    ("events", "Mi a program ma"), ("events", "Mi a program pénteken"), ("events", "Mi a program jövő héten"), ("events", "Milyen programja van Lenának holnap"),
    ("events", "Milyen programja van Maxnak szombaton"), ("school_end", "Mikor végez Lena holnap az iskolában"), ("school_end", "Mikor van vége a tanításnak"),
    ("school_start", "Mikor kell Maxnak iskolába menni"), ("school_start", "Mikor kezdődik holnap Lenának a tanítás"), ("lessons", "Milyen órái vannak Lenának holnap"),
    ("next_event", "Mi a következő program Papának"), ("find", "Mikor lesz a következő szülői értekezlet"), ("find", "Mikor van Nagyi születésnapja"),
    # Spanisch
    ("events", "¿Qué hay hoy?"), ("events", "¿Qué hay el viernes?"), ("events", "¿Qué hay la próxima semana?"), ("events", "¿Qué tiene Lena mañana?"),
    ("events", "¿Qué tiene Max el sábado?"), ("school_end", "¿A qué hora sale Lena del colegio mañana?"), ("school_end", "¿A qué hora terminan las clases?"),
    ("school_start", "¿A qué hora entra Max al colegio?"), ("school_start", "¿A qué hora empiezan las clases de Lena mañana?"), ("lessons", "¿Qué asignaturas tiene Lena mañana?"),
    ("next_event", "¿Cuál es la próxima cita de Papá?"), ("find", "¿Cuándo es la próxima reunión de padres?"), ("find", "¿Cuándo es el cumpleaños de la abuela?"),
    # Französisch
    ("events", "Qu'est-ce qu'on a aujourd'hui ?"), ("events", "Qu'est-ce qu'il y a vendredi ?"), ("events", "Qu'est-ce qu'on a la semaine prochaine ?"),
    ("events", "Qu'est-ce que Lena a de prévu demain ?"), ("events", "Quels rendez-vous a Max samedi ?"), ("school_end", "À quelle heure Lena finit l'école demain ?"),
    ("school_end", "À quelle heure finit l'école ?"), ("school_start", "À quelle heure Max commence l'école ?"), ("school_start", "À quelle heure commence l'école demain pour Lena ?"),
    ("lessons", "Quels cours a Lena demain ?"), ("next_event", "Quel est le prochain rendez-vous de Papa ?"), ("find", "Quand est la prochaine réunion parents-profs ?"),
    ("find", "Quand est l'anniversaire de Mamie ?"),
    # Italienisch
    ("events", "Cosa c'è oggi?"), ("events", "Cosa c'è venerdì?"), ("events", "Cosa c'è la prossima settimana?"), ("events", "Cosa ha Lena domani?"),
    ("events", "Che cosa ha Max sabato?"), ("school_end", "A che ora esce Lena da scuola domani?"), ("school_end", "A che ora finisce la scuola?"),
    ("school_start", "A che ora entra Max a scuola?"), ("school_start", "A che ora inizia la scuola domani per Lena?"), ("lessons", "Che materie ha Lena domani?"),
    ("next_event", "Qual è il prossimo appuntamento di Papà?"), ("find", "Quando è la prossima riunione dei genitori?"), ("find", "Quando è il compleanno della nonna?"),
]
NEG = ["Schalte das Licht im Wohnzimmer ein", "Qué tiempo hace hoy", "Allume la lumière du salon", "Accendi la luce in cucina", "Turn on the kitchen light"]
if recognize_all:
    kinds = list(A.SENTENCES)
    intents = Intents.from_dict({"language": "de", "intents": {f"trigger {i}": {"data": [{"sentences": A._with_unaccented(A.SENTENCES[k])}]}
                                                              for i, k in enumerate(kinds)}})
    names = set()
    def walk(e):
        if isinstance(e, ListReference):
            names.add(e.slot_name)
        for c in getattr(e, "items", []) or []:
            walk(c)
    for it in intents.intents.values():
        for d in it.data:
            for snt in d.sentences:
                walk(snt.expression)
    for nm in names:
        intents.slot_lists[nm] = WildcardSlotList(nm)
    for kind, q in SAMPLES:
        got = [kinds[int(r.intent.name.split()[1])] for r in recognize_all(q, intents)]
        if kind not in got:
            bad.append(f"Beispiel nicht erkannt ({kind}): „{q}“ → {got or 'nichts'}")
        n += 1
    for q in NEG:
        got = [r.intent.name for r in recognize_all(q, intents)]
        if got:
            bad.append(f"Fremder Befehl fälschlich erkannt: „{q}“ → {got}")
        n += 1
for b in bad:
    print("FEHLER", b)
print(f"HASSIL: {n} Muster/Beispiele geprüft –", "OK" if not bad else f"{len(bad)} FEHLER")
sys.exit(1 if bad else 0)
