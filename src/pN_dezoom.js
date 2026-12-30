/* =================== DÉZOOM (pilote, lot 3) ===================
   Un morceau de carte en gros plan, le pays à trouver en orange. La carte recule peu à peu, les points baissent, et des indices écrits arrivent. Une erreur : la carte
   continue, second essai pour la moitié des points. Le point de départ change à chaque partie. Réservé à la Grande Expédition du dimanche (pQ_exped.js).
   Facile : pays connus, six choix, départ large ; Moyen : six choix pris parmi les voisins, départ plus serré ; Difficile : sans choix, « Je sais ! » arrête l'image pour écrire.
   Le tracé embarqué est simplifié : le gros plan de départ montre toujours plusieurs angles du tracé (dzStart), et les pays trop petits ne sortent pas.
   Les indices (dzHints) sont aussi annoncés aux lecteurs d'écran. Essai par ?essai=dezoom. Placé après pN_damier.js (paySuggest). */
FORMATS.dezoom = { name: "Dézoom", color: "#C2562F", eng: "dezoom", per: 3, max: 300, man: "kinds", special: true, map: true,
  kinds: { eu: { label: "En Europe", color: "#3B4A8C" }, af: { label: "En Afrique", color: "#C2562F" }, as: { label: "En Asie", color: "#8A4FA8" }, am: { label: "En Amérique", color: "#1F7A6B" } },
  sub: "Un pays vu de tout près. La carte recule : reconnais-le avant les autres.",
  how: ["Le pays à trouver est en orange. La carte recule petit à petit.", "Tu l'as reconnu ? Touche son nom parmi les six pays. En Difficile, tu l'écris.", "Des indices arrivent en route. Plus tu réponds tôt, plus tu gagnes. Tu as deux essais."] };
CHRONO.dezoom = 50;
ART2.dezoom = (r, rot) => bgr("#C2562F", "#CF6640", rot) + `
  <g transform="translate(-20 0)"><rect x="210" y="34" width="180" height="156" rx="16" fill="#9CCBE8" stroke="#2A2333" stroke-width="5"/>
  <path d="M250 188l-6-42 22-34 40-6 26-34 34 10 6 40-20 24 8 42z" fill="#FFD45C" stroke="#2A2333" stroke-width="5" stroke-linejoin="round"/>
  <rect x="246" y="92" width="44" height="38" rx="6" fill="none" stroke="#E8483B" stroke-width="6"/>
  <path d="M238 84l-14-14m0 12V70h12M298 138l14 14m0-12v12h-12" fill="none" stroke="#FFF6EC" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  ${spark(400, 40, 9, "#FFD45C")}</g>`;

