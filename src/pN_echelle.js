/* =================== À L'ÉCHELLE  ===================
   Un atlas : l'Europe, l'Afrique, l'Asie ou l'Amérique du Sud, à sa vraie taille. Un pays venu d'ailleurs est posé dessus, à une taille fausse. On le
   déplace au doigt pour le comparer, et on règle sa taille (curseur, boutons ou deux doigts). Le score dépend du rapport entre les deux surfaces.
   Projection de Lambert, qui garde les surfaces : l'atlas et le pays posé sont exacts partout, contrairement à une carte de Mercator.
   Dimanche seulement (pQ_exped.js), dès le 31 janvier 2027. Essai par l'adresse ?essai=echelle : rien ne compte. */
FORMATS.echelle = { name: "À l'échelle", color: "#C2562F", eng: "echelle", per: 3, max: 300, man: "kinds", map: true, special: true,
  kinds: { eu: { label: "Sur l’Europe", color: "#2F5AA8" }, af: { label: "Sur l’Afrique", color: "#C2562F" }, as: { label: "Sur l’Asie", color: "#8A4FA8" }, sa: { label: "Sur l’Amérique du Sud", color: "#1F7A6B" } },
  sub: "Un pays est posé ailleurs dans l'atlas. Quelle place y prendrait-il vraiment ?",
  how: ["Fais glisser le pays sur l'atlas pour le comparer aux autres.", "Règle sa taille avec le curseur, ou avec deux doigts.", "Pose-le. Note sur 100 : 2 points de moins par % d'écart."] };
CHRONO.echelle = 40;
ART2.echelle = (r, rot) => bgr("#C2562F", "#CF6640", rot) + `
  <g transform="translate(-24 0)">
  <path d="M226 74l58-30 70 12 40 52-18 66-72 28-62-18-34-54z" fill="none" stroke="#FFF6EC" stroke-width="6" stroke-dasharray="4 13" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M262 100l32-17 39 7 22 29-10 36-40 16-34-10-19-30z" fill="#FFD45C" stroke="#2A2333" stroke-width="5" stroke-linejoin="round"/>
  <path d="M350 158l34 30m0-19v19h-19M264 94l-28-22m0 18V72h18" fill="none" stroke="#2A2333" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  ${spark(396, 38, 9, "#FFD45C")}${spark(206, 186, 7, "#F7CDB9")}</g>`;

