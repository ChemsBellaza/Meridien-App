/* =================== LA GRANDE EXPÉDITION DU DIMANCHE (v133) ===================
   Le dimanche n'est plus un quiz : trois manches, trois mini-jeux DIFFÉRENTS (un par emplacement : Départ, Traversée, Sommet), et d'un dimanche
   à l'autre ce ne sont pas les mêmes. Le format reste « megaquiz » pour le serveur (3 manches, 400 points au plus par manche, un seul essai,
   boussoles ×2) : aucune migration. Pendant une manche, g.fmt prend le format du mini-jeu (les moteurs lisent FORMATS[g.fmt]) et redevient
   « megaquiz » entre deux manches et à la fin ; les points de chaque manche sont ramenés à 400 (g.exp.scale, voir award).
   Le 20 décembre 2026 est le premier dimanche ; les dimanches avant (dont le méga-quiz du 13 décembre) ne changent pas.
   Sécurité : si quoi que ce soit échoue à la préparation, la partie reste un méga-quiz classique. */
// La Piste est retirée (décision de Chems, 27 déc. 2026) : elle ne reste que dans l'expédition du 27 décembre 2026, encore jouable en rattrapage.
const EXPED_FROM = "2026-12-20";
const EXPED_SLOTS = [
  { slot: "Départ", pool: ["carte", "piste", "sprint", "paysmystere", "derive"] },
  { slot: "Traversée", pool: ["itineraire", "distance", "convoi", "capitales", "boussole", "fleuve"] },
  { slot: "Sommet", pool: ["lecap", "frisev", "classement", "lamise"] }
];
// À partir du 17 janvier 2027 (première saison suivante), trois jeux de plus, un nouveau par dimanche : L'Interrogatoire le 17, Le Grand Tour le 24,
// À l'échelle le 31. L'ordre évite de redonner un mini-jeu de l'un des deux dimanches d'avant. Les dimanches précédents gardent l'ancienne réserve.
const EXPED2_FROM = "2027-01-17";
const EXPED2_SLOTS = [
  { slot: "Départ", pool: ["derive", "carte", "echelle", "sprint", "paysmystere"] },
  { slot: "Traversée", pool: ["capitales", "fleuve", "grandtour", "itineraire", "distance", "convoi", "boussole"] },
  { slot: "Sommet", pool: ["lecap", "frisev", "interro", "classement", "lamise"] }
];
// Le Douanier et Le Standard entrent tout de suite, en cours de saison (décision de Chems, 26 déc. 2026) : deux dimanches fixés à la main.
const EXP_DAYS = { "2026-12-27": ["piste", "standard", "lamise"], "2027-01-03": ["douanier", "convoi", "lecap"] };
// À partir du 7 février 2027 (saison du 1er février), ils rejoignent la réserve : Le Douanier revient le 7, Le Standard le 14. Mêmes garanties.
// Dézoom, réservé au dimanche (décision de Chems, 30 déc. 2026), entre dans la même réserve : première fois le 21 février.
const EXPED3_FROM = "2027-02-07";
const EXPED3_SLOTS = [
  { slot: "Départ", pool: ["douanier", "sprint", "dezoom", "paysmystere", "derive", "carte", "echelle"] },
  { slot: "Traversée", pool: ["itineraire", "distance", "standard", "convoi", "boussole", "capitales", "fleuve", "grandtour"] },
  { slot: "Sommet", pool: ["classement", "lamise", "lecap", "frisev", "interro"] }
];
// réserve du jour, et dimanche à partir duquel on la parcourt
const expReserve = k => (k >= EXPED3_FROM ? [EXPED3_FROM, EXPED3_SLOTS] : k >= EXPED2_FROM ? [EXPED2_FROM, EXPED2_SLOTS] : [EXPED_FROM, EXPED_SLOTS]);
FORMATS.megaquiz.name = "La Grande Expédition";
FORMATS.megaquiz.sub = "Le rendez-vous du dimanche : trois mini-jeux différents chaque semaine, un seul essai, boussoles doublées.";
const isExped = k => k >= EXPED_FROM;
// Quel mini-jeu joue chaque emplacement le dimanche n°n : on parcourt la réserve dans l'ordre, et à chaque tour complet (3 dimanches) le départ du
// parcours avance d'un cran (emplacements 1 et 3) ou reste (emplacement 2). Garanties : jamais le même mini-jeu deux dimanches de suite à un
// emplacement, et le trio complet ne revient qu'au bout de 9 dimanches (plus quand la réserve grandira). Sans hasard : même résultat pour tous.
const EXP_STEP = [1, 0, 1];
function expTrio(k) {
  if (EXP_DAYS[k]) return EXP_DAYS[k].slice();
  const [from, slots] = expReserve(k), n = Math.max(0, Math.round(diffDays(from, k) / 7));
  return slots.map((s, i) => { const L = s.pool.length, c = Math.floor(n / L); return s.pool[(n % L + i + c * EXP_STEP[i]) % L]; });
}
// v145 : les 3 manches d'un jour pour l'AFFICHAGE (écran « Aujourd'hui », détail d'un jour de l'historique). Un dimanche d'expédition, ce sont les
// 3 mini-jeux (comme dans expSetup) ; sinon, les manches habituelles du format. Toujours passer par ici pour afficher les manches d'un jour.
function manchesAffichees(k, fmt) {
  if (fmt === "megaquiz" && isExped(k)) {
    try {
      const ms = expTrio(k).map((f, i) => { const F = FORMATS[f], m = manchesOf(k + "|x" + i, f)[0]; return { ...m, label: F.name, color: F.color, act: f, slot: EXPED_SLOTS[i].slot }; });
      if (ms.length === 3) return ms;
    } catch (e) { /* repli : manches classiques */ }
  }
  return manchesOf(k, fmt);
}
// appelée à la création de la partie (startGame) : remplace les 3 manches par les 3 mini-jeux du jour
function expSetup(g) {
  if (g.fmt !== "megaquiz" || g.tuto || !(g.practice || isExped(g.k))) return;
  try {
    const fmts = (window.EXP_FORCE && g.practice) ? window.EXP_FORCE : g.practice ? expReserve(g.k)[1].map(s => s.pool[Math.floor(Math.random() * s.pool.length)]) : expTrio(g.k);
    if (fmts.length !== 3 || fmts.some(f => !FORMATS[f])) return;
    const manches = fmts.map((f, i) => {
      const m = manchesOf(g.seed + "|x" + i, f)[0], F = FORMATS[f];
      return { ...m, label: F.name, color: F.color, act: f, slot: EXPED_SLOTS[i].slot };
    });
    g.manches = manches; g.exp = { fmts, scale: fmts.map(f => 400 / FORMATS[f].max) };
  } catch (e) { g.exp = null; }
}