const DZ_T = 30, DZ_HOLD = 6, DZ_MIN = .5, DZ_SECOND = .5, DZ_RATIO = .86; // secondes de recul, secondes à plein tarif, part des points à la fin, second essai, hauteur / largeur du cadre
const DZ_START = [.36, .26, .15]; // part du pays montrée au départ
const dzPts = d => (d.match(/-?[\d.]+ -?[\d.]+/g) || []).map(p => p.split(" ").map(Number)); // x = longitude, y = −latitude
let dzCache = null;
function dzShared() { // sommets communs à deux pays : c'est là que passe une frontière terrestre
  if (dzCache) return dzCache; const N = new Map();
  for (const id in MAP.shapes) for (const p of new Set((MAP.shapes[id].d.match(/-?[\d.]+ -?[\d.]+/g) || []))) N.set(p, (N.get(p) || 0) + 1);
  return (dzCache = N);
}
const dzFit = c => { const s = MAP.shapes[c.id]; return s && s.mb && s.mb[2] - s.mb[0] < 90 && dzPts(s.main).length >= 13; };
const dzPool = (kind, d) => COUNTRIES.filter(c => c.cont === kind && c.tier <= d + 1 && c.area >= [60, 28, 28][d] && dzFit(c) && !(d === 2 && c.tier === 1) && !(d === 2 && !dzLand(c.id)));
const dzLand = id => { const N = dzShared(), P = MAP.shapes[id].main.match(/-?[\d.]+ -?[\d.]+/g) || []; return P.filter(p => N.get(p) > 1).length >= 4; };
function dzFrame(id) { // cadre final : le pays entier, avec un peu de ses voisins
  const [l0, a0, l1, a1] = MAP.shapes[id].mb, c = Math.cos(((a0 + a1) / 2) * Math.PI / 180), w = (l1 - l0) * c * 1.3, h = (a1 - a0) * 1.3, W = Math.max(w, h / DZ_RATIO);
  return { c, x: (l0 + l1) / 2 * c, y: -(a0 + a1) / 2, w: W };
}
function dzStart(id, d, r) { // le gros plan : centré sur le tracé, avec au moins quatre sommets, et de l'orange autant que du reste
  const F = dzFrame(id), N = dzShared(), S = MAP.shapes[id], raw = S.main.match(/-?[\d.]+ -?[\d.]+/g), P = dzPts(S.main).map(p => [p[0] * F.c, p[1]]), sea = i => (N.get(raw[i]) || 1) < 2;
  const inside = (x, y) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };
  let best = null;
  shuffle(P.map((_, i) => i), r).slice(0, 26).forEach(i => {
    let w = Math.max(F.w * DZ_START[d], 1.6), V; const o = () => { V = P.map((p, j) => j).filter(j => Math.abs(P[j][0] - P[i][0]) < w * .46 && Math.abs(P[j][1] - P[i][1]) < w * .46 * DZ_RATIO); return new Set(V.map(j => raw[j])).size; };
    while (o() < (d ? 3 : 4) && w < F.w * .45) w *= 1.12;
    let g = 0; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) g += inside(P[i][0] + a * w * .2, P[i][1] + b * w * .2 * DZ_RATIO) ? 1 : 0; // part d'orange, de 0 à 25
    const wet = V.filter(sea).length / V.length, sc = w / F.w * 3 + (g < 6 || g > 19 ? .5 : 0) + (d === 2 ? wet : wet < .3 ? .15 : 0);
    if (!best || sc < best.sc) best = { sc, x: P[i][0], y: P[i][1], w };
  });
  return best;
}
const dzLeft = t => (t <= DZ_HOLD ? 1 : Math.max(DZ_MIN, 1 - (1 - DZ_MIN) * (t - DZ_HOLD) / (DZ_T - DZ_HOLD)));
function dzView(q, t) { // recul régulier à l'œil : la largeur est multipliée par la même valeur à chaque seconde
  const F = q.F, S = q.S, p = Math.max(0, Math.min(1, t / DZ_T)), w = S.w * Math.pow(F.w / S.w, p), k = F.w - S.w < 1e-6 ? 1 : (w - S.w) / (F.w - S.w);
  return { x: S.x + (F.x - S.x) * k - w / 2, y: S.y + (F.y - S.y) * k - w * DZ_RATIO / 2, w, h: w * DZ_RATIO };
}
const dzBox = v => `${v.x.toFixed(3)} ${v.y.toFixed(3)} ${v.w.toFixed(3)} ${v.h.toFixed(3)}`;
function dzSVG(q, t, rev) {
  const F = q.F, f = dzView(q, DZ_T), x0 = (f.x - f.w * .1) / F.c, x1 = (f.x + f.w * 1.1) / F.c; let near = "";
  for (const id in MAP.shapes) { const s = MAP.shapes[id]; if (id === q.id) continue; dzRings(s).forEach(R => { if (R.x1 >= x0 && R.x0 <= x1 && R.y1 >= f.y - f.h * .1 && R.y0 <= f.y + f.h * 1.1) near += R.d; }); }
  const s = q.S;
  return `<svg id="dzsvg" viewBox="${dzBox(dzView(q, t))}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${rev ? `Carte : ${esc(CBY[q.id].name)} en orange` : "Morceau de carte qui s’élargit, le pays à trouver est en orange"}"><g transform="scale(${F.c.toFixed(5)} 1)"><path class="dzn" d="${near}" vector-effect="non-scaling-stroke"/><path class="dzt" d="${MAP.shapes[q.id].d}" vector-effect="non-scaling-stroke"/></g>${rev ? `<rect class="dzs" x="${(s.x - s.w / 2).toFixed(3)}" y="${(s.y - s.w * DZ_RATIO / 2).toFixed(3)}" width="${s.w.toFixed(3)}" height="${(s.w * DZ_RATIO).toFixed(3)}" vector-effect="non-scaling-stroke"/>` : ""}</svg>`;
}
const dzRings = s => s.rg || (s.rg = s.d.split("M").filter(Boolean).map(z => { const P = dzPts("M" + z), X = P.map(p => p[0]), Y = P.map(p => p[1]); return { d: "M" + z, x0: Math.min(...X), x1: Math.max(...X), y0: Math.min(...Y), y1: Math.max(...Y) }; }));
function dzHints(id) { // la même enquête, sans la carte : du plus vague au plus précis
  const c = CBY[id], G = [...(itinGraph()[id] || [])].filter(x => CBY[x]), n = G.length;
  return [n ? `Le pays a ${n} voisin${n > 1 ? "s" : ""} sur la carte.` : "Le pays n’a aucun voisin terrestre.", `Population : ${intNum(c).pop}.`, n ? `Il touche ${leN(CBY[shuffle(G, rng(id))[0]])}.` : `Superficie : ${intNum(c).area}.`,
    `Sa capitale commence par la lettre ${c.cap[0]}.`, n > 1 ? `Il touche aussi ${leN(CBY[shuffle(G, rng(id))[1]])}.` : `Son nom commence par la lettre ${c.name[0]}.`, `Sa capitale est ${c.cap}.`];
}
const dzNow = (g, st) => Math.round(unitOf(g) * dzLeft(st.t) * (st.tries ? DZ_SECOND : 1) * (g.exp ? g.exp.scale[g.round] : 1) * CONFIG.mult[g.diffs[g.round]]);

