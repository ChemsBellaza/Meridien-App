// Vraie mise à jour : la même sauvegarde passe de l'ancienne version à la nouvelle, puis revient en arrière. Rien ne doit se perdre.
// Usage : node tests/maj.test.js <ancien meridien.html> [nouveau meridien.html]
const path = require("path"), A = process.argv.slice(2).map(x => path.resolve(x)); // avant ./lib, qui change de dossier
const { chromium } = require("./lib"), http = require("http"), fs = require("fs");
(async () => {
  const vieux = A[0], neuf = A[1] || path.join(__dirname, "../dist/meridien.html"); if (!vieux) { console.log("ancienne version à donner"); process.exit(2); }
  let page = vieux; const srv = http.createServer((q, r) => { const f = q.url.split("?")[0]; if (f === "/") { r.setHeader("content-type", "text/html"); r.end(fs.readFileSync(page)); } else { const x = path.join(path.dirname(neuf), decodeURIComponent(f)); fs.existsSync(x) && fs.statSync(x).isFile() ? r.end(fs.readFileSync(x)) : (r.statusCode = 404, r.end()); } }); await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch({}), bad = [], errs = []; let n = 0; const ok = (nom, v, i) => { n++; if (!v) bad.push(nom + (i !== undefined ? " : " + JSON.stringify(i) : "")); };
  const photo = p => p.evaluate(() => { const P = store.profile, pr = progress(); return { pet: P.pet, ouverts: Object.keys(SPECIES).filter(k => speciesOpen(k, pr)), stades: Object.fromEntries(Object.keys(SPECIES).map(k => [k, Math.max(stageOf(petStateOf(k)), (P.kept || []).concat(P.seen || []).reduce((m, x) => { const z = /^stage:(\d)@(.+)$/.exec(x); return z && z[2] === k ? Math.max(m, +z[1]) : m; }, 1))])), chroma: Object.keys(SPECIES).filter(k => petStateOf(k).shiny === "shiny" || (P.kept || []).concat(P.seen || []).includes("shiny:shiny@" + k)), jeux: Object.fromEntries(Object.entries(P.petBook || {}).map(([k, x]) => [k, x.games || 0])), gems: pr.gems, wins: pr.wins, plays: pr.plays, games: pr.games, carnet: pr.carnet, fmts: pr.fmts, succes: JSON.stringify(store.ach || store.achievements || {}), best: JSON.stringify(store.best || {}), scores: JSON.stringify(store.plays), appris: (store.learned || []).length, v: store.v }; });
  const cas = { nouveau: [0, 0, 1], "3 semaines": [22, 6, 4], "2 mois": [60, 12, 24], intensif: [220, 18, 24] };
  for (const [nom, [g, j, k]] of Object.entries(cas)) for (const date of ["2027-01-08", "2027-01-11", "2027-02-03"]) {
    const p = await (await b.newContext({ viewport: { width: 375, height: 667 }, serviceWorkers: "block", reducedMotion: "reduce" })).newPage(); p.on("pageerror", e => errs.push(nom + " " + date + " " + e.message)); await p.route(/^https?:\/\/(?!localhost)/, r => r.abort());
    page = vieux; await p.clock.install({ time: new Date("2027-01-07T18:00:00Z") }); await p.goto(url); await p.clock.runFor(400);
    await p.evaluate(([g, j, k]) => { // une sauvegarde écrite par l'ancienne version elle-même, avec ses propres règles
      const esp = Object.keys(SPECIES).slice(0, k), B = {}; esp.forEach((s, i) => { B[s] = { games: i ? Math.floor(g / 2 / (k - 1)) : g - (k - 1) * Math.floor(g / 2 / Math.max(1, k - 1)), days: Array.from({ length: Math.max(0, j - i) }, (_, d) => addDays(today(), d - (j - i))) }; });
      const F = Object.keys(FORMATS); store.stats.fmts = Object.fromEntries(F.slice(0, Math.min(F.length, Math.ceil(g / 5))).map(f => [f, 5])); Object.keys(CBY).slice(0, g).forEach(c => store.carnet[c] = "2026-12-20");
      for (let d = 1; d <= j; d++) store.plays[addDays(today(), -d)] = [{ score: 500 + d, at: 900 }];
      store.best = { quiz: { s: 640, d: "2026-12-20" } }; store.learned = [{ t: "Le Danube", f: "Un fleuve", d: "2026-12-20" }];
      store.profile = { name: "Alex", group: "Les Amis", code: "ABCD12", created: "2026-11-01", pet: { species: esp[esp.length - 1], stage: "1", shiny: "normal", bg: "type" }, petBook: B, petBookV: 1, tuto: { done: true, seen: { carnet: 1 } }, newsSeen: "v1", seen: [], kept: [], revealSeen: { local: today() } };
      const dernier = store.profile.pet.species; for (const s of esp) { if (s !== dernier || k === 1) { store.profile.pet = { ...petStateOf(s), species: s }; const pp = petProg(s), st = ITEMS.stage.list.filter(it => isUnlocked(it, pp)).length; store.profile.pet.stage = String(st); if (isUnlocked(ITEMS.shiny.list[1], pp)) store.profile.pet.shiny = "shiny"; store.profile.seen = [...new Set([...store.profile.seen, ...unlockedIds(progress())])]; Object.assign(petXPOf(s), { stage: store.profile.pet.stage, shiny: store.profile.pet.shiny, bg: "type" }); keepUnlocks(); } }
      const x = Object.keys(SPECIES)[0]; store.profile.pet = { ...petStateOf(x), species: x }; save(); go("group"); render(); }, [g, j, k]);
    const a = await photo(p);
    await p.clock.setFixedTime(new Date(date + "T18:00:00Z")); await p.goto(url); await p.waitForTimeout(350); const temoin = (await photo(p)).ouverts; // l'ancienne version seule, à la même date : certains familiers à série s'y referment déjà
    page = neuf; await p.clock.setFixedTime(new Date(date + "T18:00:00Z")); await p.goto(url); await p.waitForTimeout(350); const c = await photo(p), T = `${nom}, ${date} : `;
    ok(T + "même familier équipé, même forme, mêmes couleurs", JSON.stringify(a.pet) === JSON.stringify(c.pet), [a.pet, c.pet]);
    ok(T + "aucun familier perdu", a.ouverts.every(x => c.ouverts.includes(x)), a.ouverts.filter(x => !c.ouverts.includes(x)));
    ok(T + "aucun stade perdu", Object.keys(a.stades).every(x => c.stades[x] >= a.stades[x]), [a.stades, c.stades]); ok(T + "couleurs chromatiques gardées", a.chroma.every(x => c.chroma.includes(x)));
    ok(T + "parties par familier", Object.keys(a.jeux).every(x => c.jeux[x] === a.jeux[x])); for (const x of ["gems", "wins", "plays", "games", "carnet", "fmts", "succes", "best", "scores", "appris", "v"]) ok(T + x, a[x] === c[x], [a[x], c[x]]);
    ok(T + "pas de nouveau choix de familier, pas de scène à l’ouverture", await p.evaluate(() => !document.querySelector('[data-act="pickpet-ok"]') && !ui.evo));
    const dues = await p.evaluate(() => scenesDues().map(e => e.kind + ":" + e.species)); ok(T + "pas de pluie de scènes", dues.length <= 3, dues); if (dues.length) console.log("  " + T + dues.length + " scène(s) après le prochain score", dues.join(" "));
    const rendus = c.ouverts.filter(x => !temoin.includes(x)); if (rendus.length) console.log("  " + T + "refermés par l'ancienne version, rouverts par la nouvelle : " + rendus.join(" "));
    page = vieux; await p.goto(url); await p.waitForTimeout(350); const d = await photo(p); const R = { pet: JSON.stringify(d.pet) === JSON.stringify(a.pet), familiers: temoin.every(x => d.ouverts.includes(x)), stades: Object.keys(a.stades).every(x => d.stades[x] >= a.stades[x]), scores: d.scores === a.scores, gems: d.gems === a.gems }; ok(T + "retour à l’ancienne version : rien de perdu", Object.values(R).every(Boolean), [R, temoin, d.ouverts]);
    await p.context().close();
  }
  if (errs.length) bad.push("erreurs : " + [...new Set(errs)].join(" | ")); console.log(JSON.stringify({ ok: !bad.length, n, bad }, null, 1).slice(0, 5000)); await b.close(); srv.close(); process.exit(bad.length ? 1 : 0);
})();
