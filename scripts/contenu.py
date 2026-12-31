#!/usr/bin/env python3
"""Fabrique et contrôle des lots de questions (v169).
Les questions s'écrivent dans contenu/*.txt, une par ligne, avec leur source. Ce script les contrôle puis fabrique src/pQ_lot1.js.
  python3 scripts/contenu.py            contrôle et fabrique
  python3 scripts/contenu.py --verifier contrôle seulement (sort en erreur si quelque chose ne va pas)
Aucune question n'entre dans l'appli si un contrôle échoue. Voir docs/CONTENU.md."""
import json, math, os, re, sys, unicodedata
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); C = os.path.join(R, "contenu"); err = []
typo = lambda s: s.replace("'", "’").strip()
def nu(s): return re.sub(r"[^a-z0-9]+", " ", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode()).strip()
def lire(f):
    th = d = None
    for n, l in enumerate(open(os.path.join(C, f), encoding="utf8"), 1):
        l = l.strip()
        if l.startswith("## "): _, th, d = l.split(); d = int(d); continue
        if not l or l[0] == "#": continue
        yield f"{f}:{n}", th, d, [x.strip() for x in l.split(" | ")]
def pas(span):  # pas du curseur : 1, 2 ou 5 suivi de zéros, environ un quatre-centième de l'échelle
    x = max(1, span / 400); p = 10 ** math.floor(math.log10(x)); return int(max(1, max(m * p for m in (1, 2, 5) if m * p <= x)))
