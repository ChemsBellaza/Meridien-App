/* =================== LE CONVOI (v137) : mini-jeu du dimanche (acte « Traversée ») ===================
   Comme Itinéraire (aller d'un pays à un autre de frontière en frontière, en écrivant le nom du pays voisin), mais avec un imprévu : après ta première
   étape, une TEMPÊTE ferme un pays qui se trouvait sur le chemin le plus court. Il faut contourner. Le convoi laisse une piste animée sur la carte.
   Barème : celui d'Itinéraire (100 % au plus court, −20 % par frontière en trop, −10 % par refus) ; « au plus court » tient compte de la tempête
   (le meilleur trajet possible quelle que soit la première étape), donc contourner sans détour inutile garde 100 %. Réservé au dimanche. */
FORMATS.convoi = { name: "Le Convoi", color: "#8A5A2B", eng: "convoi", per: 2, max: 300, man: "conts", conts: ["af", "eu", "as", "am"], map: true, special: true,
  sub: "Un convoi doit rejoindre l'arrivée de frontière en frontière. Une tempête peut fermer un pays en route : contourne." };
CHRONO.convoi = 90;
// un camion chargé, la tempête au-dessus de la route
ART2.convoi = (r, rot) => bgr("#8A5A2B", "#99683A", rot) + `
  <path d="M196 196H386" stroke="#FFF6EC" stroke-width="6" stroke-dasharray="16 13" stroke-linecap="round"/>
  <g><rect x="206" y="108" width="98" height="62" rx="8" fill="#5E3A17" transform="translate(6 7)"/><rect x="206" y="108" width="98" height="62" rx="8" fill="#FFF6EC" stroke="#2A2333" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="M239 110v58M272 110v58" stroke="#D9C6A5" stroke-width="5"/><path d="M308 170V126h30l22 22v22z" fill="#E8483B" stroke="#2A2333" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="M322 137h12l11 12h-23z" fill="#CFE9F5" stroke="#2A2333" stroke-width="4" stroke-linejoin="round"/></g>
  <g>${[232, 270, 338].map(x => `<circle cx="${x}" cy="174" r="14" fill="#2A2333"/><circle cx="${x}" cy="174" r="5" fill="#FFF6EC"/>`).join("")}</g>
  <path d="M302 92a17 17 0 0 1-3-34 25 25 0 0 1 46-10 20 20 0 0 1 24 44z" fill="#CBD3E4" stroke="#2A2333" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M340 82l-14 23h13l-8 21 25-29h-14l9-15z" fill="#FFD45C" stroke="#2A2333" stroke-width="4" stroke-linejoin="round"/>
  ${spark(222, 62, 9, "#FFD45C")}`;
