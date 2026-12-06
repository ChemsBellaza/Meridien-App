/* =================== LE CAP (v96) ===================
   Estimer un nombre : on place son cap sur une échelle, puis on choisit l'ouverture. Plus elle est serrée, plus elle rapporte ;
   si la vraie valeur est en dehors, zéro.
   v122 : entre dans la rotation À LA PLACE de « Le compte est bon » (retiré le 6 déc. 2026), à la même position (14) : le nombre de jeux
   reste 41 (premier), aucune autre journée ne change. Côté serveur : migration 20261210000000 (formats.position 14). « Le compte est bon »
   reste défini dans FORMATS pour afficher l'historique des parties déjà jouées. Essai libre par l'adresse ?essai=cap : rien ne compte.
   Placé après pN_engines.js (ENG doit exister). */
FORMATS.lecap = { name: "Le Cap", color: "#1F6F8B", eng: "cap", per: 3, max: 300, man: "themes", themes: ["geo", "hist", "sciences"],
  sub: "Place ton cap sur le bon nombre, puis choisis l’ouverture. Plus elle est serrée, plus elle rapporte. En dehors, zéro." };
CHRONO.lecap = 25;
ART2.lecap = (r, rot) => bgr("#1F6F8B", "#2A7D99", rot) + `
  <circle cx="303" cy="128" r="86" fill="#134A5E"/><circle cx="296" cy="120" r="86" fill="#FFF6EC" stroke="#2A2333" stroke-width="5"/>
  <path d="M296 120L262 46a82 82 0 0 1 68 0z" fill="#FFD45C" stroke="#2A2333" stroke-width="4" stroke-linejoin="round"/>
  ${Array.from({ length: 12 }, (_, i) => `<line x1="296" y1="42" x2="296" y2="${i % 3 ? 50 : 58}" stroke="#2A2333" stroke-width="3" transform="rotate(${i * 30} 296 120)"/>`).join("")}
  <path d="M296 62l13 58h-26z" fill="#E8483B" stroke="#2A2333" stroke-width="4" stroke-linejoin="round"/><path d="M296 178l13-58h-26z" fill="#2A2333"/><circle cx="296" cy="120" r="9" fill="#FFF6EC" stroke="#2A2333" stroke-width="4"/>
  ${spark(390, 40, 9, "#FFD45C")}${spark(196, 196, 7, "#CDEAF3")}`;

