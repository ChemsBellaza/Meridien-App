/* =================== L'INTERROGATOIRE ===================
   Un pays coupable se cache parmi 9, 12 ou 16 suspects. On choisit ses questions, le coupable répond oui ou non, on barre SOI-MÊME les innocents
   (l'appli ne corrige rien avant la fin), puis on accuse. Une seconde accusation est possible, pour 40 % des points.
   Une question n'est proposée que si la réponse est nette pour TOUS les suspects : un pays trop près d'un seuil, ou dont le cas se discute, l'écarte.
   En semaine dès le 28 décembre 2026, et le dimanche (pQ_exped.js). Essai par l'adresse ?essai=interrogatoire : rien ne compte. Placé après pN_itin.js (itinGraph). */
FORMATS.interro = { name: "L'Interrogatoire", color: "#3B4A8C", eng: "interro", per: 1, max: 300, man: "kinds", special: true, map: true,
  kinds: { eu: { label: "Europe", color: "#3B4A8C" }, af: { label: "Afrique", color: "#C2562F" }, as: { label: "Asie", color: "#8A4FA8" }, am: { label: "Amériques", color: "#1F7A6B" } },
  sub: "Un pays coupable se cache parmi les suspects. Démasque-le en quelques questions.",
  how: ["Touche une question. Le coupable répond toujours la vérité, par oui ou par non.", "Touche les pays qui ne collent pas à sa réponse pour les barrer.", "Quand il n'en reste qu'un, accuse-le. Moins de questions, plus de points."] };
