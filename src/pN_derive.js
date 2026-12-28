/* =================== LA DÉRIVE (v141) : mini-jeu du dimanche (acte « Départ ») ===================
   Un pays a quitté sa place et dérive : on voit sa silhouette, hors de sa place, sur une carte du continent SANS frontières. On la fait glisser jusqu'à
   sa place, puis on la pose. Le score dépend de l'écart entre le centre posé et le vrai centre, rapporté à la taille du pays (un grand pays se place
   avec plus de marge). Facile et Moyen donnent le nom du pays ; en Difficile, il faut aussi reconnaître la forme. Tracés : ceux de la carte embarquée.
   Jeu réservé au dimanche (hors rotation). */
FORMATS.derive = { name: "La Dérive", color: "#1E8F8F", eng: "derive", per: 3, max: 300, man: "conts", conts: ["af", "eu", "as", "am"], map: true, special: true,
  sub: "Un pays a dérivé : fais glisser sa silhouette jusqu'à sa vraie place sur la carte. Plus tu es près, plus tu gagnes." };
CHRONO.derive = 40;
// un morceau de terre s'éloigne de sa place, restée vide
const DER_ART = "M0 -34l22 -8 24 10 6 22 -12 16 4 20 -22 14 -20 -8 -8 12 -20 -10 4 -22 -14 -16 12 -20z";
ART2.derive = (r, rot) => bgr("#1E8F8F", "#2C9E9E", rot) + `
  <g transform="translate(330 82)"><path d="${DER_ART}" fill="#146B6B" stroke="#FFF6EC" stroke-width="5" stroke-dasharray="3 11" stroke-linecap="round" stroke-linejoin="round"/></g>
  <g transform="translate(240 142)"><path d="${DER_ART}" fill="#0F5656" transform="translate(6 8)"/><path d="${DER_ART}" fill="#FFD45C" stroke="#2A2333" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="M10 6V-26" stroke="#2A2333" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="M10 -26l24 8 -24 9z" fill="#E8483B" stroke="#2A2333" stroke-width="4" stroke-linejoin="round"/></g>
  <path d="M292 148q10 -4 16 -14M308 134l-14 2M308 134l2 13" fill="none" stroke="#FFF6EC" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M196 200q12 -11 24 0t24 0 24 0 24 0" fill="none" stroke="#BFECEC" stroke-width="6" stroke-linecap="round"/><path d="M314 178q12 -11 24 0t24 0" fill="none" stroke="#BFECEC" stroke-width="6" stroke-linecap="round"/>
  ${spark(226, 58, 9, "#FFD45C")}`;
