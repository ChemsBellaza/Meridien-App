// L'en-tête de jeu (src/pG_entete.js) : TOUT le catalogue, tous les noms de manche, trois tailles d'écran, clair et sombre.
const { chromium, URL: APP } = require("./lib");
(async () => {
  let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log((c ? "  ok  " : "  NON ") + n + (c || !x ? "" : " → " + JSON.stringify(x).slice(0, 900))); };
  const b = await chromium.launch();
  const un = async ([w, h, sch]) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", colorScheme: sch }), p = await c.newPage(), err = []; p.on("pageerror", e => err.push(e.message));
    await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); await p.goto(APP); await p.waitForTimeout(400);
    const R = await p.evaluate(async () => {
      await document.fonts.ready;
      store.profile = { name: "Alex", group: "T", code: "ABCD12", created: addDays(today(), -20), pet: { species: "renard", stage: "1", shiny: "normal", bg: "type" }, petBook: {}, petBookV: 1, tuto: { done: true, seen: {} }, newsSeen: NEWS[0].id, revealSeen: { local: today() } };
      const L = [], q = s => document.querySelector("#app " + s), box = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
      const lum = h => entLum(h), ct = (x, y) => { const [i, j] = [lum(x), lum(y)].sort((m, n) => n - m); return (i + .05) / (j + .05); };
      const manches = f => { const F = FORMATS[f]; return F.man === "themes" ? F.themes.map(k => ({ type: "theme", key: k, label: THEMES[k].label, color: THEMES[k].color })) : F.man === "conts" ? F.conts.map(k => ({ type: "cont", key: k, label: CONTS[k].label, color: CONTS[k].color })) : F.man === "stats" ? F.stats.map(k => ({ type: "stat", key: k, label: STATS[k].label, color: STATS[k].color })) : F.man === "kinds" ? Object.entries(F.kinds).map(([k, v]) => ({ type: "kind", key: k, label: v.label, color: v.color })) : null; };
      let n = 0, mini = 99, hauts = new Set();
      const voir = (f, i, sun) => {
        n++; const id = f + "/" + game.manches[i].label, H = q(".hz"), t = q(".hzh"), T = box(t), A = q(".entmini").getBoundingClientRect(), la = q(".hze .la i").getBoundingClientRect(), hr = H.getBoundingClientRect(), px = parseFloat(t.style.fontSize);
        const no = m => L.push(id + " m" + (i + 1) + " : " + m);
        mini = Math.min(mini, px); hauts.add(Math.round(hr.height)); if (px < 16) no("titre trop petit " + px); if (T.right > A.left + 1) no("titre sur l'illustration " + Math.round(T.right - A.left));
        if (T.bottom > la.top && T.right > la.left && T.left < la.right) no("titre sur l'étape " + Math.round(T.bottom - la.top)); if (document.documentElement.scrollWidth > innerWidth || getComputedStyle(document.querySelector(".game")).overflowX !== "hidden" || [...document.querySelectorAll("#app .gwrap>*")].some(e => e.getBoundingClientRect().right > innerWidth)) no("déborde");
        if (H.querySelectorAll(".hze li").length !== 3 || !/^Manche [123] sur 3$/.test(q(".hzk").textContent)) no("étapes"); if (!q(".entmini svg g").children.length) no("sans illustration");
        document.querySelectorAll("#app .hze span,#app .hze i").forEach(e => { const r = e.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth) no("étape coupée"); }); if (q(".hzt .roundbtn").getBoundingClientRect().width < 44) no("croix trop petite");
        const s = getComputedStyle(H), W = s.getPropertyValue("--w").trim(), I0 = s.getPropertyValue("--i").trim(); if (ct(W, I0) < 4.5) no("contraste " + ct(W, I0).toFixed(1)); if (!sun && q(".hzn").textContent !== FORMATS[f].name) no("nom du jeu"); if (q(".hzn").scrollWidth > q(".hzn").clientWidth + 1) no("nom du jeu coupé");
      };
      for (const f of Object.keys(FORMATS)) {
        startGame(true, f); if (f === "megaquiz") continue; const M = manches(f), own = game.manches.slice();
        for (const m of M || [own[0]]) for (const i of [0, 1, 2]) { game.manches = own.slice(); if (M) game.manches[i] = { ...own[i], ...m }; game.round = i; game.roundPts = [10, 10, 0]; game.score = 1800; game.phase = "diff"; renderGame(); voir(f, i); }
      }
      // le dimanche : chaque mini-jeu de l'expédition, à chaque étape
      startGame(true, "megaquiz"); game.exp = game.exp || { fmts: ["quiz", "quiz", "quiz"] };
      for (const f of [...new Set([...EXPED_SLOTS, ...expReserve("2027-06-06")[1]].flatMap(s => s.pool))]) for (const i of [0, 1, 2]) { game.exp.fmts[i] = f; game.manches[i] = { ...game.manches[i], label: FORMATS[f].name }; game.round = i; game.phase = "diff"; renderGame(); voir(f, i, true); }
      return { L, n, mini, hauts: [...hauts], jeux: Object.keys(FORMATS).length };
    });
    ok(`${w}×${h} ${sch} : ${R.jeux} jeux, ${R.n} en-têtes, titre ≥ ${R.mini}px, hauteur ${R.hauts}`, !R.L.length && !err.length, [...err, ...R.L]);
    // pendant la partie : le bandeau, dans chaque moteur
    const Q = await p.evaluate(() => { const L = [], q = s => document.querySelector("#app " + s); let n = 0; for (const f of Object.keys(FORMATS)) { if (f === "megaquiz" || f === "piste") continue; startGame(true, f); beginTry(); chooseDiff(1); n++; const H = q(".hz.bandeau"), no = m => L.push(f + " : " + m); if (!H) { no("pas de bandeau"); continue; } if (H.getBoundingClientRect().height > 80) no("haut"); const e = q(".hzn b"); if (!e.textContent) no("manche vide"); if (e.scrollHeight > e.clientHeight + 2) no("manche coupée"); if (!q(".hzq .chip") || q(".hzq .prog").children.length !== 3) no("suivi"); if (q(".hzq").scrollWidth > q(".hzq").clientWidth + 1) no("suivi déborde"); if (document.querySelector(".theme-banner,.gtop,.roundtag")) no("ancien en-tête"); stopTimer(); } return { L, n }; });
    ok(`   pendant la partie : ${Q.n} jeux`, !Q.L.length && !err.length, [...err, ...Q.L]); await c.close();
  };
  const T = [[320, 568, "light"], [390, 844, "dark"], [1280, 800, "light"]]; await Promise.all(T.map(un));
  await b.close(); console.log(bad ? bad + " échec(s)" : "En-têtes OK"); process.exit(bad ? 1 : 0);
})();