// [question, réponse, unité ("an" pour une année), début et fin (seule la LARGEUR sert : voir capScale), pas, explication] ; niveaux Facile, Moyen, Difficile
const CAP_DATA = {
  geo: [
    [
      ["L’altitude de l’Everest", 8849, "m", 4000, 12000, 10, "La mesure annoncée en 2020 par la Chine et le Népal est de 8 849 mètres."],
      ["L’altitude du mont Blanc", 4806, "m", 2000, 7000, 10, "Environ 4 806 mètres : la calotte de glace fait varier la mesure d’une année à l’autre."],
      ["Le nombre d’États membres de l’Union européenne", 27, "pays", 10, 50, 1, "Ils sont 27 depuis le départ du Royaume-Uni, en 2020."],
      ["Le nombre d’États membres de l’ONU", 193, "pays", 80, 260, 1, "Le dernier arrivé est le Soudan du Sud, en 2011."],
      ["La longueur du Nil", 6650, "km", 3000, 14000, 50, "On donne le plus souvent environ 6 650 kilomètres."],
      ["Le tour de la Terre à l’équateur", 40075, "km", 10000, 65000, 100, "Environ 40 075 kilomètres."],
      ["La hauteur de la tour Eiffel, antenne comprise", 330, "m", 100, 600, 5, "Elle atteint 330 mètres depuis la pose d’une nouvelle antenne en 2022."],
      ["Le nombre d’États des États-Unis", 50, "États", 20, 75, 1, "Les deux derniers sont l’Alaska et Hawaï, en 1959."]
    ],
    [
      ["La longueur de la Seine", 775, "km", 200, 2000, 5, "Environ 775 kilomètres."],
      ["La superficie de la France métropolitaine", 550000, "km²", 300000, 1200000, 5000, "Environ 550 000 kilomètres carrés."],
      ["L’altitude du Kilimandjaro", 5895, "m", 3000, 8500, 10, "C’est le point culminant de l’Afrique."],
      ["La profondeur de la fosse des Mariannes", 10900, "m", 4000, 14000, 50, "Près de 11 000 mètres : c’est le point le plus profond des océans."],
      ["Le nombre de pays d’Afrique membres de l’ONU", 54, "pays", 25, 90, 1, "L’Afrique est le continent qui compte le plus d’États."],
      ["L’altitude du mont Fuji", 3776, "m", 1500, 6500, 10, "C’est le plus haut sommet du Japon."],
      ["La longueur du tunnel sous la Manche", 50, "km", 10, 120, 1, "Environ 50 kilomètres, en grande partie sous la mer."],
      ["L’altitude de l’Elbrouz", 5642, "m", 2500, 7500, 10, "Dans le Caucase, il culmine à 5 642 mètres."]
    ],
    [
      ["La superficie du lac Léman", 580, "km²", 100, 1500, 10, "Environ 580 kilomètres carrés, partagés entre la Suisse et la France."],
      ["L’altitude de l’Aconcagua", 6961, "m", 4000, 9500, 10, "En Argentine, c’est le plus haut sommet d’Amérique."],
      ["La longueur du Danube", 2850, "km", 1000, 5500, 25, "Environ 2 850 kilomètres jusqu’à la mer Noire."],
      ["La profondeur maximale du lac Baïkal", 1640, "m", 500, 4500, 10, "Environ 1 640 mètres : c’est le lac le plus profond du monde."],
      ["L’altitude du lac Titicaca", 3810, "m", 1000, 6000, 10, "À environ 3 810 mètres, entre le Pérou et la Bolivie."],
      ["La longueur de la frontière entre le Canada et les États-Unis", 8890, "km", 4000, 20000, 50, "Environ 8 890 kilomètres, Alaska comprise."],
      ["Le nombre de pays qui ont une frontière terrestre avec la Chine", 14, "pays", 4, 26, 1, "La Chine a 14 voisins, un record partagé avec la Russie."],
      ["La superficie de l’Islande", 103000, "km²", 20000, 300000, 1000, "Environ 103 000 kilomètres carrés."]
    ]
  ],
  hist: [
    [
      ["La chute du mur de Berlin", 1989, "an", 1900, 2020, 1, "Le mur tombe en novembre 1989."],
      ["Le premier voyage de Christophe Colomb vers l’Amérique", 1492, "an", 1100, 1800, 1, "Il atteint les Antilles en octobre 1492."],
      ["La prise de la Bastille", 1789, "an", 1500, 1950, 1, "Le 14 juillet 1789."],
      ["Le premier pas de l’être humain sur la Lune", 1969, "an", 1900, 2020, 1, "Neil Armstrong y pose le pied en juillet 1969."],
      ["La fin de la Seconde Guerre mondiale", 1945, "an", 1880, 2000, 1, "L’Allemagne capitule en mai, le Japon en septembre."],
      ["La bataille de Marignan", 1515, "an", 1100, 1750, 1, "François Ier la remporte l’année de son sacre."],
      ["Le début de la Première Guerre mondiale", 1914, "an", 1820, 1980, 1, "Elle éclate à l’été 1914."],
      ["Le sacre de Charlemagne comme empereur", 800, "an", 300, 1500, 1, "Le pape le couronne à Rome, le jour de Noël."]
    ],
    [
      ["La prise de Constantinople par les Ottomans", 1453, "an", 1000, 1800, 1, "La ville tombe en mai 1453."],
      ["L’abolition définitive de l’esclavage en France", 1848, "an", 1650, 1980, 1, "Victor Schœlcher en est l’un des principaux artisans."],
      ["L’édit de Nantes", 1598, "an", 1300, 1850, 1, "Henri IV accorde des droits aux protestants."],
      ["L’ordonnance qui accorde le droit de vote aux femmes en France", 1944, "an", 1850, 2000, 1, "Elles votent pour la première fois en 1945."],
      ["La bataille d’Hastings", 1066, "an", 700, 1500, 1, "Guillaume le Conquérant devient roi d’Angleterre."],
      ["L’inauguration de la tour Eiffel", 1889, "an", 1780, 1980, 1, "Elle est construite pour l’Exposition universelle."],
      ["L’abolition de la peine de mort en France", 1981, "an", 1880, 2020, 1, "La loi est défendue par Robert Badinter."],
      ["La bataille de Waterloo", 1815, "an", 1650, 1950, 1, "Elle met fin à l’aventure de Napoléon."]
    ],
    [
      ["Les traités de Westphalie", 1648, "an", 1200, 1800, 1, "Ils mettent fin à la guerre de Trente Ans."],
      ["La bataille de Lépante", 1571, "an", 1100, 1750, 1, "Une flotte chrétienne y bat la flotte ottomane."],
      ["Le traité de Verdun, qui partage l’empire de Charlemagne", 843, "an", 400, 1400, 1, "Ses trois petits-fils se partagent l’empire."],
      ["L’ordonnance de Villers-Cotterêts", 1539, "an", 1300, 2000, 1, "Elle impose le français dans les actes officiels."],
      ["La prise de Jérusalem par la première croisade", 1099, "an", 800, 2000, 1, "La ville est prise en juillet 1099."],
      ["L’indépendance d’Haïti", 1804, "an", 1600, 1950, 1, "Elle est proclamée le 1er janvier 1804."],
      ["La chute de l’Empire romain d’Occident", 476, "an", 100, 1000, 1, "La date retenue est la déposition de Romulus Augustule."],
      ["La Grande Charte (Magna Carta) en Angleterre", 1215, "an", 900, 1600, 1, "Le roi Jean sans Terre doit l’accepter."]
    ]
  ],
  sciences: [
    [
      ["Le nombre d’os d’un squelette humain adulte", 206, "os", 80, 400, 1, "Les bébés en ont davantage : certains se soudent en grandissant."],
      ["Le nombre de dents d’un adulte, dents de sagesse comprises", 32, "dents", 18, 50, 1, "Huit incisives, quatre canines, huit prémolaires et douze molaires."],
      ["La distance moyenne entre la Terre et la Lune", 384000, "km", 100000, 800000, 2000, "Environ 384 000 kilomètres."],
      ["La vitesse de la lumière dans le vide", 300000, "km/s", 100000, 600000, 2000, "Près de 300 000 kilomètres par seconde."],
      ["Le nombre de paires de chromosomes d’une cellule humaine", 23, "paires", 8, 60, 1, "Soit 46 chromosomes."],
      ["Le nombre d’éléments du tableau périodique", 118, "éléments", 60, 200, 1, "La septième ligne a été complétée avec des éléments créés en laboratoire."],
      ["La durée de la gestation chez l’éléphant d’Afrique", 22, "mois", 6, 36, 1, "C’est la plus longue des mammifères terrestres."],
      ["La durée que met la Lune à faire le tour de la Terre", 27, "jours", 5, 70, 1, "Un peu plus de 27 jours par rapport aux étoiles."]
    ],
    [
      ["La vitesse du son dans l’air à 20 °C", 343, "m/s", 100, 900, 5, "Environ 343 mètres par seconde."],
      ["Le zéro absolu", -273, "°C", -500, 0, 1, "Précisément −273,15 °C."],
      ["La température de fusion du fer", 1538, "°C", 500, 3000, 10, "Vers 1 538 °C."],
      ["L’âge de la Terre", 4540, "millions d’années", 1000, 10000, 50, "Environ 4,5 milliards d’années."],
      ["La durée d’une année sur Mars, en jours terrestres", 687, "jours", 400, 1500, 5, "Presque deux années terrestres."],
      ["La durée d’une année sur Mercure, en jours terrestres", 88, "jours", 20, 300, 2, "C’est la planète qui tourne le plus vite autour du Soleil."],
      ["La part de l’azote dans l’air sec", 78, "%", 30, 100, 1, "L’oxygène n’en représente qu’environ 21 %."],
      ["Le nombre de dents de lait d’un enfant", 20, "dents", 8, 40, 1, "Dix en haut et dix en bas."]
    ],
    [
      ["La température à la surface du Soleil", 5500, "°C", 1000, 12000, 100, "Environ 5 500 °C. Au centre, on atteint des millions de degrés."],
      ["La température de fusion du tungstène", 3422, "°C", 2000, 7000, 25, "C’est le métal qui fond à la plus haute température."],
      ["Le numéro atomique de l’or", 79, "", 20, 118, 1, "Un noyau d’or contient 79 protons."],
      ["L’âge de l’Univers", 13800, "millions d’années", 4000, 22000, 100, "Environ 13,8 milliards d’années, selon les mesures actuelles."],
      ["La période de la comète de Halley", 76, "ans", 20, 200, 1, "Environ 76 ans. Son dernier passage près du Soleil date de 1986."],
      ["Le diamètre de la Terre à l’équateur", 12756, "km", 8000, 30000, 100, "Environ 12 756 kilomètres."],
      ["La température de fusion de l’or", 1064, "°C", 200, 2500, 10, "Vers 1 064 °C."],
      ["La durée d’un tour de Vénus sur elle-même, en jours terrestres", 243, "jours", 20, 500, 2, "Vénus met plus de temps à tourner sur elle-même qu’à faire le tour du Soleil."]
    ]
  ]
};

