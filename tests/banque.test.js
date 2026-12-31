// La banque de questions séparée (v182), servie comme en ligne : première visite, hors ligne, mise à jour, coupure au mauvais moment.
// Usage : node tests/banque.test.js [ancien meridien.html, avec son sw.js à côté : passage de l'ancienne version à la nouvelle]
const path = require("path"), vieux = process.argv[2] && path.resolve(process.argv[2]);
const { chromium } = require("./lib"), http = require("http"), fs = require("fs"), D = path.join(__dirname, "../dist");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };
const BQ = fs.readdirSync(D).find(f => /^banque-/.test(f)), BQ2 = "banque-0123456789ab.js";
const page1 = fs.readFileSync(path.join(D, "index.html"), "utf8"), sw1 = fs.readFileSync(path.join(D, "sw.js"), "utf8");
// une « version suivante » : autre banque (une ligne de plus), autre cache
const page2 = page1.replace(BQ, BQ2), sw2 = sw1.replace(/meridien-v\d+/, "meridien-v999"), banque2 = fs.readFileSync(path.join(D, BQ), "utf8") + "\nvar BANQUE_TEST = 2;\n";
const S = { v: 1, banque: true, vues: [] };
const srv = http.createServer((q, r) => {
  const f = decodeURIComponent(q.url.split("?")[0]).slice(1) || "index.html", dit = (c, t, h = {}) => { r.writeHead(c, { "content-type": TYPES[path.extname(f)] || "text/plain", "cache-control": "no-store", ...h }); r.end(t); };
  if (/^banque-/.test(f)) { S.vues.push(f); if (!S.banque) return dit(404, "absente"); if (f === BQ2 && S.v === 2) return dit(200, banque2); if (f === BQ && S.v === 1) return dit(200, fs.readFileSync(path.join(D, BQ))); return dit(404, "absente"); }
  if (S.v === 0 && f === "index.html") return dit(200, fs.readFileSync(vieux));
  if (S.v === 0 && f === "sw.js") return dit(200, fs.readFileSync(path.join(path.dirname(vieux), "sw.js")));
  if (f === "index.html") return dit(200, S.v === 2 ? page2 : page1); if (f === "sw.js") return dit(200, S.v === 2 ? sw2 : sw1);
  if (/list\.json$/.test(f)) return dit(200, "[]");   // sans les 18 Mo de dessins
  const x = path.join(D, f); if (fs.existsSync(x) && fs.statSync(x).isFile()) dit(200, fs.readFileSync(x)); else dit(404, "");
});
(async () => {
  await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch(), bad = [], errs = []; let n = 0;
  const ok = (nom, v, i) => { n++; if (!v) bad.push(nom + (i !== undefined ? " : " + JSON.stringify(i) : "")); };
  const neuf = async (o = {}) => { const c = await b.newContext({ viewport: { width: 375, height: 667 }, ...o }), p = await c.newPage(); p.on("pageerror", e => errs.push(e.message)); await c.route(/^https?:\/\/(?!localhost)/, r => r.abort()); return [c, p]; };
  const joue = p => p.evaluate(() => { try { return [Object.keys(FORMATS).length, NEWQ.chanson.francaise[0].length, CONNEX[0].length, typeof BANQUE_TEST, document.querySelectorAll("#app button").length > 0].join(); } catch (e) { return "ERREUR " + e.message; } });
  const attend = async (p, f) => { for (let i = 0; i < 100; i++) { if (await p.evaluate(f)) return; await p.waitForTimeout(150); } bad.push("attente dépassée : " + String(f).slice(0, 90)); };
  const pret = p => attend(p, async () => { const r = await navigator.serviceWorker.getRegistration(); return r && r.active && r.active.state === "activated" && !r.installing && !r.waiting && !!navigator.serviceWorker.controller; });
  const caches_ = p => p.evaluate(async () => { const o = {}; for (const k of (await caches.keys()).sort()) o[k] = (await (await caches.open(k)).keys()).map(r => new URL(r.url).pathname + new URL(r.url).search).filter(u => /banque|^\/$|\?|index/.test(u)).sort(); return o; });
  // un navigateur piloté ne cherche pas toujours de lui-même la mise à jour du service worker : on la demande
  const cherche = p => p.evaluate(async () => { await (await navigator.serviceWorker.getRegistration()).update(); });
  const coupe = async (p, h) => { const s = await p.context().newCDPSession(p); await p.context().setOffline(h); await s.detach(); };

  // 1. première visite, puis hors ligne (adresse nue, et adresse d'une notification)
  let [c, p] = await neuf(); await p.goto(url); const ref = await joue(p); ok("première visite", /^\d+,\d+,\d+,undefined,true$/.test(ref), ref); await pret(p);
  let k = await caches_(p), cv = Object.keys(k).find(x => /^meridien-v\d/.test(x)); ok("caches", !!cv && k[cv].join() === "/,/index.html" && (k["meridien-banque-v1"] || []).join() === "/" + BQ, k);
  S.vues = []; await p.reload(); ok("deuxième visite : banque non redemandée", await joue(p) === ref && !S.vues.length, S.vues);
  await coupe(p, true); await p.reload(); ok("hors ligne", await joue(p) === ref, await joue(p)); await p.goto(url + "?chat=abc"); ok("hors ligne, depuis une notification", await joue(p) === ref, await joue(p));
  // 2. nouvelle version, mais la banque n'arrive pas : l'ancienne version s'ouvre, entière, y compris hors ligne
  await coupe(p, false); S.v = 2; S.banque = false; await p.goto(url); ok("nouvelle version sans banque : l'ancienne s'ouvre", await joue(p) === ref, await joue(p)); await p.waitForTimeout(600);
  await coupe(p, true); await p.reload(); ok("puis hors ligne : toujours l'ancienne", await joue(p) === ref, await joue(p));
  // 3. la banque arrive : nouvelle version, l'ancienne banque est effacée
  await coupe(p, false); S.banque = true; await p.goto(url); const nv = await joue(p); ok("nouvelle version entière", nv === ref.replace("undefined", "number"), nv);
  await cherche(p); await attend(p, async () => (await caches.keys()).includes("meridien-v999") && !(await caches.keys()).some(x => /^meridien-v(?!999|eilleurs)/.test(x))); await p.waitForTimeout(500);
  k = await caches_(p); ok("ancienne banque effacée", (k["meridien-banque-v1"] || []).join() === "/" + BQ2 && (k["meridien-v999"] || []).join() === "/,/index.html" && !k[cv], k);
  await coupe(p, true); await p.reload(); ok("nouvelle version hors ligne", await joue(p) === nv, await joue(p)); await c.close();
  // 4. première visite sans banque : un nouvel essai, puis un message clair ; la sauvegarde n'est pas touchée
  S.v = 1; S.banque = false; errs.length = 0; [c, p] = await neuf({ serviceWorkers: "block" }); await p.addInitScript(() => localStorage.setItem("temoin", "42")); S.vues = [];
  await p.goto(url); await p.waitForSelector("text=Méridien n'a pas pu se charger", { timeout: 8000 }).catch(() => {}); ok("message de secours", await p.locator("button", { hasText: "Réessayer" }).count() === 1 && S.vues.length === 2, S.vues);
  ok("bouton visible et large", await p.locator("#app button").first().evaluate(e => e.getBoundingClientRect().height >= 44).catch(() => false)); await p.screenshot({ path: "banque-secours.png" });
  ok("sauvegarde intacte", await p.evaluate(() => localStorage.getItem("temoin") === "42")); S.banque = true; await p.click("text=Réessayer"); await p.waitForTimeout(500); ok("réessayer ouvre le jeu", await joue(p) === ref, await joue(p)); await c.close(); errs.length = 0;
  // 5. depuis la version d'avant, en un seul fichier
  if (vieux) { S.v = 0; [c, p] = await neuf(); await p.goto(url); await pret(p); S.v = 1; await p.goto(url); ok("passage depuis l'ancienne version", await joue(p) === ref, await joue(p));
    await coupe(p, true); await p.reload(); ok("ancien service worker, nouvelle page, hors ligne", await joue(p) === ref, await joue(p)); await coupe(p, false);
    await cherche(p); await attend(p, async () => (await caches.keys()).includes("meridien-banque-v1")); await p.waitForTimeout(800);
    await coupe(p, true); await p.reload(); ok("ancienne version, puis hors ligne", await joue(p) === ref, await joue(p)); k = await caches_(p); ok("caches après passage", (k["meridien-banque-v1"] || []).join() === "/" + BQ, k); await c.close(); }
  ok("aucune erreur", !errs.length, errs.slice(0, 5));
  await b.close(); srv.close(); console.log(JSON.stringify({ ok: !bad.length, n, bad }, null, 1)); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.log(e.message); process.exit(1); });
