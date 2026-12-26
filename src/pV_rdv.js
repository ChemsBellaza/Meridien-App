/* =================== QUAND UN FAMILIER VIENT ===================
   Branche les scènes de rencontre (pV_rencontre.js) sur le vrai jeu. Rien ne s'ouvre tout seul.
   - Familier du départ : sa scène suit « Partir avec… », une seule fois par familier essayé.
   - Familier débloqué : après un score, le bouton « Quelqu'un t'attend », une rencontre proposée par jour au plus.
     Les autres attendent en silhouette dans la collection ; les toucher ouvre leur scène, sans limite : c'est le joueur qui vient.
   - Passer, fermer ou quitter ne fait jamais perdre le familier ; une scène interrompue est reproposée.
   Données : petBook[espèce].vu = 1 (rencontré, suit le compte), profile.rencV = 1 (reprise faite), profile.rencJour = jour de la dernière rencontre proposée. */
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
// celui que l'on propose après ce score : d'abord celui que la partie vient de débloquer
function rencProchain(g) {
  if (g.tuto || g.essai || !store.profile.rencV || store.profile.rencJour === today()) return null;
  const F = rencFile(), neuf = g.newUnlocks.filter(u => u.cat === "species").map(u => u.it.id).find(k => F.includes(k)); return neuf || F[0] || null;
}
function openRenc(sp, o) { if (ui.evo) return; ui.evoQueue = []; ui.evo = { ...evoState(defaultPet(sp), 1, 1, "species"), ...o }; }
// la scène se ferme, quelle que soit la façon : il est connu
function rencFin(e) {
  if (!e || e.demo || e.revoir || e.suite || !rencOn(e) || !store.profile || !store.profile.pet) return;
  petXPOf(e.species).vu = 1; if (e.jour) store.profile.rencJour = today(); save(); if (srvOn()) srvPushPet();
}
// « Partir avec… » : sa scène d'abord, puis la suite de l'inscription (true : la scène s'ouvre)
function rencDepart(sp, suite) {
  ui.rencDep = ui.rencDep || {}; if (ui.rencDep[sp] || !RENC[sp] || !RENC[sp].seul) return false;
  ui.rencDep[sp] = 1; openRenc(sp, { suite }); return true;
}
