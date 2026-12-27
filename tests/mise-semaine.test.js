// v154b : La Mise en semaine, une journée commune à tous les groupes. Usage : node tests/mise-semaine.test.js [fichier.csv à écrire]
const fs = require("fs"), path = require("path"), { chromium, URL: APP } = require("./lib");
(async () => {
  const sql = fs.readFileSync(path.join(__dirname, "../supabase/migrations/20261228000000_la_mise_semaine.sql"), "utf8"), order = [];
  for (const m of sql.matchAll(/\((\d+), '([a-z0-9]+)'\)/g)) order[+m[1]] = m[2];
  const jours = [...sql.match(/array\[(.*?)\]/)[1].matchAll(/\d{4}-\d\d-\d\d/g)].map(m => m[0]);
  const b = await chromium.launch({}), p = await b.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.route(/^https?:/, r => r.abort()); await p.goto(APP); await p.waitForTimeout(500);
  const r = await p.evaluate(([order, jours]) => {
    const bad = [], ok = (t, v, i) => { n++; if (!v) bad.push([t, i]); }, S = [1, 3, 5, 9, 11, 13, 15, 17, 19, 23, 25, 27], G = [null], csv = []; let n = 0;
    for (const s of S) for (let o = 0; o < 43; o++) G.push({ fmt_offset: o, fmt_stride: s });
    const D = (a, z) => Array.from({ length: z - a }, (_, i) => addDays("2026-12-28", a + i)), N = D(-60, 380);
    store.rots = [{ from: "2026-12-28", order }]; const avant = G.map(g => N.map(k => fmtOfFor(k, g)));
    store.rots = jours.flatMap(j => [{ from: j, order: ["lamise"] }, { from: addDays(j, 1), order }]); const apres = G.map(g => N.map(k => fmtOfFor(k, g)));
    ok("46 jeux, tous connus", order.length === 46 && new Set(order).size === 46 && order.every(f => FORMATS[f]));
    ok("aucune journée de La Mise un dimanche", jours.every(j => !isSunday(j)), jours);
    ok("La Mise le même jour pour tous", jours.every(j => G.every(g => fmtOfFor(j, g) === "lamise")));
    ok("tous les autres jours inchangés", G.every((g, i) => N.every((k, j) => jours.includes(k) || avant[i][j] === apres[i][j])));
    ok("La Mise ne remplace jamais deux fois le même jeu", G.every((g, i) => { const L = jours.map(j => avant[i][N.indexOf(j)]).filter(Boolean); return new Set(L).size === L.length; }));
    const mcq = f => FORMATS[f].eng === "mcq" && f !== "megaquiz"; ok("jamais deux QCM de suite", apres.every(L => L.slice(61).every((f, i) => !(mcq(f) && mcq(L[60 + i])))));
    let rep = 0; G.forEach((g, i) => { const last = {}; N.forEach((k, j) => { if (isSunday(k)) return; const f = apres[i][j], x = rotPass(f, k, g); if (last[f] !== undefined && k >= "2026-12-28" && x <= last[f]) rep++; last[f] = x; }); }); ok("tranches de questions jamais répétées", !rep, rep);
    // la partie de semaine : trois manches de 300 points au plus, tous les thèmes et niveaux ont des questions, règle et dessin présents
    const F = FORMATS.lamise; ok("règle, dessin, points", F.how.length === 3 && !!ART2.lamise && F.max === 300 && !F.special);
    store.profile = { name: "A", group: "G", code: "A", created: addDays(today(), -9), pet: { species: "renard", stage: "1", shiny: "normal", bg: "type" }, petBook: {}, petBookV: 1, tuto: { done: true, seen: {} }, newsSeen: NEWS[0].id };
    for (const d of [0, 1, 2]) { startGame(true, "lamise"); const t = document.querySelector("#app").textContent; if (!d) ok("règle affichée avant de jouer", document.querySelectorAll(".ghow li").length === 3, t.slice(0, 200)); for (let m = 0; m < 3; m++) { chooseDiff(d); for (let q = 0; q < 3; q++) { const pts = misePts(game, 2); ENG.mise.fin(game, 3, "x"); ok("points annoncés = gagnés", game.answer.pts === pts, [d, m, q, game.answer.pts, pts]); nextStep(); } } ok("partie parfaite = maximum", game.phase === "end" && game.score === 900 * CONFIG.mult[d], [d, game.score]); }
    // La Piste ne revient plus
    ok("La Piste : seulement le 27 décembre", Array.from({ length: 120 }, (_, i) => addDays("2027-01-03", i * 7)).every(k => !expTrio(k).includes("piste")) && expTrio("2026-12-27")[0] === "piste");
    [[0, 1], ...S.flatMap(s => [0, 7, 42].map(o => [o, s]))].forEach(([o, s]) => N.forEach(k => csv.push([o, s, k, fmtOfFor(k, { fmt_offset: o, fmt_stride: s })].join(","))));
    return { n, bad, csv, semaine: N.slice(59, 68).map(k => k.slice(5) + " " + fmtOfFor(k, null)).join(" · "), dimanches: Array.from({ length: 12 }, (_, i) => addDays("2027-01-03", i * 7)).map(k => k.slice(5) + " " + expTrio(k).join("/")) };
  }, [order, jours]);
  if (process.argv[2]) fs.writeFileSync(process.argv[2], r.csv.join("\n") + "\n"); delete r.csv; if (errs.length) r.bad.push(errs);
  await b.close(); console.log(JSON.stringify({ ok: !r.bad.length, ...r }, null, 1)); process.exit(r.bad.length ? 1 : 0);
})();
