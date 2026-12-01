/* =================== ITINÉRAIRE (v106) ===================
   Relier un pays de départ à un pays d'arrivée en passant de frontière en frontière, avec le moins d'étapes possible.
   On écrit le nom du pays suivant, ou on le touche sur la carte.
   Les frontières viennent des tracés de la carte embarquée (deux pays qui partagent un trait sont voisins), limitées aux États de la
   liste COUNTRIES : pas de Kosovo, de Palestine ni de Sahara occidental (statut disputé), pas de micro-États (invisibles sur la carte),
   et seulement la métropole (la France ne touche pas le Brésil). Deux frontières réelles absentes des tracés sont ajoutées, une fausse est retirée.
   PAS ENCORE au calendrier (voir pN_cap.js). Essai par l'adresse ?essai=itineraire : rien ne compte. Placé après pN_engines.js. */
FORMATS.itineraire = { name: "Itinéraire", color: "#2E7D5B", eng: "itin", per: 2, max: 300, man: "conts", conts: ["af", "eu", "as", "am"], map: true,
  sub: "Va du départ à l’arrivée en passant de frontière en frontière. Moins tu fais d’étapes, plus tu marques." };
CHRONO.itineraire = 90;
ART2.itineraire = (r, rot) => bgr("#2E7D5B", "#398966", rot) + `
  <path d="M214 176C236 118 280 190 304 128S352 96 376 64" fill="none" stroke="#1B4E38" stroke-width="12" stroke-linecap="round" transform="translate(6 7)"/>
  <path d="M214 176C236 118 280 190 304 128S352 96 376 64" fill="none" stroke="#FFF6EC" stroke-width="9" stroke-linecap="round" stroke-dasharray="3 17"/>
  <circle cx="214" cy="176" r="19" fill="#FFD45C" stroke="#2A2333" stroke-width="5"/><circle cx="278" cy="158" r="11" fill="#FFF6EC" stroke="#2A2333" stroke-width="4"/><circle cx="314" cy="116" r="11" fill="#FFF6EC" stroke="#2A2333" stroke-width="4"/>
  <path d="M376 76V26" stroke="#2A2333" stroke-width="6" stroke-linecap="round"/><path d="M377 28h34l-9 13 9 13h-34z" fill="#E8483B" stroke="#2A2333" stroke-width="4" stroke-linejoin="round"/>
  ${spark(390, 190, 9, "#FFD45C")}${spark(198, 62, 7, "#CFEBDD")}`;

const ITIN_EXTRA = [["TCD", "NGA"], ["AZE", "TUR"]]; // frontières réelles absentes des tracés (lac Tchad ; Nakhitchevan)
const ITIN_FALSE = [["CMR", "NER"]];                  // trait commun des tracés qui n'est pas une frontière : ces deux pays ne se touchent pas
const ITIN_STEPS = [[3], [4], [5, 6]];              // nombre de frontières à franchir au plus court : Facile, Moyen, Difficile
const ITIN_ERRORS = 5;                              // propositions refusées avant la fin du trajet
let itinCache = null;
function itinGraph() {
  if (itinCache) return itinCache;
  const topo = WORLD_TOPO, obj = topo.objects.world || Object.values(topo.objects)[0], use = new Map(), keys = [], G = {};
  obj.geometries.forEach((g, gi) => {
    const name = g.properties && g.properties.name; keys[gi] = (g.id === "-99" || !g.id) ? (MAP_ALIAS[name] || name) : g.id;
    (g.type === "Polygon" ? [g.arcs] : g.type === "MultiPolygon" ? g.arcs : []).forEach(poly => poly.forEach(ring => ring.forEach(i => {
      const a = i < 0 ? ~i : i; if (!use.has(a)) use.set(a, new Set()); use.get(a).add(gi);
    })));
  });
  const link = (a, b) => { if (a !== b && CBY[a] && CBY[b]) { (G[a] = G[a] || new Set()).add(b); (G[b] = G[b] || new Set()).add(a); } };
  use.forEach(set => { const l = [...set]; l.forEach(i => l.forEach(j => link(keys[i], keys[j]))); });
  ITIN_EXTRA.forEach(([a, b]) => link(a, b));
  ITIN_FALSE.forEach(([a, b]) => { if (G[a]) G[a].delete(b); if (G[b]) G[b].delete(a); });
  return (itinCache = G);
}
// distances (en frontières) depuis un pays
function itinDist(from) {
  const G = itinGraph(), D = { [from]: 0 }, file = [from];
  for (let i = 0; i < file.length; i++) for (const n of G[file[i]] || []) if (!(n in D)) { D[n] = D[file[i]] + 1; file.push(n); }
  return D;
}
function itinPath(from, to) { // un plus court chemin, toujours le même (voisins pris dans l'ordre alphabétique des codes)
  const D = itinDist(to); if (!(from in D)) return null;
  const path = [from];
  while (path[path.length - 1] !== to) { const here = path[path.length - 1]; path.push([...itinGraph()[here]].sort().find(n => D[n] === D[here] - 1)); }
  return path;
}
// tire un trajet : le départ suit la difficulté (pays connus d'abord), l'arrivée est à la bonne distance, sur le même continent
function itinDraw(cont, d, r, used) {
  const G = itinGraph(), starts = countryQueue(cont, d, r, c => c.cont === cont && G[c.id]);
  for (const steps of [ITIN_STEPS[d], [4, 3, 5], [3, 2]]) {
    for (const a of starts) {
      if (used.has(a.id)) continue;
      const D = itinDist(a.id), goals = starts.filter(b => !used.has(b.id) && steps.includes(D[b.id]));
      if (goals.length) { const b = goals[Math.floor(r() * goals.length)]; used.add(a.id); used.add(b.id); return { cont, from: a.id, to: b.id, best: D[b.id] }; }
    }
  }
  return null;
}
const itinName = id => `${flagOf(CBY[id])} ${esc(CBY[id].name)}`;
const itinChain = path => path.map(itinName).join(" <i aria-hidden=\"true\">›</i> ");

