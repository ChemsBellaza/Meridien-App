// Pilotes du lot 3 : Le Damier, Dézoom, Le Dîner des ambassadeurs. Usage : node tests/pilotes3.test.js [adresse de la page]
const { chromium, URL: APP } = require("./lib");
const SIZES = [[375, 667], [390, 844], [320, 568], [1280, 800]], FMTS = ["damier", "dezoom", "diner"];
(async () => {
  const b = await chromium.launch({}), bad = [], T0 = Date.now(); let n = 0;
  const ok = (k, v, i) => { n++; if (!v) bad.push([k, i]); };
  const open = async (w, h, dark, rm = "reduce") => {
    const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: dark ? "dark" : "light", hasTouch: true, isMobile: w < 700, reducedMotion: rm }), p = await c.newPage();
    p.on("pageerror", e => bad.push(["erreur JS", e.message])); await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); await p.goto(process.argv[2] || APP); await p.waitForTimeout(700);
    await p.evaluate(() => { store.profile = { name: "Alex", group: "Test", code: "ABCD12", created: today(), pet: { species: "renard", stage: "1", shiny: "normal", bg: "type" }, petBook: { renard: { games: 3, days: [] } }, petBookV: 1, tuto: { done: true, seen: {} }, newsSeen: NEWS[0].id, revealSeen: { local: today() } }; store.profile.seen = [...Object.keys(SPECIES).map(k => "species:" + k), ...unlockedIds(progress())]; });
    return p;
  };
  // 1. fabrication des parties, sans écran
  const p0 = await open(390, 844);
  const r = await p0.evaluate(() => {
    const bad = [], R = Math.random, out = {}; let n = 0; const ok = (k, v, i) => { n++; if (!v) bad.push([k, i]); }, avg = L => L.reduce((s, x) => s + x, 0) / L.length;
    ok("hors calendrier", ["damier", "diner"].every(f => !CONFIG.formatOrder.includes(f) && FORMATS[f].special && PILOTES[f] === f && ![...EXPED_SLOTS, ...EXPED2_SLOTS, ...EXPED3_SLOTS].some(s => s.pool.includes(f)) && !Object.values(EXP_DAYS).flat().includes(f)));
    // Dézoom : seulement le dimanche, à partir du 21 février, jamais à moins de trois dimanches d'écart
    { const T = [...Array(120)].map((_, i) => [addDays("2026-12-20", i * 7), expTrio(addDays("2026-12-20", i * 7))]), Z = T.filter(x => x[1].includes("dezoom")).map(x => x[0]);
      ok("dézoom : le dimanche seulement", !CONFIG.formatOrder.includes("dezoom") && Z[0] === "2027-02-21" && Z.length > 10, Z.slice(0, 5)); ok("expédition : aucun jeu à moins de trois dimanches", T.every(([, t], i) => i < 7 || t.every(f => !T[i - 1][1].includes(f) && !T[i - 2][1].includes(f)))); }
    // Le Damier : neuf cases remplissables par neuf pays différents ; un cas discuté n'est jamais une réponse attendue
    ok("damier : 27 pays dans l'Union, 32 dans l'OTAN", COUNTRIES.filter(c => c.eu).length === 27 && COUNTRIES.filter(c => c.nato).length === 32);
    ok("damier : listes sans code inconnu", DAM_RULES.every(x => COUNTRIES.every(c => [true, false, null].includes(damVal(x, c)))));
    ok("damier : Kazakhstan et la mer se discute", damVal(DAM_BY.land, CBY.KAZ) === null && damVal(DAM_BY.land, CBY.CHE) === true && damVal(DAM_BY.eu, CBY.RUS) === null && damVal(DAM_BY.nB, CBY.MMR) === true && damVal(DAM_BY.nM, CBY.MMR) === null);
    for (const kind of Object.keys(FORMATS.damier.kinds)) for (const d of [0, 1, 2]) for (let i = 0; i < 40; i++) {
      const q = damMake(kind, d, R); ok("damier : grille", !!q, [kind, d]); if (!q) continue;
      const C = [...Array(9)].map((_, k) => damAns(q, k)), M = damMatch(C); ok("damier : solution complète", M && new Set(M).size === 9 && M.every((id, k) => C[k].includes(id)), [kind, d, q]);
      ok("damier : règles différentes", new Set([...q.C, ...q.L]).size === 6); ok("damier : cases du niveau", d === 2 ? C.filter(L => L.length <= 3).length >= 4 : C.every(L => L.length >= (d ? 3 : 4) && (d || L.filter(id => CBY[id].tier <= 1).length >= 3)) && (d || ![...Array(9)].some((_, k) => ["as", "medi"].every(x => damCell(q, k).some(z => z.k === x)))), [d, C.map(L => L.length)]);
    }
    // Dézoom : le départ est dans le pays, plus petit que l'arrivée, et l'arrivée montre tout le pays
    const wd = [];
    for (const kind of Object.keys(FORMATS.dezoom.kinds)) for (const d of [0, 1, 2]) { const P = dzPool(kind, d); ok("dézoom : réserve", P.length >= 10, [kind, d, P.length]);
      P.forEach(c => { const q = { id: c.id, d, kind, F: dzFrame(c.id) }; q.S = dzStart(c.id, d, R); const a = dzView(q, 0), z = dzView(q, DZ_T), s = MAP.shapes[c.id].mb; wd.push(a.w / z.w);
        ok("dézoom : départ serré", a.w < z.w * .55, [c.name, d, a.w / z.w]); ok("dézoom : le tracé se voit au départ", dzPts(MAP.shapes[c.id].main).some(p => p[0] * q.F.c > a.x && p[0] * q.F.c < a.x + a.w && p[1] > a.y && p[1] < a.y + a.h), c.name);
        ok("dézoom : pays entier à la fin", s[0] * q.F.c >= z.x && s[2] * q.F.c <= z.x + z.w && -s[3] >= z.y && -s[1] <= z.y + z.h, c.name); if (d < 2) { const O = dzOpts(c.id, kind, d, R); ok("dézoom : six choix", O.length === 6 && new Set(O).size === 6 && O.includes(c.id) && O.every(x => CBY[x].cont === kind), [c.name, O]); } const H = dzHints(c.id); ok("dézoom : indices écrits", H.length === 6 && !/undefined|NaN/.test(H.join()) && !H.slice(0, 5).some(h => new RegExp(c.name + "[ .]").test(h)), H); }); }
    out["dézoom : part montrée au départ"] = avg(wd); ok("dézoom : points", dzLeft(0) === 1 && dzLeft(DZ_T) === DZ_MIN && dzLeft(10) > dzLeft(20));
    // Le Dîner : une seule table possible, aucun indice de trop, chaque description relue à part
    const rnd = [];
    for (const kind of Object.keys(FORMATS.diner.kinds)) for (const d of [0, 1, 2]) for (let i = 0; i < 40; i++) {
      const q = dinMake(kind, d, R); ok("dîner : table", !!q, [kind, d]); if (!q) continue; const N = q.ids.length, S = dinSolve(q.clues, N);
      ok("dîner : une seule solution", S.length === 1 && S[0].join() === q.sit.join(), q); ok("dîner : aucun indice de trop", q.clues.every((_, j) => dinSolve(q.clues.filter((__, k) => k !== j), N).length > 1));
      ok("dîner : texte", q.clues.every(c => !/undefined|NaN|\bde le |\bde les |\bà le |après de/.test(c.s) && /^[A-ZÎÉ]/.test(c.s)), q.clues.map(c => c.s)); ok("dîner : indices négatifs en Difficile seulement", q.clues.some(c => DIN_CLUE[c.g].neg) === (d === 2));
      q.clues.flatMap(c => [c.A, c.B]).filter(Boolean).forEach(X => { const m = X.t.match(/peuplé|grand pays|petit pays/); if (m) { const k = m[0] === "peuplé" ? "pop" : "area", s = /moins|petit/.test(X.t) ? -1 : 1, v = q.ids.map(id => CBY[id][k]).sort((x, y) => s * (y - x)); ok("dîner : superlatif net", CBY[X.id][k] === v[0] && (s > 0 ? v[0] / v[1] : v[1] / v[0]) > 1.05, [X, v]); } });
      for (let j = 0; j < 5; j++) rnd.push(dinShare(dinGot(q, shuffle([...Array(N).keys()], R)), N));
    }
    out["dîner au hasard"] = avg(rnd); ok("dîner : hasard", avg(rnd) < .25, avg(rnd));
    const J = f => JSON.stringify(f(rng("graine"))); ok("même partie pour tous", [x => damMake("mers", 1, x), x => dzStart("ITA", 1, x), x => dinMake("monde", 2, x)].every(f => J(f) === J(f)));
    return { n, bad, out };
  });
  n += r.n; bad.push(...r.bad); await p0.context().close();
  // 2. parties jouées au doigt
  const play = async (fmt, [w, h], dark) => {
    const p = await open(w, h, dark), tag = `${fmt} ${w}x${h}`, base = () => p.evaluate(() => game.answer.base);
    const seen = await p.evaluate(() => JSON.stringify([store.stats, store.carnet, store.profile.petBook])); await p.evaluate(f => piloteTry(f), fmt); await p.tap("[data-g=start]");
    for (let round = 0; round < 3; round++) {
      const d = (round + (dark ? 1 : 0)) % 3; await p.tap(`[data-g=diff][data-v="${d}"]`); await p.waitForTimeout(80);
      const screen = async (ou) => { const vis = await p.evaluate(() => { const o = []; document.querySelectorAll(".gwrap button").forEach(e => { const r = e.getBoundingClientRect(), nm = (e.dataset.g || "ok") + ":" + e.textContent.trim().slice(0, 18); if (r.width < 44 || r.height < (e.classList.contains("sug") ? 24 : 43.5)) o.push("petit " + nm + Math.round(r.width) + "x" + Math.round(r.height)); if (e.scrollWidth > e.clientWidth + 1) o.push("déborde " + nm); }); document.querySelectorAll(".dmh,.dmc,.dns").forEach(e => { if (e.scrollWidth > e.clientWidth + 1) o.push("déborde " + e.textContent.trim()); }); if (document.documentElement.scrollWidth > innerWidth) o.push("page trop large"); return o; }); ok(`écran ${ou} ${tag} niveau ${d}`, !vis.length, vis.slice(0, 5)); };
      await screen("jeu");
      const qn = await p.evaluate(() => game.qs.length);
      for (let qi = 0; qi < qn; qi++) {
        if (fmt === "damier") {
          const sol = await p.evaluate(() => { const q = game.qs[0], C = [...Array(9)].map((_, k) => damAns(q, k).filter(id => myFind(CBY[id].name).id === id)); return damMatch(C).map(id => CBY[id].name); });
          await p.fill("#typein", "zzzzzz"); await p.tap("#typeform button"); ok(tag + " inconnu sans perte", await p.evaluate(() => game.st.bad.every(x => !x) && game.st.put.every(x => !x))); ok(tag + " prévenu du blocage", await p.evaluate(() => /se bloque/.test(document.querySelector(".dmw").textContent) && document.querySelectorAll(".dmh.on").length === 2));
          await p.fill("#typein", sol[0].slice(0, 3)); await p.waitForTimeout(40); ok(tag + " suggestions", await p.evaluate(() => document.querySelectorAll("#paysug .sug").length > 0)); await screen("saisie");
          await p.fill("#typein", sol[0]); await p.tap("#typeform button"); await p.tap('[data-g=damsel][data-v="0"]'); await p.tap("[data-g=damfree]"); ok(tag + " pays repris", await p.evaluate(() => !game.st.put[0]));
          const tot = round === 0 ? 9 : 8; if (tot === 8) { const mal = await p.evaluate(() => COUNTRIES.find(c => damCell(game.qs[0], 0).some(R => damVal(R, c) === false) && myFind(c.name).id === c.id).name); await p.fill("#typein", mal); await p.tap("#typeform button");
            ok(tag + " case bloquée expliquée", await p.evaluate(() => game.st.cur === 0 && !!game.st.bad[0] && /Case bloquée/.test(document.querySelector(".dmq.ko").textContent) && !document.getElementById("typein"))); await screen("bloquée"); await p.tap("[data-g=damnext]"); ok(tag + " case suivante", await p.evaluate(() => game.st.cur === 1)); }
          for (let i = 9 - tot; i < 9; i++) { await p.fill("#typein", sol[i]); await p.tap("#typeform button"); }
          ok(tag + " points", await base() === (tot === 9 ? 300 : 267), await base());
        } else if (fmt === "dezoom") {
          const id = await p.evaluate(() => game.qs[game.qi].id), nom = await p.evaluate(() => CBY[game.qs[game.qi].id].name), autre = await p.evaluate(() => (game.qs[game.qi].id === "FRA" ? "Mali" : "France"));
          if (d < 2) { // six choix
            const pick = x => p.tap(`[data-g=dzpick][data-v="${x}"]`), faux = await p.evaluate(() => game.qs[game.qi].opts.filter(x => x !== game.qs[game.qi].id)); await p.evaluate(() => { game.st.t = 16; }); await p.waitForTimeout(60); await screen("choix"); ok(tag + " indice visible", await p.evaluate(() => document.getElementById("dzsr").textContent.length > 10));
            const pts = () => p.evaluate(() => 100 * dzLeft(game.st.t) * (game.st.tries ? .5 : 1)); if (qi) await pick(faux[0]); if (qi) ok(tag + " second essai", await p.evaluate(() => game.phase === "q" && game.st.tries === 1 && document.querySelectorAll(".dzo :disabled").length === 1));
            await pick(qi === 2 ? faux[1] : id); ok(tag + " choix", Math.abs(await base() - (qi === 2 ? 0 : await pts())) <= 1, [await base(), qi, await pts()]);
          } else {
          await p.evaluate(() => { game.st.t = 16; }); await p.tap("[data-g=dzstop]"); const t = await p.evaluate(() => game.st.t); await p.waitForTimeout(120); ok(tag + " image arrêtée", await p.evaluate(t => game.st.t === t && document.activeElement.id === "typein", t)); await p.waitForTimeout(20); await screen("arrêt");
          const at = await p.evaluate(() => Math.round(100 * dzLeft(game.st.t)));
          if (qi === 0) { await p.fill("#typein", nom); await p.tap("#typeform button"); ok(tag + " juste", Math.abs(await base() - at) <= 1, [await base(), at]); }
          else { await p.fill("#typein", autre); await p.tap("#typeform button"); ok(tag + " second essai", await p.evaluate(() => game.phase === "q" && game.st.run && game.st.tries === 1)); await p.tap("[data-g=dzstop]");
            const x = await p.evaluate(() => Math.round(50 * dzLeft(game.st.t))); await p.fill("#typein", qi === 1 ? nom : "Gabon"); await p.tap("#typeform button"); if (qi === 1) ok(tag + " moitié", Math.abs(await base() - x) <= 1, [await base(), x]); else ok(tag + " deux erreurs", await base() === (id === "GAB" ? await base() : 0)); } }
        } else {
          await p.tap('[data-g=dinclue][data-v="0"]'); ok(tag + " indice barré", await p.evaluate(() => game.st.off[0])); ok(tag + " indices dessinés", await p.evaluate(() => { const Q = game.qs[0].clues; return document.querySelectorAll(".dnp").length === Q.length && document.querySelectorAll(".dnc b.a").length === Q.length && document.querySelectorAll(".dnc b.b").length === Q.filter(c => DIN_CLUE[c.g].two).length && !document.querySelector(".dnc").textContent.includes("<"); })); const o = await p.evaluate(() => game.qs[0].sit.map((_, k) => game.qs[0].sit.indexOf(k))), good = round !== 1, L = good ? o : [...o.slice(1), o[0]];
          await p.tap(`[data-g=dinwho][data-v="${L[0]}"]`); await p.tap(`[data-g=dinwho][data-v="${L[0]}"]`); ok(tag + " relever", await p.evaluate(() => game.st.at.every(x => x < 0) && game.st.cur === 0));
          for (const i of L) await p.tap(`[data-g=dinwho][data-v="${i}"]`); await screen("table"); await p.tap("[data-g=dinok]"); ok(tag + " points", await base() === (good ? 300 : 0), await base());
        }
        await p.waitForTimeout(40); ok(tag + " correction", await p.evaluate(() => game.phase === "reveal" && !/undefined|NaN|\bnull\b|\bde le |\bde les /.test(document.querySelector(".gwrap").textContent)), await p.evaluate(() => document.querySelector(".gwrap").textContent.slice(0, 300))); await screen("correction");
        await p.tap("[data-g=next]"); await p.waitForTimeout(40);
      }
    }
    ok(tag + " fin", await p.evaluate(() => game.phase === "end" && game.roundPts.every((x, i) => x <= Math.ceil(300 * CONFIG.mult[game.diffs[i]]))));
    ok(tag + " rien n'est compté", (await p.evaluate(() => JSON.stringify([store.stats, store.carnet, store.profile.petBook]))) === seen);
    await p.evaluate(f => { exitGame(); piloteTry(f); }, fmt); await p.tap("[data-g=start]"); await p.tap('[data-g=diff][data-v="1"]'); await p.waitForTimeout(80);
    await p.evaluate(() => { stopTimer(); chronoTimeout(game); }); ok(tag + " temps écoulé sans jouer = 0", await p.evaluate(() => game.phase === "reveal" && game.score === 0));
    await p.context().close();
  };
  // 3. Dézoom en mouvement : la carte recule vraiment, et les points baissent
  const bouge = async () => { const p = await open(390, 844, false, "no-preference"); await p.evaluate(() => piloteTry("dezoom")); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector("[data-g=start]").click()); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('[data-g=diff][data-v="1"]').click()); await p.waitForTimeout(300);
    const W = () => p.evaluate(() => [+document.getElementById("dzsvg").getAttribute("viewBox").split(" ")[2], parseInt(document.getElementById("dzp").textContent, 10), document.getElementById("dzsr").textContent]), a = await W(); await p.waitForTimeout(7600); const z = await W(); ok("dézoom : la carte recule", z[0] > a[0] * 1.1 && z[1] < a[1] && z[2].length > 5, [a, z]); await p.context().close(); };
  await Promise.all([bouge(), ...FMTS.flatMap(f => SIZES.map((s, i) => play(f, s, i === 1)))].map((x, i) => x.catch(e => bad.push(["arrêt " + i, e.message.slice(0, 400)]))));
  await b.close(); console.log(JSON.stringify({ ok: !bad.length, verifications: n, secondes: Math.round((Date.now() - T0) / 1000), parts: Object.fromEntries(Object.entries(r.out).map(([k, v]) => [k, Math.round(v * 100) + " %"])), echecs: bad.slice(0, 25) }, null, 1)); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.log(JSON.stringify({ ok: false, erreur: e.message.slice(0, 900) })); process.exit(1); });
