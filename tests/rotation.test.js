// v149c : rotations datées. L'ordre est lu dans la migration elle-même. Usage : node tests/rotation.test.js [adresse de la page] [fichier.csv à écrire]
const fs = require("fs"), path = require("path"), { chromium, URL: APP } = require("./lib");
(async () => {
  const sql = fs.readFileSync(path.join(__dirname, "../supabase/migrations/20261227000000_cinq_jeux_semaine.sql"), "utf8"), order = [];
  for (const m of sql.matchAll(/^\s+\((\d+), '([a-z0-9]+)'\)/gm)) order[+m[1]] = m[2];
  const b = await chromium.launch({}), p = await b.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); await p.goto(process.argv[2] || APP); await p.waitForTimeout(500);
  const r = await p.evaluate(async order => {
    const bad = [], NEW = ["interro", "grandtour", "echelle", "douanier", "standard"], from = "2026-12-28", S = [1, 3, 5, 9, 11, 13, 15, 17, 19, 23, 25, 27], csv = []; let n = 0;
    const ok = (k, v, i) => { n++; if (!v) bad.push([k, i]); };
    ok("46 jeux : les 41 et les cinq nouveaux", order.length === 46 && [...order].sort().join() === [...CONFIG.formatOrder, ...NEW].sort().join() && order.every(f => FORMATS[f]));
    const G = [null]; for (const s of S) for (let o = 0; o < 43; o++) G.push({ fmt_offset: o, fmt_stride: s });
    const D = (a, z) => Array.from({ length: z - a }, (_, i) => addDays(from, a + i));
    store.rots = []; const old = G.map(g => D(-70, 0).map(k => fmtOfFor(k, g)).join()), sansTable = fmtOfFor("2027-01-04", null);
    ok("sans migration : ancien ordre", sansTable === "monuments", sansTable);
    store.rots = [{ from, order }];
    ok("jours passés inchangés", G.every((g, i) => D(-70, 0).map(k => fmtOfFor(k, g)).join() === old[i]));
    const mcq = f => FORMATS[f].eng === "mcq" && f !== "megaquiz"; let pire = 0, orig = 0;
    G.forEach(g => { let c = 0; D(0, 246).forEach(k => { const f = rotFmt(k, g); c = mcq(f) ? c + 1 : 0; pire = Math.max(pire, c); if (!g) orig = Math.max(orig, c); }); });
    ok("QCM de suite, groupes d'origine", orig === 1, orig); ok("QCM de suite, tous les groupes", pire === 1, pire);
    ok("chaque jeu une fois en 46 jours", G.every(g => new Set(D(0, 46).map(k => rotFmt(k, g))).size === 46));
    ok("groupes d'origine : les cinq nouveaux avant le 8 janvier", NEW.every(f => D(0, 11).some(k => fmtOfFor(k, null) === f)) && fmtOfFor(from, null) === "standard" && fmtOfFor("2027-01-01", null) === "douanier");
    ok("trois manches différentes en semaine", NEW.every(f => D(0, 90).every(k => new Set(manchesOf(k, f).map(m => m.key)).size === 3)));
    // tranches de questions : +1 à chaque passage réel jusqu'à la bascule, jamais deux fois la même ensuite
    let rep = 0; G.forEach(g => { const last = {}; D(-40, 123).forEach(k => { if (isSunday(k)) return; const f = fmtOfFor(k, g), x = rotPass(f, k, g); if (last[f] !== undefined && k >= from && x <= last[f]) rep++; last[f] = x; }); });
    ok("tranches jamais répétées", rep === 0, rep);
    // vraies questions : aucune en commun entre deux passages de suite d'un même jeu, autour de la bascule (réserve de 16, 3 par essai)
    const pool = Array.from({ length: 16 }, (_, i) => i); let commun = 0, vus = {}; D(-40, 41).forEach(k => { if (isSunday(k)) return; const f = fmtOfFor(k, null);
      const qs = [0, 1].flatMap(t => fromPool({ fmt: f, k, tryIdx: t, round: 0 }, pool, 3, "x")); if (vus[f] && qs.some(q => vus[f].includes(q))) commun++; vus[f] = qs; });
    ok("aucune question commune", commun === 0, commun);
    // lecture du serveur : table présente, absente, réseau coupé, jeu inconnu
    const vrai = window.srvGet; let rep2; window.srvGet = async () => rep2; const lire = async x => { rep2 = x; SRV.rotDay = null; await srvLoadRots("2026-12-27"); return JSON.stringify(store.rots || []); };
    const rows = order.map((format, position) => ({ from_day: from, position, format })), attendu = JSON.stringify([{ from, order }]);
    store.rots = []; ok("table lue", (await lire({ ok: true, status: 200, data: rows })) === attendu);
    ok("réseau coupé : copie gardée", (await lire({ ok: false, error: "offline" })) === attendu);
    ok("jeu inconnu : copie gardée", (await lire({ ok: true, status: 200, data: rows.map(x => ({ ...x, format: "zzz" })) })) === attendu);
    ok("table absente : ancien ordre", (await lire({ ok: false, status: 404 })) === "[]");
    window.srvGet = vrai; store.rots = [{ from, order }]; save(); store = loadStore(); ok("copie gardée après rechargement", JSON.stringify(store.rots) === attendu);
    [[0, 1], ...S.flatMap(s => [0, 7, 40, 42].map(o => [o, s]))].forEach(([o, s]) => D(-70, 120).forEach(k => csv.push([o, s, k, fmtOfFor(k, { fmt_offset: o, fmt_stride: s })].join(","))));
    return { n, bad, csv, janvier: D(0, 21).map(k => k.slice(5) + " " + fmtOfFor(k, null)).join(" · ") };
  }, order);
  if (process.argv[3]) fs.writeFileSync(process.argv[3], r.csv.join("\n") + "\n"); delete r.csv;
  await b.close(); if (errs.length) r.bad.push(errs); console.log(JSON.stringify({ ok: !r.bad.length, ...r }, null, 1)); process.exit(r.bad.length ? 1 : 0);
})().catch(e => { console.log(JSON.stringify({ ok: false, erreur: e.message.slice(0, 700) })); process.exit(1); });
