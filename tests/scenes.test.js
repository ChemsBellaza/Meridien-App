// Une seule règle pour rencontres, évolutions et couleurs (pV_rdv.js) : départ automatique, une seule fois, état gardé quoi qu'il arrive.
// Usage : node tests/scenes.test.js [adresse de la page, servie en http avec le dossier veilleurs]
const { chromium, URL: APP } = require("./lib");
(async () => {
  const url = process.argv[2] || APP, b = await chromium.launch({}), bad = [], errs = []; let n = 0;
  const ok = (nom, v, i) => { n++; if (!v) bad.push(nom + (i !== undefined ? " : " + JSON.stringify(i) : "")); };
  const page = async () => { const p = await (await b.newContext({ viewport: { width: 375, height: 667 }, serviceWorkers: "block", reducedMotion: "reduce" })).newPage(); p.on("pageerror", e => errs.push(e.message)); await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); await p.goto(url); await p.waitForTimeout(250); return p; };
  // renard à g parties, série de `j` jours avant aujourd'hui
  const prof = (p, g, j, x = {}) => p.evaluate(([g, j, x]) => { clearTimeout(sceneMin); try { stopTimer(); } catch (e) {} game = null; ui.evo = null; ui.evoQueue = []; ui.sheet = null;
    store.profile = { name: "Alex", group: "Les Amis", code: "ABCD12", created: addDays(today(), -40), debloc: 1, pet: { species: "renard", stage: "1", shiny: "normal", bg: "type" }, petBook: { renard: { games: g, days: Array.from({ length: j }, (_, i) => addDays(today(), i - j)), lu: [0] } }, petBookV: 1, tuto: { done: true, seen: { carnet: 1 } }, newsSeen: NEWS[0].id, revealSeen: { local: today() }, kept: [], ...x };
    store.stats.fmts = { quiz: g }; store.learned = []; store.plays = {}; store.profile.seen = unlockedIds(progress()).filter(x => !x.startsWith("shiny")); save(); go("group"); render(); }, [g, j, x]);
  const partie = p => p.evaluate(() => { ui.evo = null; startGame(true, "lamise"); chooseDiff(0); game.phase = "end"; game.roundPts = [50, 50, 50]; finishTry(); renderGame(); });
  const scene = (p, k) => p.waitForFunction(k => ui.evo && (ui.evo.kind || "stage") === k, k, { timeout: 9000 }), rien = async p => { await p.waitForTimeout(3100); return p.evaluate(() => !ui.evo); };
  const etat = p => p.evaluate(() => ({ st: store.profile.pet.stage, sh: store.profile.pet.shiny, sc: (store.profile.petBook.renard.sc || []).join(), d: evoDues("renard").join(), dit: petSVG ? store.profile.pet.species : "" }));
  const ferme = async p => { await p.evaluate(() => { if (cineOn(ui.evo)) cineSkip(ui.evo); }); await p.waitForTimeout(150); await p.click('.confirm .btn[data-act="evoclose"]'); };
  await Promise.all([
    (async () => { // évolution : une fois, coupée, redémarrée
      const p = await page(); await prof(p, 7, 0); await partie(p); let r = await etat(p); ok("stade enregistré avant la scène", r.st === "2" && r.d === "2", r);
      const t = await p.textContent("#app"); ok("le score ne dévoile rien, sans bouton", /Braisille change…/.test(t) && !/Flamérou|Découvrir (son|ses)/.test(t), t.replace(/\s+/g, ' ').match(/.{0,50}(Flamérou|Découvrir (son|ses)).{0,30}/g)); await scene(p, "stage");
      await p.reload(); await p.waitForTimeout(400); r = await etat(p); ok("appli fermée en pleine scène : stade gardé, scène due", r.st === "2" && r.d === "2", r); ok("rien à l’ouverture", await rien(p));
      await partie(p); await scene(p, "stage"); ok("elle revient après le score suivant", true); await ferme(p); r = await etat(p); ok("vue", r.sc === "2" && !r.d, r); ok("l’écran montre la nouvelle forme", /Flamérou/.test(await p.textContent(".react")));
      await partie(p); ok("jamais deux fois", await rien(p)); await p.reload(); await p.waitForTimeout(300); await partie(p); ok("jamais deux fois après redémarrage", await rien(p));
      // écrire un message : la scène attend
      await prof(p, 29, 0, { pet: { species: "renard", stage: "2", shiny: "normal", bg: "type" }, kept: ["stage:2@renard"] }); await partie(p); await p.evaluate(() => { exitGame(); const i = document.createElement("input"); i.id = "essai"; document.body.append(i); i.focus(); }); ok("pas pendant qu’on écrit", await rien(p)); await p.evaluate(() => document.getElementById("essai").remove()); await scene(p, "stage"); ok("stade 3", await p.evaluate(() => ui.evo.to === 3 && ui.evoQueue.length === 0));
    })(),
    (async () => { // couleurs chromatiques
      const p = await page(); await prof(p, 2, 4); await partie(p); let r = await etat(p); ok("couleurs portées dès qu’elles sont gagnées", r.sh === "shiny" && r.d === "c", r); ok("annonce sans dévoiler", /Les couleurs de Braisille changent…/.test(await p.textContent("#app")));
      await scene(p, "shiny"); await ferme(p); r = await etat(p); ok("couleurs vues", r.sc === "c" && !r.d, r); await partie(p); ok("une seule fois", await rien(p));
      await p.evaluate(() => { game = null; store.profile.pet.shiny = "normal"; save(); }); await partie(p); r = await etat(p); ok("le retour aux couleurs normales est respecté", r.sh === "normal" && await rien(p), r);
      // évolution, couleurs et rencontre dans la même partie
      await prof(p, 7, 4, { attente: ["species:panda"], kept: ["species:panda"] }); await p.evaluate(() => { store.profile.seen = store.profile.seen.filter(x => x !== "species:panda"); delete petXPOf("panda").vu; }); await partie(p); await scene(p, "stage"); ok("ordre : évolution, couleurs, rencontre", await p.evaluate(() => ui.evo.shiny === "normal" && ui.evoQueue.map(e => e.kind + e.stage).join() === "shiny2,species1"), await p.evaluate(() => ui.evoQueue)); await ferme(p); await scene(p, "shiny"); await ferme(p); await scene(p, "species"); await p.evaluate(() => { ui.evo = null; });
      await prof(p, 7, 4); await partie(p); await scene(p, "stage"); await p.click('[data-act="evoskipall"]'); r = await etat(p); ok("tout passer : tout gardé, tout vu", r.st === "2" && r.sh === "shiny" && !r.d && await p.evaluate(() => !ui.evo), r);
    })(),
    (async () => { // plusieurs appareils, compte pas encore lu
      const p = await page(); await prof(p, 7, 0); await partie(p); await p.evaluate(() => { clearTimeout(sceneMin); }); 
      ok("vue sur un autre appareil : pas rejouée ici", await p.evaluate(() => { petBookMerge({ renard: { games: 8, days: [], sc: ["2", "zz"] } }); return !evoDues("renard").length && store.profile.petBook.renard.sc.join() === "2"; }));
      ok("le carnet envoyé porte les scènes vues", await p.evaluate(() => petBookFull().renard.sc.join() === "2"));
      await prof(p, 7, 0); const r = await p.evaluate(() => { delete store.profile.rencV; const v = rencSeed; let d; rencSeed = () => {}; try { startGame(true, "lamise"); chooseDiff(0); game.phase = "end"; game.roundPts = [50, 50, 50]; finishTry(); } finally { rencSeed = v; } d = store.profile.scNeuf; rencSeed(); return { d, dues: evoDues("renard"), reste: "scNeuf" in store.profile }; });
      ok("évolution gagnée avant la lecture du compte : scène gardée", r.d.includes("stage:2@renard") && r.dues.join() === "2" && !r.reste, r);
      await prof(p, 45, 0, { pet: { species: "renard", stage: "3", shiny: "shiny", bg: "type" }, kept: ["stage:2@renard", "stage:3@renard", "shiny:shiny@renard"], petBook: { renard: { games: 45, days: [] }, ours: { games: 13, days: [], stage: "2" } } }); await partie(p); ok("ancien joueur : aucune scène en retard", await rien(p) && await p.evaluate(() => store.profile.petBook.renard.sc.join() === "2,3,c" && store.profile.petBook.ours.sc.join() === "2"));
      // expérience déplacée
      await p.evaluate(() => { game = null; equipSpecies("lapin"); save(); }); const m = await p.evaluate(() => { document.body.insertAdjacentHTML("beforeend", '<button id="pm" data-act="petmove" data-v="renard">x</button>'); return 1; });
      await p.evaluate(() => { go("pet"); render(); document.getElementById("app").insertAdjacentHTML("beforeend", '<button id="pm2" data-act="petmove" data-v="renard">x</button>'); document.getElementById("pm2").click(); }); ok("expérience déplacée : pas de scènes en double", await p.evaluate(() => store.profile.pet.stage === "3" && !evoDues("lapin").length && !evoDues("renard").length), await p.evaluate(() => [store.profile.pet, evoDues("lapin"), evoDues("renard")]));
    })()
  ]);
  if (errs.length) bad.push("erreurs : " + errs.join(" | ")); console.log(JSON.stringify({ ok: !bad.length, n, bad }, null, 1)); await b.close(); process.exit(bad.length ? 1 : 0);
})();
