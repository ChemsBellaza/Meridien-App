/* ============ L'APPEL : JEU DU JOUR (v33, refait en v155) ============
   À la première ouverture d'un groupe après le changement de jeu (14 h 30, heure de Barcelone), l'entrée en jeu part toute seule (pY_entree.js, moment « appel »)
   et mène au vrai écran de lancement : « C'est parti » lance la partie, la croix ramène à l'accueil. Une fois par groupe et par jour (profile.revealSeen). */
const revKey = () => (srvOn() ? SRV.gid || "" : "local");
function revealDue() {
  if (!store.profile || !store.profile.pet || !tutoState().done || game || ui.sheet || ui.confirm || ui.evo || ui.retro || ui.view !== "group" || ui.tab !== "today") return false;
  if (srvOn() && (!SRV.group || !SRV.syncedAt)) return false; // en ligne : on attend le groupe et l'horloge du serveur
  if (nvAttend() && !store.profile.nvVu) return false; // le nouveau chapitre d'abord (pV_depart.js), l'Appel ensuite
  const k = today(), key = revKey(); if (!key) return false;
  if ((store.profile.revealSeen || {})[key] === k) return false;
  return true;
}
// appelée au début de render() : marque l'Appel comme vu, puis l'ouvre une fois l'affichage en cours terminé
function revealCheck() {
  if (!revealDue()) return;
  const k = today(), key = revKey(), f = fmtOf(k);
  store.profile.revealSeen = { ...(store.profile.revealSeen || {}), [key]: k }; save();
  if (!FORMATS[f] || myToday().used > 0) return; // déjà joué (autre appareil, ou jour déjà entamé)
  setTimeout(() => { if (!game && !ui.sheet && !ui.confirm && !ui.evo && !ui.retro && ui.view === "group" && ui.tab === "today" && revKey() === key && !myToday().used) playToday("appel"); }, 0);
}
