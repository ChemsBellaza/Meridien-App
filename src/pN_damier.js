/* =================== LE DAMIER (pilote, lot 3) ===================
   Une grille de 3 × 3 : une règle par colonne, une par ligne. Dans chaque case, un pays qui respecte les deux. Un pays ne sert qu'une fois ; une erreur bloque la case.
   Un cas qui se discute (Kazakhstan et la mer, Russie en Europe ou en Asie, population trop près du seuil…) n'est jamais compté faux : le jeu demande un autre pays.
   Toute grille proposée a une solution complète avec des pays connus (damMatch). Hors calendrier : essai par ?essai=damier, rien ne compte. Placé après pN_interro.js (INT_FACTS). */
FORMATS.damier = { name: "Le Damier", color: "#1F6F5C", eng: "damier", per: 1, max: 300, man: "kinds", special: true, map: true,
  kinds: { conts: { label: "Les continents", color: "#C2562F" }, mers: { label: "Mers et océans", color: "#24608A" }, clubs: { label: "Clubs et couronnes", color: "#8A4FA8" }, noms: { label: "Jeux de lettres", color: "#1F7A6B" } },
  sub: "Chaque case attend un pays qui respecte deux règles à la fois.",
  how: ["Touche une case. Il faut un pays qui respecte la règle du haut ET celle de gauche. Europe + Sans accès à la mer : la Suisse.", "Une seule réponse par case. Si elle est fausse, la case se bloque et ne rapporte rien.", "Un pays ne sert qu'une fois. Chaque case juste rapporte un neuvième des points."] };
CHRONO.damier = 180;
ART2.damier = (r, rot) => bgr("#1F6F5C", "#2C8570", rot) + `
  <g transform="translate(-20 0)">
  ${[0, 1, 2].flatMap(y => [0, 1, 2].map(x => `<rect x="${230 + x * 50}" y="${44 + y * 50}" width="44" height="44" rx="9" fill="${x === 1 && y === 1 ? "#FFD45C" : x === 1 || y === 1 ? "#8FD3BC" : "#FFF6EC"}" stroke="#2A2333" stroke-width="4"/>`)).join("")}
  <path d="M291 116l8 9 14-17" fill="none" stroke="#2A2333" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M302 14v20m-8-8l8 8 8-8M196 116h22m-8-8l8 8-8 8" fill="none" stroke="#FFD45C" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>${spark(396, 44, 9, "#BFE3D6")}</g>`;

