// Cinématique d'évolution (pV_cine.js) : partie qui fait évoluer, bouton, déroulé réel, étapes, passer, chapitre, animations réduites, petits écrans.
// Usage : node tests/cine.test.js [adresse de la page, servie en http avec le dossier veilleurs]
const { chromium, URL: APP } = require("./lib");
(async () => {
  const url = process.argv[2] || APP, b = await chromium.launch({}), out = {}, bad = [], errs = [];
  const ok = (n, v, i) => { out[n] = !!v; if (!v) bad.push(n + (i !== undefined ? " : " + JSON.stringify(i) : "")); };
  const page = async o => { const p = await (await b.newContext({ viewport: { width: 360, height: 740 }, serviceWorkers: "block", ...o })).newPage(); p.on("pageerror", e => errs.push(e.message)); await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); return p; };
  const prof = (p, sp, st, g, x = "") => p.evaluate(([sp, st, g, x]) => { try { stopTimer(); } catch (e) {} game = null;
    store.profile = { name: "Alex", group: "Les Amis", code: "ABCD12", created: addDays(today(), -40), pet: { species: sp, stage: st, shiny: x || "normal", bg: "type" }, petBook: { [sp]: { games: g, days: [], lu: [0] } }, petBookV: 1, tuto: { done: true, seen: { carnet: 1 } }, seen: [], kept: [], newsSeen: NEWS[0].id, revealSeen: { local: today() } };
    store.learned = []; store.plays = {}; ui.sheet = null; ui.evo = null; ui.evoQueue = []; store.profile.seen = unlockedIds(progress()); save(); go("group"); ui.tab = "today"; render(); }, [sp, st, g, x]);
  await Promise.all([
    (async () => { // vraie fin de partie, vrai temps, vrais boutons
      const p = await page(); await p.goto(url); await prof(p, "renard", "1", 7);
      await p.evaluate(() => { startGame(true, "nature"); store.learned = [{ t: "Capitale du Canada", f: "Ottawa", d: today() }, { q: "?", a: "Vrai", t: "Une phrase bien trop longue pour l'écran", o: ["Vrai", "Faux"], d: today() }, { t: "Le Danube", f: "Un fleuve", d: today() }]; finishTry(); game.phase = "end"; renderGame(); });
      ok("le score d'abord : rien ne s'ouvre seul", !(await p.$(".cine")));
      await p.waitForFunction(() => ui.evo && ui.evo.kind === "stage", null, { timeout: 8000 }); await p.waitForTimeout(50); ok("cinématique ouverte toute seule", await p.$(".cine"));
      ok("souvenirs : les courts seulement", (await p.evaluate(() => ui.evo.mots.join("|"))) === "Ottawa|Le Danube", await p.evaluate(() => ui.evo.mots));
      await p.waitForFunction(() => ui.evo.ready); const t0 = Date.now(); await p.waitForSelector(".cend:not([hidden])", { timeout: 25000 }); const ms = Date.now() - t0; ok("durée du stade 2 : 11 à 16 s", ms > 11000 && ms < 16000, ms);
      ok("nom et chapitre", /Braisille devient\s*Flamérou/.test(await p.textContent(".cend")) && /chapitre 2/.test(await p.textContent(".cbtn")));
      await p.click('[data-act="cinechap"]'); ok("chapitre ouvert, partie fermée", await p.evaluate(() => !game && ui.sheet === "histoire" && ui.chap === 1 && !ui.evo));
    })(),
    (async () => { // avancer, passer, revoir, réaffichage en cours
      const p = await page(); await p.goto(url); await prof(p, "koala", "3", 31); await p.evaluate(() => { go("pet"); render(); });
      await p.click('.scns li:nth-child(3) button'); await p.waitForFunction(() => ui.evo.ready); ok("sans souvenirs : nombre de parties", (await p.evaluate(() => ui.evo.mots.join("|"))) === "31 parties ensemble");
      let n = 0; while (!(await p.$(".cend:not([hidden])")) && n < 12) { await p.mouse.click(180, 300); await p.waitForTimeout(120); n++; } ok("quelques touchers mènent à la fin", n >= 3 && n <= 6, n);
      await p.click('[data-act="evoclose"]'); ok("retour à la fiche", await p.evaluate(() => !ui.evo && ui.view === "pet"));
      await p.click('.scns li:nth-child(3) button'); await p.waitForFunction(() => ui.evo.t > .8); const a = await p.evaluate(() => { const t = ui.evo.t; render(); return t; }); await p.waitForTimeout(250); const c = await p.evaluate(() => ui.evo.t); ok("un réaffichage ne recommence pas", c > a && c < a + 1.5, [a, c]);
      await p.keyboard.press("Tab"); await p.click('[data-act="cineskip"]'); await p.waitForSelector(".cend:not([hidden])"); ok("passer mène au résultat", true); await p.keyboard.press("Escape"); ok("Échap ferme", await p.evaluate(() => !ui.evo));
      await prof(p, "renard", "2", 9, "shiny"); await p.evaluate(() => { openEvo(store.profile.pet, 1, 2); render(); }); await p.waitForFunction(() => ui.evo.ready); ok("chromatique : la même cinématique, dans ses couleurs", await p.evaluate(() => !!document.querySelector(".cine") && dCh === "renard" && /chroma\/renard-1/.test(dImg("renard-1").src) && /veilleurs\/lapin-1/.test(dImg("lapin-1").src)));
      const R = await p.evaluate(() => { const bad = []; let n = 0; for (const sp in SPECIES) for (const to of [2, 3]) { const D = (EVOS[sp] || {})[to]; if (!D ) { bad.push(sp + " " + to + " absente"); continue; } n++;
          const f = D.im.split(" ").filter(x => !document.createElement("canvas") || !ILLUS[/^\d/.test(x) ? sp + "-" + x : x] && !ILLUS[(/^\d/.test(x) ? sp + "-" + x : x).replace(/-(surprise|malin|joie|dodo|boude|triste)$/, "")]); if (f.length) bad.push(sp + " " + to + " dessin inconnu " + f);
          if (!(D.pas[0] < D.pas[1] && D.pas[1] < D.choc && D.choc < D.nom && D.fixe < D.nom && D.nom <= 17)) bad.push(sp + " " + to + " temps"); D.dit.forEach(([t, x], i) => { const fin = D.dit[i + 1] ? D.dit[i + 1][0] : D.nom; if (fin - t < Math.max(.85, x.length / 24)) bad.push(`${sp} ${to} « ${x} » ${(fin - t).toFixed(2)} s`); }); if (to === 3 && D.nom <= EVOS[sp][2].nom) bad.push(sp + " 3 pas plus ample que 2"); }
        return [n, bad]; }); ok("48 scènes, temps de lecture, dessins connus", R[0] === 48 && !R[1].length, R);
    })(),
    (async () => { const p = await page({ reducedMotion: "reduce" }); await p.goto(url); await prof(p, "luciole", "3", 31); await p.evaluate(() => { openEvo(store.profile.pet, 2, 3); render(); }); const v = new Set(), t0 = Date.now(); while (!(await p.$(".cend:not([hidden])")) && Date.now() - t0 < 12000) { v.add(await p.evaluate(() => ui.evo.ready ? ui.evo.t : "x")); await p.waitForTimeout(150); } v.delete("x"); v.delete(0); ok("animations réduites : images fixes", v.size === 2 && await p.$(".cend:not([hidden])"), [...v]); })(),
    ...[[320, 568], [360, 640], [430, 932], [740, 360]].map(async ([width, height]) => { const p = await page({ viewport: { width, height }, reducedMotion: "reduce" }); await p.goto(url);
      for (const sp of await p.evaluate(() => Object.keys(EVOS))) for (const n of [2, 3]) { await prof(p, sp, String(n), n === 2 ? 9 : 31); await p.evaluate(n => { openEvo(store.profile.pet, n - 1, n); render(); cineSkip(ui.evo); }, n); await p.waitForSelector(".cend:not([hidden])"); await p.waitForTimeout(60);
        const r = await p.evaluate(() => { const B = [...document.querySelectorAll(".cbtn .btn")].map(b => b.getBoundingClientRect()), t = document.querySelector(".cend small").getBoundingClientRect(); return [Math.round(Math.max(...B.map(b => b.bottom))), Math.round(Math.min(...B.map(b => b.height))), document.documentElement.scrollWidth, Math.round(t.top)]; }); ok(`${width}×${height} ${sp} ${n}`, r[0] <= height - 4 && r[1] >= 44 && r[2] <= width, r); } })
  ]);
  if (errs.length) bad.push("erreurs : " + errs.join(" | ")); console.log(JSON.stringify({ ok: !bad.length, n: Object.keys(out).length, bad }, null, 1)); await b.close(); process.exit(bad.length ? 1 : 0);
})();
