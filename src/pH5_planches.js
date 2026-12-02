/* ============ LES PLANCHES (v118, lot F du lore « Le Fil ») ============
   Une page (fenêtre « Planches », ouverte depuis « Mon profil ») qui montre tous les Veilleurs : ceux que tu peux choisir (planche en couleur, nom, type,
   chapitres lus) et ceux qui restent à débloquer (silhouette et condition). Lecture seule : rien n'est écrit dans le store, aucune règle touchée.
   Dérivé de ce qui existe (SPECIES, ITEMS, petBook, STORY) : le texte lu reste celui des chapitres, aucun secret du lore ici (dépôt public).
   Placé après pH4_story_late.js. */
function plancheInfo(k) {
  const prog = progress(), S = SPECIES[k], open = speciesOpen(k, prog);
  const B = (store.profile && store.profile.petBook && store.profile.petBook[k]) || { games: 0 }; // lecture seule : ne crée pas d'entrée
  const games = B.games || 0, mine = store.profile && store.profile.pet && store.profile.pet.species === k;
  const px = { ...prog, games, streak: prog.streak };
  const got = open ? ITEMS.stage.list.filter(it => isUnlocked(it, px)).length : 0;
  let read = got;
  if (got >= 3) read += [50, 80].filter(v => games >= v).length + (typeof seasonLived === "function" && seasonLived() ? 1 : 0) + (typeof LATE_NEED !== "undefined" ? LATE_NEED.filter(n => games >= n.v).length : 0);
  const stage = mine ? +store.profile.pet.stage || 1 : Math.max(1, got);
  const total = 3 + 2 + 1 + (typeof LATE_NEED !== "undefined" ? LATE_NEED.length : 0);
  return { S, open, games, mine, read, total, stage };
}
function vPlanchesSheet() {
  const keys = Object.keys(SPECIES).sort((a, b) => (SPECIES[a].num || 0) - (SPECIES[b].num || 0));
  const infos = keys.map(k => [k, plancheInfo(k)]), nb = infos.filter(([, i]) => i.open).length;
  const tile = ([k, i]) => {
    const name = i.open ? i.S.names[Math.min(2, i.stage - 1)] : "???";
    const pet = { species: k, stage: String(i.stage), shiny: "normal", bg: "type" };
    const sub = i.open ? `<span class="pltype">${typeBadge(i.S.type, 12)}</span><small>${i.read} chapitre${i.read > 1 ? "s" : ""} sur ${i.total}${i.mine ? " · avec toi" : ""}</small>` : `<small>${esc(reqText(i.S.need))}</small>`;
    return `<li class="plcard ${i.open ? "" : "lock"}">${petAv(pet, "lg", i.open ? name : "Familier à débloquer", { sil: !i.open })}<b>${esc(name)}</b>${sub}</li>`;
  };
  return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Planches des Veilleurs" data-stop>
    <div class="sheethead"><button class="sheetback" data-act="closesheet" aria-label="Retour"><span aria-hidden="true">‹</span> Retour</button></div>
    <h3 class="nttl">Planches</h3>
    <p class="note">Les Veilleurs du Méridien : ${nb} sur ${keys.length} à ta portée. Chacun se débloque avec ses propres conditions.</p>
    <ul class="plgrid">${infos.map(tile).join("")}</ul>
    <button class="btn ghost" data-act="closesheet">Fermer</button></div></div>`;
}