const damIn = (yes, vague) => { const Y = new Set(yes.split(" ")), V = new Set(vague.split(" ")); return c => (Y.has(c.id) ? true : V.has(c.id) ? null : false); };
const damFact = (t, yes = "", vague = "") => { const F = INT_FACTS.find(x => x[2] === t); return damIn(`${F[5]} ${yes}`, `${F[6]} ${vague}`); }; // listes de L'Interrogatoire, complétées pour le monde entier
const damIni = s => norm(s).replace(/[^a-z]/g, "")[0], damRaw = s => s.normalize("NFD").replace(/[^A-Za-z]/g, "").toUpperCase();
const damName = (c, ok) => (ok(c.name) ? true : c.alt.some(ok) ? null : false); // le nom d'usage du jeu fait foi ; un autre nom (Birmanie, Myanmar) n'est jamais compté faux
const DAM_CASP = "KAZ AZE TKM"; // bordés par la mer Caspienne : « sans accès à la mer » se discute
const DAM_EURAS = "RUS TUR GEO ARM AZE KAZ CYP"; // à cheval, ou rangés dans l'un ou l'autre selon les sources
/* f : famille (deux règles de la même famille ne se croisent pas) · s : en-tête · p : « le pays … » (sert aussi au Dîner) · l : niveau minimum · e : règle large, en Facile seulement */
const DAM_RULES = [
  { k: "eu", f: "cont", s: "Europe", p: "le pays d’Europe", fn: c => (DAM_EURAS.includes(c.id) ? null : c.cont === "eu") },
  { k: "af", f: "cont", s: "Afrique", p: "le pays d’Afrique", fn: c => c.cont === "af" },
  { k: "as", f: "cont", s: "Asie", p: "le pays d’Asie", fn: c => ((DAM_EURAS + " EGY").includes(c.id) ? null : c.cont === "as") },
  { k: "am", f: "cont", s: "Amérique", p: "le pays d’Amérique", fn: c => c.cont === "am" },
  { k: "land", f: "mer", s: "Sans accès à la mer", p: "le pays sans accès à la mer", fn: c => (DAM_CASP.includes(c.id) ? null : c.land) },
  { k: "ile", f: "mer", s: "Île ou archipel", p: "l’île ou l’archipel", fn: damFact("Es-tu une île ou un archipel ?", "ATG BRB DMA GRD KNA LCA VCT KIR MHL FSM NRU PLW WSM TON TUV IRL GBR HTI DOM IDN TLS PNG STP", "AUS") },
  { k: "medi", f: "mer", s: "Borde la Méditer­ranée", p: "le pays qui borde la Méditerranée", fn: damFact("As-tu une côte sur la Méditerranée ?", "MCO") },
  { k: "atl", f: "mer", s: "Borde l’océan Atlantique", p: "le pays qui borde l’Atlantique", fn: damFact("As-tu une côte sur l’Atlantique ?", "FRA ESP PRT GBR IRL ISL USA CAN BRA URY ARG GUY SUR BHS BRB", "VEN CHL DNK NOR SWE BEL NLD DEU MEX BLZ GTM HND NIC CRI PAN COL CUB JAM HTI DOM TTO ATG DMA GRD KNA LCA VCT") },
  { k: "pac", f: "mer", s: "Borde l’océan Pacifique", p: "le pays qui borde le Pacifique", fn: damFact("As-tu une côte sur le Pacifique ?", "KIR TUV NRU MHL FSM PLW WSM TON") },
  { k: "ind", f: "mer", s: "Borde l’océan Indien", p: "le pays qui borde l’océan Indien", fn: damFact("As-tu une côte sur l’océan Indien ?") },
  { k: "car", f: "mer", s: "Borde la mer des Caraïbes", p: "le pays qui borde la mer des Caraïbes", l: 1, fn: damFact("As-tu une côte sur la mer des Caraïbes ?", "", "FRA NLD GBR") },
  { k: "bal", f: "mer", s: "Borde la mer Baltique", p: "le pays qui borde la mer Baltique", l: 1, fn: damFact("As-tu une côte sur la mer Baltique ?") },
  { k: "noire", f: "mer", s: "Borde la mer Noire", p: "le pays qui borde la mer Noire", l: 1, fn: damFact("As-tu une côte sur la mer Noire ?") },
  { k: "mon", f: "club", s: "Monarchie", p: "la monarchie", fn: c => c.mon },
  { k: "ue", f: "club", s: "Union euro­péenne", p: "le pays de l’Union européenne", fn: c => c.eu },
  { k: "euro", f: "club", s: "On y paie en euros", p: "le pays où l’on paie en euros", fn: c => c.euro || ["MCO", "SMR", "VAT", "AND", "MNE"].includes(c.id) },
  { k: "otan", f: "club", s: "Membre de l’OTAN", p: "le pays membre de l’OTAN", l: 1, fn: c => c.nato },
  { k: "urss", f: "club", s: "Ancienne URSS", p: "le pays de l’ancienne URSS", fn: damFact("Faisais-tu partie de l’URSS ?") },
  { k: "foot", f: "club", s: "A accueilli la Coupe du monde de foot", p: "le pays qui a accueilli la Coupe du monde de foot", fn: damFact("As-tu déjà accueilli la Coupe du monde de foot ?") },
  { k: "jo", f: "club", s: "A accueilli les JO d’été", p: "le pays qui a accueilli les JO d’été", fn: damFact("As-tu déjà accueilli les JO d’été ?", "AUS") },
  { k: "fra", f: "lang", s: "Français officiel", p: "le pays où le français est officiel", fn: damFact("Le français est-il officiel chez toi ?", "MCO") },
  { k: "esp", f: "lang", s: "Espagnol officiel", p: "le pays où l’espagnol est officiel", fn: damFact("L’espagnol est-il officiel chez toi ?") },
  { k: "ara", f: "lang", s: "Arabe officiel", p: "le pays où l’arabe est officiel", fn: damFact("L’arabe est-il officiel chez toi ?") },
  { k: "por", f: "lang", s: "Portugais officiel", p: "le pays où le portugais est officiel", l: 2, fn: damFact("Le portugais est-il officiel chez toi ?") },
  { k: "p50", f: "taille", s: "Plus de 50 millions d’habitants", fn: c => intOver(c.pop, 50), near: 1 },
  { k: "p1", f: "taille", s: "Moins d’un million d’habitants", fn: c => { const v = intOver(c.pop, 1); return v === null ? null : !v; }, near: 1 },
  { k: "fr+", f: "taille", s: "Plus grand que la France", fn: c => (c.id === "FRA" ? false : c.area > 480 && c.area < 740 ? null : c.area > 600), near: 1 },
  { k: "p10", e: 1, f: "taille", s: "Plus de 10 millions d’habitants", fn: c => intOver(c.pop, 10), near: 1 },
  { k: "fr-", e: 1, f: "taille", s: "Plus petit que la France", fn: c => (c.id === "FRA" ? false : c.area > 480 && c.area < 740 ? null : c.area < 600), near: 1 },
  { k: "equ", f: "carte", s: "Traversé par l’équateur", p: "le pays traversé par l’équateur", fn: damFact("L’équateur te traverse-t-il ?") },
  { k: "gau", f: "carte", s: "On y roule à gauche", p: "le pays où l’on roule à gauche", fn: damFact("Roule-t-on à gauche chez toi ?", "AUS NZL FJI KIR NRU PNG SLB TON TUV WSM") },
  { k: "and", f: "carte", s: "Traversé par les Andes", p: "le pays des Andes", l: 1, fn: damFact("Les Andes te traversent-elles ?") },
  { k: "sah", f: "carte", s: "A une part du Sahara", p: "le pays du Sahara", l: 1, fn: damFact("As-tu une partie du Sahara ?") },
  { k: "crt", f: "nom", s: "Nom de 5 lettres ou moins", w: 1, fn: c => damName(c, n => !/[ -]/.test(n) && damRaw(n).length <= 5) },
  { k: "fe", e: 1, f: "nom", s: "Nom qui finit par E", w: 1, fn: c => damName(c, n => /E$/.test(damRaw(n))) },
  { k: "lr", e: 1, f: "nom", s: "Un R dans le nom", w: 1, fn: c => damName(c, n => /R/.test(damRaw(n))) },
  { k: "ie", f: "nom", s: "Nom qui finit par «\u00a0ie\u00a0»", w: 1, fn: c => damName(c, n => /IE$/.test(damRaw(n))) },
  ..."ABCEGILMNPRST".split("").map(L => ({ k: "n" + L, f: "nom", s: `Commence par ${L}`, l: 1, w: 1, fn: c => damName(c, n => damRaw(n)[0] === L) })),
  ..."ABDKLMPRST".split("").map(L => ({ k: "c" + L, f: "cap", s: `Capitale en ${L}`, l: 1, w: 1, fn: c => (!c.cap ? null : damRaw(c.cap)[0] === L ? true : c.capAlt.some(x => damRaw(x)[0] === L) ? null : false) }))
];
const DAM_BY = Object.fromEntries(DAM_RULES.map(R => [R.k, R]));
const damVal = (() => { const M = new Map(); return (R, c) => { const k = R.k + c.id; if (!M.has(k)) M.set(k, R.fn(c)); return M.get(k); }; })();
const damSet = (() => { const M = new Map(); return (a, b) => { const k = a.k + "|" + b.k; if (!M.has(k)) M.set(k, COUNTRIES.filter(c => damVal(a, c) === true && damVal(b, c) === true).map(c => c.id)); return M.get(k); }; })();
// une règle qui en contient une autre (Union européenne et Europe) ne laisse qu'une règle utile : pas de croisement
const damInc = (a, b) => { const A = COUNTRIES.filter(c => damVal(a, c) === true), B = COUNTRIES.filter(c => damVal(b, c) === true); return A.every(c => damVal(b, c) !== false) || B.every(c => damVal(a, c) !== false); };
const damCross = (() => { const M = new Map(); return (a, b) => { const k = a.k + "|" + b.k; if (!M.has(k)) M.set(k, a.f !== b.f && !damInc(a, b)); return M.get(k); }; })();
function damMatch(cells) { // neuf pays différents peuvent-ils remplir la grille ? (couplage par chemins augmentants) → pays par case, ou null
  const by = {}, go = (i, seen) => cells[i].some(id => { if (seen.has(id)) return false; seen.add(id); if (by[id] === undefined || go(by[id], seen)) { by[id] = i; return true; } return false; });
  for (let i = 0; i < cells.length; i++) if (!go(i, new Set())) return null;
  const out = []; for (const id in by) out[by[id]] = id; return out;
}
const DAM_COLS = { conts: ["cont"], mers: ["mer"], clubs: ["club", "lang"], noms: ["nom", "cap"] };
function damOk(cells, d) { // richesse des cases selon le niveau
  const kn = (L, t) => L.filter(id => CBY[id].tier <= t).length;
  if (d === 0) return cells.every(L => L.length >= 4 && kn(L, 1) >= 3); // Facile : au moins quatre réponses par case, dont trois pays connus
  if (d === 1) return cells.every(L => L.length >= 3 && kn(L, 2) >= 2) && cells.filter(L => kn(L, 1) >= 1).length >= 7;
  return cells.every(L => L.length >= 2 && L.length <= 14 && kn(L, 2) >= 1) && cells.filter(L => L.length <= 3).length >= 4;
}
function damMake(kind, d, r) {
  // Facile : règles larges (première lettre seulement dans la manche des lettres) ; Moyen : au moins une règle de lettres ; Difficile : des cases à deux ou trois réponses
  const pool = DAM_RULES.filter(R => ((R.l || 0) <= d || (kind === "noms" && R.w)) && !(R.e && d)), cols = pool.filter(R => DAM_COLS[kind].includes(R.f)), rows = pool.filter(R => !DAM_COLS[kind].includes(R.f));
  const lib = !d && kind === "conts"; // trois continents en colonnes : peu de règles larges vont partout
  for (let t = 0; t < 4000; t++) {
    const C = shuffle(cols, r).slice(0, 3); if (kind === "clubs" && C.filter(R => R.f === "lang").length > 1) continue;
    const L = []; for (const R of shuffle(rows, r)) { if (L.filter(x => x.f === R.f).length >= (R.f === "taille" && !lib || R.f === "cont" && kind !== "noms" ? 1 : 2)) continue; if (C.every(c => damCross(c, R)) && damOk1(C, R, d)) L.push(R); if (L.length === 3) break; }
    if (L.length < 3 || (d > 0 && kind !== "noms" && !L.some(R => R.w)) || L.filter(R => R.w).length > (d < 2 && !lib ? 1 : 2)) continue;
    const cells = L.flatMap(R => C.map(c => damSet(c, R)));
    if (damOk(cells, d) && damMatch(cells.map(x => x.filter(id => CBY[id].tier <= (d ? 2 : 1))))) return { d, kind, C: C.map(x => x.k), L: L.map(x => x.k) };
  }
  return null;
}
const damOk1 = (C, R, d) => C.every(c => { const L = damSet(c, R); return d === 2 ? L.length >= 2 && L.length <= 14 : L.length >= (d ? 3 : 4); });
const damCell = (q, i) => [DAM_BY[q.C[i % 3]], DAM_BY[q.L[Math.floor(i / 3)]]], damAns = (q, i) => damSet(...damCell(q, i));
const DAM_SHORT = { COD: "RD Congo", COG: "Congo", CAF: "Centrafrique", DOM: "Rép. domini­caine", ARE: "Émirats", VCT: "Saint-Vincent", KNA: "Saint-Christophe", PNG: "Papouasie", GNQ: "Guinée équat." };
const damNm = id => DAM_SHORT[id] || esc(CBY[id].name);

