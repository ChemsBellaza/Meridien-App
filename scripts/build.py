#!/usr/bin/env python3
"""Assemble src/ dans dist/ (équivalent de build.js et build.ps1, sans Node : Python 3 suffit, aucune installation de paquet).
- dist/index.html + dist/banque-<empreinte>.js : la version en ligne. La banque (scripts/banque.json) n'est retéléchargée que si elle change.
- dist/meridien.html : le même code, en un seul fichier."""
import glob, hashlib, json, os, re, shutil, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = lambda f: os.path.join(ROOT, "src", f)
lire = lambda f: json.load(open(os.path.join(ROOT, "scripts", f), encoding="utf-8"))
order, bq = lire("order.json"), lire("banque.json")
missing = [f for f in order if not os.path.exists(src(f))]
extra = [f for f in os.listdir(os.path.join(ROOT, "src")) if f.endswith(".js") and f not in order]
perdus = [f for f in bq["donnees"] + bq["paquets"] if f not in order]
if missing: sys.exit("Fichiers manquants : " + ", ".join(missing))
if extra: sys.exit("Fichiers .js non listés dans scripts/order.json : " + ", ".join(extra))
if perdus: sys.exit("Fichiers de scripts/banque.json absents de scripts/order.json : " + ", ".join(perdus))
read = lambda p: open(p, "rb").read()
nom = lambda f: b"paquet_" + f[:-3].encode()
# un paquet devient une fonction, appelée à sa place dans l'ordre : ce qu'il déclarerait serait invisible ailleurs
for f in bq["paquets"]:
    if re.search(rb"^(const|let|var|class|function) ", read(src(f)), re.M): sys.exit("Déclaration en début de ligne dans un paquet de la banque : " + f)
banque = b"".join(read(src(f)) for f in order if f in bq["donnees"]) + b"".join(b"function " + nom(f) + b"() {\n" + read(src(f)) + b"}\n" for f in order if f in bq["paquets"])
js = b"".join(nom(f) + b"();\n" if f in bq["paquets"] else read(src(f)) for f in order if f not in bq["donnees"])
fichier = "banque-" + hashlib.sha256(banque).hexdigest()[:12] + ".js"
tete, corps = read(src("head.html")), b'<div id="app" class="app"></div>\n'
seul = tete + corps + b"<script>\n" + banque + b"</script>\n<script>\n" + js + b"</script>\n"
index = tete + corps + read(src("secours.html")) + b'<script src="' + fichier.encode() + b'" onerror="banqueAbsente()"></script>\n<script>\n' + js + b"</script>\n"
dist = os.path.join(ROOT, "dist")
os.makedirs(dist, exist_ok=True)
for v in glob.glob(os.path.join(dist, "banque-*.js")): os.remove(v)
for f, c in (("meridien.html", seul), ("index.html", index), (fichier, banque)): open(os.path.join(dist, f), "wb").write(c)
pub = os.path.join(ROOT, "public")  # manifeste, service worker, icônes : copiés tels quels dans dist/
if os.path.isdir(pub): shutil.copytree(pub, dist, dirs_exist_ok=True)
print("dist/index.html : %d Ko + %s : %d Ko (%d fichiers) · dist/meridien.html : %d Ko" % (len(index) // 1024, fichier, len(banque) // 1024, len(order), len(seul) // 1024))