ENG.itin = {
  needsMap: true, board: true, focus: "typein", stepWord: "Trajet", nextWord: "Trajet suivant",
  diffHint: ["3 frontières au plus court", "4 frontières au plus court", "5 ou 6 frontières au plus court"],
  build(g, m, d) {
    const r = roundRng(g, "itin"), used = new Set();
    return [itinDraw(m.key, d, r, used), itinDraw(m.key, d, r, used)].filter(Boolean);
  },
  start(g) {
    const q = g.qs[g.qi];
    g.mbox = CONTS[q.cont].box; g.view = view0();
    g.st = { path: [q.from], moves: 0, errors: 0, sel: null };
  },
  view(g) {
    const q = g.qs[g.qi], st = g.st, rev = g.phase === "reveal", here = st.path[st.path.length - 1];
    if (!MAP.ready) return `<div class="mapwrap"><div class="mapfail">${MAP.failed ? `La carte n'a pas pu se charger.<br><br><button class="smallbtn" data-g="itfail">Passer le trajet (0 pt)</button>` : "Chargement de la carte…"}</div></div>`;
    const best = rev ? itinPath(q.from, q.to) : [];
    const fill = id => id === q.to ? "itto" : id === q.from ? "itfrom" : st.path.includes(id) ? "itway" : rev && best.includes(id) ? "itbest" : "";
    return `<div class="itgoal"><span><small>Départ</small><b>${itinName(q.from)}</b></span><i aria-hidden="true">›</i><span><small>Arrivée</small><b>${itinName(q.to)}</b></span></div>
      <p class="note center">Au plus court : ${q.best} frontières.${rev ? "" : ` Faites : <b class="num">${st.moves}</b> · refus : <b class="num">${st.errors}/${ITIN_ERRORS}</b>`}</p>
      <div class="mapwrap sprint itmap">${countriesSVG(CONTS[q.cont].box, "map", g.view, fill, "Carte : " + CONTS[q.cont].label)}${zoomCtl()}</div>
      <p class="itchain" aria-live="polite">${itinChain(st.path)}</p>
      ${rev ? `<p class="note center">Un chemin le plus court : ${itinChain(best)}</p>`
        : `<p class="note center">Tu es ici : <b>${itinName(here)}</b>. Écris un pays voisin, ou touche-le sur la carte.</p>
      <div id="mysel" class="mysel">${itinSelHTML(st)}</div>${typeBox("Pays voisin…")}<div class="pchips" id="mysug"></div>
      <div class="btnline itbtns">${st.path.length > 1 ? `<button class="smallbtn ghost" data-g="itback">Revenir d’un pays</button>` : ""}<button class="smallbtn ghost" data-g="itfail">Abandonner ce trajet</button></div>`}`;
  },
  type(g, val, submit) {
    if (g.phase !== "q") return;
    if (!submit) { itinSuggest(val); return false; }
    const c = myFind(val);
    if (!c) { flashMsg("typemsg", `${koIco} Pays inconnu`, "bad"); return false; }
    return itinMove(g, c.id);
  },
  act(g, a, v) {
    if (g.phase !== "q") return;
    if (a === "itfail") { itinEnd(g, false); return true; }
    if (a === "itback") { if (g.st.path.length > 1) { g.st.path.pop(); g.st.sel = null; itinRefresh(g); } return true; } // l'étape faite reste comptée
    if (a === "itsug" || a === "itgo") { const t = document.getElementById("typein"); if (t) t.value = ""; itinMove(g, v); return true; }
  },
  onTap(g, p, e) {
    if (g.phase !== "q") return;
    const el = document.elementFromPoint(e.clientX, e.clientY), hit = el && el.closest && el.closest("path[data-id]");
    const id = hit && hit.dataset.id; if (!id || !CBY[id] || id === g.st.path[g.st.path.length - 1]) return;
    g.st.sel = id; const box = document.getElementById("mysel"); if (box) box.innerHTML = itinSelHTML(g.st);
  },
  after(g) { const svg = document.getElementById("map"); if (svg) bindMap(svg); }
};
const itinSelHTML = st => st.sel ? `<button class="smallbtn" data-g="itgo" data-v="${st.sel}">Aller ici : ${itinName(st.sel)}</button>` : "";
function itinSuggest(val) { // propose tous les pays qui commencent ainsi, voisins ou non : la liste n'aide pas à trouver le chemin
  const box = document.getElementById("mysug"); if (!box) return;
  const x = norm(val); if (x.length < 2) { box.innerHTML = ""; return; }
  box.innerHTML = COUNTRIES.filter(c => countryKeys(c).some(k => k.startsWith(x))).slice(0, 4).map(c => `<button class="pchip sug" data-g="itsug" data-v="${c.id}">${itinName(c.id)}</button>`).join("");
}
function itinRefresh(g) { g._keepScroll = true; renderGame(); g._keepScroll = false; }
function itinMove(g, id) {
  const q = g.qs[g.qi], st = g.st, here = st.path[st.path.length - 1];
  st.sel = null;
  if (id === here) { flashMsg("typemsg", "Tu y es déjà", ""); return true; }
  if (!(itinGraph()[here] || new Set()).has(id)) {
    st.errors++;
    if (st.errors >= ITIN_ERRORS) { itinEnd(g, false); return true; }
    itinRefresh(g);
    flashMsg("typemsg", `${koIco} ${esc(CBY[id].name)} ne touche pas ${esc(CBY[here].name)}`, "bad");
    return true;
  }
  const back = st.path.indexOf(id);
  if (back >= 0) st.path.length = back + 1; else st.path.push(id);
  st.moves++;
  if (id === q.to) { itinEnd(g, true); return true; }
  itinRefresh(g);
  return true;
}
// part des points : arrivé, 100 % au plus court, −20 % par frontière en trop, −10 % par refus (30 % au minimum) ;
// pas arrivé : jusqu'à 40 % selon le chemin parcouru vers l'arrivée
function itinShare(q, st, done) {
  if (done) return Math.max(.3, 1 - .2 * Math.max(0, st.moves - q.best) - .1 * st.errors);
  const rest = itinDist(q.to)[st.path[st.path.length - 1]];
  return Math.max(0, .4 * (q.best - rest) / q.best - .05 * st.errors);
}
function itinEnd(g, done) {
  const q = g.qs[g.qi], st = g.st, share = itinShare(q, st, done), over = st.moves - q.best;
  award(Math.round(unitOf(g) * share), {
    ans: done ? (over <= 0 ? `Arrivé par le plus court : ${st.moves} frontières.` : `Arrivé en ${st.moves} frontières, ${over} de plus que le plus court.`) : "Pas arrivé.",
    fact: `De ${CBY[q.from].name} à ${CBY[q.to].name}, il faut franchir au moins ${q.best} frontières.`,
    stamps: st.path, learn: [{ t: `${CBY[q.from].name} – ${CBY[q.to].name}`, f: itinPath(q.from, q.to).map(i => CBY[i].name).join(", ") }]
  });
}

function itinTry() { // essai avant l'arrivée au calendrier : rien n'est compté (voir finishTry)
  if (!store.profile || !store.profile.pet || game) return;
  startGame(true, "itineraire"); game.essai = true; renderGame();
}
if (/[?&]essai=itineraire\b/.test(location.search)) window.addEventListener("load", () => setTimeout(() => { history.replaceState(null, "", location.pathname); itinTry(); }, 600));