function convDist(to, avoid) { // distances (en frontières) vers « to » sans passer par « avoid »
  const G = itinGraph(), D = { [to]: 0 }, file = [to];
  for (let i = 0; i < file.length; i++) for (const n of G[file[i]] || []) if (!(n in D) && n !== avoid) { D[n] = D[file[i]] + 1; file.push(n); }
  return D;
}
function convPath(from, to, avoid) { // un plus court chemin qui évite « avoid »
  const D = convDist(to, avoid), G = itinGraph(); if (!(from in D)) return null;
  const path = [from];
  while (path[path.length - 1] !== to) { const here = path[path.length - 1]; path.push([...G[here]].sort().find(n => n !== avoid && D[n] === D[here] - 1)); }
  return path;
}
function convTrip(q, r) { // choisit le pays fermé par la tempête : sur le plus court chemin, ni voisin du départ ni arrivée, et qui impose un vrai détour
  const path = itinPath(q.from, q.to), G = itinGraph(); q.best0 = q.best; q.obs = null;
  if (!path || path.length < 4) return q;
  const cands = shuffle(path.slice(2, -1), r);
  for (const x of cands) {
    const D = convDist(q.to, x);
    const alt = Math.min(...[...G[q.from]].map(n => n === q.to ? 1 : (n in D) ? 1 + D[n] : Infinity));
    if (alt > q.best && alt <= q.best + 2 && isFinite(alt)) { q.obs = x; q.bestObs = alt; return q; }
  }
  return q;
}
const convCenter = (id, c) => { const s = MAP.shapes[id], b = s && s.mb; return b ? { x: ((b[0] + b[2]) / 2) * c, y: -((b[1] + b[3]) / 2) } : null; };
function convLine(g) { // la piste du convoi : les pays traversés, du départ à la position actuelle (ou le meilleur trajet à la correction)
  const q = g.qs[g.qi], st = g.st, el = document.getElementById("pins"); if (!el) return;
  const c = boxView(CONTS[q.cont].box).c, rev = g.phase === "reveal", s = g.view.w / 60;
  const pts = st.path.map(id => convCenter(id, c)).filter(Boolean);
  let h = "";
  if (rev) { const best = convPath(q.from, q.to, q.obs && st.closed ? q.obs : null) || itinPath(q.from, q.to), bp = best.map(id => convCenter(id, c)).filter(Boolean);
    if (bp.length > 1) h += `<polyline points="${bp.map(p => p.x + "," + p.y).join(" ")}" fill="none" stroke="#F2B541" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" opacity=".9"/>`; }
  if (pts.length > 1) h += `<polyline class="convline" points="${pts.map(p => p.x + "," + p.y).join(" ")}" fill="none" stroke="#2A2333" stroke-width="4" stroke-dasharray="9 6" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
  if (pts.length && !rev) { const p = pts[pts.length - 1]; h += `<circle class="convmark" cx="${p.x}" cy="${p.y}" r="${s}" fill="#FFC24A" stroke="#2A2333" stroke-width="2" vector-effect="non-scaling-stroke"/>`; }
  el.innerHTML = h;
}
function convoiMove(g, id) {
  const q = g.qs[g.qi], st = g.st;
  if (st.closed === id) { flashMsg("typemsg", `${koIco} ${esc(CBY[id].name)} est fermé par la tempête`, "bad"); return true; }
  const ok = itinMove(g, id);
  if (g.phase === "q" && g.qs[g.qi] === q && q.obs && !st.closed && st.moves >= 1 && st.path[st.path.length - 1] !== q.obs) { // la tempête tombe après la première étape
    st.closed = q.obs; q.best = q.bestObs; itinRefresh(g); announce(`Tempête : ${CBY[q.obs].name} est fermé. Il faut contourner. Au plus court : ${q.best} frontières.`); buzz([30, 40, 30]);
  }
  return ok;
}
ENG.convoi = Object.assign({}, ENG.itin, {
  build(g, m, d) {
    const r = roundRng(g, "convoi");
    return ENG.itin.build(g, m, d).map(q => convTrip(q, r));
  },
  view(g) {
    const q = g.qs[g.qi], st = g.st, rev = g.phase === "reveal", here = st.path[st.path.length - 1];
    if (!MAP.ready) return `<div class="mapwrap"><div class="mapfail">${MAP.failed ? `La carte n'a pas pu se charger.<br><br><button class="smallbtn" data-g="itfail">Passer le trajet (0 pt)</button>` : "Chargement de la carte…"}</div></div>`;
    const best = rev ? (convPath(q.from, q.to, st.closed || null) || itinPath(q.from, q.to)) : [];
    const fill = id => id === st.closed ? "itclosed" : id === q.to ? "itto" : id === q.from ? "itfrom" : st.path.includes(id) ? "itway" : rev && best.includes(id) ? "itbest" : "";
    return `<div class="itgoal"><span><small>Départ</small><b>${itinName(q.from)}</b></span><i aria-hidden="true">›</i><span><small>Arrivée</small><b>${itinName(q.to)}</b></span></div>
      ${st.closed ? `<p class="convbanner" role="status"><span aria-hidden="true">⛈</span> Tempête : <b>${esc(CBY[st.closed].name)}</b> est fermé. Contourne.</p>` : ""}
      <p class="note center">Au plus court : ${st.closed ? q.best : q.best0} frontières${!st.closed && q.obs ? " (si tout va bien)" : ""}.${rev ? "" : ` Faites : <b class="num">${st.moves}</b> · refus : <b class="num">${st.errors}/${ITIN_ERRORS}</b>`}</p>
      <div class="mapwrap sprint itmap">${countriesSVG(CONTS[q.cont].box, "map", g.view, fill, "Carte : " + CONTS[q.cont].label)}${zoomCtl()}</div>
      <p class="itchain" aria-live="polite">${itinChain(st.path)}</p>
      ${rev ? `<p class="note center">Un chemin le plus court${st.closed ? " malgré la tempête" : ""} : ${itinChain(best)}</p>`
        : `<p class="note center">Le convoi est ici : <b>${itinName(here)}</b>. Écris le nom d’un pays voisin.</p>
      ${typeBox("Pays voisin…")}<div class="pchips" id="mysug"></div>
      <div class="btnline itbtns">${st.path.length > 1 ? `<button class="smallbtn ghost" data-g="itback">Revenir d’un pays</button>` : ""}<button class="smallbtn ghost" data-g="itfail">Abandonner ce trajet</button></div>`}`;
  },
  type(g, val, submit) {
    if (g.phase !== "q") return;
    if (!submit) { itinSuggest(val); return false; }
    const c = myFind(val);
    if (!c) { flashMsg("typemsg", `${koIco} Pays inconnu`, "bad"); return false; }
    return convoiMove(g, c.id);
  },
  act(g, a, v) {
    if (g.phase === "q" && a === "itsug") { const t = document.getElementById("typein"); if (t) t.value = ""; convoiMove(g, v); return true; }
    return ENG.itin.act(g, a, v);
  },
  after(g) { const svg = document.getElementById("map"); if (svg) { bindMap(svg); convLine(g); } }
});
