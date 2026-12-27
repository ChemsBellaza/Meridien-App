// Quand un familier vient (pV_rdv.js) : départ, bouton après le score, une par jour, collection, revoir, reprise des anciens joueurs, synchronisation.
// Usage : node tests/rdv.test.js [adresse de la page, servie en http avec le dossier veilleurs]
const { chromium, URL: APP } = require("./lib");
(async () => {
  const url = process.argv[2] || APP, b = await chromium.launch({}), bad = [], errs = []; let n = 0;
  const ok = (nom, v, i) => { n++; if (!v) bad.push(nom + (i !== undefined ? " : " + JSON.stringify(i) : "")); };
  const page = async (o = {}) => { const p = await (await b.newContext({ viewport: { width: 360, height: 740 }, serviceWorkers: "block", ...o })).newPage(); p.on("pageerror", e => errs.push(e.message)); await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); await p.goto(url); await p.waitForTimeout(250); return p; };
  const prof = (p, x) => p.evaluate(x => { try { stopTimer(); } catch (e) {} game = null; ui.evo = null; ui.evoQueue = []; ui.sheet = null;
    store.profile = { name: "Alex", group: "Les Amis", code: "ABCD12", created: addDays(today(), -40), debloc: 1, pet: { species: "loutre", stage: "2", shiny: "normal", bg: "type" }, petBook: { loutre: { games: 14, days: [], lu: [0, 1] } }, petBookV: 1, tuto: { done: true, seen: { carnet: 1 } }, newsSeen: NEWS[0].id, revealSeen: { local: today() }, kept: ["stage:2@loutre"], ...x };
    store.stats.fmts = { quiz: 14 }; store.learned = []; store.plays = {}; store.profile.seen = [...new Set([...(store.profile.seen || []), ...unlockedIds(progress())])]; save(); go("group"); render(); }, x);
  const partie = p => p.evaluate(() => { ui.evo = null; startGame(true, "lamise"); chooseDiff(0); game.phase = "end"; game.roundPts = [50, 50, 50]; finishTry(); renderGame(); });
  const bouton = p => p.$('[data-g="renc"]'), etat = p => p.evaluate(() => ({ e: ui.evo && ui.evo.species, vu: Object.keys(store.profile.petBook).filter(k => store.profile.petBook[k].vu).sort(), j: store.profile.rencJour || "", pet: store.profile.pet.species, f: rencFile() }));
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
      ok("rien ne s’ouvre seul", !(await p.$(".cine"))); await partie(p); ok("score d’abord, bouton « Quelqu’un t’attend »", !(await p.$(".cine")) && /Quelqu’un t’attend/.test(await (await bouton(p)).textContent()));
      const tx = await p.textContent("#app"); ok("aucun nom avant la rencontre", !/Pandoux|Ombrigre/.test(tx));
      const h = await (await bouton(p)).boundingBox(); ok("bouton d’au moins 44 px", h.height >= 44, h);
      await p.click('[data-g="renc"]'); await p.waitForFunction(() => ui.evo.ready); const a = (await etat(p)).e;
      await p.evaluate(() => { ui.evo = null; renderGame(); }); ok("scène interrompue : reproposée", await bouton(p)); await p.click('[data-g="renc"]'); await fin(p); await p.click('.cbtn [data-act="evoclose"]');
      let r = await etat(p); ok("gardé, connu, jour noté", r.pet === "loutre" && r.vu.includes(a) && r.j && r.f.length === 1 && !r.f.includes(a), r); ok("une par jour : plus de bouton", !(await bouton(p)));
      await partie(p); ok("rejouer le même jour : pas de bouton", !(await bouton(p)));
      const fiche = () => p.evaluate(() => { game = null; ui.perso = true; ui.petTab = "species"; go("pet"); render(); });
      await fiche(); const c = r.f[0]; ok("collection : silhouette « Quelqu’un t’attend »", /Quelqu’un t’attend/.test(await p.textContent(`[data-act="equip"][data-v="species|${c}"]`)));
      await p.evaluate(() => { store.profile.rencJour = addDays(today(), -1); }); await partie(p); ok("le lendemain : l’autre", await bouton(p));
      await fiche(); await p.click(`[data-act="equip"][data-v="species|${c}"]`); ok("la toucher ouvre sa scène", (await etat(p)).e === c); await fin(p); await p.click('[data-act="rencjouer"]'); r = await etat(p); ok("jouer avec lui", r.pet === c && !r.f.length && !r.e, r);
      await p.click(`[data-act="equip"][data-v="species|${a}"]`); r = await etat(p); ok("déjà connu : changement direct", r.pet === a && !r.e, r);
      await p.click('[data-act="rencrevoir"]'); await p.waitForFunction(() => ui.evo && ui.evo.ready); await fin(p); await p.click('[data-act="cinereplay"]'); await p.waitForFunction(() => ui.evo && ui.evo.revoir && ui.evo.ready); await fin(p); await p.screenshot({ path: "rdv-revoir.png" }); await p.click('.cbtn [data-act="evoclose"]'); r = await etat(p); ok("revoir depuis la fiche, rien ne change", r.pet === a && !r.e, r);
      await p.screenshot({ path: "rdv-fiche.png", fullPage: true });
    })(),
    (async () => { // anciens joueurs, synchronisation, évolution et changement dans la même partie
      const p = await page(); await prof(p, { seen: ["species:panda", "species:lion", "species:colibri"], kept: ["stage:2@loutre", "species:panda", "species:lion", "species:colibri"] }); let r = await etat(p); ok("déjà annoncés : aucune rencontre en retard", !r.f.length && r.vu.includes("panda"), r); await partie(p); ok("pas de bouton pour un ancien", !(await bouton(p)));
      ok("synchronisation", await p.evaluate(() => { const B = petBookFull(), P = store.profile; P.petBook = { loutre: { games: 14, days: [] } }; P.rencV = 0; petBookMerge(B); return P.rencV === 1 && P.petBook.panda.vu === 1 && P.petBook.lion.vu === 1; }));
      await prof(p, { attente: ["species:panda"], kept: ["species:panda"], pet: { species: "renard", stage: "1", shiny: "normal", bg: "type" }, petBook: { renard: { games: 7, days: [], lu: [0] } } }); await partie(p); ok("évolution et rencontre : deux boutons", await bouton(p) && await p.$('[data-g="unlockfx"]'));
      await p.screenshot({ path: "rdv-score.png", fullPage: true });
      await p.click('[data-g="renc"]'); await p.waitForFunction(() => ui.evo.ready); await fin(p); await p.click('[data-act="rencjouer"]'); ok("l’évolution reste celle du renard", /Braisille évolue en Flamérou/.test(await p.textContent("#app"))); await p.click('[data-g="unlockfx"]'); r = await p.evaluate(() => [ui.evo.species, ui.evo.to, store.profile.petBook.renard.stage, !!document.querySelector('[data-act="cinechap"]')]); ok("et se joue après le changement", r[0] === "renard" && r[1] === 2 && r[2] === "2" && !r[3], r);
    })()
  ]);
  if (errs.length) bad.push("erreurs : " + errs.join(" | ")); console.log(JSON.stringify({ ok: !bad.length, n, bad }, null, 1)); await b.close(); process.exit(bad.length ? 1 : 0);
})();