const DER_TOL = [.22, .14, .08], DER_OUT = ["RUS", "USA", "CAN", "GRL", "ATA", "FJI", "KIR", "NZL", "IDN", "JPN", "PHL", "MDV"];
function derInfo(id) { // centre et taille (km) d'après la boîte du tracé ; null si le pays n'a pas de tracé exploitable
  const s = MAP.shapes[id]; if (!s || !s.main || !s.mb) return null;
  const [l0, a0, l1, a1] = s.mb, cx = (l0 + l1) / 2, cy = (a0 + a1) / 2;
  return { cx, cy, size: Math.max((l1 - l0) * 111 * Math.cos(cy * Math.PI / 180), (a1 - a0) * 111), main: s.main };
}
const derPos = (q, st) => ({ lon: q.cx + st.ox, lat: q.cy - st.oy });
function derFar(q) { // coin de la carte le plus éloigné du vrai centre : là où la silhouette attend
  const [l0, l1, a0, a1] = CONTS[q.cont].box;
  return [[.14, .16], [.86, .16], [.14, .84], [.86, .84]].map(([fx, fy]) => ({ lon: l0 + (l1 - l0) * fx, lat: a1 - (a1 - a0) * fy }))
    .sort((a, b) => Math.hypot(b.lon - q.cx, b.lat - q.cy) - Math.hypot(a.lon - q.cx, a.lat - q.cy))[0];
}
function derMap(g, q, st, rev) {
  const { c, vb } = boxView(CONTS[q.cont].box);
  return `<svg id="dmap" class="dmap" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Carte muette : ${esc(CONTS[q.cont].label)}">
    <rect x="-2000" y="-2000" width="4000" height="4000" fill="var(--ocean)"/>
    <g transform="scale(${c} 1)">${g.diffs[g.round] === 2 ? "" : mapGrat()}<use href="#landp" fill="var(--land)" stroke="var(--border-c)" stroke-width="1"/>
      ${rev ? `<path d="${q.main}" fill="none" stroke="#1E9A73" stroke-width="3.5" stroke-dasharray="7 4" vector-effect="non-scaling-stroke"/>` : ""}
      <g id="dsil" transform="translate(${f1(st.ox)} ${f1(st.oy)})"><path d="${q.main}" fill="#FFC24A" fill-opacity=".82" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></g>
    </g></svg>`;
}
ENG.derive = {
  needsMap: true,
  diffHint: ["Pays grands et connus, nom donné", "Pays moyens, nom donné", "Pays plus discrets, sans le nom"],
  build(g, m, d) {
    const cont = m.key, ids = countryQueue(cont, d, roundRng(g, "q"), c => !DER_OUT.includes(c.id) && c.area >= 30 && (!MAP.ready || derInfo(c.id)))
      .slice(0, 3).map(c => c.id);
    return ids.map(id => ({ id, cont }));
  },
  start(g) {
    const q = g.qs[g.qi], inf = MAP.ready && derInfo(q.id);
    if (!inf) { g.st.wait = !MAP.failed; g.st.bad = !!MAP.failed; return; }
    Object.assign(q, inf); g.st.wait = false;
    const far = derFar(q); g.st.ox = far.lon - q.cx; g.st.oy = q.cy - far.lat; g.st.moved = false;
  },
  view(g) {
    const q = g.qs[g.qi], st = g.st, rev = g.phase === "reveal", c = CBY[q.id], hard = g.diffs[g.round] === 2;
    if (!MAP.ready || st.ox === undefined) return `<div class="mapwrap"><div class="mapfail">${MAP.failed || st.bad ? `La carte n'a pas pu se charger.<br><br><button class="smallbtn" data-g="dfail">Passer cette question (0 pt)</button>` : "Chargement de la carte…"}</div></div>`;
    const head = `<div><div class="mono muted" style="margin-bottom:4px">${hard && !rev ? "Quel est ce pays ? Où est-il ?" : "Où est ce pays ?"}</div><h2 class="qtitle">${hard && !rev ? "Pays mystère" : `${flagOf(c)} ${esc(c.name)}`}</h2></div>`;
    if (rev) return `${head}<div class="mapwrap dwrap">${derMap(g, q, st, true)}</div>`;
    return `${head}<div class="mapwrap dwrap" id="dwrap" tabindex="0" role="group" aria-label="Carte. Au clavier : flèches pour déplacer la silhouette, Entrée pour la poser.">${derMap(g, q, st, false)}</div>
      <p class="note center">Fais glisser la silhouette jusqu'à sa vraie place, puis pose-la.</p>
      <button class="btn stickybtn" data-g="dok">Poser la silhouette</button>`;
  },
  act(g, a) {
    if (g.phase !== "q") return;
    const q = g.qs[g.qi], st = g.st;
    if (a === "dfail") { award(0, { ans: "Question passée.", fact: "" }); return true; }
    if (a === "dok" && st.ox !== undefined) {
      const km = haversine({ lon: q.cx, lat: q.cy }, derPos(q, st)), r = km / q.size, tol = DER_TOL[g.diffs[g.round]];
      const f = st.moved ? (r <= tol ? 1 : Math.max(0, Math.exp(-(r - tol) / .55))) : 0, c = CBY[q.id];
      g.dist = Math.round(km);
      award(Math.round(unitOf(g) * f), { ans: `${c.name} : tu l'as posé à ${fmtNum(Math.round(km / 10) * 10)} km de sa vraie place.`,
        fact: c.cap ? `Capitale : ${c.cap}. ${fmtPop(c.pop)}.` : "", learn: [{ t: `${flagOf(c)} ${c.name}`, f: c.cap ? `capitale ${c.cap}` : "" }] });
      return true;
    }
  },
  after(g) { if (g.st.wait && MAP.ready) { g.st.wait = false; ENG.derive.start(g); renderGame(); } }
};
function derSync() { const g = game, q = g.qs[g.qi], el = document.getElementById("dsil"); if (el) el.setAttribute("transform", `translate(${f1(g.st.ox)} ${f1(g.st.oy)})`); }
// glisser : le déplacement du doigt, converti dans les unités de la carte, déplace la silhouette (on peut saisir n'importe où, le doigt ne la cache pas)
function derUnits(svg, e, last) {
  const m = svg.getScreenCTM(); if (!m) return null;
  const c = boxView(CONTS[game.qs[game.qi].cont].box).c;
  return { x: (e.clientX - last.x) / m.a / c, y: (e.clientY - last.y) / m.d };
}
document.addEventListener("pointerdown", e => {
  const s = e.target.closest && e.target.closest("#dmap"); if (!s || !game || game.phase !== "q" || game.st.ox === undefined) return;
  game.st._d = { x: e.clientX, y: e.clientY }; try { s.setPointerCapture(e.pointerId); } catch (x) { /* sans effet */ }
});
document.addEventListener("pointermove", e => {
  const g = game, d = g && g.st && g.st._d; if (!d) return;
  const s = document.getElementById("dmap"), u = s && derUnits(s, e, d); if (!u) return;
  g.st.ox += u.x; g.st.oy += u.y; g.st._d = { x: e.clientX, y: e.clientY }; g.st.moved = true; derSync();
});
document.addEventListener("pointerup", () => { if (game && game.st) game.st._d = null; });
document.addEventListener("keydown", e => {
  const g = game; if (!g || g.phase !== "q" || !e.target || e.target.id !== "dwrap" || g.st.ox === undefined) return;
  const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (k) { const step = e.shiftKey ? 3 : .6; g.st.ox += k[0] * step; g.st.oy += k[1] * step; g.st.moved = true; derSync(); e.preventDefault(); }
  else if (e.key === "Enter") { E().act(g, "dok"); e.preventDefault(); }
});
