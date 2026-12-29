// Seuils de déblocage et d'évolution, avant et après le nouveau départ (pV_depart.js), sans serveur. Usage : node tests/deblocage.test.js [adresse de la page]
const { chromium, URL: APP } = require("./lib");
(async () => {
  const b = await chromium.launch({}), errs = [], bad = []; let n = 0;
  const ok = (name, v, info) => { n++; if (!v) bad.push(name + (info !== undefined ? " : " + JSON.stringify(info).slice(0, 900) : "")); };
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" })).newPage();
  p.on("pageerror", e => errs.push(e.message)); await p.route(/^https?:\/\/(?!localhost)/, r => r.abort());
  await p.clock.setFixedTime(new Date("2027-02-20T18:00:00Z")); await p.goto(process.argv[2] || APP); await p.waitForTimeout(400);
  const profil = () => p.evaluate(() => {
    game = null; ui.evo = null; ui.evoQueue = []; ui.view = "group"; store.carnet = { FR: "2026-12-02" }; store.learned = [];
    store.profile = { name: "Alex", group: "G", code: "A", created: "2026-12-01", pet: { species: "renard", stage: "2", shiny: "shiny", bg: "type", acc: "echarpe" }, petBook: { renard: { games: 9, days: [], lu: [0], sc: ["2", "c"] }, loutre: { games: 31, days: [], lu: [0] } }, petBookV: 1, rencV: 1, seen: ["stage:2@renard", "shiny:shiny@renard"], kept: ["species:koala", "species:dragonperle", "acc:echarpe", "bg:night@renard", "bg:violet@renard"], tuto: { done: true } };
    store.stats.fmts = { quiz: 25 }; save();
  });
  // un départ, avec les compteurs que le serveur donnerait
  const depart = (comp, dons, st = {}) => p.evaluate(([comp, dons, st]) => { delete store.profile.nv; nvDebut({ compagnon: comp, dons, droit: true, depart: "2027-02-01", stats: { gems: 0, wins: 0, plays: 0, games: 0, jeux: [], jours: [], champ: 0, podium: 0, ...st } }, null); }, [comp, dons, st]);
  const ouverts = st => p.evaluate(st => { Object.assign(store.profile.nv.st, st); return Object.keys(SPECIES).filter(k => speciesOpen(k, progress())).sort().join(); }, st);
  const jeux = n => Array.from({ length: n }, (_, i) => "j" + i);

  // avant : rien ne change, même après le 1er février
  await profil(); let e = await p.evaluate(() => ({ evo: [EVO_NEED[1].v, EVO_NEED[2].v] + "", tigre: SPECIES.tigre.need.v, panda: SPECIES.panda.need.k, libres: ITEMS.species.list.filter(i => !i.need).map(i => i.id).sort().join(), offert: nvOffert("dragonperle") + nvRencontrer() + nvVoyage() + nvCarte("moi") }));
  ok("avant le départ : anciens seuils, cinq familiers libres, rien d'affiché", e.evo === "8,30" && e.tigre === 300 && e.panda === "streak" && e.libres === "lapin,loutre,ours,renard,tortue" && !e.offert, e);

  // après : remise à zéro
  await depart("ours", ["dragonperle", "renard"]);
  e = await p.evaluate(() => ({ P: store.profile, g: progress(), evo: [EVO_NEED[1].v, EVO_NEED[2].v] + "", o: ITEMS.bg.list.filter(i => isOpen("bg", i, petProg("ours"))).map(i => i.id), sh: isOpen("shiny", ITEMS.shiny.list[1], petProg()), ch: chromaDe("renard"), st: stageMax("renard"), acc: isOpen("acc", ITEMS.acc.list.find(a => a.id === "echarpe"), progress()), voy: nvVoyage(), t: [nvOffert("dragonperle"), nvOffert("renard"), nvOffert("ours")] }));
  ok("remis à zéro : stade, couleurs, parties, anciens familiers", e.P.pet.stage === "1" && e.P.pet.shiny === "normal" && !e.sh && !e.ch && e.st === 1 && !e.P.kept.includes("species:koala") && !e.P.petBook.loutre, e.P);
  ok("gardé : parties, pays, souvenir porté, fond gagné (pas le lilas)", e.g.games === 40 && e.g.carnet === 1 && e.P.pet.acc === "echarpe" && e.acc && e.o.includes("night") && !e.o.includes("violet"), [e.g, e.o]);
  ok("compteurs du nouveau chapitre à zéro", ["gems", "wins", "plays", "games", "fmts", "carnet", "champ", "podium", "streak"].every(k => e.g["n_" + k] === 0), e.g);
  ok("évolutions à 12 et 40", e.evo === "12,40"); ok("premier voyage", /Flamérou|stade 2/.test(e.voy) && /chromatique/.test(e.voy), e.voy);
  ok("mention Offert", /Offert/.test(e.t[0]) && /Offert/.test(e.t[1]) && !e.t[2], e.t);
  ok("liste des conditions", await p.evaluate(() => { const v = Object.fromEntries(ITEMS.species.list.map(i => [i.id, i.need ? i.need.k + i.need.v : ""])); return JSON.stringify([v.panda, v.luciole, v.koala, v.tigre, v.aigle, v.fennec, v.singe, v.paon, v.colibri, v.lion, v.chouette, v.aigleair, v.araignee, v.cigale, v.faon, v.baleine, v.tortueninja, v.dragonperle, v.elephant].map(x => x.replace("n_", ""))) === JSON.stringify(["plays3", "streak7", "plays10", "gems1000", "fmts15", "plays20", "streak21", "podium1", "games45", "wins5", "plays30", "gems3000", "fmts35", "plays45", "games80", "gems7000", "games120", "champ1", "carnet100"]); }));

  // les quatre étapes, juste avant et juste au seuil, pour chaque premier choix, sans cadeau puis avec un cadeau parmi les cinq
  const ORDRE = ["renard", "loutre", "lapin", "ours", "tortue"], ET = [[{ plays: 4 }, { plays: 5 }], [{ games: 24 }, { games: 25 }], [{ jeux: jeux(24) }, { jeux: jeux(25) }], [{ games: 59 }, { games: 60 }]];
  for (const comp of ORDRE) for (const don of [null, ...ORDRE.filter(k => k !== comp)]) {
    const dons = don ? [don, "luciole"] : null, file = ORDRE.filter(k => k !== comp && k !== don);
    for (let i = 0; i < file.length; i++) {
      const vide = { plays: 0, games: 0, jeux: [] }; await profil(); await depart(comp, dons);
      const a = (await ouverts({ ...vide, ...ET[i][0] })).split(","), z = (await ouverts({ ...vide, ...ET[i][1] })).split(",");
      ok(`${comp} + ${don || "aucun"} : ${file[i]} à l'étape ${i + 1}`, !a.includes(file[i]) && z.includes(file[i]), [a, z]);
    }
  }
  // Dragon et Paon : fermés sans titre, ouverts par un vrai titre, et la mention change
  await profil(); await depart("ours", null); ok("Dragon et Paon fermés sans titre ni podium, même avec d'anciens trophées", !/dragonperle|paon/.test(await ouverts({ gems: 9000, plays: 90, games: 200 })));
  ok("Paon : un podium", /paon/.test(await ouverts({ podium: 1 })) && !/dragonperle/.test(await ouverts({}))); ok("Dragon : une saison gagnée", /dragonperle/.test(await ouverts({ champ: 1 })));
  await profil(); await depart("ours", ["dragonperle", "paon"], { podium: 1, champ: 1 }); ok("« Offert » devient « Saison gagnée » et « Podium »", await p.evaluate(() => /Saison gagnée/.test(nvOffert("dragonperle")) && /Podium/.test(nvOffert("paon")) && !/Offert/.test(nvOffert("paon"))));
  // série : seuls les jours depuis le départ comptent
  await profil(); await depart("ours", null); ok("la série d'avant ne compte pas", await p.evaluate(() => { const N = store.profile.nv, a = nvProg({ streak: 60 }).n_streak; N.d = "2027-02-14"; const z = nvProg({ streak: 60 }).n_streak; return a === 19 && z === 6; }));

  // parties : évolution, chromatique, annonce, une seule fois
  const fin = () => p.evaluate(() => { startGame(true, "lamise"); chooseDiff(0); game.qs.length = 1; game.roundPts = [50, 50, 50]; finishTry(); clearTimeout(sceneMin); const r = game.newUnlocks.map(u => u.cat + ":" + u.it.id); return { r, stage: store.profile.pet.stage, g: petXPOf(store.profile.pet.species).games }; });
  await profil(); await depart("ours", ["lapin", "paon"]); let f = await fin(); ok("cadeaux annoncés à la partie suivante", f.r.filter(x => x.startsWith("species")).sort().join() === "species:lapin,species:paon", f);
  ok("leurs scènes sont dues, dont celle du lapin", (await p.evaluate(() => scenesDues().map(x => x.species).sort().join())) === "lapin,paon"); f = await fin(); ok("annoncés une seule fois", !f.r.length, f);
  ok("la rencontre d'un cadeau ne cite pas de condition", (await p.evaluate(() => rencExploit(evoState(defaultPet("paon"), 1, 1, "species"))[1])) === "Tu l’as choisi.");
  await p.evaluate(() => { petXPOf("ours").games = 7; }); f = await fin(); ok("pas d'évolution à 8 parties", f.g === 8 && f.stage === "1", f);
  await p.evaluate(() => { petXPOf("ours").games = 11; }); f = await fin(); ok("stade 2 à 12 parties", f.stage === "2" && f.r.includes("stage:2"), f);
  await p.evaluate(() => { petXPOf("ours").games = 39; }); f = await fin(); ok("stade 3 à 40 parties", f.stage === "3" && f.r.includes("stage:3"), f);
  await p.evaluate(() => { const X = petXPOf("ours"); X.days = [4, 3, 2, 1].map(i => addDays(today(), -i)); }); f = await fin(); ok("chromatique après 5 jours de suite avec lui", f.r.includes("shiny:shiny"), f);

  // écrans
  const vues = await p.evaluate(() => { exitGame(); const out = {}; for (const v of ["pet", "profile", "me"]) { ui.view = v; ui.ft = "col"; render(); out[v] = document.body.innerText; } return out; });
  ok("fiche : à rencontrer, avec les compteurs", /Bientôt là/.test(vues.pet) && /0\/5/.test(vues.pet) && !/undefined|\bn_/.test(vues.pet + vues.profile + vues.me), [vues.pet.slice(-420), (vues.pet + vues.profile + vues.me).match(/.{30}(undefined|\bn_).{20}/)]); ok("collection : premier voyage", /Premier voyage/.test(vues.pet));
  // carnet envoyé, puis relu sur un autre appareil
  const carnet = await p.evaluate(() => { for (const s of Object.keys(SPECIES)) petXPOf(s).days = Array.from({ length: 60 }, (_, i) => addDays("2027-02-20", -i)); store.profile.nv.pays = ["FR", "ES"].filter(c => CBY[c]); const B = petBookFull(); return { B, n: JSON.stringify(B).length }; });
  ok("carnet sous la limite de la base", carnet.n < 16000 && Object.keys(carnet.B).length > 24, carnet.n);
  await profil(); const r = await p.evaluate(B => { nvDebut({ compagnon: "ours", dons: ["lapin", "paon"], droit: true, depart: "2027-02-01", stats: {} }, { pet_v2: { species: "ours", stage: "3", shiny: "shiny", bg: "type" }, pet_book_v2: B }); return [store.profile.pet.stage, petXPOf("ours").games, stageMax("ours"), scenesDues("ours").filter(x => ["lapin", "paon"].includes(x.species)).length, Object.keys(SPECIES).filter(k => speciesOpen(k, progress())).length]; }, carnet.B); ok("nouveau téléphone : même chapitre", r[0] === "3" && r[1] === 41 && r[2] === 3, r);
  // retour arrière
  await profil(); const av = await p.evaluate(() => JSON.stringify([store.profile.pet, store.profile.petBook, store.profile.kept])); await depart("lapin", ["ours", "lion"]); ok("retour arrière : tout revient", await p.evaluate(a => { nvRetour(null); return !nvOn() && JSON.stringify([store.profile.pet, store.profile.petBook, store.profile.kept]) === a; }, av));

  await b.close();
  if (errs.length || bad.length) { console.log("ÉCHEC", [...new Set(errs)], bad); process.exit(1); }
  console.log(`deblocage : ${n} contrôles ok`);
})().catch(e => { console.error(e); process.exit(1); });
