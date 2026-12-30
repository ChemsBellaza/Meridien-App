/* ============ L'EN-TÊTE DE JEU : « L'horizon » (v173) ============
   Un seul composant pour tous les jeux, dans la suite de l'écran de lancement (pY_entree.js) : le ciel prend la couleur du jeu, son illustration se tient
   sur la courbe du globe, un soleil prend la couleur de la manche, et la ligne du méridien relie les trois manches. La page est le sol.
   Deux tailles : la scène (choix de la difficulté) et le bandeau (pendant la partie, pour laisser la place au jeu).
   UN NOUVEAU JEU N'A RIEN À FAIRE ICI : nom, couleur, illustration (ART2), manches (kinds, themes, conts, stats, slot) viennent de FORMATS. Aucune règle de jeu dans ce fichier. */
const HZ_X = [.12, .5, .88], HZ_ETAPES = ["Départ", "Traversée", "Sommet"];
const hzY = x => 1 - 4 * x * (1 - x); // hauteur de la courbe : 0 au sommet, 1 aux bords
const hzSol = cls => `<svg class="${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="s" d="M0 100Q50 -100 100 100V102H0z"/><path class="l" d="M0 100Q50 -100 100 100" vector-effect="non-scaling-stroke"/></svg>`;
const hzCiel = () => `<div class="hzc" aria-hidden="true"><svg viewBox="0 0 390 200" preserveAspectRatio="xMidYMax slice"><g fill="none" stroke="currentColor" stroke-width="1.5"><ellipse cx="195" cy="330" rx="70" ry="330"/><ellipse cx="195" cy="330" rx="190" ry="330"/><ellipse cx="195" cy="330" rx="300" ry="330"/><path d="M195 0V200M-20 78Q195 28 410 78M-20 150Q195 100 410 150"/></g></svg></div>`;
const hzPropre = m => (m.type === "kind" ? KIND_ICO[m.key] || ["france", "europe", "monde", "inst", "geo", "pays", "hist", "culture"].includes(m.key) : m.type !== "slot"); // la manche a-t-elle une icône à elle ? sinon aucune (le bouclier par défaut ne disait rien)

function vEntete(g) {
  const sun = !!g.exp, scene = g.phase === "diff", F = sun ? FORMATS.megaquiz : FORMATS[g.fmt], C = entCouleur(F.color), m = g.manches[g.round], nom = scene ? m.label : g.mlabel[g.round] || m.label;
  const haut = `<button class="roundbtn" data-g="quit" aria-label="Quitter">${I.close}</button>${scene ? `<span class="hzn">${esc(F.name)}</span>` : `<span class="hzn"><small>${esc(F.name)}</small><b>${esc(nom)}</b></span>`}<span class="scorepill num">${fmtNum(g.score)}<small>PTS</small></span>`;
  const etapes = `<ol class="hze" aria-label="Manche ${g.round + 1} sur 3">${HZ_X.map((x, i) => `<li class="${i < g.round ? "fait" : i === g.round ? "la" : ""}" style="left:${x * 100}%;--y:${hzY(x).toFixed(3)}"${i === g.round ? ' aria-current="step"' : ""}><i class="num" aria-hidden="true">${i < g.round ? "✓" : i + 1}</i>${sun ? `<span>${HZ_ETAPES[i]}</span>` : ""}</li>`).join("")}</ol>`;
  return `<header class="hz ${scene ? "scene" : "bandeau"}${C.ink === "#1C1C1E" ? " clair" : ""}${sun ? " dim" : ""}" style="--w:${C.bg};--i:${C.ink};--s:${m.color}">${hzCiel()}
    <div class="hzt">${haut}</div>
    ${scene ? `<div class="hzb"><div class="hztx"><p class="hzk">${hzPropre(m) ? mIcon(m, 18) : ""}Manche ${g.round + 1} sur 3</p><h2 class="hzh" aria-label="${esc(nom)}">${esc(nom)}</h2></div>
      <div class="hzo"><i class="hzs" aria-hidden="true"></i><span class="entmini" aria-hidden="true"><svg preserveAspectRatio="xMidYMax meet" viewBox="180 30 216 200"><g>${entArt(sun ? g.exp.fmts[g.round] : g.fmt, g.k)}</g></svg></span></div></div>` : ""}
    <div class="hzg">${hzSol("hzsol")}${scene ? `<div class="hzf${g.round ? " va" : ""}" style="--a:${100 - (HZ_X[g.round - 1] || 0) * 100}%;--z:${100 - HZ_X[g.round] * 100}%">${hzSol("")}</div>${etapes}` : ""}</div>
  </header>${scene ? "" : hzSuivi(g)}${lgOn(g) ? lgBar(g) : ""}`;
}
// sous le bandeau : difficulté, une marque par question, où l'on en est
function hzSuivi(g) {
  const d = g.diffs[g.round], E0 = E();
  return `<div class="hzq">${diffChip(d)}<div class="prog" aria-label="Manche ${g.round + 1} sur 3">${lgSegs(g)}</div>${E0.board ? "" : `<span class="mono muted">${E0.stepWord || "Question"} ${g.qi + 1}/${g.qs.length}</span>`}</div>`;
}
// après l'affichage : le nom de la manche s'écrit le plus grand possible dans la place qu'il a, sans jamais agrandir l'en-tête
function hzApres() {
  const h = document.querySelector("#app .hzh"); if (!h) return;
  try { const b = h.parentElement, T = entTitre(h.getAttribute("aria-label"), b.clientWidth, b.clientHeight - h.offsetTop, innerWidth > 600 ? 40 : 34, .12); h.style.fontSize = T.px + "px"; h.innerHTML = T.L.map(x => `<span aria-hidden="true">${esc(x)}</span>`).join(""); } catch (e) { logError("en-tête", e.message); }
}
window.addEventListener("resize", () => { if (game && game.phase === "diff") hzApres(); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (game && game.phase === "diff") hzApres(); });