// ouvertures : demi-largeur en part de l'échelle, et part des points de la question
const CAP_OPEN = [{ label: "Large", half: .11, gain: .35 }, { label: "Moyenne", half: .05, gain: .65 }, { label: "Serrée", half: .018, gain: 1 }]; // v98 : marges resserrées (avant : .15, .07, .025)
const capNum = (v, unit) => (unit === "an" ? String(v) : fmtNum(v));
const capVal = (v, unit) => capNum(v, unit) + (unit && unit !== "an" ? " " + unit : "");
function capBounds(q, guess, open) {
  const h = (q.max - q.min) * CAP_OPEN[open].half;
  return { lo: guess - h, hi: guess + h };
}
const capPct = (q, v) => Math.max(0, Math.min(100, 100 * (v - q.min) / (q.max - q.min)));
function capBand(q, guess, open, truth) {
  const b = capBounds(q, guess, open), a = capPct(q, b.lo), z = capPct(q, b.hi);
  return `<div class="capband" aria-hidden="true"><i class="capzone" style="left:${a}%;width:${z - a}%"></i>${truth === undefined ? "" : `<i class="captruth" style="left:${capPct(q, truth)}%"></i>`}</div><div class="capends num"><span>${capNum(q.min, q.unit)}</span><span>${capNum(q.max, q.unit)}</span></div>`;
}
function capRange(q, guess, open) { // « de X à Y » : bornes arrondies au pas, vers l'intérieur
  const b = capBounds(q, guess, open), lo = Math.max(q.min, Math.ceil(b.lo / q.step) * q.step), hi = Math.min(q.max, Math.floor(b.hi / q.step) * q.step);
  return { lo, hi, text: lo === hi ? `exactement ${capVal(lo, q.unit)}` : `de ${capNum(lo, q.unit)} à ${capVal(hi, q.unit)}` };
}

