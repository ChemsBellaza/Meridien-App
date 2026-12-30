// v171 : Israël est retiré du jeu (décision de Chems, 30 déc. 2026). Aucune question, aucune réponse. Usage : node tests/retrait.test.js [adresse de la page]
const { chromium, URL: APP } = require("./lib");
(async () => {
  const b = await chromium.launch({}), p = await (await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" })).newPage(), bad = [];
  p.on("pageerror", e => bad.push(["erreur JS", e.message])); await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); await p.goto(process.argv[2] || APP); await p.waitForTimeout(800);
  const r = await p.evaluate(() => {
    const bad = []; let n = 0; const ok = (k, v, i) => { n++; if (!v) bad.push([k, i]); }, RE = /isra[eë]l(?!i,)|tel[- ]aviv|knesset|kippour|golda meir|six jours|🇮🇱/i, sauf = s => s.replace(/Disraeli/g, "");
    ok("pays retiré", !CBY.ISR && !COUNTRIES.some(c => c.iso2 === "IL") && !myFind("Israël"));
    // toutes les banques et tous les textes écrits dans le jeu, sauf ce fichier de carte et le lexique compressé (vérifié plus bas)
    const code = [...document.scripts].map(s => s.textContent).join("\n").split("\n").filter(l => l.length < 60000), v = code.filter(l => RE.test(sauf(l)) && !/^\s*(\/\/|\/\*)/.test(l) && !l.includes("isra[eë]l/i")); ok("aucun texte", !v.length, v.slice(0, 3).map(l => l.slice(0, 200)));
    const D = pbDict(), m = Object.keys(D).flatMap(k => D[k].filter(e => RE.test(sauf(e.label))).map(e => k + " : " + e.label)); ok("Petit Bac", !m.length, m);
    // toutes les parties tirées sur 400 jours : aucune mention
    const T = []; let parties = 0; for (let i = 0; i < 400; i++) { const k = addDays("2026-12-30", i), trio = isSunday(k) ? expTrio(k) : null; for (let r = 0; r < 3; r++) for (const d of [0, 1, 2]) {
      const f = trio ? trio[r] : fmtOf(k), g = { k, fmt: f, seed: k, practice: false, online: true, tryIdx: 0, round: r, diffs: [d, d, d], usedLetters: [], mlabel: [], grid: [] }; let q; try { const ms = manchesOf(trio ? k + "|x" + r : k, f); g.manches = trio ? [ms[0], ms[0], ms[0]] : ms; q = ENG[FORMATS[f].eng].build(g, g.manches[r], d); } catch (e) { bad.push(["tirage " + f, e.message]); continue; }
      parties++; if (RE.test(sauf(JSON.stringify(q, (key, x) => (x instanceof Set ? [...x] : x)) || ""))) T.push(f + " " + k); } }
    ok("parties sans mention", !T.length, T.slice(0, 5)); ok("assez de parties", parties > 3000, parties);
    ok("voisins incomplets repérés", itinGraph() && ["EGY", "JOR", "LBN", "SYR"].every(x => itinFlou.has(x)) && !itinFlou.has("FRA"), [...itinFlou]);
    // un joueur qui a déjà ce tampon : son carnet s'ouvre, le tampon n'est pas effacé des données
    store.profile = { name: "Alex", group: "Test", code: "ABCD12", created: today(), pet: { species: "renard", stage: "1", shiny: "normal", bg: "type" }, petBook: {}, petBookV: 1, tuto: { done: true, seen: {} }, newsSeen: NEWS[0].id, revealSeen: { local: today() } };
    store.carnet = { ISR: "2026-12-01", FRA: "2026-12-02", ITA: "2026-12-03" }; const h = vCarnet(); ok("carnet", h.includes("France") && h.includes(">2<small>/" + COUNTRIES.length) && !/undefined|Isra/.test(h) && store.carnet.ISR, h.slice(0, 200));
    return { n, bad, parties };
  });
  bad.push(...r.bad); await b.close(); console.log(JSON.stringify({ ok: !bad.length, verifications: r.n, parties: r.parties, echecs: bad.slice(0, 12) }, null, 1)); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.log(JSON.stringify({ ok: false, erreur: e.message.slice(0, 700) })); process.exit(1); });