def cap():
    out = {}; vus = {}
    for t in ("geo", "hist", "sciences"):
        for ou, th, d, c in lire(f"cap-{t}.txt"):
            if len(c) != 6: err.append(f"{ou} : {len(c)} colonnes au lieu de 6"); continue
            q, v, u, span, fact, src = c; v = int(v); span = int(span); u = "" if u == "-" else u
            if th != t or d not in (0, 1, 2): err.append(f"{ou} : mauvaise case")
            if nu(q) in vus: err.append(f"{ou} : déjà écrite en {vus[nu(q)]}")
            vus[nu(q)] = ou
            if not src: err.append(f"{ou} : pas de source")
            if not fact.endswith((".", "!", "?")) or len(fact) > 110: err.append(f"{ou} : anecdote trop longue ou sans point")
            if len(q) > 100: err.append(f"{ou} : question trop longue ({len(q)})")
            if "—" in q + fact: err.append(f"{ou} : tiret long")
            if u != "°C" and v <= 0: err.append(f"{ou} : valeur négative")
            if u == "an" and (str(v) in q or str(v) in fact): err.append(f"{ou} : la réponse est écrite dans le texte")
            if span < 16 * pas(span): err.append(f"{ou} : échelle trop courte (La Mise ne peut plus proposer trois nombres différents)")
            lo = max(0, v - span // 2) if u != "°C" else v - span // 2
            out.setdefault(t, [[], [], []])[d].append([typo(q), v, u, lo, lo + span, pas(span), typo(fact)])
    for t, L in out.items():
        n = [len(x) for x in L]
        if len(set(n)) > 1: err.append(f"cap {t} : niveaux déséquilibrés {n}")
    return out
def quiz():  # réserve | catégorie | niveau, puis : question | bonne | faux | faux | faux | anecdote | source
    f = "quiz-remplacements.txt"; out = []
    if not os.path.exists(os.path.join(C, f)): return out
    for ou, th, d, c in lire(f):
        if len(c) != 7: err.append(f"{ou} : {len(c)} colonnes au lieu de 7"); continue
        q, *o, fact, src = c
        if len({nu(x) for x in o}) != 4: err.append(f"{ou} : réponses en double")
        if not src or not fact.endswith((".", "!", "?", "! »", ". »", "? »", "! »")): err.append(f"{ou} : source ou point manquant")
        if len(nu(o[0])) > 3 and nu(o[0]) in nu(q): err.append(f"{ou} : la réponse est dans la question")
        out.append((th, d, [typo(q), [typo(x) for x in o], typo(fact)]))
    return out
def lot2():  # lot2-<jeu>.txt : même format que le quiz ; « = » en source : la page de la bonne réponse
    out = {}; vus = {}
    for f in sorted(x for x in os.listdir(C) if x.startswith("lot2-")):
        jeu = f[5:-4]
        for ou, th, d, c in lire(f):
            if len(c) != 7: err.append(f"{ou} : {len(c)} colonnes au lieu de 7"); continue
            q, *o, fact, src = c
            if nu(q) in vus: err.append(f"{ou} : déjà écrite en {vus[nu(q)]}")
            vus[nu(q)] = ou
            if len({x.lower() for x in o}) != 4: err.append(f"{ou} : réponses en double")
            if not src or not fact.endswith((".", "!", "?", "! »", ". »", "? »", "! »")): err.append(f"{ou} : source ou point manquant")
            if len(q) > 110 or len(fact) > 110 or max(map(len, o)) > 66: err.append(f"{ou} : trop long ({len(q)}, {len(fact)}, {max(map(len, o))})")
            if not q.endswith(("?", "»") if jeu == "expressions" else "?") or re.search("[—…]", (q.replace("…", "", 1) if jeu == "expressions" else q) + fact): err.append(f"{ou} : ponctuation")
            bonne = re.sub(r"^(les|le|la|l|un|une|des|du|de la) ", "", nu(o[0]))
            if len(bonne) > 3 and re.search(rf"\b{bonne}\b", nu(q)): err.append(f"{ou} : la réponse est dans la question")
            out.setdefault((jeu, th, d), []).append([typo(q), [typo(x) for x in o], typo(fact)])
    for k, L in out.items():
        if len(L) != 16: err.append(f"lot 2 {k} : {len(L)} questions au lieu de 16")
    return out
def lot3():  # Sigles : sigle | bonne | faux | faux | faux | anecdote | source. Relier : titre / titre | cinq paires
    sig, rel, vus = {}, {}, {}
    for ou, th, d, c in lire("lot3-sigles.txt"):
        if len(c) != 7: err.append(f"{ou} : {len(c)} colonnes au lieu de 7"); continue
        s, *o, fact, src = c
        if s in vus: err.append(f"{ou} : déjà écrit en {vus[s]}")
        vus[s] = ou
        if len({nu(x) for x in o}) != 4: err.append(f"{ou} : réponses en double")
        if not src or not fact.endswith((".", "!", "?")) or len(fact) > 110 or max(map(len, o)) > 80 or "—" in fact: err.append(f"{ou} : source, point ou longueur")
        sig.setdefault((th, d), []).append([s, *map(typo, o), typo(fact)])
    for ou, th, d, c in lire("lot3-relier.txt"):
        h = c[0].split(" / "); p = [x.strip().split(" = ") for x in c[1].split(" ; ")]
        if len(h) != 2 or len(p) != 5 or any(len(x) != 2 for x in p): err.append(f"{ou} : il faut deux titres et cinq paires"); continue
        if len({nu(x[0]) or x[0] for x in p}) != 5 or len({nu(x[1]) for x in p}) != 5: err.append(f"{ou} : deux fois le même élément dans la grille")
        if any(nu(a) == nu(b) for a, b in p) or max(len(y) for x in p for y in x) > 46: err.append(f"{ou} : paire trop longue ou identique")
        rel.setdefault((th, d), []).append({"t": f"{h[0]}/{h[1]} : {typo(p[0][0])}", "h": h, "p": [[typo(y) for y in x] for x in p]})
    for k, L in sig.items():
        if len(L) != 16: err.append(f"sigles {k} : {len(L)} au lieu de 16")
        r = sum(len(x[1]) == max(map(len, x[1:5])) and sorted(map(len, x[1:5]))[-2] < len(x[1]) for x in L)
        if r > 10: err.append(f"sigles {k} : la bonne réponse est la plus longue {r} fois sur 16")
    for k, L in rel.items():
        if len(L) != 6 or len({x["t"] for x in L}) != 6: err.append(f"relier {k} : {len(L)} grilles au lieu de 6")
    return sig, rel
PAR4 = {"quisuisje": 8, "rebus": 12, "intrus": 12, "citations": 8}
def lot4():  # Quatre jeux ; dans chaque fichier, la bonne réponse vient en premier et la page de preuve en dernier.
    out = {}
    for jeu, par in PAR4.items():
        vus = {}
        for ou, th, d, c in lire(f"lot4-{jeu}.txt"):
            c = [x.strip() for x in " | ".join(c).split("|")]
            n = {"quisuisje": 8, "rebus": 7, "intrus": 3, "citations": 7}[jeu]
            if len(c) != n: err.append(f"{ou} : {len(c)} colonnes au lieu de {n}"); continue
            if c[0] in vus: err.append(f"{ou} : déjà écrit en {vus[c[0]]}")
            vus[c[0]] = ou
            if jeu == "quisuisje":
                rep = [c[0]] + [x.strip() for x in c[1].split(";") if x.strip()]; ind = c[2:6]; fact = c[6]
                for i in ind:
                    if any(re.search(rf"\b{re.escape(nu(x))}\b", nu(i)) for x in rep if nu(x)): err.append(f"{ou} : l'indice « {i} » donne la réponse")
                    if len(i) > 95 or i[-1] not in ".!?": err.append(f"{ou} : indice trop long ou sans point")
                row = [typo(c[0]), rep[1:], [typo(x) for x in ind], typo(fact)]
            else:
                o = [c[0]] + c[1].split(" ; ") if jeu == "intrus" else c[1:5]; fact = c[2] if jeu == "intrus" else c[5]
                if len(o) != 4 or len({nu(x) for x in o}) != 4: err.append(f"{ou} : il faut quatre réponses différentes")
                if max(map(len, o)) > 60: err.append(f"{ou} : réponse trop longue")
                row = [*map(typo, o), typo(fact)] if jeu == "intrus" else [typo(c[0]), [typo(x) for x in o], typo(fact)]
            if not fact or fact[-1] not in ".!?»" or len(fact) > 125 or "—" in fact: err.append(f"{ou} : anecdote sans point ou trop longue ({len(fact)})")
            out.setdefault((jeu, th, d), []).append(row)
        for (j, th, d), L in out.items():
            if j == jeu and len(L) != par: err.append(f"{jeu} {th} {d} : {len(L)} au lieu de {par}")
    return out
def retraits():
    out = {}; p = os.path.join(C, "retraits.txt")
    for l in open(p, encoding="utf8") if os.path.exists(p) else []:
        if l.strip() and l[0] != "#": k, q = l.rstrip("\n").split(" ¦ ")[:2]; out.setdefault(k, []).append(q)
    return out
J = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
def main():
    c, q, r, l2 = cap(), quiz(), retraits(), lot2(); sig, rel = lot3(); l4 = lot4()
    n = [len(x) for t in c.values() for x in t]
    if err: print("\n".join(err)); sys.exit(1)
    js = ["/* FICHIER FABRIQUÉ par scripts/contenu.py à partir de contenu/*.txt : ne pas le modifier à la main.\n   Lot 1 (v169) : questions du Cap et de La Mise, questions qui remplacent les doublons. Elles n'existent qu'à partir de TIRAGE_FROM. */"]
    for t, L in c.items():
        for d, rows in enumerate(L): js.append(f"CAP_DATA.{t}[{d}].push(...lotNeuf(TIRAGE_FROM, [\n" + ",\n".join("  " + J(x) for x in rows) + "\n]));")
    par = {}
    for th, d, x in q: par.setdefault((th, d), []).append(x)
    for (th, d), rows in sorted(par.items()): js.append(f"{'QUOTES' if th.startswith('cit-') else 'DATA.quiz'}.{th.replace('cit-', '')}[{d}].push(...lotNeuf(TIRAGE_FROM, [\n" + ",\n".join("  " + J(x) for x in rows) + "\n]));")
    js.append("Object.assign(RETRAITS, {\n" + ",\n".join(f"  {J(k)}: new Set({J(v)})" for k, v in r.items()) + "\n});")
    if "--verifier" not in sys.argv: open(os.path.join(R, "src/pQ_lot1.js"), "w", encoding="utf8").write("\n".join(js) + "\n")
    j2 = ["/* FICHIER FABRIQUÉ par scripts/contenu.py à partir de contenu/lot2-*.txt : ne pas le modifier à la main.\n   Lot 2 (v170) : jeux de culture, 16 questions de plus par case. Elles n'existent qu'à partir de LOT2_FROM. */\nconst LOT2_FROM = \"2027-01-18\";"]
    for (jeu, th, d), rows in l2.items(): j2.append(f"NEWQ.{jeu}.{th}[{d}].push(...lotNeuf(LOT2_FROM, [\n" + ",\n".join("  " + J(x) for x in rows) + "\n]));")
    if "--verifier" not in sys.argv: open(os.path.join(R, "src/pQ_lot2.js"), "w", encoding="utf8").write("\n".join(j2) + "\n")
    j3 = ["/* FICHIER FABRIQUÉ par scripts/contenu.py à partir de contenu/lot3-*.txt : ne pas le modifier à la main.\n   Lot 3 des contenus (v179) : Sigles et Relier. Rien n'existe avant LOT3_FROM (défini dans pJ_tirage.js). */"]
    for (th, d), rows in sig.items(): j3.append(f"SIGLES.{th}[{d}].push(...lotNeuf(LOT3_FROM, [\n" + ",\n".join("  " + J(x) for x in rows) + "\n]));")
    for (th, d), rows in rel.items(): j3.append(f"relGrilles({J(th)}, {d}).push(...lotNeuf(LOT3_FROM, [\n" + ",\n".join("  " + J(x) for x in rows) + "\n]));")
    if "--verifier" not in sys.argv: open(os.path.join(R, "src/pQ_lot3.js"), "w", encoding="utf8").write("\n".join(j3) + "\n")
    j4 = ["/* FICHIER FABRIQUÉ par scripts/contenu.py à partir de contenu/lot4-*.txt : ne pas le modifier à la main.\n   Lot 4 des contenus (v180) : Qui suis-je ?, Rébus emoji, L'intrus, Qui a dit ça ? Rien n'existe avant LOT4_FROM (défini dans pJ_tirage.js). */"]
    for (jeu, th, d), rows in l4.items(): j4.append(f"{dict(quisuisje='CLUES', rebus='REBUS', intrus='INTRUS', citations='QUOTES')[jeu]}.{th}[{d}].push(...lotNeuf(LOT4_FROM, [\n" + ",\n".join("  " + J(x) for x in rows) + "\n]));")
    if "--verifier" not in sys.argv: open(os.path.join(R, "src/pQ_lot4.js"), "w", encoding="utf8").write("\n".join(j4) + "\n")
    print("Lot 4 : " + " · ".join(f"{j} +{sum(len(x) for k, x in l4.items() if k[0] == j)}" for j in PAR4))
    print(f"Lot 3 : sigles +{sum(map(len, sig.values()))} · grilles de Relier +{sum(map(len, rel.values()))}")
    print(f"Lot 2 : +{sum(map(len, l2.values()))} · jeux : {', '.join(sorted({k[0] for k in l2}))}")
    print(f"Le Cap et La Mise : +{sum(n)} · remplacements : +{len(q)} · retraits : {sum(map(len, r.values()))}")
main()
