/* =================== QUAND UN FAMILIER VIENT ===================
   Branche les scènes de rencontre (pV_rencontre.js) sur le vrai jeu.
   - Familier du départ : sa scène suit « Partir avec… », une seule fois par familier essayé.
   - Familier débloqué : sa scène part toute seule après le score. Plusieurs d'un coup : l'une après l'autre, avec « Tout passer ».
   - Passer, fermer ou quitter ne fait jamais perdre le familier ; une scène interrompue (appli fermée) revient après le score suivant, ou en touchant sa silhouette dans la collection.
   Données : petBook[espèce].vu = 1 (rencontré, suit le compte), profile.rencV = 1 (reprise faite). */
function rencSeed() { // une seule fois : les familiers déjà annoncés avant cette version sont déjà connus, pas dix rencontres d'un coup
  const P = store.profile; if (!P || !P.pet || P.rencV) return;
  if (srvOn() && (!SRV.sum || !SRV.petPulled)) return; // carnet du compte pas encore lu : on attend
  P.petBook = P.petBook || {};
  Object.keys(SPECIES).forEach(k => { if (SPECIES[k].need && (P.seen || []).includes("species:" + k) && !(P.attente || []).includes("species:" + k)) petXPOf(k).vu = 1; });
  P.rencV = 1; save();
}
function rencVu(sp) {
  const P = store.profile, X = (P.petBook || {})[sp] || {};
  return !SPECIES[sp].need || !(sp in RENC) || !!X.vu || (X.games || 0) > 0 || P.pet.species === sp;
}
// débloqué, jamais rencontré
const rencAttend = (sp, prog) => !!store.profile.rencV && !rencVu(sp) && speciesOpen(sp, prog || progress());
function rencFile() { const pr = progress(); return Object.keys(SPECIES).filter(k => rencAttend(k, pr)); }
// 27 déc. 2026 (décision de Chems) : la scène part toute seule dès le déblocage, sans bouton ni limite par jour. Le score s'affiche d'abord quelques instants.
// Si le joueur a déjà quitté l'écran de fin, elle part quand même ; jamais pendant une partie, ni par-dessus une fenêtre ouverte : on attend qu'elle se ferme.
const RENC_DELAI = 2400; let rencMin = 0;
function rencAuto(g) {
  clearTimeout(rencMin); const neufs = g.newUnlocks.filter(u => u.cat === "species").map(u => u.it.id);
  if (!store.profile.rencV || !rencFile().length) return;
  rencMin = setTimeout(() => rencLance(neufs), RENC_DELAI);
}
function rencLance(neufs) {
  if (!store.profile || !store.profile.pet || (game && game.phase !== "end")) return; // partie relancée : ce sera à la fin de celle-ci
  if (ui.evo || ui.sheet || ui.confirm || document.hidden) { rencMin = setTimeout(() => rencLance(neufs), 700); return; }
  const F = rencFile().sort((a, b) => neufs.includes(b) - neufs.includes(a)); if (!F.length) return; // d'abord ceux de cette partie, puis une scène interrompue plus tôt
  openRenc(F[0]); ui.evoQueue = F.slice(1).map(k => evoState(defaultPet(k), 1, 1, "species")); game ? renderGame() : render();
}
function rencToutPasser() { (ui.evoQueue || []).forEach(rencFin); ui.evoQueue = []; }
function openRenc(sp, o) { if (ui.evo) return; ui.evoQueue = []; ui.evo = { ...evoState(defaultPet(sp), 1, 1, "species"), ...o }; }
// la scène se ferme, quelle que soit la façon : il est connu
function rencFin(e) {
  if (!e || e.demo || e.revoir || e.suite || !rencOn(e) || !store.profile || !store.profile.pet) return;
  petXPOf(e.species).vu = 1; save(); if (srvOn()) srvPushPet();
}
// « Partir avec… » : sa scène d'abord, puis la suite de l'inscription (true : la scène s'ouvre)
function rencDepart(sp, suite) {
  ui.rencDep = ui.rencDep || {}; if (ui.rencDep[sp] || !RENC[sp] || !RENC[sp].seul) return false;
  ui.rencDep[sp] = 1; openRenc(sp, { suite }); return true;
}
