// Pilotes : Le Douanier, Le Standard, La Carte effacée. Usage : node tests/pilotes2.test.js [adresse de la page]
const { chromium, URL: APP } = require("./lib");
const SIZES = [[375, 667], [390, 844], [320, 568]], FMTS = ["douanier", "standard", "effacee"];
(async () => {
  const b = await chromium.launch({}), bad = [], stats = []; let n = 0;
  const ok = (k, v, i) => { n++; if (!v) bad.push([k, i]); };
  const open = async (w, h, dark) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: dark ? "dark" : "light", hasTouch: true, isMobile: true, reducedMotion: "reduce" }), p = await c.newPage();
    p.on("pageerror", e => bad.push(["erreur JS", e.message])); await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); await p.goto(process.argv[2] || APP); await p.waitForTimeout(700);
    await p.evaluate(() => { store.profile = { name: "Alex", group: "Test", code: "ABCD12", created: today(), pet: { species: "renard", stage: "1", shiny: "normal", bg: "type" }, petBook: { renard: { games: 3, days: [] } }, petBookV: 1, tuto: { done: true, seen: {} }, seen: [], newsSeen: "zzz" }; save(); });
    return p;
  };
  // 1. fabrication des parties (rapide, sans écran)
  const p0 = await open(390, 844);
  const r = await p0.evaluate(() => {
    const bad = [], R = Math.random, avg = L => L.reduce((s, x) => s + x, 0) / L.length, out = {}; let n = 0; const ok = (k, v, i) => { n++; if (!v) bad.push([k, i]); };
    // Le Douanier : une seule bonne réponse par voyageur
    ok("douanier : chaque question a sa phrase", ["eu", "af", "as", "am"].flatMap(k => intAll(k, [])).every(q => q.f === "pos" || q.t in DOU_SAY));
    let same = 0, all = 0;
    for (const kind of Object.keys(FORMATS.douanier.kinds)) for (const d of [0, 1, 2]) for (let i = 0; i < 60; i++) {
      const L = douMake(kind, d, R); ok("douanier : cinq voyageurs", L && L.length === 5 && new Set(L.map(q => q.id)).size === 5, [kind, d]); if (!L) continue;
      const pool = douPool(kind, d), rule = d ? douAll(kind).flatMap(q => [true, false].map(v => ({ q, v, t: q.si[v ? 1 : 0].replace(/^les /, "") }))).find(x => x.t === L[0].rule.t) : null;
      L.forEach(q => {
        const c = CBY[q.id]; all++; same += q.role === "ok" ? 1 : 0;
        if (rule) ok("douanier : consigne nette", rule.q.fn(c) !== null && (rule.q.fn(c) === rule.v) === (q.role === "ban"), [c.name, q.role, rule.t]);
        const good = q.L.map(x => x.k === "flag" || x.k === "map" ? x.id === q.id : x.k === "cap" ? x.t === c.cap : (() => { // relit chaque phrase à part
          const f = Object.keys(DOU_SAY).find(t => DOU_SAY[t] === x.t); if (f) return douAll(kind).find(z => z.t === f).fn(c);
          const m = x.t.match(/^(J’ai une frontière avec|Mon pays est plus grand que) (.+)\.$/), o = COUNTRIES.find(z => leN(z) === m[2]); return m[1][0] === "J" ? douTouch(q.id, o.id) : c.area > o.area; })());
        ok("douanier : au plus un détail faux", good.every((v, k) => v === (k !== q.bad)) && (q.bad >= 0) === (q.role === "faux"), [c.name, q.L.map(x => x.t || x.id), good, q.bad]);
        ok("douanier : correction", q.bad < 0 || (q.L[q.bad].fix && !/\bde le |\bde les |\bde (?=[AEÉIOU])/.test(q.L[q.bad].fix)), q.bad >= 0 && q.L[q.bad].fix);
      });
    }
    out["douanier toujours laisser passer"] = same / all; ok("douanier : laisser passer ne paie pas", same / all < .35, same / all);
    // Le Standard : chaque créneau tombe juste pour une seule personne, été comme hiver
    const rd = [];
    for (const kind of Object.keys(STD_HOME)) for (const d of [0, 1, 2]) for (const k of ["2027-01-20", "2027-03-20", "2027-07-14", "2027-10-30"]) for (let i = 0; i < 10; i++) {
      const q = stdMake(kind, k, d, R); ok("standard : partie", q && q.F.length === STD_N[d], [kind, d, k]); if (!q) continue;
      ok("standard : une seule personne par créneau", new Set(q.slots).size === q.F.length && q.slots.every(s => q.F.filter(f => ((s + f.o) % 24 + 24) % 24 === f.w).length === 1 && s >= 7 && s <= 23), q);
      const o = shuffle(q.F.map((_, j) => j), R); rd.push(stdGot(q, { at: o }) / q.F.length);
    }
    ok("standard : heure d’été", stdOff("Europe/Paris", "2027-01-20") === 1 && stdOff("Europe/Paris", "2027-07-14") === 2 && stdOff("Australia/Sydney", "2027-01-20") === 11);
    out["standard hasard"] = avg(rd); ok("standard : hasard", avg(rd) < .25, avg(rd));
    // La Carte effacée
    for (const kind of Object.keys(FORMATS.effacee.kinds)) for (const d of [0, 1, 2]) { const h = []; for (let i = 0; i < 80; i++) { const q = { kind, L: effMake(kind, d, R) }; ok("effacée : signes", q.L.length === EFF_N[d] && new Set(q.L.map(x => x.id)).size === EFF_N[d] && new Set(q.L.map(x => x.s)).size === EFF_N[d], [kind, d, q.L.length]); h.push(effShare(q, shuffle(effSpots(kind), R).slice(0, EFF_N[d]).map(x => x.id))); } out[`effacée ${kind} ${d} hasard`] = avg(h); ok("effacée : hasard", avg(h) < .16, [kind, d, avg(h)]); }
    ok("pas au calendrier", ["douanier", "standard", "effacee"].every(f => !CONFIG.formatOrder.includes(f) && ![...EXPED_SLOTS, ...EXPED2_SLOTS].some(s => s.pool.includes(f))));
    const J = f => JSON.stringify(f(rng("graine"))); ok("même partie pour tous", [r => douMake("af", 1, r), r => stdMake("paris", "2027-01-20", 1, r), r => effMake("eu", 1, r)].every(f => J(f) === J(f)));
    return { n, bad, out };
  });
  n += r.n; bad.push(...r.bad); await p0.context().close();
  // 2. parties jouées au doigt : trois tailles d'écran, trois niveaux, clair et sombre
  const play = async (fmt, [w, h], dark) => {
    const p = await open(w, h, dark), tag = `${fmt} ${w}x${h}`;
    const seen = await p.evaluate(() => JSON.stringify([store.stats, store.carnet, store.profile.petBook])); await p.evaluate(f => piloteTry(f), fmt); await p.tap("[data-g=start]");
    for (let round = 0; round < 3; round++) {
      const d = (round + (dark ? 1 : 0)) % 3; await p.tap(`[data-g=diff][data-v="${d}"]`); const qn = await p.evaluate(() => game.qs.length);
      for (let qi = 0; qi < qn; qi++) {
        await p.waitForTimeout(60);
        const vis = await p.evaluate(() => { // boutons trop petits, coupés ou cachés sous un autre, texte qui déborde
          const o = []; document.querySelectorAll(".gwrap button[data-g]").forEach(e => { const r = e.getBoundingClientRect(), nm = e.dataset.g + ":" + e.textContent.trim().slice(0, 18); if (r.width < 44 || r.height < 43.5) o.push("petit " + nm); if (r.bottom > innerHeight + 1 || r.right > innerWidth + 1) o.push("hors écran " + nm);
            else { const t = document.elementFromPoint(r.left + r.width / 2, r.bottom - 6); if (!e.disabled && t && !e.contains(t) && t !== e) o.push("caché " + nm); } if (e.scrollWidth > e.clientWidth + 1) o.push("déborde " + nm); });
          if (document.documentElement.scrollWidth > innerWidth) o.push("page trop large"); return o; });
        if (h >= 667) ok("écran " + tag + " niveau " + d, !vis.length, vis.slice(0, 5)); else ok("écran étroit " + tag, !vis.some(x => /petit|déborde|large/.test(x)), vis.filter(x => /petit|déborde|large/.test(x)).slice(0, 5));
        const good = (round + qi) % 2 === 0;
        if (fmt === "douanier") {
          const q = await p.evaluate(() => ({ role: game.qs[game.qi].role, bad: game.qs[game.qi].bad })), k = good ? q.role : q.role === "ok" ? "faux" : "ok"; // une réponse fausse un tour sur deux
          if (k === "faux") { await p.tap(`[data-g=doupick][data-v="${good ? q.bad : 2}"]`); await p.tap("[data-g=douno]"); } else await p.tap(k === "ban" ? "[data-g=douban]" : "[data-g=douok]");
          ok(tag + " points", await p.evaluate(g => game.answer.base === (g ? 60 : 0), good), [q, await p.evaluate(() => game.answer.base)]);
        } else if (fmt === "standard") {
          const o = await p.evaluate(() => game.qs[0].slots.map(s => game.qs[0].F.findIndex(f => f.s === s))), L = good ? o : [...o.slice(1), o[0]]; // décalé d'un cran : tout faux
          await p.tap(`[data-g=stdwho][data-v="${L[0]}"]`); await p.tap(`[data-g=stdwho][data-v="${L[0]}"]`); ok(tag + " libérer", await p.evaluate(() => game.st.at.every(x => x < 0) && game.st.cur === 0));
          for (const i of L) await p.tap(`[data-g=stdwho][data-v="${i}"]`); await p.tap("[data-g=stdok]"); ok(tag + " points", await p.evaluate(g => game.answer.base === (g ? 300 : 0), good), await p.evaluate(() => game.answer.base));
        } else {
          await p.tap("[data-g=effgo]"); ok(tag + " signes cachés", await p.evaluate(() => !document.querySelector(".efs") && !document.querySelector(".gwrap p.sr")));
          const N = await p.evaluate(() => game.qs[0].L.length);
          for (let i = 0; i < N; i++) { // on touche vraiment la carte, à l'endroit du pays
            await p.tap(`[data-g=effsel][data-v="${i}"]`);
            const t = await p.evaluate(([i, g]) => { const q = game.qs[0], S = effSpots(q.kind), G = itinGraph(), ids = q.L.map(x => x.id), far = S.filter(s => !ids.some(z => z === s.id || (G[z] && G[z].has(s.id)))), s = g || far.length < q.L.length ? S.find(x => x.id === q.L[i].id) : far[i], m = document.getElementById("effsvg").getScreenCTM(); return { x: s.x * m.a + m.e, y: s.y * m.d + m.f, id: s.id, i }; }, [i, good]);
            await p.touchscreen.tap(t.x, t.y); ok(tag + " posé au bon pays", await p.evaluate(t => game.st.at[t.i] === t.id, t), t);
          }
          await p.waitForTimeout(30); if (h >= 667) { const cut = await p.evaluate(() => [...document.querySelectorAll(".effb,[data-g=effok]")].filter(e => e.getBoundingClientRect().bottom > innerHeight + 1).length); ok("signes visibles " + tag, !cut, cut); }
          await p.tap("[data-g=effok]"); if (good) ok(tag + " points", await p.evaluate(() => game.answer.base === 300), await p.evaluate(() => game.answer.base));
        }
        ok(tag + " correction", await p.evaluate(() => game.phase === "reveal" && !/undefined|NaN|\bnull\b|\bde le |\bde les /.test(document.querySelector(".gwrap").textContent) && document.documentElement.scrollWidth <= innerWidth), await p.evaluate(() => document.querySelector(".gwrap").textContent.slice(0, 200)));
        await p.tap("[data-g=next]");
      }
    }
    ok(tag + " fin", await p.evaluate(() => game.phase === "end" && game.roundPts.every((x, i) => x <= Math.ceil(300 * CONFIG.mult[game.diffs[i]]))));
    ok(tag + " rien n'est compté", (await p.evaluate(() => JSON.stringify([store.stats, store.carnet, store.profile.petBook]))) === seen);
    // temps écoulé, sans rien toucher : zéro
    await p.evaluate(f => { exitGame(); piloteTry(f); }, fmt); await p.tap("[data-g=start]"); await p.tap('[data-g=diff][data-v="1"]'); await p.waitForTimeout(80);
    await p.evaluate(() => { stopTimer(); chronoTimeout(game); }); ok(tag + " temps écoulé sans jouer = 0", await p.evaluate(() => game.phase === "reveal" && game.score === 0));
    await p.context().close();
  };
  await Promise.all(FMTS.flatMap(f => SIZES.map((s, i) => play(f, s, i === 1))));
  await b.close(); console.log(JSON.stringify({ ok: !bad.length, verifications: n, parts: Object.fromEntries(Object.entries(r.out).map(([k, v]) => [k, Math.round(v * 100) + " %"])), echecs: bad.slice(0, 25) }, null, 1)); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.log(JSON.stringify({ ok: false, erreur: e.message.slice(0, 900) })); process.exit(1); });
