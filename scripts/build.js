#!/usr/bin/env node
// Assemble src/ dans dist/. Ordre des fichiers = ordre d'exécution (scripts/order.json, partagé avec build.py et build.ps1).
// - dist/index.html + dist/banque-<empreinte>.js : la version en ligne. La banque (scripts/banque.json) n'est retéléchargée que si elle change.
// - dist/meridien.html : le même code, en un seul fichier.
const fs = require("fs"), path = require("path"), cp = require("child_process"), crypto = require("crypto");
const ROOT = path.resolve(__dirname, ".."), DIST = path.join(ROOT, "dist"), B = s => Buffer.from(s);
const read = f => fs.readFileSync(path.join(ROOT, "src", f)), lire = f => JSON.parse(fs.readFileSync(path.join(__dirname, f), "utf8"));
const ORDER = lire("order.json"), BQ = lire("banque.json"), arret = m => { console.error(m); process.exit(1); };

const missing = ORDER.filter(f => !fs.existsSync(path.join(ROOT, "src", f)));
const extra = fs.readdirSync(path.join(ROOT, "src")).filter(f => f.endsWith(".js") && !ORDER.includes(f));
const perdus = [...BQ.donnees, ...BQ.paquets].filter(f => !ORDER.includes(f));
if (missing.length) arret("Fichiers manquants : " + missing.join(", "));
if (extra.length) arret("Fichiers .js non listés dans scripts/order.json : " + extra.join(", "));
if (perdus.length) arret("Fichiers de scripts/banque.json absents de scripts/order.json : " + perdus.join(", "));

// un paquet devient une fonction, appelée à sa place dans l'ordre : ce qu'il déclarerait serait invisible ailleurs
const nom = f => "paquet_" + f.slice(0, -3), don = f => BQ.donnees.includes(f), paq = f => BQ.paquets.includes(f);
for (const f of BQ.paquets) if (/^(const|let|var|class|function) /m.test(read(f).toString("utf8"))) arret("Déclaration en début de ligne dans un paquet de la banque : " + f);
const banque = Buffer.concat([...ORDER.filter(don).map(read), ...ORDER.filter(paq).flatMap(f => [B(`function ${nom(f)}() {\n`), read(f), B("}\n")])]);
const js = Buffer.concat(ORDER.filter(f => !don(f)).map(f => paq(f) ? B(nom(f) + "();\n") : read(f)));
const fichier = `banque-${crypto.createHash("sha256").update(banque).digest("hex").slice(0, 12)}.js`;

fs.mkdirSync(DIST, { recursive: true });
for (const c of [banque, js]) {
  const tmp = path.join(DIST, ".all.js"); fs.writeFileSync(tmp, c);
  try { cp.execFileSync(process.execPath, ["--check", tmp], { stdio: "inherit" }); } catch (e) { arret("Erreur de syntaxe JavaScript : build annulé."); }
  fs.unlinkSync(tmp);
}
const tete = [read("head.html"), B('<div id="app" class="app"></div>\n')], fin = [B("<script>\n"), js, B("</script>\n")];
const seul = Buffer.concat([...tete, B("<script>\n"), banque, B("</script>\n"), ...fin]);
const index = Buffer.concat([...tete, read("secours.html"), B(`<script src="${fichier}" onerror="banqueAbsente()"></script>\n`), ...fin]);
for (const v of fs.readdirSync(DIST)) if (/^banque-.*\.js$/.test(v)) fs.unlinkSync(path.join(DIST, v));
for (const [f, c] of [["meridien.html", seul], ["index.html", index], [fichier, banque]]) fs.writeFileSync(path.join(DIST, f), c);
if (fs.existsSync(path.join(ROOT, "public"))) fs.cpSync(path.join(ROOT, "public"), DIST, { recursive: true }); // manifeste, service worker, icônes
const ko = b => (b.length / 1024).toFixed(0) + " Ko";
console.log(`dist/index.html : ${ko(index)} + ${fichier} : ${ko(banque)} (${ORDER.length} fichiers) · dist/meridien.html : ${ko(seul)}`);
