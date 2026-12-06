/* =================== MÉGA-QUIZ DU DIMANCHE : BANQUE ÉLARGIE (v123) ===================
   Constat (6 déc. 2026) : un joueur retrouvait les mêmes questions d'un dimanche à l'autre. Cause : chaque thème n'avait que 16 questions
   par niveau (32 pour la géopolitique) et le tirage sautait 4 questions sur 8 chaque semaine, donc la même tranche revenait au bout
   de deux semaines quand un thème retombait.
   Maintenant, à partir du 13 décembre 2026 (les dimanches passés ne changent pas) : chaque thème pioche dans sa banque d'origine
   PLUS les banques des jeux voisins, au même niveau (de 3 à 7 fois plus de questions par thème), et le tirage avance exactement du nombre
   de questions posées (4 par manche) : une question ne revient qu'après avoir fait le tour de la banque, soit 16 dimanches au minimum.
   Les lignes ont la même forme que celles de DATA.quiz : [question, [bonne réponse, 3 mauvaises], explication]. */
const MEGA_FROM = "2026-12-13";
const MEGA_SRC = {
  hist: [["histoirefr", "moyen"], ["histoirefr", "revol"], ["histoirefr", "contemp"], ["histoiremonde", "antiquite"], ["histoiremonde", "civs"], ["histoiremonde", "mondial"]],
  geo: [["monuments", "france"], ["monuments", "europe"], ["monuments", "monde"], ["nature", "terre"]],
  cine: [["popculture", "cinema"], ["popculture", "series"], ["popculture", "jeuxvideo"]],
  musique: [["chanson", "francaise"], ["chanson", "internationale"], ["chanson", "culture"]],
  sport: [["sports", "foot"], ["sports", "jo"], ["sports", "autres"]],
  sciences: [["inventions", "qui"], ["inventions", "quand"], ["inventions", "decouverte"], ["corps", "anatomie"], ["corps", "cerveau"], ["corps", "sante"], ["nature", "espace"]],
  arts: [["mythes", "mythes"], ["mythes", "auteurs"], ["mythes", "personnages"]],
  gastro: [["gastronomie", "france"], ["gastronomie", "monde"], ["gastronomie", "produits"]],
  nature: [["nature", "animaux"], ["nature", "terre"]]
};
function megaPool(key, d, k) {
  const base = quizPool(key, d, k);
  if (k < MEGA_FROM) return base;
  const seen = new Set(base.map(q => q[0])), out = base.slice();
  for (const [f, c] of MEGA_SRC[key] || []) {
    const rows = (NEWQ[f] && NEWQ[f][c] && NEWQ[f][c][d]) || [];
    for (const q of rows) if (q && q[0] && !seen.has(q[0])) { seen.add(q[0]); out.push(q); }
  }
  return out;
}
