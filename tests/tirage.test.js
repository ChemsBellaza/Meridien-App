// v169 : le tirage des questions (src/pJ_tirage.js) et le lot 1. Usage : node tests/tirage.test.js [adresse de la page]
const fs = require("fs"), path = require("path"), { spawnSync } = require("child_process"), { chromium, URL: APP } = require("./lib");
(async () => {
  const sql = fs.readFileSync(path.join(__dirname, "../supabase/migrations/20261228000000_la_mise_semaine.sql"), "utf8");
  const order = [...sql.matchAll(/\((\d+), '(\w+)'\)/g)].filter(x => +x[1] < 46).sort((a, b) => a[1] - b[1]).map(x => x[2]).slice(0, 46);
  const contenu = spawnSync("python3", [path.join(__dirname, "../scripts/contenu.py"), "--verifier"], { encoding: "utf8" });
  const b = await chromium.launch({}), p = await b.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); await p.goto(process.argv[2] || APP); await p.waitForFunction(() => MAP.ready);
  const r = await p.evaluate(order => {
    const bad = []; let n = 0; const ok = (t, v, i) => { n++; if (!v) bad.push([t, i]); };
    store.profile = { name: "x", srv: { uid: "u" } }; const jours = ["2026-12-28", "2027-02-13", "2027-04-01", "2027-05-18", "2027-07-05", "2027-08-21", "2027-10-07", "2027-11-23"];
    store.rots = jours.flatMap(j => [{ from: j, order: ["lamise"] }, { from: addDays(j, 1), order }]);
    const brut = window.fromPool; let sac = null; window.fromPool = (g, pool, per, key, sh) => { const x = brut(g, pool, per, key, sh); if (sac) sac.push({ key, per, sh, taille: pool.length, q: x.map(cleQ) }); return x; };
    const groupe = i => { const g = { id: "groupe-" + i + "-abcd", fmt_offset: (i * 17) % 46, fmt_stride: [1, 3, 5, 9, 11, 13, 15][i % 7] }; SRV.group = g; SRV.gid = g.id; return g; };
    const partie = (k, t, r, d) => { const f0 = fmtOf(k), trio = isSunday(k) ? expTrio(k) : null, g = { k, fmt: trio ? trio[r] : f0, seed: k, practice: false, online: true, tryIdx: t, round: r, diffs: [d, d, d], usedLetters: [], mlabel: [], qs: [], manches: trio ? trio.map((f, i) => manchesOf(k + "|x" + i, f)[0]) : manchesOf(k, f0) }; game = g; sac = []; const F = FORMATS[g.fmt]; ENG[F.eng].build(g, g.manches[r], d); const s = sac; sac = null; return { fmt: g.fmt, s }; };
    const vus = {}; let nbT = 0, memeJour = 0, retour = 0, exemple = null, nonDet = 0, neufAvant = 0, retraitApres = 0; const dates = Array.from({ length: 330 }, (_, i) => addDays("2026-12-29", i));
    const neufs = new Set(); for (const t in CAP_DATA) CAP_DATA[t].forEach(L => L.forEach(q => LOTS.has(q) && neufs.add(cleQ(q))));
    for (let i = 0; i < 5; i++) { groupe(i); const d = i % 3, V = {};
      for (const k of dates) { const jour = {}; for (let t = 0; t < triesOf(k); t++) for (let r = 0; r < 3; r++) { const x = partie(k, t, r, d);
        if (r === 0 && i === 0) { const y = partie(k, t, r, d); if (JSON.stringify(x) !== JSON.stringify(y)) nonDet++; }
        for (const s of x.s) { if (s.key.startsWith("frisev") || s.taille < s.per * 6) continue; nbT++; const cle = s.key.replace(/^mise\|/, "cap|"); jour[cle] = jour[cle] || []; s.q.forEach(q => { if (jour[cle].includes(q)) memeJour++; jour[cle].push(q);
          if (k < TIRAGE_FROM && neufs.has(q)) neufAvant++; if (k >= TIRAGE_FROM && RETRAITS[s.key] && [...RETRAITS[s.key]].includes(q)) retraitApres++; }); } }
        for (const c in jour) { const av = V[c] || (V[c] = []); if (k >= TIRAGE_FROM && av.length) { const der = av[av.length - 1]; if (jour[c].some(q => der.includes(q))) { retour++; exemple = exemple || [k, c]; } } av.push(jour[c]); } } }
    ok("jamais la même question deux fois le même jour", memeJour === 0, memeJour); ok("aucune question du passage précédent", retour === 0, [retour, exemple]); ok("même groupe, même jour : mêmes questions", nonDet === 0, nonDet);
    ok("aucune question neuve avant la date", neufAvant === 0, neufAvant); ok("aucun doublon retiré après la date", retraitApres === 0, retraitApres);
    // tour complet : pour un joueur fidèle au même niveau, aucune question du Cap ou de La Mise ne revient avant d'avoir vu toute la réserve
    let tot = 0, deja = 0; groupe(2); const S = {}; for (const k of dates.filter(x => x >= TIRAGE_FROM)) for (let t = 0; t < triesOf(k); t++) for (let r = 0; r < 3; r++) { if (!["lecap", "lamise"].includes(isSunday(k) ? expTrio(k)[r] : fmtOf(k))) continue; partie(k, t, r, 1).s.forEach(s => s.q.forEach(q => { tot++; const c = s.key.split("|")[1], L = S[c] || (S[c] = []); if (L.slice(-58).includes(q)) deja++; L.push(q); })); }
    ok("Le Cap et La Mise : une question ne revient qu'après les 58 autres", tot > 60 && deja === 0, [tot, deja]);
    // lot 2 : 32 questions distinctes par case, rien avant la date (Méga-quiz compris), tout le lot servi ensuite
    const L2 = {}; for (const f in NEWQ) for (const c in NEWQ[f]) NEWQ[f][c].forEach((L, d) => { const n = L.filter(q => LOTS.get(q) === LOT2_FROM); if (n.length) { L2[`${f}|${c}|${d}`] = n.map(cleQ); ok(`lot 2 ${f} ${c} ${d}`, n.length === 16 && L.length === 32 && new Set(L.map(q => q[0].toLowerCase())).size === 32 && L.every(q => new Set(q[1]).size === 4), [n.length, L.length]); } });
    const tous = new Set(Object.values(L2).flat()), vu2 = new Set(); let tropTot = 0; groupe(3);
    for (const k of dates) for (let t = 0; t < triesOf(k); t++) for (let r = 0; r < 3; r++) partie(k, t, r, 1).s.forEach(s => s.q.forEach(q => { if (tous.has(q)) { if (k < LOT2_FROM) tropTot++; else vu2.add(q); } }));
    for (const k of ["2027-01-03", "2027-01-10", "2027-01-17"]) for (const th in MEGA_SRC) fromPool({ fmt: "megaquiz", k, tryIdx: 0, round: 0 }, megaPool(th, 1, k), 4, "quiz|" + th + "|1").forEach(q => { if (tous.has(cleQ(q))) tropTot++; });
    ok("lot 2 : rien avant la date, puis il sort", Object.keys(L2).length === 117 && tropTot === 0 && vu2.size > 60, [Object.keys(L2).length, tropTot, vu2.size]);
    // lot 5 (v181) : La Carte, Top 10, Voisins, Connexions, Le Fleuve. Frontières recoupées avec la carte du monde du jeu
    { const nf = L => L.filter(q => LOTS.get(q) === LOT5_FROM), sain = (L, n) => nf(L).length === n && new Set(L.map(cleQ)).size === L.length, S5 = { carte: new Set(), top10: new Set(), voisins: new Set(), connexions: new Set() }, G = itinGraph();
      for (const t of ["hist", "sport", "cine"]) [0, 1, 2].forEach(d => { const L = cartePool(t, d, "2027-03-01"); nf(L).forEach(q => S5.carte.add(cleQ(q))); ok(`lot 5 carte ${t} ${d}`, sain(L, 12), [nf(L).length, L.length]); });
      { const lieux = {}; for (const t of FORMATS.carte.themes) [0, 1, 2].forEach(d => cartePool(t, d, "2027-03-01").forEach(q => { (lieux[t + norm(q[0])] = lieux[t + norm(q[0])] || []).push(d); })); ok("lot 5 carte : pas de lieu en double dans un thème", !Object.values(lieux).some(x => x.length > 1), Object.entries(lieux).filter(x => x[1].length > 1)); }
      [0, 1, 2].forEach(d => {
        for (const [f, P, n] of [["top10", TOPS, 12], ["voisins", NEIGHBORS, 12], ["connexions", CONNEX, 14]]) { nf(P[d]).forEach(q => S5[f].add(cleQ(q))); ok(`lot 5 ${f} ${d}`, sain(P[d], n), [nf(P[d]).length, P[d].length]); }
        nf(TOPS[d]).forEach(T => { const I = T.items.map(parseItem), flou = []; I.forEach((a, i) => I.forEach((b, j) => { if (i !== j && a.keys.some(k => b.keys.includes(k) || (listDist(k, b.keys) >= 0 && listDist(k, a.keys) !== 0))) flou.push(a.label + "/" + b.label); })); ok(`lot 5 top : ${T.t}`, !flou.length, flou); });
        nf(NEIGHBORS[d]).forEach(N => { const a = [...N.n].sort().join(" "), b = [...(G[N.id] || [])].sort().join(" "); ok(`lot 5 voisins ${N.id}`, a === b, { ecrit: a, carte: b }); });
        nf(CONNEX[d]).forEach(P => { const w = P.flatMap(x => x[1]); ok(`lot 5 connexions ${w[0]}`, w.length === 16 && new Set(w.map(norm)).size === 16, w); });
      });
      const ids = NEIGHBORS.flat().map(x => x.id); ok("lot 5 voisins : aucun pays deux fois", new Set(ids).size === ids.length, ids.filter((x, i) => ids.indexOf(x) !== i));
      for (const c in FLEUVES) nf(FLEUVES[c]).forEach(r => { const p = [r[1], ...r[2].split(" ")], tout = p.concat(r[3] ? r[3].split(" ") : []); ok(`lot 5 fleuve ${r[0]}`, tout.every(x => CBY[x]) && p.every((x, i) => !i || G[p[i - 1]].has(x)) && new Set(tout).size === tout.length, p); });
      groupe(1); const g0 = SRV.group; let avant = 0, apres = 0, sortis = 0;
      for (let i = 0; i < 46; i += 3) { g0.fmt_offset = i; for (const k of dates) { const f = fmtOf(k); if (isSunday(k) || !S5[f]) continue; for (let r = 0; r < 3; r++) partie(k, 0, r, 1).s.forEach(s => s.q.forEach(q => { const n = S5[f].has(q); if (k < LOT5_FROM && n) avant++; if (k >= LOT5_FROM) { apres++; if (n) sortis++; } })); } }
      ok("lot 5 : rien avant la date, puis il sort", avant === 0 && sortis > apres / 4, [avant, sortis, apres]); }
    // lot 4 (v180) : Qui suis-je ?, Rébus emoji, L'intrus, Qui a dit ça ?
    { const B4 = { quisuisje: [CLUES, 8, 16], rebus: [REBUS, 12, 24], intrus: [INTRUS, 12, 20], citations: [QUOTES, 8, 16] }, S4 = {};
      for (const f in B4) for (const m of FORMATS[f].themes) [0, 1, 2].forEach(d => { const L = f === "intrus" ? intrusPool(m, d, "2027-03-01") : B4[f][0][m][d], nf = L.filter(q => LOTS.get(q) === LOT4_FROM), cl = L.map(cleQ), t0 = new Set(L.filter(q => !nf.includes(q)).map(cleQ));
        nf.forEach(q => (S4[f] = S4[f] || new Set()).add(cleQ(q)));
        ok(`lot 4 ${f} ${m} ${d}`, nf.length === B4[f][1] && L.length >= B4[f][2] && !nf.some(q => t0.has(cleQ(q))) && nf.every(q => f === "quisuisje" ? q[2].length === 4 && q[3] : f === "intrus" ? new Set(q.slice(0, 4)).size === 4 && q[4] : new Set(q[1]).size === 4 && q[2]), [nf.length, L.length, nf.map(cleQ).filter(c => t0.has(c))]); });
      groupe(1); const g0 = SRV.group; let avant = 0, apres = 0, sortis = 0;
      for (let i = 0; i < 46; i += 3) { g0.fmt_offset = i; for (const k of dates) { const f = fmtOf(k); if (isSunday(k) || !S4[f]) continue; for (let r = 0; r < 3; r++) partie(k, 0, r, 1).s.forEach(s => s.q.forEach(q => { const neuf = S4[f].has(q); if (k < LOT4_FROM && neuf) avant++; if (k >= LOT4_FROM) { apres++; if (neuf) sortis++; } })); } }
      ok("lot 4 : rien avant la date, puis il sort", avant === 0 && sortis > apres / 3, [avant, sortis, apres]); }
    // lot 3 (v179) : Sigles et Relier. Relier tire des grilles entières, dont chaque réponse n'a qu'un partenaire
    { const S3 = new Set(), R3 = new Set(); for (const c in SIGLES) SIGLES[c].forEach((L, d) => { const nf = L.filter(q => LOTS.get(q) === LOT3_FROM); nf.forEach(q => S3.add(cleQ(q))); ok(`sigles ${c} ${d}`, nf.length === 16 && new Set(L.map(q => q[0])).size === L.length && L.every(q => new Set(q.slice(1, 5)).size === 4 && q[5]), [nf.length, L.map(q => q[0])]); });
      for (const c in PAIRS) if (PAIRS[c].d) [0, 1, 2].forEach(d => { const L = relGrilles(c, d); L.filter(x => LOTS.get(x) === LOT3_FROM).forEach(x => R3.add(cleQ(x))); ok(`relier ${c} ${d}`, L.length === 8 && new Set(L.map(cleQ)).size === 8 && L.every(x => x.h.length === 2 && x.p.length === 5 && new Set(x.p.map(y => y[1])).size === 5 && new Set(x.p.map(y => y[0])).size === 5), L.length); });
      let tot = 0, sortis = 0, avant = 0, apres = 0, rep = 0; const vg = {}; groupe(4); const g0 = SRV.group;
      for (let i = 0; i < 46; i++) { g0.fmt_offset = i; for (const k of dates) { const f = fmtOf(k); if (isSunday(k) || !["sigles", "relier"].includes(f)) continue; for (let r = 0; r < 3; r++) partie(k, 0, r, 1).s.forEach(s => s.q.forEach(q => { const neuf = S3.has(q) || R3.has(q); if (k < LOT3_FROM && neuf) avant++; if (k >= LOT3_FROM) { apres++; if (neuf) sortis++; } })); } }
      ok("lot 3 : rien avant la date, puis il sort", avant === 0 && sortis > apres / 2, [avant, sortis, apres]);
      groupe(2); for (let d = 0; d < 3; d++) { const vus = {}; for (const k of dates.filter(x => x >= LOT3_FROM && !isSunday(x) && fmtOf(x) === "relier")) for (let t = 0; t < 2; t++) for (let r = 0; r < 3; r++) partie(k, t, r, d).s.forEach(s => s.q.forEach(q => { const L = vus[s.key] || (vus[s.key] = []); if (L.slice(-7).includes(q)) rep++; L.push(q); })); } ok("Relier : une grille ne revient qu'après les sept autres", rep === 0, rep); }
    // ajouter un lot plus tard ne fait pas revenir ce qui vient d'être posé
    groupe(1); const pool = Array.from({ length: 16 }, (_, i) => ["q" + i]), lot = lotNeuf("2027-05-01", Array.from({ length: 6 }, (_, i) => ["neuf" + i])); let pb = 0, avant = [];
    dates.filter(k => k >= TIRAGE_FROM && !isSunday(k) && fmtOf(k) === "nature").forEach(k => { const m = [{ key: "terre" }]; const q = [0, 1].flatMap(t => brut({ fmt: "nature", k, tryIdx: t, round: 0, manches: m }, pool.concat(lot), 3, "nature|" + m[0].key + "|0")).map(x => x[0]); if (q.some(x => avant.includes(x)) || (k < "2027-05-01" && q.some(x => x.startsWith("neuf")))) pb++; avant = q; });
    ok("ajout d'un lot en cours d'année", pb === 0, pb);
    // deux groupes n'ont pas le même ordre
    const suite = i => { groupe(i); return fileTirage({ fmt: "lecap", k: "2027-03-01", round: 0, manches: [{ key: "geo" }] }, CAP_DATA.geo[0], 3, "cap|geo|0").file.map(cleQ).join(); }; ok("chaque groupe a son ordre", suite(1) !== suite(2));
    // sans compte, et en entraînement
    store.profile = { name: "x" }; SRV.group = null; SRV.gid = null; ok("hors ligne : le tirage marche", dates.slice(20, 80).every(k => [0, 1, 2].every(r => partie(k, 0, r, 0)))); ok("entraînement", fromPool({ practice: true }, CAP_DATA.geo[0], 3, "x").length === 3);
    // Blocs : listes et équilibre
    const id = new Set(COUNTRIES.map(c => c.id)); ok("listes d'alliances", COMMON.size === 56 && LIGUE.size === 21 && G7.size === 7 && BRICS.size === 10 && [...COMMON, ...LIGUE, ...G7, ...BRICS].every(x => id.has(x)), [[...COMMON, ...LIGUE].filter(x => !id.has(x))]);
    for (const kd of ["comm", "arabe", "club"]) for (const d of [0, 1, 2]) { const L = rafaleItems({ practice: true }, kd, d), par = [0, 1, 2].map(x => L.filter(q => q.ans === x).length); ok(`blocs ${kd} ${d}`, L.length >= 10 && !L.some(q => q.text.includes("Arabie saoudite") && kd === "club") && (kd === "club" || par[0] === par[1]), [L.length, par]); }
    ok("Blocs avant la date : trois catégories d'origine", dates.filter(k => k < TIRAGE_FROM).every(k => manchesOf(k, "blocs").every(m => ["ueotan", "euro", "mon"].includes(m.key))));
    return { n, bad, tirages: nbT };
  }, order);
  if (contenu.status !== 0) r.bad.push(["contenu", contenu.stdout.slice(0, 500)]); if (errs.length) r.bad.push(errs);
  await b.close(); console.log(JSON.stringify({ ok: !r.bad.length, ...r, contenu: contenu.stdout.trim().slice(0, 200) }, null, 1)); process.exit(r.bad.length ? 1 : 0);
})().catch(e => { console.log(JSON.stringify({ ok: false, erreur: e.message.slice(0, 900) })); process.exit(1); });