function dzOpts(id, kind, d, r) { // six pays du même continent : connus en Facile, surtout des voisins en Moyen ; rangés par ordre alphabétique
  if (d === 2) return null; const G = [...(itinGraph()[id] || [])].filter(x => CBY[x] && CBY[x].cont === kind), L = shuffle(COUNTRIES.filter(c => c.cont === kind && c.id !== id && c.tier <= d + 1 && c.area >= 28).map(c => c.id), r);
  return [id, ...new Set([...(d ? shuffle(G, r).slice(0, 3) : []), ...L])].slice(0, 6).sort((a, b) => CBY[a].name.localeCompare(CBY[b].name, "fr"));
}

ENG.dezoom = {
  needsMap: true, stepWord: "Pays", nextWord: "Pays suivant",
  diffHint: ["Six choix, pays connus, départ large", "Six choix qui se ressemblent, départ plus serré", "Sans choix : tu écris le pays"],
  build(g, m, d) { return [0, 1, 2].map(i => ({ kind: m.key, d, i })); },
  start(g) {
    const q = g.qs[g.qi]; if (!MAP.ready) { g.st = { wait: !MAP.failed }; return; }
    if (!q.id) { const r = roundRng(g, "dz" + q.i), used = g.qs.slice(0, g.qi).map(x => x.id); q.id = shuffle(dzPool(q.kind, q.d).filter(c => !used.includes(c.id)), r)[0].id; q.F = dzFrame(q.id); q.S = dzStart(q.id, q.d, r); q.opts = dzOpts(q.id, q.kind, q.d, r); }
    g.st = { t: 0, run: true, tries: 0, bad: null, said: 0, last: 0 };
  },
  view(g) {
    const q = g.qs[g.qi], st = g.st, rev = g.phase === "reveal";
    if (!MAP.ready || st.t === undefined) return `<div class="mapwrap"><div class="mapfail">${MAP.failed ? `La carte n'a pas pu se charger.<br><br><button class="smallbtn" data-g="dzfail">Passer (0 pt)</button>` : "La carte arrive…"}</div></div>`;
    const map = `<div class="mapwrap dzw${rev ? " rev" : ""}">${dzSVG(q, rev ? DZ_T : st.t, rev)}</div>`;
    if (rev) return `${map}<p class="note center colegend"><span class="dzl">Le morceau de départ</span></p>`;
    const head = `<h2 class="qtitle dzq">Quel est ce pays <span>en orange</span> ?${q.opts ? ` <em class="num" id="dzp" aria-hidden="true">${dzNow(g, st)} pts</em>` : ""}</h2>`, bad = st.bad ? `<p class="note center" role="status"><b>Pas ${esc(leN(CBY[st.bad]))}.</b> Dernier essai, moitié des points.</p>` : "";
    return `${head}${map}${bad}${st.run || q.opts ? `<p class="dzi"><b>Indice</b><span id="dzsr">${st.said ? dzHints(q.id)[st.said - 1] : "Le premier arrive…"}</span></p>` : ""}
      ${q.opts ? `<div class="dzo" role="group" aria-label="Quel est ce pays ?">${q.opts.map(id => `<button data-g="dzpick" data-v="${id}"${st.bad === id ? " disabled" : ""}><span aria-hidden="true">${flagOf(CBY[id])}</span><b>${esc(CBY[id].name)}</b></button>`).join("")}</div>` : st.run ? `<button class="btn stickybtn dzgo" data-g="dzstop">Je sais ! <span class="num" id="dzp" aria-hidden="true">${dzNow(g, st)} pts</span></button>`
      : `<p class="note center dzst">Image arrêtée. Réponse juste : <b class="num">${dzNow(g, st)} pts</b></p>${payBox("Écris le pays…")}<button class="smallbtn dmend" data-g="dzgo">Je ne sais plus, reprendre</button>`}`;
  },
  type(g, val, submit) {
    const st = g.st; if (g.phase !== "q" || st.run) return; if (!submit) { paySuggest(val, st.bad ? [st.bad] : []); return false; }
    const c = myFind(val); if (!c) { flashMsg("typemsg", "Pays inconnu : vérifie l’orthographe.", "", 2600); return false; }
    return dzTry(g, c.id);
  },
  act(g, a, v) {
    if (g.phase !== "q") return; const st = g.st, redo = () => { g._keepScroll = true; renderGame(); g._keepScroll = false; };
    if (a === "dzfail") { award(0, { ans: "Pays passé." }); return true; }
    if (a === "dzpick" && CBY[v]) { dzTry(g, v); return true; }
    if (a === "dzstop" && st.run) { st.run = false; redo(); const t = document.getElementById("typein"); if (t) t.focus({ preventScroll: true }); return true; }
    if (a === "dzgo") { st.run = true; st.last = 0; redo(); return true; }
    if (a === "paysug" && CBY[v] && !st.run) { dzTry(g, v); return true; }
  },
  timeout(g) { if (g.st.t === undefined) award(0, { ans: "Temps écoulé." }); else dzEnd(g, false, true); },
  after(g) {
    if (g.st && g.st.wait && MAP.ready) { ENG.dezoom.start(g); renderGame(); return; }
    if (g.phase === "q" && g.st.run && !g.st.raf) { const st = g.st; st.last = 0; st.raf = requestAnimationFrame(n => dzTick(g, st, n)); }
  }
};
function dzTick(g, st, now) { // une image du recul ; mouvement réduit : la carte avance par crans de trois secondes
  st.raf = 0; if (game !== g || g.st !== st || g.phase !== "q" || !st.run) return;
  if (st.last) st.t = Math.min(DZ_T, st.t + (now - st.last) / 1000); st.last = now;
  const q = g.qs[g.qi], svg = document.getElementById("dzsvg"), p = document.getElementById("dzp"), v = dzBox(dzView(q, reduceMotion() ? Math.floor(st.t / 3) * 3 : st.t));
  if (svg && svg.getAttribute("viewBox") !== v) svg.setAttribute("viewBox", v);
  if (p) { const t = `${dzNow(g, st)} pts`; if (p.textContent !== t) p.textContent = t; }
  const H = Math.min(6, Math.floor(st.t / 4.5)); if (H > st.said) { st.said = H; const s = document.getElementById("dzsr"), L = dzHints(q.id); if (s) s.textContent = L[H - 1]; announce(L[H - 1]); }
  if (st.t < DZ_T) st.raf = requestAnimationFrame(n => dzTick(g, st, n));
}
function dzTry(g, id) {
  const q = g.qs[g.qi], st = g.st; if (id === st.bad) { flashMsg("typemsg", "Déjà proposé.", "", 2000); return true; }
  if (id === q.id) { dzEnd(g, true); return true; }
  if (st.tries) { st.bad2 = id; dzEnd(g, false); return true; }
  st.tries = 1; st.bad = id; st.run = true; st.last = 0; buzz([30, 40, 30]); g._keepScroll = true; renderGame(); g._keepScroll = false; return true;
}
function dzEnd(g, ok, time) {
  const q = g.qs[g.qi], st = g.st, C = CBY[q.id], s = Math.max(1, Math.round(st.t));
  award(ok ? Math.round(unitOf(g) * dzLeft(st.t) * (st.tries ? DZ_SECOND : 1)) : 0, {
    ans: `${time ? "Temps écoulé. " : ""}${ok ? `Oui, ${esc(leN(C))} ! Reconnu${st.tries ? " au second essai," : ""} après ${s} seconde${s > 1 ? "s" : ""} de recul.` : `C’était ${esc(leN(C))}.${st.bad ? ` Tu as proposé ${esc(leN(CBY[st.bad]))}${st.bad2 ? ` et ${esc(leN(CBY[st.bad2]))}` : ""}.` : ""}`}`,
    fact: `${C.cap ? `Capitale : ${C.cap}. ` : ""}${intNum(C).pop}, ${intNum(C).area}.`, stamps: ok ? [C.id] : [], learn: [{ t: `${flagOf(C)} ${C.name}`, f: `${C.cap ? `capitale ${C.cap}, ` : ""}${intNum(C).area}` }]
  });
}
PILOTES.dezoom = "dezoom";
