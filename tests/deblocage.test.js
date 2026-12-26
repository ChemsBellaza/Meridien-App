// v153 : nouveaux seuils de déblocage et d'évolution au 11 janvier 2027, sans rien reprendre. Usage : node tests/deblocage.test.js [adresse de la page]
const { chromium, URL: APP } = require("./lib");
(async () => {
  const b = await chromium.launch({}), errs = [], bad = []; let n = 0;
  const ok = (name, v, info) => { n++; if (!v) bad.push(name + (info !== undefined ? " : " + JSON.stringify(info) : "")); };
  const ouvre = async date => {
    const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" })).newPage();
    p.on("pageerror", e => errs.push(e.message)); await p.route(/^https?:\/\/(?!localhost)/, r => r.abort());
    await p.clock.setFixedTime(new Date(date + "T18:00:00Z")); await p.goto(process.argv[2] || APP); await p.waitForTimeout(400); return p;
  };
  // joueur avec 25 parties, 330 boussoles, renard à 9 parties, loutre à 31
  const profil = p => p.evaluate(() => {
    store.profile = { name: "Alex", group: "G", code: "A", created: "2026-12-01", pet: { species: "renard", stage: "2", shiny: "normal", bg: "type" }, petBook: { renard: { games: 9, days: [], lu: [0] }, loutre: { games: 31, days: [], lu: [0] } }, petBookV: 1, seen: ["stage:2@renard"], kept: [], tuto: { done: true } };
    store.stats.fmts = { quiz: 25 }; save(); render();
  });
  const etat = p => p.evaluate(() => { const g = progress(); return { v2: deblocV2(), evo: [EVO_NEED[1].v, EVO_NEED[2].v], tigre: SPECIES.tigre.need.v, panda: SPECIES.panda.need.k, colibri: isOpen("species", { id: "colibri", need: SPECIES.colibri.need }, g), choix: speciesOpen("colibri", g), singe: speciesOpen("singe", g), ren: stageMax("renard"), lou: stageMax("loutre"), att: store.profile.attente }; });

  let p = await ouvre("2027-01-10"); await profil(p); let e = await etat(p);
  ok("10 janvier : anciens seuils", !e.v2 && e.evo + "" === "8,30" && e.tigre === 300 && e.panda === "streak", e);

  p = await ouvre("2027-01-11"); await profil(p); e = await etat(p);
  ok("11 janvier : nouveaux seuils", e.v2 && e.evo + "" === "12,40" && e.tigre === 1000 && e.panda === "plays", e);
  ok("familier gagné gardé, aussi dans le choix", e.colibri && e.choix && !e.singe, e);
  ok("stades gardés, familier équipé ou non", e.ren === 2 && e.lou === 3, e);
  ok("gagné mais pas annoncé : en attente", (e.att || []).includes("species:colibri"), e.att);
  ok("liste des conditions", await p.evaluate(() => { const v = Object.fromEntries(ITEMS.species.list.map(i => [i.id, i.need ? i.need.k + i.need.v : ""])); return JSON.stringify([v.panda, v.luciole, v.koala, v.tigre, v.aigle, v.fennec, v.singe, v.paon, v.colibri, v.lion, v.chouette, v.aigleair, v.araignee, v.cigale, v.faon, v.baleine, v.tortueninja, v.dragonperle, v.elephant]) === JSON.stringify(["plays3", "streak7", "plays10", "gems1000", "fmts15", "plays20", "streak21", "podium1", "games45", "wins5", "plays30", "gems3000", "fmts35", "plays45", "games80", "gems7000", "games120", "champ1", "carnet100"]); }));
  ok("cinq familiers libres", (await p.evaluate(() => ITEMS.species.list.filter(i => !i.need).map(i => i.id).sort().join())) === "lapin,loutre,ours,renard,tortue");
  // changer de familier ne fait pas disparaître l'annonce
  await p.evaluate(() => { store.profile.kept.push("species:koala"); }); 
  const fin = () => p.evaluate(() => { startGame(true, "lamise"); chooseDiff(0); game.qs.length = 1; game.roundPts = [50, 50, 50]; finishTry(); const r = game.newUnlocks.map(u => u.cat + ":" + u.it.id); return { r, stage: store.profile.pet.stage, g: petXPOf(store.profile.pet.species).games }; });
  let f = await fin(); ok("annonce à la partie suivante", f.r.includes("species:colibri") && !f.r.some(x => x.startsWith("stage")), f);
  f = await fin(); ok("annonce une seule fois", !f.r.length, f);
  await p.evaluate(() => { petXPOf("renard").games = 11; }); f = await fin();
  ok("stade gardé : pas d'évolution rejouée à 12 parties", f.g === 12 && !f.r.length && f.stage === "2", f);
  await p.evaluate(() => { petXPOf("renard").games = 39; }); f = await fin();
  ok("évolution au stade 3 à 40 parties", f.g === 40 && f.r.includes("stage:3") && f.stage === "3", f);
  await p.evaluate(() => { exitGame(); Object.assign(store.profile, { pet: { species: "ours", stage: "1", shiny: "normal", bg: "type" } }); petXPOf("ours").games = 7; }); f = await fin();
  ok("pas d'évolution à 8 parties", f.g === 8 && f.stage === "1", f);
  await p.evaluate(() => { petXPOf("ours").games = 11; }); f = await fin(); ok("évolution à 12 parties", f.stage === "2" && f.r.includes("stage:2"), f);
  // écrans
  const vues = await p.evaluate(() => { exitGame(); const out = {}; for (const v of ["pet", "profile"]) { ui.view = v; render(); out[v] = document.body.innerText; } store.stats.fmts = { quiz: 118 }; for (const s in store.profile.petBook) store.profile.petBook[s].games = 1; return { ...out, ap: approche(progress()) }; });
  ok("fiche et profil s'affichent", vues.pet.length > 100 && vues.profile.length > 100); ok("le prochain n'est pas nommé", !/· nouveau familier/.test(vues.profile)); ok("Quelqu'un approche", vues.ap === "Quelqu’un approche : encore 2 parties.", vues.ap);
  // recharger ne reperd rien
  await p.evaluate(() => save()); await p.reload(); await p.waitForTimeout(400); e = await etat(p); ok("après rechargement", e.v2 && e.colibri && e.lou === 3, e);

  // changement de téléphone : le carnet du compte rend parties, jeux, pays et stades
  const carnet = await p.evaluate(() => { store.stats.fmts = { quiz: 30, drapeaux: 2 }; store.carnet = { fr: "2027-01-01", es: "2027-01-01" }; const ids = Object.keys(CBY).slice(0, 2); store.carnet = Object.fromEntries(ids.map(i => [i, "2027-01-01"])); for (const s of Object.keys(SPECIES)) petXPOf(s).days = Array.from({ length: 60 }, (_, i) => addDays("2027-01-11", -i)); const B = petBookFull(); return { B, n: JSON.stringify(B).length }; });
  ok("carnet sous la limite de la base", carnet.n < 16000 && Object.keys(carnet.B).length > 24, carnet.n);
  const q = await ouvre("2027-01-20");
  const r = await q.evaluate(B => { store.profile = { name: "Alex", group: "G", code: "A", created: "2027-01-20", pet: { species: "ours", stage: "1", shiny: "normal", bg: "type" }, petBook: {}, petBookV: 1, tuto: { done: true } }; petBookMerge(B); const g = progress(); return { v2: deblocV2(), g: g.games, f: g.fmts, c: g.carnet, lou: stageMax("loutre"), col: speciesOpen("colibri", g) }; }, carnet.B);
  ok("nouveau téléphone", r.v2 && r.g > 0 && r.f >= 1 && r.c === 2 && r.lou === 3 && r.col, r);
  // en ligne : pas de bascule tant que le carnet du compte n'est pas lu
  ok("en ligne : on attend le carnet", await q.evaluate(() => { delete store.profile.debloc; const vrai = srvOn; try { srvOn = () => true; } catch (e) { return "const"; } SRV.petOk = false; SRV.sum = SRV.sum || null; const a = keepUnlocks(), v = deblocV2(); srvOn = vrai; return !a && !v; }));

  await b.close();
  if (errs.length || bad.length) { console.log("ÉCHEC", [...new Set(errs)], bad); process.exit(1); }
  console.log(`deblocage : ${n} contrôles ok`);
})().catch(e => { console.error(e); process.exit(1); });
