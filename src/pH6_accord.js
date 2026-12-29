/* ============ « LE FIL DE LA SAISON » ET L'ACCORD (v119, lot G du lore « Le Fil ») ============
   Un écran du récap de fin de saison : le fil de la saison (un nœud par jour, doré si tu as joué ce jour-là, jamais de reproche pour un jour manqué),
   un texte différent à chaque saison et une étincelle qui tombe à l'Accord. Le texte est composé de trois phrases choisies par le numéro de saison
   (7 × 8 × 9 = 504 combinaisons avant la première répétition : le jeu ne s'épuise pas). Aucun secret du lore : le dépôt est public.
   Lecture seule : ni points, ni boussoles, ni classement. L'animation ne tourne que si le téléphone n'a pas demandé de réduire les animations.
   Placé après pH4_story_late.js ; appelé par rcRealSlides (pX_recap.js). */
const FIL_A = [
  "Le fil a tenu toute la saison.",
  "Une saison de plus au bout du fil.",
  "Le fil s'est tendu, puis détendu, comme il le fait.",
  "Chaque jour, quelqu'un a tiré un peu sur le fil.",
  "Le fil a traversé la saison sans rompre.",
  "Du premier au dernier jour, le fil a vibré.",
  "La saison s'achève, et le fil est toujours là."
];
const FIL_B = [
  "Les jours manqués l'ont seulement détendu : aucun n'est perdu.",
  "Plus on est de mains, mieux il se tend.",
  "Un Veilleur l'a tenu près de toi, jour après jour.",
  "Certains lieux ont bougé pendant que tu jouais, et ce n'est pas grave.",
  "Ce que tu as appris a trouvé sa place sur la carte.",
  "Les parties jouées ensemble ont laissé des nœuds solides.",
  "Le rendez-vous de 14 h 30 a rythmé tes jours.",
  "Les derniers jours l'ont tendu plus fort que les premiers."
];
const FIL_C = [
  "À l'Accord, il vibre une fois, et la saison suivante commence.",
  "Une étincelle tombe, et personne ne sait encore où.",
  "Demain, le fil sera tendu à nouveau, et tu pourras le reprendre.",
  "Rien n'est à rattraper : tout est déjà gardé.",
  "La prochaine saison a déjà commencé quelque part.",
  "Il reste des lieux à retrouver, et du fil pour y aller.",
  "Le prochain Accord arrive à la fin de la prochaine saison.",
  "Garde ton bout du fil : on se retrouve bientôt.",
  "Le monde est un peu plus tendu, un peu plus juste."
];
const filSaisonText = n => `${FIL_A[n % FIL_A.length]} ${FIL_B[(n * 3 + 1) % FIL_B.length]} ${FIL_C[(n * 5 + 2) % FIL_C.length]}`;

// le fil de la saison : un nœud par jour (days = dates de la saison), doré si le joueur a joué ce jour-là
function filSaisonSVG(days, played) {
  const n = days.length; if (n < 2) return "";
  const W = 300, x0 = 14, dx = (W - 2 * x0) / (n - 1), y = i => 34 + Math.sin(i * 0.9) * 5;
  let path = `M${x0} ${f1(y(0))}`; for (let i = 1; i < n; i++) path += `L${f1(x0 + i * dx)} ${f1(y(i))}`;
  const knots = days.map((k, i) => played.has(k)
    ? `<circle cx="${f1(x0 + i * dx)}" cy="${f1(y(i))}" r="4.6" fill="#FFD66B" stroke="#8A5A00" stroke-width="1"/>`
    : `<circle cx="${f1(x0 + i * dx)}" cy="${f1(y(i))}" r="3.4" fill="none" stroke="#FFD66B" stroke-opacity=".55" stroke-width="1.4"/>`).join("");
  const ex = x0 + (n - 1) * dx;
  return `<svg class="rcfil" viewBox="0 0 ${W} 80" role="img" aria-label="Le fil de la saison : ${played.size} jour${played.size > 1 ? "s" : ""} joué${played.size > 1 ? "s" : ""} sur ${n}"><path class="rcfilp" d="${path}" fill="none" stroke="#FFD66B" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>${knots}<path class="rcspark" d="M${f1(ex)} 44l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff"/></svg>`;
}
// l'écran lui-même (appelé avec les jours de la saison et les jours joués par le joueur)
function filSaisonSlide(season, days, played) {
  let hint = "";
  try { const nx = nextUnlock(progress()); if (nx && nx.cat === "species") hint = `<p class="rcnote">Un Veilleur t'attend : ${esc(reqText(nx.it.need))}, encore ${fmtNum(nx.left)}.</p>`; } catch (e) { /* sans importance */ }
  return { bg: "linear-gradient(165deg,#1B2A55,#0F0B26 80%)", html: `<div class="rctop"><div class="rckick">L'Accord</div><h2>Le fil de la saison ${season}</h2></div><div class="rcmid">${filSaisonSVG(days, played)}<p class="rcsub rcfiltx">${esc(filSaisonText(season))}</p>${hint}</div>` };
}
