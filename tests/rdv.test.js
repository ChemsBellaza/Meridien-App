// Quand un familier vient (pV_rdv.js) : départ, scène automatique après le score, plusieurs de suite, collection, revoir, reprise des anciens joueurs, synchronisation.
// Usage : node tests/rdv.test.js [adresse de la page, servie en http avec le dossier veilleurs]
const { chromium, URL: APP } = require("./lib");
(async () => {
  const url = process.argv[2] || APP, b = await chromium.launch({}), bad = [], errs = []; let n = 0;
  const ok = (nom, v, i) => { n++; if (!v) bad.push(nom + (i !== undefined ? " : " + JSON.stringify(i) : "")); };
  const page = async (o = {}) => { const p = await (await b.newContext({ viewport: { width: 360, height: 740 }, serviceWorkers: "block", ...o })).newPage(); p.on("pageerror", e => errs.push(e.message)); await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); await p.goto(url); await p.waitForTimeout(250); return p; };
  const prof = (p, x) => p.evaluate(x => { try { stopTimer(); } catch (e) {} game = null; ui.evo = null; ui.evoQueue = []; ui.sheet = null;
    store.profile = { name: "Alex", group: "Les Amis", code: "ABCD12", created: addDays(today(), -40), pet: { species: "loutre", stage: "2", shiny: "normal", bg: "type" }, petBook: { loutre: { games: 14, days: [], lu: [0, 1] } }, petBookV: 1, tuto: { done: true, seen: { carnet: 1 } }, newsSeen: NEWS[0].id, revealSeen: { local: today() }, kept: ["stage:2@loutre"], ...x };
    store.stats.fmts = { quiz: 14 }; store.learned = []; store.plays = {}; store.profile.seen = [...new Set([...(store.profile.seen || []), ...unlockedIds(progress())])]; save(); go("group"); render(); }, x);
  const partie = p => p.evaluate(() => { ui.evo = null; startGame(true, "lamise"); chooseDiff(0); game.phase = "end"; game.roundPts = [50, 50, 50]; finishTry(); renderGame(); });
  const auto = p => p.waitForFunction(() => ui.evo && ui.evo.kind === "species" && ui.evo.ready, null, { timeout: 8000 }), rien = async p => { await p.waitForTimeout(3000); return p.evaluate(() => !ui.evo); }, etat = p => p.evaluate(() => ({ e: ui.evo && ui.evo.species, vu: Object.keys(store.profile.petBook).filter(k => store.profile.petBook[k].vu).sort(), pet: store.profile.pet.species, f: rencFile() }));
  const fin = async p => { await p.click('[data-act="cineskip"]'); await p.waitForSelector(".cend:not([hidden])"); };
  await Promise.all([
    (async () => { // familier du départ, vraie inscription
      const p = await page(); await p.evaluate(() => { ui.onbStep = "pet"; ui.draftPet = "loutre"; render(); });
      await p.click('[data-act="onbnext"]'); ok("départ : sa scène d’abord", (await p.evaluate(() => ui.evo && ui.evo.species)) === "loutre");
      await p.waitForFunction(() => ui.evo.ready); await fin(p); ok("un seul bouton", (await p.$$(".cbtn .btn")).length === 1 && /Partir avec Ondelou/.test(await p.textContent(".cbtn")), await p.textContent(".cbtn"));
      await p.click('[data-act="rencpart"]'); ok("puis l’inscription", await p.$("#onbForm") && !(await p.$(".cine")));
      await p.click('[data-act="onbback"]'); await p.click('[data-act="onbnext"]'); ok("pas deux fois la même", await p.$("#onbForm") && !(await p.$(".cine")));
      await p.click('[data-act="onbback"]'); await p.click('[data-v="lapin"]'); await p.click('[data-act="onbnext"]'); await p.waitForFunction(() => ui.evo && ui.evo.ready); await fin(p); await p.keyboard.press("Escape"); await p.waitForTimeout(400); ok("un autre choix a sa scène, Échap continue", await p.$("#onbForm") && await p.evaluate(() => !ui.evo && ui.draftPet === "lapin"));
      // profil existant sans familier
      await prof(p, {}); await p.evaluate(() => { store.profile.pet = null; ui.draftPet = "ours"; render(); }); await p.click('[data-act="pickpet-ok"]'); await p.waitForFunction(() => ui.evo && ui.evo.ready); await fin(p); await p.click('[data-act="rencpart"]'); ok("profil sans familier : choix gardé", await p.evaluate(() => store.profile.pet.species === "ours" && store.profile.rencV === 1 && !ui.evo));
    })(),
    (async () => { // après le score
      const p = await page(); await prof(p, { attente: ["species:panda", "species:tigre"], kept: ["stage:2@loutre", "species:panda", "species:tigre"] });
      ok("rien à l’ouverture de l’appli", await rien(p)); await partie(p); ok("score d’abord, sans bouton", !(await p.$(".cine")) && !/t’attend/.test(await p.textContent("#app")));
      ok("aucun nom avant la rencontre", !/Pandoux|Ombrigre/.test(await p.textContent("#app")));
      await auto(p); let r = await etat(p); const a = r.e; ok("la scène part toute seule, l’autre suit", r.f.length === 2 && await p.evaluate(() => ui.evoQueue.length === 1) && await p.$('[data-act="evoskipall"]'), r);
      await fin(p); await p.click('.cbtn [data-act="evoclose"]'); await auto(p); r = await etat(p); const c = r.e; ok("la deuxième enchaîne", c !== a && r.vu.includes(a) && r.pet === "loutre", r);
      await p.evaluate(() => { ui.evo = null; ui.evoQueue = []; renderGame(); }); ok("scène coupée : toujours à rencontrer", (await etat(p)).f.join() === c);
      const fiche = () => p.evaluate(() => { game = null; ui.ft = "col"; ui.fchro = false; go("pet"); });
      await fiche(); ok("collection : silhouette « Nouveau »", /Nouveau/.test(await p.textContent(`[data-act="equip"][data-v="species|${c}"]`))); ok("elle ne part pas toute seule hors d’un score", await rien(p));
      await partie(p); await p.evaluate(() => exitGame()); await auto(p); ok("score suivant : elle revient, même si l’écran est quitté", (await etat(p)).e === c && await p.$(".cine"));
      await p.evaluate(() => { ui.evo = null; }); await partie(p); await p.evaluate(() => { exitGame(); startGame(true, "quiz"); chooseDiff(0); stopTimer(); }); ok("jamais pendant une partie", await rien(p));
      await partie(p); await p.evaluate(() => { ui.confirm = { title: "x", text: "y", ok: "z" }; }); ok("jamais par-dessus une fenêtre", await rien(p)); await p.evaluate(() => { ui.confirm = null; }); await auto(p); ok("puis dès qu’elle se ferme", true); await p.evaluate(() => { ui.evo = null; });
      await fiche(); await p.click(`[data-act="equip"][data-v="species|${c}"]`); ok("la toucher ouvre sa scène", (await etat(p)).e === c); await fin(p); await p.click('[data-act="rencjouer"]'); r = await etat(p); ok("jouer avec lui", r.pet === c && !r.f.length && !r.e, r);
      await partie(p); ok("déjà rencontré : plus jamais tout seul", await rien(p)); await fiche();
      await p.click(`[data-act="equip"][data-v="species|${a}"]`); r = await etat(p); ok("déjà connu : changement direct", r.pet === a && !r.e, r);
      await p.click('[data-act="ftab"][data-v="che"]'); await p.click('[data-act="scene"][data-v$="|r"]'); await p.waitForFunction(() => ui.evo && ui.evo.ready); await fin(p); await p.click('[data-act="cinereplay"]'); await p.waitForFunction(() => ui.evo && ui.evo.revoir && ui.evo.ready); await fin(p); await p.screenshot({ path: "rdv-revoir.png" }); await p.click('.cbtn [data-act="evoclose"]'); r = await etat(p); ok("revoir depuis la fiche, rien ne change", r.pet === a && !r.e, r);
      await p.screenshot({ path: "rdv-fiche.png", fullPage: true });
    })(),
    (async () => { // anciens joueurs, synchronisation, évolution et changement dans la même partie
      const p = await page(); await prof(p, { seen: ["species:panda", "species:lion", "species:colibri"], kept: ["stage:2@loutre", "species:panda", "species:lion", "species:colibri"] }); let r = await etat(p); ok("déjà annoncés : aucune rencontre en retard", !r.f.length && r.vu.includes("panda"), r); await partie(p); ok("rien pour un ancien", await rien(p));
      ok("synchronisation", await p.evaluate(() => { const B = petBookFull(), P = store.profile; P.petBook = { loutre: { games: 14, days: [] } }; P.rencV = 0; petBookMerge(B); return P.rencV === 1 && P.petBook.panda.vu === 1 && P.petBook.lion.vu === 1; }));
      await prof(p, { attente: ["species:panda"], kept: ["species:panda"], pet: { species: "renard", stage: "1", shiny: "normal", bg: "type" }, petBook: { renard: { games: 7, days: [], lu: [0] } } }); await partie(p); await p.waitForFunction(() => ui.evo, null, { timeout: 8000 }); r = await p.evaluate(() => [ui.evo.species, ui.evo.kind, ui.evo.to, store.profile.petBook.renard.stage || store.profile.pet.stage, ui.evoQueue.map(e => e.species).join()]); ok("évolution d’abord, rencontre ensuite", r[0] === "renard" && r[1] === "stage" && r[2] === 2 && r[3] === "2" && r[4] === "panda", r);
      await p.waitForFunction(() => ui.evo.ready); await fin(p); await p.click('.cbtn [data-act="evoclose"]'); await auto(p); await fin(p); await p.click('[data-act="rencjouer"]'); r = await p.evaluate(() => [store.profile.pet.species, store.profile.petBook.renard.stage, store.profile.petBook.renard.sc.join()]); ok("l’évolution reste celle du renard", /Braisille évolue en Flamérou/.test(await p.textContent("#app")) && r.join() === "panda,2,2", r);
      // « Tout passer » : aucun ne revient
      await prof(p, { attente: ["species:panda", "species:tigre", "species:lion"], kept: ["species:panda", "species:tigre", "species:lion"] }); await partie(p); await auto(p); await p.click('[data-act="evoskipall"]'); r = await p.evaluate(() => [rencFile(), !!ui.evo, ["panda", "tigre", "lion"].every(k => speciesOpen(k, progress()))]); ok("tout passer : tous gardés et connus", !r[0].length && !r[1] && r[2], r);
    })()
  ]);
  if (errs.length) bad.push("erreurs : " + errs.join(" | ")); console.log(JSON.stringify({ ok: !bad.length, n, bad }, null, 1)); await b.close(); process.exit(bad.length ? 1 : 0);
})();