CHRONO.interro = 120;
ART2.interro = (r, rot) => bgr("#3B4A8C", "#475798", rot) + `
  <g transform="translate(-20 0)">
  ${[[214, 60], [268, 60], [214, 122], [322, 122], [268, 122], [322, 60]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="44" height="50" rx="8" fill="${i === 3 ? "#FFD45C" : "#FFF6EC"}" stroke="#2A2333" stroke-width="4"/>${i === 3 ? "" : `<path d="M${x + 9} ${y + 11}l26 28M${x + 35} ${y + 11}l-26 28" stroke="#E8483B" stroke-width="5" stroke-linecap="round"/>`}`).join("")}
  <text x="344" y="160" text-anchor="middle" font-size="36" font-weight="900" font-family="Unbounded, sans-serif" fill="#2A2333">?</text>
  <circle cx="350" cy="146" r="40" fill="none" stroke="#2A2333" stroke-width="8"/><path d="M379 176l22 24" stroke="#2A2333" stroke-width="13" stroke-linecap="round"/>
  ${spark(196, 40, 8, "#FFD45C")}${spark(388, 50, 9, "#C9D2F5")}</g>`;

const INT_N = [9, 12, 16], INT_MAXQ = [4, 5, 6], INT_HAND = 4, INT_PTS = [1, 1, 1, 1, .9, .8, .7], INT_SECOND = .4;
const INT_REALM = ["CAN", "AUS", "NZL", "JAM", "BHS", "BLZ", "PNG", "SLB", "ATG", "GRD", "KNA", "LCA", "VCT"]; // même souverain que le Royaume-Uni : « monarchie » se discute
const INT_NOBORD = ["FRA NLD", "ESP GBR", "MAR MRT", "AFG IND", "ALB SRB"]; // frontières qui se discutent (territoires lointains ou contestés)
const intDe = n => `de ${n}`.replace(/^de le /, "du ").replace(/^de les /, "des ").replace(/^de (?=[AEIOUÉÈÎ]|Haï)/, "d’");
// faits qui parlent d'un pays : [famille, continents où la question a un sens, question, à barrer si oui, à barrer si non, pays pour qui c'est vrai, pays où cela se discute]
const INT_FACTS = [
  ["lang", "af am eu", "Le français est-il officiel chez toi ?", "les pays sans français officiel", "les pays où le français est officiel", "FRA BEL CHE LUX CAN HTI SEN CIV BEN TGO GIN CMR GAB COG COD CAF TCD DJI BDI RWA MDG COM GNQ", "MLI BFA NER MAR DZA TUN MRT LBN VUT MUS SYC"],
  ["lang", "am", "L’espagnol est-il officiel chez toi ?", "les pays où l’espagnol n’est pas officiel", "les pays où l’espagnol est officiel", "ESP MEX GTM HND SLV NIC CRI PAN CUB DOM COL VEN ECU PER BOL CHL ARG PRY URY GNQ", "USA BLZ PHL"],
  ["lang", "af as", "L’arabe est-il officiel chez toi ?", "les pays sans arabe officiel", "les pays où l’arabe est officiel", "MAR DZA TUN LBY EGY SDN MRT SOM DJI COM TCD LBN SYR JOR IRQ SAU YEM OMN ARE QAT BHR KWT", "ERI ISR MLI NER SSD SEN TZA IRN TUR"],
  ["lang", "af am", "Le portugais est-il officiel chez toi ?", "les pays où le portugais n’est pas officiel", "les pays où le portugais est officiel", "PRT BRA AGO MOZ GNB CPV STP TLS", "GNQ"],
  ["cote", "eu af", "As-tu une côte sur la Méditerranée ?", "les pays sans côte méditerranéenne", "les pays qui bordent la Méditerranée", "ESP FRA ITA MLT SVN HRV BIH MNE ALB GRC TUR CYP SYR LBN ISR EGY LBY TUN DZA MAR", "GBR PRT"],
  ["cote", "am", "As-tu une côte sur le Pacifique ?", "les pays sans côte pacifique", "les pays qui bordent le Pacifique", "CAN USA MEX GTM SLV HND NIC CRI PAN COL ECU PER CHL JPN RUS AUS NZL PNG PHL FJI SLB VUT", "CHN KOR PRK VNM KHM THA MYS SGP IDN BRN TLS FRA GBR"],
  ["cote", "af as", "As-tu une côte sur l’océan Indien ?", "les pays sans côte sur l’océan Indien", "les pays qui bordent l’océan Indien", "ZAF MOZ TZA KEN SOM MDG COM MUS SYC IND LKA BGD MMR THA IDN MDV PAK IRN OMN YEM AUS", "ERI DJI SDN EGY SAU ARE QAT BHR KWT IRQ JOR ISR MYS SGP TLS SWZ FRA GBR"],
  ["relief", "am", "Les Andes te traversent-elles ?", "les pays sans les Andes", "les pays des Andes", "ARG BOL CHL COL ECU PER VEN", ""],
  ["relief", "eu", "As-tu une partie des Alpes ?", "les pays sans les Alpes", "les pays des Alpes", "FRA ITA CHE AUT DEU SVN LIE", "HUN HRV"],
  ["relief", "af", "As-tu une partie du Sahara ?", "les pays sans désert du Sahara", "les pays du Sahara", "MAR DZA TUN LBY EGY MRT MLI NER TCD SDN", "NGA BFA SEN ERI ETH CAF CMR SSD"],
  ["relief", "eu", "Le Danube passe-t-il chez toi ?", "les pays sans le Danube", "les pays du Danube", "AUT BGR DEU HRV HUN MDA ROU SRB SVK UKR", ""],
  ["relief", "af am", "L’équateur te traverse-t-il ?", "les pays que l’équateur ne traverse pas", "les pays que l’équateur traverse", "GAB COG COD UGA KEN SOM IDN COL ECU BRA", "GNQ STP MDV KIR"],
  ["passe", "eu as", "Faisais-tu partie de l’URSS ?", "les pays hors de l’ex-URSS", "les pays de l’ex-URSS", "RUS UKR BLR MDA EST LVA LTU GEO ARM AZE KAZ UZB TKM KGZ TJK", ""],
  ["foot", "af am eu as", "As-tu déjà accueilli la Coupe du monde de foot ?", "les pays qui ne l’ont pas accueillie", "les pays qui l’ont accueillie", "URY ITA FRA BRA CHE SWE CHL MEX ARG DEU ESP USA JPN KOR ZAF RUS QAT CAN", "GBR"],
  ["lang", "eu", "L’allemand est-il officiel chez toi ?", "les pays où l’allemand n’est pas officiel", "les pays où l’allemand est officiel", "DEU AUT CHE LIE LUX BEL", "ITA"],
  ["lang", "eu as", "L’alphabet cyrillique est-il officiel chez toi ?", "les pays sans alphabet cyrillique", "les pays qui écrivent en cyrillique", "RUS UKR BLR BGR SRB MKD KAZ KGZ TJK MNG", "BIH MNE MDA UZB"],
  ["lang", "af am", "L’anglais est-il officiel chez toi ?", "les pays où l’anglais n’est pas officiel", "les pays où l’anglais est officiel", "NGA GHA KEN UGA ZMB ZWE MWI BWA NAM ZAF LSO SWZ GMB SLE LBR SSD CMR RWA CAN JAM BHS BLZ GUY TTO BRB ATG DMA GRD KNA LCA VCT", "USA TZA SDN ETH ERI BDI SOM MUS SYC"],
  ["cote", "eu", "As-tu une côte sur la mer Baltique ?", "les pays sans côte sur la Baltique", "les pays qui bordent la Baltique", "SWE FIN EST LVA LTU POL DEU DNK RUS", "NOR"],
  ["cote", "eu", "As-tu une côte sur la mer du Nord ?", "les pays sans côte sur la mer du Nord", "les pays qui bordent la mer du Nord", "GBR FRA BEL NLD DEU DNK NOR", "SWE"],
  ["cote", "eu as", "As-tu une côte sur la mer Noire ?", "les pays sans côte sur la mer Noire", "les pays qui bordent la mer Noire", "BGR ROU UKR RUS TUR GEO", "MDA"],
  ["cote", "af", "As-tu une côte sur l’Atlantique ?", "les pays sans côte atlantique", "les pays qui bordent l’Atlantique", "MAR MRT SEN GMB GNB GIN SLE LBR CIV GHA TGO BEN NGA CMR GNQ GAB COG COD AGO NAM ZAF CPV STP", ""],
  ["cote", "am", "As-tu une côte sur la mer des Caraïbes ?", "les pays sans côte sur la mer des Caraïbes", "les pays qui bordent la mer des Caraïbes", "MEX BLZ GTM HND NIC CRI PAN COL VEN CUB JAM HTI DOM TTO ATG DMA GRD KNA LCA VCT", "BRB BHS USA GUY SUR"],
  ["cote", "as", "As-tu une côte sur le golfe Persique ?", "les pays sans côte sur le golfe Persique", "les pays qui bordent le golfe Persique", "IRN IRQ KWT SAU BHR QAT ARE", "OMN"],
  ["cote", "as", "Touches-tu la mer Caspienne ?", "les pays loin de la Caspienne", "les pays qui bordent la Caspienne", "RUS KAZ AZE TKM IRN", ""],
  ["relief", "eu", "Le Rhin passe-t-il chez toi ?", "les pays sans le Rhin", "les pays du Rhin", "CHE LIE AUT DEU FRA NLD", "ITA"],
  ["relief", "af", "As-tu une rive sur le lac Victoria ?", "les pays loin du lac Victoria", "les pays du lac Victoria", "UGA KEN TZA", ""],
  ["relief", "as", "As-tu une partie de l’Himalaya ?", "les pays sans l’Himalaya", "les pays de l’Himalaya", "CHN IND NPL BTN PAK", "AFG MMR"],
  ["relief", "as", "Le Mékong passe-t-il chez toi ?", "les pays sans le Mékong", "les pays du Mékong", "CHN MMR LAO THA KHM VNM", ""],
  ["relief", "am", "As-tu une partie de l’Amazonie ?", "les pays sans forêt amazonienne", "les pays de l’Amazonie", "BRA PER COL ECU BOL VEN GUY SUR", ""],
  ["coin", "am", "Es-tu en Amérique du Sud ?", "les pays hors d’Amérique du Sud", "les pays d’Amérique du Sud", "ARG BOL BRA CHL COL ECU GUY PRY PER SUR URY VEN", "TTO"],
  ["coin", "am", "Es-tu en Amérique centrale ?", "les pays hors d’Amérique centrale", "les pays d’Amérique centrale", "BLZ GTM HND SLV NIC CRI PAN", "MEX"],
  ["coin", "as", "Es-tu sur la péninsule Arabique ?", "les pays hors de la péninsule Arabique", "les pays de la péninsule Arabique", "SAU YEM OMN ARE QAT", "KWT BHR JOR IRQ"],
  ["club", "as", "Es-tu en Asie du Sud-Est, membre de l’ASEAN ?", "les pays hors de l’ASEAN", "les pays de l’ASEAN", "IDN MYS PHL SGP THA BRN VNM LAO MMR KHM", "TLS"],
  ["club", "af", "Paie-t-on en francs CFA chez toi ?", "les pays sans franc CFA", "les pays du franc CFA", "BEN BFA CIV GNB MLI NER SEN TGO CMR CAF TCD COG GAB GNQ", "COM"],
  ["passe", "eu", "Faisais-tu partie de la Yougoslavie ?", "les pays hors de l’ex-Yougoslavie", "les pays de l’ex-Yougoslavie", "SVN HRV BIH SRB MNE MKD", ""],
  ["passe", "am", "Les Mayas vivaient-ils chez toi ?", "les pays hors du monde maya", "les pays du monde maya", "MEX GTM BLZ HND SLV", ""],
  ["passe", "am", "L’Empire inca s’étendait-il chez toi ?", "les pays hors de l’Empire inca", "les pays de l’Empire inca", "PER ECU BOL CHL ARG COL", "BRA"],
  ["drap", "eu", "As-tu une croix nordique sur ton drapeau ?", "les pays sans croix nordique", "les pays à croix nordique", "DNK SWE NOR FIN ISL", ""],
  ["route", "eu af as am", "Roule-t-on à gauche chez toi ?", "les pays où l’on roule à droite", "les pays où l’on roule à gauche", "GBR IRL MLT CYP JPN IND PAK BGD LKA NPL BTN THA MYS SGP IDN BRN MDV TLS ZAF NAM BWA ZWE ZMB MWI MOZ TZA KEN UGA LSO SWZ MUS SYC JAM BHS BRB TTO GUY SUR ATG DMA GRD KNA LCA VCT", ""],
  ["foot", "eu as am", "As-tu déjà accueilli les JO d’été ?", "les pays qui ne les ont pas accueillis", "les pays qui les ont accueillis", "GRC FRA GBR SWE BEL NLD FIN ITA DEU ESP RUS JPN KOR CHN USA CAN MEX BRA", "UKR BLR EST"],
  ["ile", "as am eu af", "Es-tu une île ou un archipel ?", "les pays qui touchent un continent", "les îles", "ISL CUB JAM MDG JPN PHL LKA CYP MLT TTO BHS NZL BHR SGP CPV COM MUS SYC MDV FJI VUT SLB", "IRL GBR HTI DOM IDN TLS PNG BRN MYS DNK GNQ STP AUS"]
];
// part du pays (boîte du tracé principal) au-delà d'une ligne : oui au-dessus de 85 %, non sous 15 %, sinon la question ne se pose pas
function intSide(c, axis, v) {
  const b = MAP.shapes[c.id] && MAP.shapes[c.id].mb; if (!b) return null;
  const lo = b[axis], hi = b[axis + 2], s = Math.max(0, Math.min(1, (hi - v) / (hi - lo)));
  return s > .85 ? true : s < .15 ? false : null;
}
const intOver = (v, t) => (Math.abs(v / t - 1) < .12 ? null : v > t);
const intNum = c => ({ pop: `${String(c.pop >= 10 ? Math.round(c.pop) : c.pop).replace(".", ",")} millions d’habitants`, area: `${fmtNum(Math.round(c.area) * 1000)} km²` });
// les questions pour ces suspects : { f: famille, t: question, fn(pays) → oui, non ou null si cela se discute, si: [à barrer après un oui, après un non], proof, loc: propre à la région ou aux suspects }
// « Plus grand que… », « plus peuplé que… », « une frontière avec… » : la comparaison se fait toujours avec un pays de la liste (pour lui-même, la réponse est non).
function intAll(kind, ids) {
  const L = [], add = (f, t, fn, y, n, loc, proof) => L.push({ f, t, fn, si: [y, n], loc: !!loc, proof });
  if (kind === "af" || kind === "am") add("pos", "Es-tu surtout au nord de l’équateur ?", c => intSide(c, 1, 0), "les pays au sud de l’équateur", "les pays au nord de l’équateur");
  add("mer", "Es-tu privé d’accès à la mer ?", c => (["KAZ", "AZE", "TKM"].includes(c.id) ? null : c.land), "les pays qui ont une côte", "les pays sans accès à la mer");
  add("roi", "Es-tu une monarchie ?", c => (INT_REALM.includes(c.id) ? null : c.mon), "les républiques", "les monarchies");
  if (kind === "eu") {
    add("club", "Es-tu membre de l’Union européenne ?", c => c.eu, "les pays hors de l’Union européenne", "les pays de l’Union européenne", 1);
    add("club", "Es-tu membre de l’OTAN ?", c => c.nato, "les pays hors de l’OTAN", "les pays de l’OTAN", 1);
    add("club", "Paie-t-on en euros chez toi ?", c => (["MNE"].includes(c.id) ? null : c.euro), "les pays hors de la zone euro", "les pays de la zone euro", 1);
  }
  const G = itinGraph(), of = id => (id === "FRA" ? 590 : CBY[id].area); // France : la question reste muette pour les pays entre la métropole et l'ensemble
  ids.forEach(id => {
    const n = leN(CBY[id]);
    add("taille", `Es-tu plus peuplé que ${n} ?`, c => (c.id === id ? false : intOver(c.pop, CBY[id].pop)), `${n} et les pays moins peuplés`, `les pays plus peuplés que ${n}`, 0, "pop");
    add("taille", `Es-tu plus grand que ${n} ?`, c => (c.id === id ? false : (id === "FRA" && c.area > 480 && c.area < 740) ? null : intOver(of(c.id), of(id))), `${n} et les pays plus petits`, `les pays plus grands que ${n}`, 0, "area");
    if (G[id]) add("vois", `As-tu une frontière avec ${n} ?`, c => (c.id === id ? false : INT_NOBORD.includes([c.id, id].sort().join(" ")) ? null : !!(G[c.id] && G[c.id].has(id))), `les pays qui ne touchent pas ${n}`, `les voisins ${intDe(n)}`, 1);
  });
  INT_FACTS.forEach(([f, k, t, y, n, yes, vague]) => { if (k.split(" ").includes(kind)) { const Y = new Set(yes.split(" ")), V = new Set(vague.split(" ")); add(f, t, c => (V.has(c.id) ? null : Y.has(c.id)), y, n, 1); } });
  return L;
}
const intPool = (kind, d) => COUNTRIES.filter(c => c.cont === kind && c.tier <= d + 1 && c.name.length <= 20 && MAP.shapes[c.id] && MAP.shapes[c.id].mb);
// la pioche : questions nettes pour tous les suspects et qui les séparent ; deux questions qui partagent la liste pareil font double emploi
function intDeck(ids, all, r) {
  const deck = [];
  for (const { f, t, fn, si, proof, loc } of shuffle(all, r).sort((a, b) => b.loc - a.loc)) { // à partage égal, la question propre à la région l'emporte
    const a = ids.map(id => fn(CBY[id])), yes = a.filter(x => x === true).length;
    if (a.includes(null) || !yes || yes === ids.length) continue;
    if (deck.some(q => q.a.every((x, i) => x === a[i]) || q.a.every((x, i) => x !== a[i]))) continue;
    if (f === "taille" && deck.filter(q => q.f === f).length > 5) continue;
    deck.push({ f, t, a, si, proof, loc });
  }
  return deck;
}
// suspects encore possibles d'après les réponses, et les questions proposées : seulement celles qui les séparent encore, quatre familles différentes si possible,
// et toujours au moins une bonne (qui en écarte environ la moitié). Une question déjà sous les yeux reste tant qu'elle sert.
const intPoss = (q, asked) => q.ids.map((_, i) => i).filter(i => asked.every(k => q.deck[k].a[i] === q.deck[k].a[q.cul]));
function intHand(q, asked, old) {
  const P = intPoss(q, asked), cut = k => Math.min(P.filter(i => q.deck[k].a[i]).length, P.filter(i => !q.deck[k].a[i]).length);
  const free = q.deck.map((_, k) => k).filter(k => !asked.includes(k) && cut(k) > 0), hand = old.map(k => (free.includes(k) ? k : -1));
  while (hand.length < INT_HAND) hand.push(-1);
  // d'abord une question propre à la région ou aux suspects, d'un thème absent de la main ; une seule question générale (taille, population, mer, régime) à la fois
  const rank = k => { const D = q.deck[k], H = hand.filter(h => h >= 0), same = H.some(h => q.deck[h].f === D.f), gen = !D.loc && H.some(h => !q.deck[h].loc); return (gen ? 8 : 0) + (same ? 4 : 0) + (D.loc ? 0 : 2) + (cut(k) >= Math.min(2, P.length * .3) ? 0 : 3); };
  const good = k => cut(k) >= P.length * .3;
  for (let i = 0; i < hand.length; i++) if (hand[i] < 0) {
    const c = free.filter(k => !hand.includes(k)).map(k => [rank(k), k]).sort((a, b) => a[0] - b[0]).map(x => x[1]), last = hand.indexOf(-1) === hand.lastIndexOf(-1);
    const need = last && !hand.some(h => h >= 0 && good(h)); hand[i] = (need ? c.find(good) ?? [...c].sort((a, b) => cut(b) - cut(a))[0] : c[0]) ?? -1;
  }
  return hand.filter(k => k >= 0);
}
function intSolve(q) { // un bon enquêteur (il coupe la liste au plus près de la moitié) arrive-t-il au bout ?
  const asked = []; let hand = intHand(q, asked, []);
  while (hand.length && asked.length < q.maxq) {
    const P = intPoss(q, asked), k = [...hand].sort((a, b) => Math.abs(P.filter(i => q.deck[a].a[i]).length - P.length / 2) - Math.abs(P.filter(i => q.deck[b].a[i]).length - P.length / 2))[0];
    asked.push(k); hand = intHand(q, asked, hand);
  }
  return { left: intPoss(q, asked).length, n: asked.length };
}
function intCase(kind, d, r) {
  const pool = intPool(kind, d), n = INT_N[d]; let best = null;
  for (let t = 0; t < 160; t++) {
    let list = shuffle(pool, r);
    if (d === 2) { // Difficile : des pays proches les uns des autres
      const o = MAP.shapes[list[0].id].cen, far = c => haversine({ lon: o[0], lat: o[1] }, { lon: MAP.shapes[c.id].cen[0], lat: MAP.shapes[c.id].cen[1] });
      list = shuffle(list.map(c => [far(c), c]).sort((a, b) => a[0] - b[0]).slice(0, Math.round(n * 1.6)).map(x => x[1]), r);
    }
    if (new Set(list.slice(0, n)).size < n) continue;
    const ids = list.slice(0, n).sort((a, b) => a.name.localeCompare(b.name, "fr")).map(c => c.id), deck = intDeck(ids, intAll(kind, ids), r);
    if (deck.length < 8 || new Set(deck.map(x => x.f)).size < 5) continue;
    const q = { ids, deck, maxq: INT_MAXQ[d], cul: Math.floor(r() * n) }, s = intSolve(q);
    if (t < 120 && intHand(q, [], []).filter(k => !q.deck[k].loc).length > 1) continue; // la première main parle de la région
    if (s.left === 1 && s.n >= 3) return q;
    if (!best || s.left < best.s) best = { s: s.left, q };
  }
  return best && best.q;
}
const intLeft = st => st.out.map((x, i) => (x ? -1 : i)).filter(i => i >= 0);
const intName = id => `${flagOf(CBY[id])} ${esc(CBY[id].name)}`;

ENG.interro = {
  needsMap: true, board: true, nextWord: "Affaire suivante",
  diffHint: ["9 suspects connus, 4 questions", "12 suspects, 5 questions", "16 suspects voisins, 6 questions"],
  build(g, m, d) { return [{ kind: m.key, d }]; },
  start(g) {
    const q = g.qs[g.qi];
    if (!MAP.ready) { g.st = { wait: !MAP.failed }; return; }
    if (!q.ids) Object.assign(q, intCase(q.kind, q.d, roundRng(g, "int")));
    g.st = { out: q.ids.map(() => false), asked: [], hand: intHand(q, [], []), tries: 0, acc: false, pick: -1, bad: -1 };
  },
  view(g) {
    const q = g.qs[g.qi], st = g.st, rev = g.phase === "reveal";
    if (!MAP.ready || !st.out) return `<div class="mapwrap"><div class="mapfail">${MAP.failed ? `Les pays n'ont pas pu se charger.<br><br><button class="smallbtn" data-g="intfail">Passer (0 pt)</button>` : "Les suspects arrivent…"}</div></div>`;
    const card = (id, i) => {
      if (rev) return `<div class="isus${i === q.cul ? " cul" : st.out[i] ? " out" : ""}"><span class="ifl" aria-hidden="true">${flagOf(CBY[id])}</span><b>${esc(CBY[id].name)}</b>${i === q.cul ? `<small>coupable</small>` : ""}</div>`;
      const lab = i === st.bad ? ", déjà accusé, innocent" : st.acc ? (st.pick === i ? ", choisi" : "") : st.out[i] ? ", barré" : "";
      return `<button class="isus${st.out[i] ? " out" : ""}${st.acc && st.pick === i ? " pick" : ""}" data-g="intsus" data-v="${i}" aria-pressed="${st.acc ? st.pick === i : st.out[i]}"${i === st.bad ? " disabled" : ""} aria-label="${esc(CBY[id].name)}${lab}"><span class="ifl" aria-hidden="true">${flagOf(CBY[id])}</span><b aria-hidden="true">${esc(CBY[id].name)}</b></button>`;
    };
    const grid = `<div class="igrid c${q.ids.length === 16 ? 4 : 3}" role="group" aria-label="Suspects">${q.ids.map(card).join("")}</div>`;
    if (rev) return grid;
    const last = st.asked[st.asked.length - 1], left = intLeft(st), nq = q.maxq - st.asked.length;
    const log = `<div class="ilog" role="status">${st.tries && !st.saw ? `<b>Ce n’était pas ${esc(leN(CBY[q.ids[st.bad]]))}.</b> <span>Dernière chance, pour ${Math.round(INT_SECOND * 100)} % des points.</span>`
      : last !== undefined ? `<span>${fr(q.deck[last].t)}</span> <b class="${q.deck[last].a[q.cul] ? "yes" : "no"}">${q.deck[last].a[q.cul] ? "Oui" : "Non"}</b><small>Barre ${esc(q.deck[last].si[q.deck[last].a[q.cul] ? 0 : 1])}.</small>` : `<span>Touche une question : le coupable répond.</span>`}</div>`;
    const past = st.asked.length > 1 ? `<details class="ipast"${st.open ? " open" : ""}><summary data-g="intpast">Réponses précédentes (${st.asked.length - 1})</summary><ul>${st.asked.slice(0, -1).map(k => `<li>${fr(q.deck[k].t)} <b>${q.deck[k].a[q.cul] ? "Oui" : "Non"}</b></li>`).join("")}</ul></details>` : "";
    const cards = st.acc ? "" : nq > 0 && st.hand.length ? `<div class="iqs" role="group" aria-label="Questions">${st.hand.map(k => `<button class="iq" data-g="intask" data-v="${k}">${fr(q.deck[k].t)}</button>`).join("")}</div>` : `<p class="note center">${nq > 0 ? "Tu as tout pour trouver : relis les réponses, il ne reste qu’un pays possible." : "Plus de question. À toi d’accuser."}</p>`;
    const one = left.length === 1 ? left[0] : -1, who = st.acc ? st.pick : one;
    const val = st.tries ? INT_SECOND : INT_PTS[st.asked.length], pts = Math.round(unitOf(g) * val * (g.exp ? g.exp.scale[g.round] : 1) * CONFIG.mult[g.diffs[g.round]]);
    return `${log}${grid}
      <p class="note center icount">${st.acc ? "Touche le coupable." : `${left.length} suspect${left.length > 1 ? "s" : ""} · ${nq} question${nq > 1 ? "s" : ""} · ${pts} pts si tu trouves`}</p>
      ${cards}${past}
      <div class="ibar">${st.acc ? `<button class="btn ghost" data-g="intback">Retour</button>` : ""}<button class="btn" data-g="intacc"${st.acc && who < 0 ? " disabled" : ""}>${who >= 0 ? `Accuser ${esc(leN(CBY[q.ids[who]]))}` : "Accuser"}</button></div>`;
  },
  act(g, a, v, el) {
    if (g.phase !== "q") return;
    const q = g.qs[g.qi], st = g.st, redo = () => { g._keepScroll = true; renderGame(); g._keepScroll = false; return true; };
    if (a === "intfail") { award(0, { ans: "Affaire passée." }); return true; }
    if (!st.out) return;
    if (a === "intpast") { st.open = !(el && el.parentNode.open); return true; }
    if (a === "intask") {
      const k = +v, at = st.hand.indexOf(k); if (at < 0 || st.asked.length >= q.maxq || st.acc) return true;
      st.asked.push(k); st.saw = true;
      st.hand = intHand(q, st.asked, st.hand);
      redo(); window.scrollTo(0, 0); return true; // la réponse s'affiche en haut
    }
    if (a === "intsus") {
      const i = +v; if (i === st.bad) return true;
      if (st.acc) st.pick = i; else st.out[i] = !st.out[i];
      return redo();
    }
    if (a === "intback") { st.acc = false; st.pick = -1; return redo(); }
    if (a === "intacc") {
      const left = intLeft(st), who = st.acc ? st.pick : left.length === 1 ? left[0] : -1;
      if (who < 0) { st.acc = true; st.pick = -1; return redo(); }
      if (who === q.cul) { intEnd(g, true, who); return true; }
      if (st.tries) { intEnd(g, false, who); return true; }
      st.tries = 1; st.bad = who; st.out[who] = true; st.acc = false; st.pick = -1; st.saw = false; buzz([30, 40, 30]);
      redo(); window.scrollTo(0, 0); return true;
    }
  },
  timeout(g) { // temps écoulé : s'il ne reste qu'un suspect, c'est lui qu'on accuse
    const st = g.st; if (!st.out) { award(0, { ans: "Temps écoulé." }); return; }
    const left = intLeft(st), who = left.length === 1 ? left[0] : -1;
    intEnd(g, who === g.qs[g.qi].cul, who, true);
  },
  after(g) { if (g.st && g.st.wait && MAP.ready) { ENG.interro.start(g); renderGame(); } }
};
function intEnd(g, ok, who, time) {
  const q = g.qs[g.qi], st = g.st, C = CBY[q.ids[q.cul]];
  const wrong = q.ids.map((id, i) => ({ id, i })).filter(x => st.out[x.i] && x.i !== st.bad && st.asked.every(k => q.deck[k].a[x.i] === q.deck[k].a[q.cul])); // barrés alors que toutes les réponses leur allaient
  let left = q.ids.map((_, i) => i);
  const steps = st.asked.map(k => {
    const D = q.deck[k], n0 = left.length; left = left.filter(i => D.a[i] === D.a[q.cul]); const cut = n0 - left.length;
    return `<li><span>${fr(D.t)}</span> <b>${D.a[q.cul] ? "Oui" : "Non"}</b><small>${D.proof ? `${esc(C.name)} : ${intNum(C)[D.proof]}. ` : ""}${cut ? `Écartait ${cut} suspect${cut > 1 ? "s" : ""} de plus.` : "N’écartait personne de plus."}</small></li>`;
  }).join("");
  const miss = q.ids.filter((id, i) => !st.out[i] && i !== q.cul && !left.includes(i));
  const say = (title, ids, cls) => (ids.length ? `<div class="mono muted">${title}</div><div class="pchips">${ids.map(id => `<span class="pchip ${cls}">${intName(id)}</span>`).join("")}</div>` : "");
  award(ok ? Math.round(unitOf(g) * (st.tries ? INT_SECOND : INT_PTS[st.asked.length])) : 0, {
    ans: `${time ? "Temps écoulé. " : ""}${ok ? `Affaire résolue${st.tries ? " à la seconde accusation" : ` en ${st.asked.length} question${st.asked.length > 1 ? "s" : ""}`} :` : "Le coupable :"} ${esc(leN(C))}.`,
    extra: `${steps ? `<ol class="intsteps">${steps}</ol>` : ""}${say("Barrés trop tôt", wrong.map(x => x.id), "miss")}${say("Tu pouvais aussi barrer", miss, "")}${left.length > 1 && st.asked.length ? `<p class="note">Avec ces réponses, il restait ${left.length} suspects possibles.</p>` : ""}`,
    fact: `${C.cap ? `Capitale : ${C.cap}. ` : ""}${intNum(C).pop}, ${intNum(C).area}.`, stamps: [C.id],
    learn: [{ t: `${flagOf(C)} ${C.name}`, f: `${C.cap ? `capitale ${C.cap}, ` : ""}${intNum(C).pop}` }]
  });
}
