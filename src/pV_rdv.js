/* =================== LES SCÈNES DES FAMILIERS : QUAND ELLES PARTENT ===================
   Une seule règle pour les trois sortes de scènes : rencontre, évolution, couleurs chromatiques.
   1. finishTry() enregistre d'abord le nouvel état (familier gagné, stade, couleurs), puis appelle sceneAuto(). La scène ne décide de rien : passer, couper ou fermer l'appli ne fait rien perdre.
   2. Une scène est « due » quand l'état est acquis et que la scène n'a pas été vue. On le déduit de la sauvegarde (scenesDues) : pas de file d'attente à perdre au redémarrage.
   3. Elle part seule après le score : évolution, puis couleurs, puis rencontres. Jamais pendant une partie, à l'ouverture de l'appli ou par-dessus une fenêtre.
   4. Elle est notée vue à la fermeture. Une scène coupée (appli fermée) revient après le score suivant.
   Familier du départ : sa scène suit « Partir avec… », une seule fois par familier essayé.
   Données : petBook[espèce].vu = 1 (rencontré) et .sc = ["2","3","c"] (stades et couleurs déjà montrés), qui suivent le compte ; profile.rencV = 1 (reprise faite) ;
   profile.scNeuf = gagnés avant que la reprise ait pu se faire (compte pas encore lu), pour qu'elle ne les range pas parmi les anciens. */
const chromaDe = sp => { const P = store.profile, id = "shiny:shiny@" + sp; return petStateOf(sp).shiny === "shiny" || (P.kept || []).includes(id) || (P.seen || []).includes(id); };
function rencSeed() { // une seule fois : ce qui était acquis avant cette version est déjà connu, pas dix scènes d'un coup
  const P = store.profile; if (!P || !P.pet || P.rencV) return;
  if (srvOn() && (!SRV.sum || !SRV.petPulled)) return; // carnet du compte pas encore lu : on attend
  P.petBook = P.petBook || {}; const neuf = new Set([...(P.attente || []), ...(P.scNeuf || [])]);
  Object.keys(SPECIES).forEach(k => {
    if (SPECIES[k].need && (P.seen || []).includes("species:" + k) && !neuf.has("species:" + k)) petXPOf(k).vu = 1;
    const X = P.petBook[k]; if (!X && P.pet.species !== k) return;
    const sc = []; for (let n = 2; n <= Math.max(stageMax(k), stageOf(petStateOf(k))); n++) if (!neuf.has(`stage:${n}@${k}`)) sc.push(String(n));
    if (chromaDe(k) && !neuf.has("shiny:shiny@" + k)) sc.push("c");
    if (sc.length) petXPOf(k).sc = sc;
  });
  P.rencV = 1; delete P.scNeuf; save();
}
function rencVu(sp) {
  const P = store.profile, X = (P.petBook || {})[sp] || {};
  return !SPECIES[sp].need || !(sp in RENC) || !!X.vu || (X.games || 0) > 0 || P.pet.species === sp;
}
// débloqué, jamais rencontré
const rencAttend = (sp, prog) => !!store.profile.rencV && !rencVu(sp) && speciesOpen(sp, prog || progress());
function rencFile() { const pr = progress(); return Object.keys(SPECIES).filter(k => rencAttend(k, pr)); }
// stades et couleurs acquis par ce familier, pas encore montrés : ["2", "c"]
function evoDues(sp) {
  const P = store.profile; if (!P || !P.pet || !P.rencV) return [];
  const vus = ((P.petBook || {})[sp] || {}).sc || [], out = []; for (let n = 2; n <= stageMax(sp); n++) out.push(String(n));
  if (chromaDe(sp)) out.push("c"); return out.filter(x => !vus.includes(x));
}
// le familier tel que le joueur l'a vu jusqu'ici : l'écran de score ne dévoile pas la scène qui arrive
function petAvant(pet) {
  const D = evoDues(pet.species), n = D.find(x => x !== "c"), p = { ...pet };
  if (n) p.stage = String(Math.min(stageOf(pet), +n - 1)); if (D.includes("c")) p.shiny = "normal"; return p;
}
// toutes les scènes dues, dans l'ordre : le familier de cette partie, les autres familiers joués, puis les rencontres
function scenesDues(sp, neufs) {
  const P = store.profile, eq = sp || P.pet.species, out = [];
  [eq, ...Object.keys(P.petBook || {}).filter(k => k !== eq && k in SPECIES)].forEach(k => {
    const D = evoDues(k), c = D.includes("c"), pet = { ...petStateOf(k), species: k }, max = stageMax(k);
    D.filter(x => x !== "c").forEach(n => out.push(evoState({ ...pet, stage: String(max), shiny: c ? "normal" : pet.shiny }, +n - 1, +n)));
    if (c) out.push(evoState({ ...pet, stage: String(max) }, 1, 1, "shiny"));
  });
  const F = rencFile(); (neufs ? F.sort((a, b) => neufs.includes(b) - neufs.includes(a)) : F).forEach(k => out.push(evoState(defaultPet(k), 1, 1, "species")));
  return out;
}
// 27 déc. 2026 (décision de Chems) : tout part tout seul, sans bouton ni limite par jour. Le score s'affiche d'abord quelques instants.
const SCENE_DELAI = 2400; let sceneMin = 0;
function sceneAuto(g) {
  clearTimeout(sceneMin); if (!scenesDues().length) return;
  const neufs = g.newUnlocks.filter(u => u.cat === "species").map(u => u.it.id); sceneMin = setTimeout(() => sceneLance(g.evoSp, neufs), SCENE_DELAI);
}
function sceneLance(sp, neufs) {
  if (!store.profile || !store.profile.pet || (game && game.phase !== "end")) return; // partie relancée : ce sera à la fin de celle-ci
  const a = document.activeElement, ecrit = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);
  if (ui.evo || ui.sheet || ui.confirm || document.hidden || ecrit || (game && lgOn(game) && !(game.lgFin && performance.now() - (game.lgFinT || 0) > 1500))) { sceneMin = setTimeout(() => sceneLance(sp, neufs), 700); return; } // fenêtre ouverte, message en cours : on attend
  const L = scenesDues(sp, neufs); if (!L.length) return;
  ui.evoQueue = L.slice(1); evoShow(L[0]); game ? renderGame() : render();
}
function sceneToutPasser() { (ui.evoQueue || []).forEach(sceneFin); ui.evoQueue = []; }
function openRenc(sp, o) { if (ui.evo) return; ui.evoQueue = []; ui.evo = { ...evoState(defaultPet(sp), 1, 1, "species"), ...o }; }
// la scène se ferme, quelle que soit la façon : elle est vue
function sceneFin(e) {
  if (!e || e.demo || e.revoir || e.suite || !store.profile || !store.profile.pet) return;
  const X = petXPOf(e.species);
  if (e.kind === "species") X.vu = 1; else X.sc = [...new Set([...(X.sc || []), e.kind === "shiny" ? "c" : String(e.to)])];
  save(); if (srvOn()) srvPushPet();
}
// « Partir avec… » : sa scène d'abord, puis la suite de l'inscription (true : la scène s'ouvre)
function rencDepart(sp, suite) {
  ui.rencDep = ui.rencDep || {}; if (ui.rencDep[sp] || !RENC[sp] || !RENC[sp].seul) return false;
  ui.rencDep[sp] = 1; openRenc(sp, { suite }); return true;
}