/* saisie d'un pays avec suggestions : sert au Damier et à Dézoom */
function paySuggest(val, used = []) {
  const box = document.getElementById("paysug"); if (!box) return;
  const x = norm(val); if (x.length < 2) { box.innerHTML = ""; return; }
  box.innerHTML = COUNTRIES.filter(c => !used.includes(c.id) && countryKeys(c).some(k => k.startsWith(x))).sort((a, b) => a.tier - b.tier).slice(0, 3).map(c => `<button class="pchip sug" data-g="paysug" data-v="${c.id}">${flagOf(c)} ${esc(c.name)}</button>`).join("");
}
const payBox = ph => `${typeBox(ph)}<div class="pchips" id="paysug"></div>`;

ENG.damier = {
  board: true, focus: "typein",
  diffHint: ["Règles larges, beaucoup de réponses", "Avec des règles de lettres", "Règles précises, peu de réponses par case"],
  build(g, m, d) { return [damMake(m.key, d, roundRng(g, "dam")) || { d, kind: m.key }]; },
  start(g) { g.st = { put: Array(9).fill(null), bad: Array(9).fill(null), cur: 0 }; },
  view(g) {
    const q = g.qs[0], st = g.st, rev = g.phase === "reveal"; if (!q.C) return `<p class="note center">La grille n’a pas pu se préparer.</p><button class="btn" data-g="damend">Passer</button>`;
    const cur = !rev && damCell(q, st.cur), lock = `<svg class="lk" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="4.5" y="10.5" width="15" height="11" rx="3" fill="currentColor"/></svg>`;
    const cell = i => {
      const [a, b] = damCell(q, i), id = st.put[i], ko = st.bad[i], lab = `${a.s} et ${b.s}`.replace(/­/g, "");
      if (rev) { const ex = id ? [] : damEx(q, st, i); return `<div class="dmc${id ? " ok" : ko ? " ko" : ""}">${id ? `<span aria-hidden="true">${flagOf(CBY[id])}</span><b>${damNm(id)}</b><span class="sr"> : juste</span>` : `<b class="ex">${ex.map(damNm).join(",<br>")}</b>`}</div>`; }
      return `<button class="dmc${id ? " ok" : ko ? " ko" : ""}${st.cur === i ? " cur" : ""}" data-g="damsel" data-v="${i}" aria-pressed="${st.cur === i}" aria-label="${esc(lab)} : ${id ? esc(CBY[id].name) : ko ? `case bloquée par ${esc(CBY[ko].name)}` : "vide"}">${id ? `<span aria-hidden="true">${flagOf(CBY[id])}</span><b>${damNm(id)}</b>` : ko ? `${lock}<b>Bloquée</b>` : `<span class="q" aria-hidden="true">?</span>`}</button>`;
    };
    const grid = `<div class="dmg" role="group" aria-label="Grille"><i></i>${q.C.map(k => `<div class="dmh col${cur && DAM_BY[k] === cur[0] ? " on" : ""}">${DAM_BY[k].s}</div>`).join("")}${q.L.map((k, y) => `<div class="dmh${cur && DAM_BY[k] === cur[1] ? " on" : ""}">${DAM_BY[k].s}</div>${[0, 1, 2].map(x => cell(y * 3 + x)).join("")}`).join("")}</div>`;
    if (rev) return grid;
    const i = st.cur, [a, b] = damCell(q, i), n = damAns(q, i).length, id = st.put[i], ok = st.put.filter(Boolean).length, pt = Math.round(unitOf(g) / 9 * (g.exp ? g.exp.scale[g.round] : 1) * CONFIG.mult[g.diffs[g.round]]);
    const bad = st.bad[i] && CBY[st.bad[i]], no = bad && [a, b].find(R => damVal(R, bad) === false), left = st.put.filter((x, j) => !x && !st.bad[j]).length, nb = st.bad.filter(Boolean).length;
    const fin = `<button class="smallbtn dmend" data-g="damend">J’ai fini (${ok} juste${ok > 1 ? "s" : ""}${nb ? `, ${nb} bloquée${nb > 1 ? "s" : ""}` : ""}, ${left} à remplir)</button>`;
    if (bad) return `${grid}<div class="dmq ko" role="status"><strong>${lock}Case bloquée</strong><p>${flagOf(bad)} <b>${esc(LeN(bad).replace("'", "’"))}</b> ne va pas avec</p><b class="r">${no.s}</b><small>0 point pour cette case. Les autres restent ouvertes.</small></div>
      <button class="btn" data-g="damnext">Case suivante</button>${fin}`;
    if (id) return `${grid}<div class="dmq ok" role="status"><strong>${flagOf(CBY[id])} ${esc(CBY[id].name)} : juste</strong><small>${a.s} + ${b.s}</small></div><button class="btn ghost" data-g="damfree">Reprendre ${esc(leN(CBY[id]))} pour une autre case</button><button class="btn" data-g="damnext">Case suivante</button>${fin}`;
    return `${grid}<div class="dmq" role="status"><strong>Trouve un pays pour cette case</strong><b class="r">${a.s}</b><i>et</i><b class="r">${b.s}</b><small><b>${n} réponses possibles</b> · ${pt} pts</small></div>
      <p class="dmw">${lock}<span><b>Une seule réponse par case.</b> Si elle est fausse, la case se bloque.</span></p>${payBox("Un pays…")}${fin}`;
  },
  type(g, val, submit) {
    const st = g.st; if (g.phase !== "q" || st.put[st.cur] || st.bad[st.cur]) return;
    if (!submit) { paySuggest(val, st.put.filter(Boolean)); return false; }
    const c = myFind(val); if (!c) { flashMsg("typemsg", "Pays inconnu : rien n’est perdu.", "", 2600); return false; }
    return damPut(g, c);
  },
  act(g, a, v) {
    if (g.phase !== "q") return; const st = g.st;
    if (a === "damend") { damEnd(g); return true; }
    if (a === "damsel") { st.cur = +v; damRedo(g); return true; }
    if (a === "damnext") { const nx = damNext(st); if (nx === undefined) damEnd(g); else { st.cur = nx; damRedo(g); } return true; }
    if (a === "damfree") { st.put[st.cur] = null; damRedo(g); return true; }
    if (a === "paysug" && CBY[v]) { damPut(g, CBY[v]); return true; }
  },
  timeout(g) { damEnd(g, true); }
};
const damNext = st => [...Array(9)].map((_, j) => (st.cur + 1 + j) % 9).find(j => !st.put[j] && !st.bad[j]); // la prochaine case libre
function damRedo(g) { g._keepScroll = true; renderGame(); g._keepScroll = false; const t = document.getElementById("typein"); if (t) { t.value = ""; t.focus({ preventScroll: true }); } const s = document.getElementById("paysug"); if (s) s.innerHTML = ""; }
const damQ = R => `«\u00a0${R.s.replace(/­/g, "").replace(/«\u00a0ie\u00a0»/, "ie")}\u00a0»`;
function damPut(g, c) {
  const q = g.qs[0], st = g.st, i = st.cur, at = st.put.indexOf(c.id), say = (t, k, ms) => flashMsg("typemsg", t, k, ms);
  if (st.put[i] || st.bad[i]) return true;
  if (at >= 0) { say(`${esc(LeN(c))} sert déjà dans une autre case.`, "", 2600); return true; }
  const R = damCell(q, i), no = R.find(x => damVal(x, c) === false), dis = R.find(x => damVal(x, c) === null);
  if (!no && dis) { say(`${esc(LeN(c))} : ${dis.near ? "trop près de la limite" : "le cas se discute"} pour ${damQ(dis)}. Essaie un autre pays.`, "", 4200); return true; }
  if (no) { st.bad[i] = c.id; buzz([30, 40, 30]); } else { st.put[i] = c.id; buzz(12); }
  const nx = damNext(st);
  if (nx === undefined) { damEnd(g); return true; }
  if (no) { damRedo(g); const z = document.querySelector("[data-g=damnext]"); if (z) z.focus({ preventScroll: true }); return true; } // on reste sur la case bloquée, le temps de voir pourquoi
  st.cur = nx; damRedo(g); say(`${esc(LeN(c))} : juste ! Case suivante.`, "ok", 1800);
  return true;
}
function damEx(q, st, i) { // jusqu'à deux exemples, connus d'abord, sans reprendre un pays déjà posé
  const L = damAns(q, i), free = L.filter(id => !st.put.includes(id)); return (free.length ? free : L).slice().sort((a, b) => CBY[a].tier - CBY[b].tier).slice(0, 2);
}
function damEnd(g, time) {
  const q = g.qs[0], st = g.st; if (!q.C) { award(0, { ans: "Manche passée." }); return; }
  const n = st.put.filter(Boolean).length, bad = st.bad.map((id, i) => ({ id, i })).filter(x => x.id);
  award(Math.round(unitOf(g) * n / 9), {
    ans: `${time ? "Temps écoulé. " : ""}${n === 9 ? "Grille complète !" : `${n} case${n > 1 ? "s" : ""} sur 9.`}`,
    extra: `${n < 9 ? `<p class="note">En pointillés : des réponses possibles.</p>` : ""}${bad.length ? `<div class="mono muted">Cases bloquées</div><ul class="intsteps">${bad.map(x => { const R = damCell(q, x.i).find(z => damVal(z, CBY[x.id]) === false); return `<li>${flagOf(CBY[x.id])} ${esc(CBY[x.id].name)} <small>ne va pas avec ${damQ(R)}.</small></li>`; }).join("")}</ul>` : ""}`,
    stamps: st.put.filter(Boolean), learn: [...Array(9)].map((_, i) => i).filter(i => !st.put[i]).slice(0, 3).map(i => ({ t: damCell(q, i).map(R => R.s.replace(/­/g, "")).join(" + "), f: damEx(q, st, i).map(id => CBY[id].name).join(", ") }))
  });
}
PILOTES.damier = "damier";
