// Pilotes : L'Interrogatoire, Le Grand Tour, À l'échelle. Usage : node tests/pilotes.test.js [adresse de la page]
const { chromium, URL: APP } = require("./lib");
const SIZES = [[375, 667], [390, 844], [320, 568]], FMTS = ["interro", "grandtour", "echelle"];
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
    for (const kind of Object.keys(FORMATS.interro.kinds)) for (const d of [0, 1, 2]) for (let i = 0; i < 40; i++) {
      const q = intCase(kind, d, R), s = intSolve(q);
      ok("interro : suspects tous différents", new Set(q.ids).size === INT_N[d]); ok("interro : réponse nette partout", q.deck.every(c => c.a.every(x => x === true || x === false)));
      { const H = intHand(q, [], []); ok("interro : questions liées au panel", H.filter(k => !q.deck[k].loc).length <= 1, [kind, d, H.map(k => q.deck[k].t)]); ok("interro : suspects de la région", q.ids.every(id => CBY[id].cont === kind)); }
      ok("interro : soluble", s.left === 1 && s.n <= q.maxq, [kind, d, s]); ok("interro : pioche", q.deck.length >= 8 && q.deck.every(c => c.si.length === 2 && c.si.every(Boolean)) && intHand(q, [], []).length === INT_HAND);
    }
    const hz = [], near = [];
    for (const kind of Object.keys(TOUR_CITIES)) for (const k of [5, 6]) for (let i = 0; i < 40; i++) {
      const q = tourMake(kind, k, R, new Set()), all = tourAll(q.v);
      ok("tour : toutes les routes", all.length === (k === 5 ? 120 : 720)); ok("tour : meilleure route à 100 %", tourShare(q, tourLen(q, q.best.o)) === 1); ok("tour : au plus proche = piège", tourNear(q.v) >= q.best.km * TOUR_TRAP);
      ok("tour : la deuxième route perd", tourShare(q, all[2].km) < 1 && q.v[0] === q.v[k + 1]); hz.push(avg(all.map(x => tourShare(q, x.km)))); near.push(tourShare(q, tourNear(q.v)));
    }
    const E = { hasard: [], milieu: [] };
    for (const c of Object.keys(FORMATS.echelle.kinds)) for (const d of [0, 1, 2]) for (let i = 0; i < 40; i++) {
      const id = echPick(c, d, R, new Set()); ok("échelle : pays d’un autre continent", id && echShape(id) && CBY[id].cont !== ECH_MAP[c][3], [c, d, id]);
      for (let t = 0; t < 20; t++) { const lo = -(.12 + .76 * R()) * ECH_W; E.hasard.push(echShare(lo + R() * ECH_W, d)); E.milieu.push(echShare(lo + ECH_W / 2, d)); }
    }
    // surface réellement dessinée = surface du pays, à 1 % près
    const cv = Object.keys(MAP.shapes).filter(id => echShape(id)).map(id => { const a = echShape(id).d.split("M").filter(Boolean).reduce((n, x) => n + echArea(x.replace("Z", "").split("L").map(p => p.split(" ").map(Number))), 0); return Math.abs(a / CBY[id].area - 1); });
    // l'atlas est à la même échelle que le pays posé : la France dessinée sur l'atlas a sa vraie surface
    { const [lo, la] = ECH_MAP.eu, pr = echProj(lo, la), a = echRings(MAP.shapes.FRA.main).reduce((n, r) => n + echArea(r.map(p => pr(p[0], p[1]))), 0); ok("échelle : atlas à l’échelle", Math.abs(a / 551 - 1) < .05, a); }
    ok("échelle : surfaces dessinées exactes", Math.max(...cv) < .02, Math.max(...cv));
    { const ids = new Set(COUNTRIES.map(c => c.id)), bad = INT_FACTS.flatMap(x => (x[5] + " " + x[6]).split(" ")).filter(x => x && !ids.has(x)); ok("interro : codes connus", !bad.length, bad); const two = INT_FACTS.filter(x => x[6] && x[5].split(" ").some(y => x[6].split(" ").includes(y))); ok("interro : oui et discuté séparés", !two.length, two.map(x => x[2])); }
    ok("échelle : score", echShare(0) === 1 && Math.abs(echShare(Math.log(1.1) / 2) - .8) < .001 && Math.abs(echShare(Math.log(.8) / 2) - .6) < .001 && echShare(Math.log(1.5) / 2) === 0);
    for (const k of Object.keys(E)) { out["échelle " + k] = avg(E[k]); ok("échelle : " + k + " sous 24 %", avg(E[k]) < .24, avg(E[k])); }
    out["tour hasard"] = avg(hz); out["tour au plus proche"] = avg(near); ok("tour : hasard sous 17 %", avg(hz) < .17, avg(hz)); ok("tour : au plus proche sous 66 %", avg(near) < .66, avg(near));
    ok("pas en semaine", ["interro", "grandtour", "echelle"].every(f => !CONFIG.formatOrder.includes(f) && FORMATS[f].special));
    { const T = [...Array(120)].map((_, i) => expTrio(addDays("2026-12-20", i * 7))), neuf = t => t.filter(f => ["interro", "grandtour", "echelle"].includes(f)).join();
      ok("dimanches d’avant inchangés", JSON.stringify(T.slice(0, 4)) === JSON.stringify([["carte", "distance", "classement"], ["piste", "standard", "lamise"], ["douanier", "convoi", "lecap"], ["paysmystere", "boussole", "frisev"]]), T.slice(0, 4));
      ok("un nouveau jeu par dimanche", neuf(T[4]) === "interro" && neuf(T[5]) === "grandtour" && neuf(T[6]) === "echelle", T.slice(4, 7)); ok("promesses du 17 janvier", T[4].includes("derive") && T[4].includes("fleuve"));
      ok("jamais deux dimanches de suite", T.every((t, i) => new Set(t).size === 3 && t.every(f => FORMATS[f]) && (!i || !t.some(f => T[i - 1].includes(f)))), T.findIndex((t, i) => i && t.some(f => T[i - 1].includes(f)))); }
    // même partie pour tout le groupe : une graine, un résultat
    const J = (f, a) => JSON.stringify(f(...a, rng("graine"))); ok("même partie pour tous", J(intCase, ["eu", 1]) === J(intCase, ["eu", 1]) && JSON.stringify(tourMake("europe", 5, rng("g"), new Set())) === JSON.stringify(tourMake("europe", 5, rng("g"), new Set())));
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
        if (fmt === "interro") {
          await p.tap("[data-g=intask]");
          if (h >= 667) { const cut = await p.evaluate(() => { const b = document.querySelector(".ibar").getBoundingClientRect().top; return [...document.querySelectorAll(".iq")].filter(e => e.getBoundingClientRect().bottom > b + 1).map(e => e.textContent + " // " + document.querySelector(".ilog").textContent); }); ok("questions visibles après une réponse " + tag + " " + d, !cut.length, cut); }
          await p.evaluate(() => scrollTo(0, 0)); const two = await p.locator("[data-g=intask]").count() > 0; if (two) await p.tap("[data-g=intask] >> nth=-1");
          ok(tag + " questions comptées", await p.evaluate(() => new Set([...game.st.hand, ...game.st.asked]).size === game.st.hand.length + game.st.asked.length && intPoss(game.qs[0], game.st.asked).includes(game.qs[0].cul)));
          const cul = await p.evaluate(() => game.qs[0].cul), N = await p.evaluate(() => game.qs[0].ids.length), wrong = (cul + 1) % N, sus = i => `[data-g=intsus][data-v="${i}"]`;
          if (good) { for (let i = 0; i < N; i++) if (i !== cul) await p.tap(sus(i)); await p.tap("[data-g=intacc]"); }
          else { await p.tap("[data-g=intacc]"); await p.tap(sus(wrong)); await p.tap("[data-g=intacc]"); ok(tag + " seconde chance", await p.evaluate(() => game.phase === "q" && game.st.tries === 1)); await p.tap("[data-g=intacc]"); await p.tap(sus(cul)); await p.tap("[data-g=intacc]"); }
          ok(tag + " points", await p.evaluate(g => game.answer.base === (g ? 300 : 120), good), await p.evaluate(() => game.answer.base));
        } else if (fmt === "grandtour") {
          const o = await p.evaluate(() => game.qs[game.qi].best.o); await p.tap(`[data-g=tstep][data-v="${o[1]}"]`); await p.tap(`[data-g=tstep][data-v="${o[1]}"]`); // posée puis retirée
          const worst = await p.evaluate(() => tourAll(game.qs[game.qi].v).pop().o); ok(tag + " deux voyages", qn === 2); for (const i of good ? o : worst) await p.tap(`[data-g=tstep][data-v="${i}"]`); await p.tap("[data-g=tok]");
          ok(tag + " points", await p.evaluate(g => (g ? game.answer.base === 150 : game.answer.base === 0), good));
        } else {
          const bb = await p.locator("#echwrap").boundingBox(), x = bb.x + bb.width / 2, y = bb.y + bb.height / 2, u0 = await p.evaluate(() => game.st.u);
          await p.mouse.move(x + 40, y); await p.mouse.down(); await p.mouse.move(x + 60, y, { steps: 3 }); await p.mouse.up(); const u1 = await p.evaluate(() => game.st.u); ok(tag + " glisser déplace sans changer la taille", u1 === u0 && (await p.evaluate(() => game.st.x)) > 0 && await p.evaluate(() => document.getElementById("echok").disabled));
          await p.tap('[data-g=echs][data-v="1"]'); ok(tag + " bouton +", (await p.evaluate(() => game.st.u)) > u1);
          if (good) await p.evaluate(() => { const q = game.qs[game.qi], e = document.getElementById("echr"); e.value = Math.round(-q.lo / ECH_W * 800); e.dispatchEvent(new Event("input", { bubbles: true })); });
          await p.tap("[data-g=echok]"); if (good) ok(tag + " points", await p.evaluate(() => game.answer.base === 100), await p.evaluate(() => game.answer.base));
        }
        ok(tag + " correction", await p.evaluate(() => game.phase === "reveal" && !/undefined|NaN|\bnull\b|de le |de les /.test(document.querySelector(".gwrap").textContent) && document.documentElement.scrollWidth <= innerWidth), await p.evaluate(() => document.querySelector(".gwrap").textContent.slice(0, 200)));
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