const ECH_W = Math.log(5), ECH_R = 6.371; // milliers de km
// [longitude, latitude du centre, demi-largeur montrée en milliers de km, continents que le pays posé ne doit pas habiter]
const ECH_MAP = { eu: [13, 50, 2.9, "eu"], af: [17, 2, 5.3, "af"], as: [92, 30, 5.2, "as"], sa: [-60, -20, 4.9, "am"] }, ECH_RATIO = .78;
// Lambert azimutale équivalente
function echProj(lon0, lat0) {
  const t = Math.PI / 180, s0 = Math.sin(lat0 * t), c0 = Math.cos(lat0 * t);
  return (lon, lat) => { const s = Math.sin(lat * t), c = Math.cos(lat * t), dl = (lon - lon0) * t, k = ECH_R * Math.sqrt(2 / Math.max(.02, 1 + s0 * s + c0 * c * Math.cos(dl))); return [k * c * Math.sin(dl), -k * (c0 * s - s0 * c * Math.cos(dl))]; };
}
const echRings = d => d.split("M").filter(Boolean).map(r => (r.match(/-?[\d.]+ -?[\d.]+/g) || []).map(p => { const x = p.split(" "); return [+x[0], -x[1]]; })); // sous-tracés en longitude, latitude
const echPath = P => "M" + P.map(p => p[0].toFixed(3) + " " + p[1].toFixed(3)).join("L") + "Z";
const echArea = P => { let a = 0; P.forEach((p, i) => { const z = P[(i + 1) % P.length]; a += p[0] * z[1] - z[0] * p[1]; }); return Math.abs(a / 2) * 1000; }; // milliers de km²
const echThin = (P, e) => { const o = [P[0]]; for (const p of P) { const l = o[o.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > e) o.push(p); } return o.length > 3 ? o : P; }; // le fond, sans les détails plus petits qu'un pixel
const echCache = {}, echAtl = {};
function echShape(id) { // le pays seul, centré, calé sur sa surface réelle ; null si le tracé de la carte ne la représente pas bien
  if (id in echCache) return echCache[id];
  const s = MAP.shapes[id], c = CBY[id]; if (!s || !s.cen || !c) return (echCache[id] = null);
  const pr = echProj(s.cen[0], s.cen[1]), go = d => echRings(d).map(R => R.map(p => pr(p[0], p[1]))), tot = L => L.reduce((n, P) => n + echArea(P), 0), near = L => Math.abs(tot(L) / c.area - 1);
  const L = [go(s.main), go(s.d)].sort((x, y) => near(x) - near(y))[0]; if (near(L) > .12) return (echCache[id] = null);
  const xs = L.flat().map(p => p[0]), ys = L.flat().map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = Math.sqrt(c.area / tot(L));
  const big = Math.max(...L.map(echArea)) / tot(L), peri = P => P.reduce((n, p, i) => { const z = P[(i + 1) % P.length]; return n + Math.hypot(p[0] - z[0], p[1] - z[1]); }, 0), top = L.reduce((a, P) => (echArea(P) > echArea(a) ? P : a)), round = 4 * Math.PI * echArea(top) / 1000 / peri(top) ** 2;
  return (echCache[id] = { ok: big > .9 && round > .3, d: L.map(P => echPath(P.map(p => [(p[0] - (x0 + x1) / 2) * k, (p[1] - (y0 + y1) / 2) * k]))).join(""), w: (x1 - x0) * k, h: (y1 - y0) * k, lat: Math.abs(s.cen[1]) });
}
function echAtlas(kind) { // le fond : tous les pays qui entrent dans le cadre, et les noms des plus grands
  if (echAtl[kind]) return echAtl[kind];
  const [lo, la, H] = ECH_MAP[kind], V = H * ECH_RATIO, pr = echProj(lo, la), names = []; let d = "";
  const out = P => P.every(p => p[0] < -H * 1.1) || P.every(p => p[0] > H * 1.1) || P.every(p => p[1] < -V * 1.1) || P.every(p => p[1] > V * 1.1);
  for (const id in MAP.shapes) {
    const s = MAP.shapes[id]; if (!s.cen || id === "ATA") continue;
    echRings(s.d).forEach(R => { const P = R.map(p => pr(p[0], p[1])); if (!out(P)) d += echPath(echThin(P, H * .006)); });
    const c = CBY[id], p = pr(s.cen[0], s.cen[1]); if (c && Math.abs(p[0]) < H * .82 && Math.abs(p[1]) < V * .9) names.push({ id, x: p[0], y: p[1], a: c.area });
  }
  const f = H * 2 / 343 * 11.5, box = [], keep = [];
  names.sort((x, y) => y.a - x.a).forEach(n => { const w = CBY[n.id].name.length * f * .56, b = [n.x - w / 2, n.y - f, n.x + w / 2, n.y + f * .3]; if (keep.length < 8 && CBY[n.id].name.length < 17 && Math.sqrt(n.a / 1000) > w * .8 && !box.some(z => b[0] < z[2] && b[2] > z[0] && b[1] < z[3] && b[3] > z[1])) { box.push(b); keep.push(n); } });
  return (echAtl[kind] = { d, names: keep.map(n => `<text x="${n.x.toFixed(2)}" y="${n.y.toFixed(2)}" font-size="${f.toFixed(3)}">${esc(CBY[n.id].name)}</text>`).join(""), H, V });
}
const echScale = st => Math.exp(st.u); // rapport entre la largeur montrée et la vraie
function echStage(q, st, rev) {
  const A = echAtlas(q.kind), T = echShape(q.id), at = `translate(${st.x.toFixed(3)} ${st.y.toFixed(3)})`, put = (k, cls) => `<path d="${T.d}" transform="scale(${k})" class="${cls}" vector-effect="non-scaling-stroke"/>`;
  return `<svg id="echsvg" viewBox="${-A.H} ${-A.V} ${A.H * 2} ${A.V * 2}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(CBY[q.id].name)} posé ${esc(FORMATS.echelle.kinds[q.kind].label.toLowerCase())}">
    <path class="eatl" d="${A.d}" vector-effect="non-scaling-stroke"/>${q.d < 2 || rev ? `<g class="enam" aria-hidden="true">${A.names}</g>` : ""}
    <g id="echt" transform="${at}">${rev ? put(1, "etrue") + put(echScale(st), "emine") : put(echScale(st), "etar")}</g></svg>`;
}
function echPick(kind, d, r, used) { // un pays d'un autre continent, ni minuscule ni plus grand que le cadre
  const A = ECH_MAP[kind], V = A[2] * ECH_RATIO, fit = c => { const S = echShape(c.id); return S && S.ok && Math.sqrt(c.area / 1000) > V * .25 && S.h < V * 1.7 && S.w < A[2] * 1.7; };
  const L = COUNTRIES.filter(c => c.cont !== A[3] && c.tier <= d + 1 && !used.has(c.id) && fit(c)); return L.length ? shuffle(L, r)[0].id : null;
}
ENG.echelle = {
  needsMap: true,
  diffHint: ["Pays connus, noms sur l’atlas", "Plus de pays, noms sur l’atlas", "Atlas sans noms"],
  build(g, m, d) { return [0, 1, 2].map(i => ({ kind: m.key, d, i })); },
  start(g) {
    const q = g.qs[g.qi]; if (!MAP.ready) { g.st = { wait: !MAP.failed }; return; }
    if (!q.id) {
      const r = roundRng(g, "ech" + q.i); q.id = echPick(q.kind, q.d, r, new Set(g.qs.slice(0, g.qi).map(x => x.id))) || echPick(q.kind, 2, r, new Set());
      q.lo = -(.12 + .76 * r()) * ECH_W; // l'échelle du curseur glisse au hasard : la réponse n'a pas de place habituelle
    }
    g.st = { u: q.lo, x: 0, y: 0, moved: false };
  },
  view(g) {
    const q = g.qs[g.qi], st = g.st, rev = g.phase === "reveal";
    if (!MAP.ready || st.u === undefined) return `<div class="mapwrap"><div class="mapfail">${MAP.failed ? `L'atlas n'a pas pu se charger.<br><br><button class="smallbtn" data-g="echfail">Passer (0 pt)</button>` : "L’atlas s’ouvre…"}</div></div>`;
    const head = `<div><div class="mono muted" style="margin-bottom:4px">Quelle est sa vraie taille ?</div><h2 class="qtitle">${flagOf(CBY[q.id])} ${esc(CBY[q.id].name)}</h2></div>`;
    if (rev) return `${head}<div class="mapwrap ewrap">${echStage(q, st, true)}</div><p class="note center colegend"><span class="elt">Ta taille</span><span class="elv">Vraie taille</span></p>`;
    return `${head}<div class="mapwrap ewrap" id="echwrap">${echStage(q, st)}</div>
      <p class="note center">Note sur 100 : 2 points de moins par % d’écart.</p>
      <div class="echrow"><button data-g="echs" data-v="-1" aria-label="Plus petit">−</button><input type="range" id="echr" min="0" max="800" step="1" value="${echPos(q, st)}" aria-label="Taille de ${esc(leN(CBY[q.id]))}" aria-valuetext="${echText(q, st)}"><button data-g="echs" data-v="1" aria-label="Plus grand">+</button></div>
      <button class="btn stickybtn" data-g="echok" id="echok"${st.moved ? "" : " disabled"}>Poser le pays</button>`;
  },
  act(g, a, v) {
    if (g.phase !== "q") return;
    const st = g.st;
    if (a === "echfail") { award(0, { ans: "Question passée." }); return true; }
    if (a === "echs") { echSet(st.u + (+v) * ECH_W / 80); return true; }
    if (a === "echok" && st.u !== undefined && st.moved) { echEnd(g); return true; }
  },
  timeout(g) { if (g.st.moved) echEnd(g, true); else award(0, { ans: `Temps écoulé. ${echTruth(g.qs[g.qi])}` }); },
  after(g) { if (g.st && g.st.wait && MAP.ready) { ENG.echelle.start(g); renderGame(); } }
};
const echPos = (q, st) => Math.round((st.u - q.lo) / ECH_W * 800);
const echTimes = x => (x >= 10 ? Math.round(x) : Math.round(x * 10) / 10).toString().replace(".", ",");
const echVsFr = a => (a / 551 >= 1.05 ? `${echTimes(a / 551)} fois la France` : a / 551 > .95 ? "presque comme la France" : `${Math.round(a / 551 * 100)} % de la France`); // France métropolitaine
const echText = (q, st) => echVsFr(CBY[q.id].area * Math.exp(2 * st.u)); // pour les lecteurs d'écran, qui ne voient pas les formes
const echTruth = q => `Sa vraie surface : ${echVsFr(CBY[q.id].area)}.`;
// le barème tient en une phrase : 100 points, moins 2 par % d'écart entre les deux surfaces, pareil à tous les niveaux
const echGap = u => Math.round(Math.abs(Math.exp(2 * u) - 1) * 100), echShare = u => Math.max(0, 1 - echGap(u) * 2 / 100);
function echSync() {
  const st = game.st, q = game.qs[game.qi], el = document.getElementById("echt"), rg = document.getElementById("echr"), ok = document.getElementById("echok");
  if (el) { el.setAttribute("transform", `translate(${st.x} ${st.y})`); el.firstElementChild.setAttribute("transform", `scale(${echScale(st)})`); }
  if (rg) { const p = echPos(q, st); if (+rg.value !== p) rg.value = p; rg.setAttribute("aria-valuetext", echText(q, st)); }
  if (ok) ok.disabled = !st.moved;
}
function echSet(u) { const q = game.qs[game.qi], st = game.st; st.u = Math.max(q.lo, Math.min(q.lo + ECH_W, u)); st.moved = true; echSync(); }
function echEnd(g, time) {
  const q = g.qs[g.qi], st = g.st, k = Math.exp(2 * st.u), T = CBY[q.id], m = 1 / Math.cos(echShape(q.id).lat * Math.PI / 180) ** 2, pc = echGap(st.u), pt = Math.round(echShare(st.u) * 100);
  award(Math.round(unitOf(g) * echShare(st.u)), {
    ans: `${time ? "Temps écoulé. " : ""}${pc < 1 ? "Pile la bonne taille !" : `${pc}\u00a0% trop ${k > 1 ? "grand" : "petit"} : ${pt ? `100 − ${pc * 2} = ${pt} sur 100.` : "à partir de 50\u00a0% d’écart, 0 sur 100."}`} ${echTruth(q)}`,
    fact: `${T.name} : ${fmtNum(Math.round(T.area) * 1000)} km².${m > 1.5 ? ` Sur une carte de Mercator, sa surface est multipliée par ${echTimes(m)} par rapport à l’équateur.` : " Les cartes de Mercator montrent les pays proches de l’équateur trop petits par rapport à ceux du nord."}`,
    stamps: [q.id], learn: [{ t: `${flagOf(T)} ${T.name}`, f: `${fmtNum(Math.round(T.area) * 1000)} km², ${echVsFr(T.area)}` }]
  });
}
document.addEventListener("input", e => { const g = game; if (g && g.phase === "q" && e.target.id === "echr") echSet(g.qs[g.qi].lo + e.target.value / 800 * ECH_W); });
// un doigt déplace le pays, deux doigts changent sa taille
{
  const pts = new Map(); let last = 0;
  const gap = () => { const p = [...pts.values()]; return p.length > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0; };
  const on = () => game && game.phase === "q" && FORMATS[game.fmt].eng === "echelle" && game.st.u !== undefined;
  document.addEventListener("pointerdown", e => { const s = e.target.closest && e.target.closest("#echwrap"); if (!s || !on()) { if (!on()) pts.clear(); return; } pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); last = gap(); try { s.setPointerCapture(e.pointerId); } catch (x) { /* sans effet */ } });
  document.addEventListener("pointermove", e => {
    const p = pts.get(e.pointerId); if (!p) return; if (!on()) { pts.clear(); return; }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size > 1) { const n = gap(); if (last > 0 && n > 0) echSet(game.st.u + Math.log(n / last)); last = n; return; }
    const svg = document.getElementById("echsvg"), m = svg && svg.getScreenCTM(); if (!m) return; const A = echAtlas(game.qs[game.qi].kind), st = game.st;
    st.x = Math.max(-A.H, Math.min(A.H, st.x + (e.clientX - p.x) / m.a)); st.y = Math.max(-A.V, Math.min(A.V, st.y + (e.clientY - p.y) / m.d)); echSync();
  });
  const end = e => { if (pts.delete(e.pointerId)) last = gap(); };
  document.addEventListener("pointerup", end); document.addEventListener("pointercancel", end);
}

// essais des trois pilotes, avant toute arrivée au calendrier : rien n'est compté (g.essai : voir finishTry)
const PILOTES = { interrogatoire: "interro", grandtour: "grandtour", echelle: "echelle" };
function piloteTry(fmt) { if (!store.profile || !store.profile.pet || game) return; startGame(true, fmt); game.essai = true; renderGame(); }
{ const p = (/[?&]essai=(interrogatoire|grandtour|echelle)\b/.exec(location.search) || [])[1]; if (p) window.addEventListener("load", () => setTimeout(() => { history.replaceState(null, "", location.pathname); piloteTry(PILOTES[p]); }, 600)); }
