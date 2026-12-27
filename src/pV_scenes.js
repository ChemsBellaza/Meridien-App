/* =================== LES CINÉMATIQUES, À REVOIR ===================
   Dans la fiche du familier : sa rencontre, ses deux évolutions, ses couleurs chromatiques. Ce qui n'est pas vécu reste une silhouette avec sa condition.
   La fenêtre « Toutes mes cinématiques » fait de même pour chaque familier rencontré, sans avoir à le porter. Lecture seule : revoir ne donne et ne change rien.
   Placé après pV_rdv.js. */
function sceneListe(sp) {
  const S = SPECIES[sp], base = petStateOf(sp), st = +base.stage || 1, dues = evoDues(sp), max = stageMax(sp), chro = chromaDe(sp), img = (n, shiny) => ({ species: sp, stage: String(n), shiny, bg: "type" });
  const L = [{ v: "r", nom: "Votre rencontre", pet: img(1, "normal"), ok: sp in RENC }];
  for (const n of [2, 3]) L.push({ v: String(n), nom: max >= n ? S.names[n - 1] : `Stade ${n}`, pet: img(n, "normal"), ok: max >= n, due: dues.includes(String(n)), need: reqText(ITEMS.stage.list[n - 1].need) });
  const c = ITEMS.shiny.list.find(i => i.id === "shiny"); L.push({ v: "c", nom: chro ? CHROMA[sp][0] : "Chromatique", pet: img(chro ? st : 1, chro ? "shiny" : "normal"), ok: chro, due: dues.includes("c"), need: c && c.need ? reqText(c.need) : "" });
  return L;
}
function vSceneTuiles(sp) {
  return `<ul class="scns">${sceneListe(sp).map(s => { const ouv = s.ok && !s.due, t = s.nom, d = s.due ? "Après ta prochaine partie" : s.v === "r" ? "Le premier jour" : s.v === "c" ? "Ses couleurs" : "Son évolution";
    return `<li>${ouv ? `<button type="button" class="scn" data-act="scene" data-v="${sp}|${s.v}" aria-label="Revoir : ${esc(t)}">` : `<div class="scn lock">`}${petAv(s.pet, "lg", "", { sil: !ouv })}<b>${ouv ? fr(t) : "???"}</b><small>${ouv ? `<span class="scpl" aria-hidden="true">▶</span> ${d}` : s.due ? d : esc(s.need)}</small>${ouv ? "</button>" : "</div>"}</li>`; }).join("")}</ul>`;
}
const sceneFam = () => { const pr = progress(); return Object.keys(SPECIES).filter(k => speciesOpen(k, pr) && !rencAttend(k, pr)).sort((a, b) => SPECIES[a].num - SPECIES[b].num); };
function vSceneFiche(sp) {
  const n = sceneFam().length;
  return `<section class="lien" aria-label="Ses cinématiques"><div class="lhead"><h2>Ses cinématiques</h2><small>${sceneListe(sp).filter(s => s.ok && !s.due).length} sur 4</small></div>${vSceneTuiles(sp)}${n > 1 ? `<button class="smallbtn" data-act="scenes">Toutes mes cinématiques</button>` : ""}</section>`;
}
function vScenesSheet() {
  const L = sceneFam();
  return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Mes cinématiques" data-stop>
    <div class="sheethead"><button class="sheetback" data-act="closesheet" aria-label="Retour"><span aria-hidden="true">‹</span> Retour</button></div>
    <h3 class="nttl">Mes cinématiques</h3><p class="note">Choisis un familier pour revoir ses scènes. Il n’a pas besoin d’être avec toi.</p>
    ${L.map(k => { const on = ui.scSp === k, p = petStateOf(k), nb = sceneListe(k).filter(s => s.ok && !s.due).length; return `<div class="scfam"><button type="button" class="scrow" data-act="scfam" data-v="${k}" aria-expanded="${on}">${petAv(p, "", "")}<span class="grow"><b>${esc(petName(p))}</b><small>${nb} scène${nb > 1 ? "s" : ""} sur 4</small></span><span class="fchev" aria-hidden="true">›</span></button>${on ? vSceneTuiles(k) : ""}</div>`; }).join("")}
    <button class="btn ghost" data-act="closesheet">Fermer</button></div></div>`;
}
function sceneJoue(v) {
  const [sp, q] = v.split("|"), s = SPECIES[sp] && sceneListe(sp).find(x => x.v === q); if (!s || !s.ok || s.due || ui.evo) return;
  if (q === "r") { openRenc(sp, { revoir: true }); return; }
  const p = petStateOf(sp), st = +p.stage || 1; if (q === "c") { ui.evoQueue = []; ui.evo = { ...evoState({ ...p, shiny: "shiny" }, st, st, "shiny"), revoir: true, demo: true }; } else openEvo({ ...p, species: sp }, +q - 1, +q);
}