// l'échelle glisse au hasard à chaque question (même tirage pour tous) : la réponse n'a pas de place habituelle, et le départ au milieu ne rapporte rien de plus
function capScale(a, rand) {
  const [q, v, unit, min, max, step, fact] = a, span = max - min, grid = Math.max(step, Math.pow(10, Math.floor(Math.log10(span / 20))));
  let lo = Math.round((v - span * (.1 + .8 * rand())) / grid) * grid;
  if (unit !== "°C") lo = Math.max(0, lo);
  if (unit === "%") lo = Math.min(lo, 100 - span);
  if (unit === "an") lo = Math.min(lo, 2030 - span); // pas d'années dans le futur
  return { q, v, unit, min: lo, max: lo + span, step, fact };
}

ENG.cap = {
  diffHint: ["Les grands repères", "Il faut de bons repères", "Pour les navigateurs aguerris"],
  build(g, m, d) {
    return fromPool(g, CAP_DATA[m.key][d], FORMATS[g.fmt].per, `cap|${m.key}|${d}`).map(a => capScale(a, roundRng(g, "cap|" + a[0])));
  },
  start(g) {
    const q = g.qs[g.qi];
    g.st.cap = Math.round((q.min + q.max) / 2 / q.step) * q.step; // toujours au milieu : le point de départ n'indique rien
    g.st.open = 1; g.st.touched = false;
  },
  view(g) {
    const q = g.qs[g.qi], rev = g.phase === "reveal", st = g.st, r = capRange(q, st.cap, st.open), unit = q.unit === "an" || !q.unit ? "" : q.unit;
    const head = `<div><div class="mono muted" style="margin-bottom:4px">${q.unit === "an" ? "En quelle année ?" : "À ton avis ?"}</div><h2 class="qtitle">${esc(q.q)}</h2></div>`;
    if (rev) return `${head}<div class="yearbig num">${capNum(q.v, q.unit)} <small>${esc(unit)}</small></div>${capBand(q, st.cap, st.open, q.v)}<p class="note center">Ton cap : ${r.text}.</p>`;
    return `${head}
      <div class="yearbig num" id="capbig">${capNum(st.cap, q.unit)} <small>${esc(unit)}</small></div>
      <div id="capvis">${capBand(q, st.cap, st.open)}</div>
      <input type="range" id="capr" min="${q.min}" max="${q.max}" step="${q.step}" value="${st.cap}" aria-label="Ton cap">
      <div class="yearctl two"><button data-g="cap" data-v="-1" aria-label="Moins">−${fmtNum(q.step)}</button><button data-g="cap" data-v="1" aria-label="Plus">+${fmtNum(q.step)}</button></div>
      <p class="note center" id="captext" aria-live="polite">Ton cap : ${r.text}.</p>
      <div class="seg light three capopen" role="group" aria-label="Ouverture du cap">${CAP_OPEN.map((o, i) => `<button data-g="capopen" data-v="${i}" aria-pressed="${st.open === i}">${o.label}<b class="num">${Math.round(o.gain * 100)}\u00a0%</b><small>${Math.round(unitOf(g) * o.gain * CONFIG.mult[g.diffs[g.round]])} pts</small></button>`).join("")}</div>
      <p class="note center capnote">Le pourcentage : la part des points de la question que tu gagnes si la réponse est dans ton cap.</p>
      <button class="btn stickybtn" data-g="capok">Fixer le cap</button>`;
  },
  act(g, a, v) {
    if (g.phase !== "q") return;
    const q = g.qs[g.qi], st = g.st;
    if (a === "cap") { st.cap = Math.max(q.min, Math.min(q.max, st.cap + (+v) * q.step)); st.touched = true; capSync(); return true; }
    if (a === "capopen") { st.open = +v; st.touched = true; capSync(); return true; }
    if (a === "capok") {
      const r = capRange(q, st.cap, st.open), hit = q.v >= r.lo && q.v <= r.hi, ans = capVal(q.v, q.unit);
      award(hit ? Math.round(unitOf(g) * CAP_OPEN[st.open].gain) : 0, {
        ans: `${hit ? "Dans ton cap." : "Hors de ton cap."} Réponse : ${ans}. Tu visais ${r.text}.`,
        fact: q.fact, learn: [{ t: q.q, f: ans }]
      });
      return true;
    }
  }
};
function capSync() { // met à jour sans reconstruire l'écran (le curseur reste sous le doigt)
  const q = game.qs[game.qi], st = game.st, unit = q.unit === "an" || !q.unit ? "" : q.unit;
  const big = document.getElementById("capbig"), vis = document.getElementById("capvis"), txt = document.getElementById("captext"), rg = document.getElementById("capr");
  if (big) big.innerHTML = `${capNum(st.cap, q.unit)} <small>${esc(unit)}</small>`;
  if (vis) vis.innerHTML = capBand(q, st.cap, st.open);
  if (txt) txt.textContent = `Ton cap : ${capRange(q, st.cap, st.open).text}.`;
  if (rg && +rg.value !== st.cap) rg.value = st.cap;
  document.querySelectorAll('[data-g="capopen"]').forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.v === st.open)));
}
document.addEventListener("input", e => { if (game && game.phase === "q" && e.target.id === "capr") { game.st.cap = +e.target.value; game.st.touched = true; capSync(); } });

// essai du jeu avant son arrivée dans le calendrier : adresse ?essai=cap. Rien n'est compté (g.essai : voir finishTry)
function capTry() {
  if (!store.profile || !store.profile.pet || game) return;
  startGame(true, "lecap"); game.essai = true; renderGame();
}
if (/[?&]essai=cap\b/.test(location.search)) window.addEventListener("load", () => setTimeout(() => { history.replaceState(null, "", location.pathname); capTry(); }, 600));
