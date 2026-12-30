// v172 : Le Damier et Le Dîner en semaine, journées communes. Dates et ordre lus dans les migrations. Usage : node tests/damier-semaine.test.js [fichier.csv à écrire]
const fs = require("fs"), path = require("path"), { chromium, URL: APP } = require("./lib");
(async () => {
  const lis = f => fs.readFileSync(path.join(__dirname, "../supabase/migrations/" + f), "utf8"), dates = s => [...s.matchAll(/\d{4}-\d\d-\d\d/g)].map(m => m[0]);
  const m1 = lis("20261228000000_la_mise_semaine.sql"), m2 = lis("20270125000000_damier_diner_semaine.sql"), order = [];
  for (const m of m1.matchAll(/\((\d+), '([a-z0-9]+)'\)/g)) order[+m[1]] = m[2];
  const J = { lamise: dates(m1.match(/array\[(.*?)\]/)[1]), damier: dates(m2.match(/damier date\[\] := array\[(.*?)\]/)[1]), diner: dates(m2.match(/diner date\[\] := array\[(.*?)\]/)[1]) };
  const b = await chromium.launch({}), p = await b.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); await p.goto(APP); await p.waitForTimeout(500);
  const r = await p.evaluate(async ([order, J]) => {
    const bad = [], ok = (t, v, i) => { n++; if (!v) bad.push([t, i]); }, S = [1, 3, 5, 9, 11, 13, 15, 17, 19, 23, 25, 27], G = [null], csv = []; let n = 0;
    for (const s of S) for (let o = 0; o < 43; o++) G.push({ fmt_offset: o, fmt_stride: s });
    const N = Array.from({ length: 340 }, (_, i) => addDays("2026-12-28", i)), rots = K => K.flatMap(f => J[f].flatMap(j => [{ from: j, order: [f] }, { from: addDays(j, 1), order }]));
    store.rots = rots(["lamise"]); const avant = G.map(g => N.map(k => fmtOfFor(k, g))); store.rots = rots(["lamise", "damier", "diner"]); const apres = G.map(g => N.map(k => fmtOfFor(k, g)));
    const neuf = [...J.damier, ...J.diner], tous = [...neuf, ...J.lamise];
    ok("six dates chacun, toutes différentes", J.damier.length === 6 && J.diner.length === 6 && new Set(tous).size === 20); ok("jamais un dimanche", !tous.some(isSunday), tous.filter(isSunday)); ok("premières dates", J.damier[0] === "2027-01-25" && J.diner[0] === "2027-02-01");
    ok("même jeu pour tous les groupes", ["damier", "diner"].every(f => J[f].every(j => G.every(g => fmtOfFor(j, g) === f))));
    ok("tous les autres jours inchangés", G.every((g, i) => N.every((k, j) => neuf.includes(k) || avant[i][j] === apres[i][j])));
    store.rots = [{ from: "2026-12-28", order }]; const base = G.map(g => tous.map(k => rotFmt(k, g))); ok("jamais deux fois la place du même jeu", base.every(L => new Set(L).size === L.length), base.filter(L => new Set(L).size !== L.length).length); store.rots = rots(["lamise", "damier", "diner"]);
    const mcq = f => FORMATS[f].eng === "mcq" && f !== "megaquiz"; ok("jamais deux QCM de suite", apres.every(L => L.every((f, i) => !i || !(mcq(f) && mcq(L[i - 1])))));
    let rep = 0; G.forEach((g, i) => { if (i % 13) return; const last = {}; N.forEach((k, j) => { if (isSunday(k)) return; const f = apres[i][j], x = rotPass(f, k, g); if (last[f] !== undefined && x <= last[f]) rep++; last[f] = x; }); }); ok("tranches de questions jamais répétées", !rep, rep);
    ok("trois manches différentes, trois tirages différents", ["damier", "diner"].every(f => J[f].every(k => new Set(manchesOf(k, f).map(m => m.key)).size === 3)) && new Set(J.damier.map(k => JSON.stringify(manchesOf(k, "damier")) + JSON.stringify(ENG.damier.build({ k, fmt: "damier", seed: k, tryIdx: 0, round: 0, diffs: [0, 0, 0], mlabel: [], manches: manchesOf(k, "damier") }, manchesOf(k, "damier")[0], 0)))).size === 6);
    ok("un jeu prêt pour l'accueil : règle, dessin, geste, points", ["damier", "diner"].every(f => FORMATS[f].how.length === 3 && ART2[f] && ENT_GESTE[f] && FORMATS[f].max === 300 && CHRONO[f]));
    // lecture du serveur en plusieurs paquets (limite de 1000 lignes)
    const lignes = store.rots.slice().sort((a, b) => (a.from < b.from ? -1 : 1)).flatMap(R => R.order.map((format, position) => ({ from_day: R.from, position, format }))), vrai = window.srvGet; let appels = 0;
    window.srvGet = async u => { appels++; const o = +/offset=(\d+)/.exec(u)[1], l = +/limit=(\d+)/.exec(u)[1]; return { ok: true, status: 200, data: lignes.slice(o, o + l) }; };
    const att = JSON.stringify(store.rots.slice().sort((a, b) => (a.from < b.from ? -1 : 1))); store.rots = []; SRV.rotDay = null; await srvLoadRots("2027-01-20"); ok("calendrier lu en entier", JSON.stringify(store.rots) === att && appels === 2 && lignes.length === 940, [appels, lignes.length]);
    store.rots = []; SRV.rotDay = null; window.srvGet = async u => (/offset=0/.test(u) ? { ok: true, status: 200, data: lignes.slice(0, 500) } : { ok: false, error: "offline" }); await srvLoadRots("2027-01-20"); ok("réseau coupé au milieu : rien de gardé à moitié", !store.rots.length && SRV.rotDay === null); window.srvGet = vrai; store.rots = JSON.parse(att);
    [[0, 1], ...S.flatMap(s => [0, 7, 42].map(o => [o, s]))].forEach(([o, s]) => N.forEach(k => csv.push([o, s, k, fmtOfFor(k, { fmt_offset: o, fmt_stride: s })].join(","))));
    return { n, bad, csv, lignes: lignes.length };
  }, [order, J]);
  if (process.argv[2]) fs.writeFileSync(process.argv[2], r.csv.join("\n") + "\n"); delete r.csv; if (errs.length) r.bad.push(errs);
  await b.close(); console.log(JSON.stringify({ ok: !r.bad.length, ...r }, null, 1)); process.exit(r.bad.length ? 1 : 0);
})().catch(e => { console.log(JSON.stringify({ ok: false, erreur: e.message.slice(0, 700) })); process.exit(1); });
