/* =================== LE FLEUVE (v142) : mini-jeu du dimanche (acte « Traversée ») ===================
   On connaît le pays où un fleuve prend sa source ; on touche, sur la carte, les pays qu'il traverse, DANS L'ORDRE. Un bon pays prolonge la piste du
   bateau ; un pays que le fleuve ne fait que longer (« borde ») est reconnu sans pénalité ni progrès ; tout autre pays est une erreur. Le nombre d'erreurs
   permises baisse avec la difficulté (4, 3, 2) et, en Difficile, le nombre de pays à trouver n'est pas donné. Données écrites à la main (pays traversés
   dans l'ordre = req ; pays longés = also). Jeu réservé au dimanche (hors rotation). */
FORMATS.fleuve = { name: "Le Fleuve", color: "#2A7FA8", eng: "fleuve", per: 3, max: 300, man: "conts", conts: ["eu", "af", "as"], map: true, special: true,
  sub: "Suis le cours d'un fleuve : touche, dans l'ordre, les pays qu'il traverse, de sa source à son embouchure." };
CHRONO.fleuve = 90;
// de la montagne à la mer, un bateau de papier sur le courant
ART2.fleuve = (r, rot) => bgr("#2A7FA8", "#3A8DB6", rot) + `
  <g><path d="M198 108L240 38l20 30 14 -18 36 58z" fill="#FFF6EC" stroke="#2A2333" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="M226 62l14 -24 14 22 -9 7 -8 -7z" fill="#A9D9F0"/></g>
  <path d="M252 108C262 138 344 116 346 146S250 158 246 200" fill="none" stroke="#174F6B" stroke-width="30" stroke-linecap="round" transform="translate(5 7)"/><path d="M252 108C262 138 344 116 346 146S250 158 246 200" fill="none" stroke="#8FD6F5" stroke-width="28" stroke-linecap="round"/>
  <path d="M254 114C268 138 344 120 345 146S252 162 247 194" fill="none" stroke="#FFF6EC" stroke-width="4" stroke-dasharray="12 14" stroke-linecap="round"/>
  <g><path d="M318 128l22 -34 20 34z" fill="#FFF6EC" stroke="#2A2333" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="M300 126h78l-15 25h-48z" fill="#E8483B" stroke="#2A2333" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></g>
  ${spark(352, 60, 9, "#FFD45C")}`;
// [fleuve, pays de la source, pays traversés dans l'ordre, pays seulement longés, explication]
const FLEUVES = {
  eu: [
    ["Le Danube", "DEU", "AUT SVK HUN SRB ROU", "HRV BGR UKR MDA", "Le Danube traverse ou longe dix pays, plus que n’importe quel autre fleuve du monde, et se jette dans la mer Noire."],
    ["Le Rhin", "CHE", "DEU NLD", "FRA AUT LIE", "Le Rhin naît dans les Alpes suisses, longe la France puis traverse l’Allemagne, et se jette dans la mer du Nord, aux Pays-Bas."],
    ["La Meuse", "FRA", "BEL NLD", "", "La Meuse naît en France, traverse la Belgique puis rejoint la mer du Nord aux Pays-Bas."],
    ["Le Dniepr", "RUS", "BLR UKR", "", "Le Dniepr naît en Russie, traverse la Biélorussie puis l’Ukraine, et se jette dans la mer Noire."]
  ],
  af: [
    ["Le Nil Blanc", "UGA", "SSD SDN EGY", "", "Le Nil Blanc quitte l’Ouganda, traverse le Soudan du Sud et le Soudan, puis le Nil rejoint la Méditerranée en Égypte."],
    ["Le Niger", "GIN", "MLI NER NGA", "BEN BFA", "Le Niger naît en Guinée, décrit un grand arc au Mali et au Niger, puis traverse le Nigeria jusqu’au golfe de Guinée."],
    ["Le Nil Bleu", "ETH", "SDN EGY", "", "Le Nil Bleu naît en Éthiopie, rejoint le Nil Blanc à Khartoum, au Soudan, puis le Nil coule vers l’Égypte."]
  ],
  as: [
    ["L’Euphrate", "TUR", "SYR IRQ", "", "L’Euphrate naît en Turquie, traverse la Syrie puis l’Irak, où il rejoint le Tigre."],
    ["L’Indus", "CHN", "IND PAK", "", "L’Indus naît au Tibet, traverse la région indienne du Ladakh puis le Pakistan, jusqu’à la mer d’Arabie."],
    ["Le Brahmapoutre", "CHN", "IND BGD", "BTN", "Le Brahmapoutre naît au Tibet, traverse l’Inde puis le Bangladesh, où il se mêle au Gange."],
    ["Le Mékong", "CHN", "LAO KHM VNM", "MMR THA", "Le Mékong naît au Tibet, longe la Birmanie et la Thaïlande, puis traverse le Laos, le Cambodge et le Vietnam."]
  ]
};
const RIV_ERR = [4, 3, 2], RIV_ID = s => s ? s.split(" ") : [];
const rivName = id => `${flagOf(CBY[id])} ${esc(CBY[id].name)}`;
function rivLine(g) { // la piste du bateau : de la source jusqu'au dernier pays trouvé (tout le cours à la correction)
  const q = g.qs[g.qi], st = g.st, el = document.getElementById("pins"); if (!el) return;
  const c = boxView(CONTS[q.cont].box).c, rev = g.phase === "reveal", s = g.view.w / 60;
  const ids = rev ? [q.src, ...q.req] : [q.src, ...st.found], pts = ids.map(id => convCenter(id, c)).filter(Boolean);
  let h = "";
  if (pts.length > 1) h += `<polyline class="${rev ? "" : "convline"}" points="${pts.map(p => p.x + "," + p.y).join(" ")}" fill="none" stroke="${rev ? "#2A7FA8" : "#2A2333"}" stroke-width="${rev ? 5 : 4}" stroke-dasharray="${rev ? "none" : "9 6"}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
  if (pts.length && !rev) { const p = pts[pts.length - 1]; h += `<circle class="convmark" cx="${p.x}" cy="${p.y}" r="${s}" fill="#FFC24A" stroke="#2A2333" stroke-width="2" vector-effect="non-scaling-stroke"/>`; }
  el.innerHTML = h;
}
function rivEnd(g, why) {
  const q = g.qs[g.qi], st = g.st, n = st.found.length, tot = q.req.length;
  st.over = why;
  award(Math.round(unitOf(g) * (n / tot) * Math.max(.4, 1 - .1 * st.err)), {
    ans: `${why === "full" ? "Fleuve suivi jusqu’au bout" : why === "time" ? "Temps écoulé" : "Trop d’erreurs"} : ${n} pays sur ${tot}.`,
    fact: q.fact, learn: [{ t: `${q.name} : ${[q.src, ...q.req].map(i => CBY[i].name).join(", ")}`, f: q.fact }]
  });
}
ENG.fleuve = {
  needsMap: true, board: true, stepWord: "Fleuve", nextWord: "Fleuve suivant",
  diffHint: ["4 erreurs permises, nombre de pays donné", "3 erreurs permises, nombre de pays donné", "2 erreurs permises, nombre de pays caché"],
  build(g, m, d) {
    return fromPool(g, FLEUVES[m.key], 3, `fleuve|${m.key}`).map(r => ({ name: r[0], src: r[1], req: RIV_ID(r[2]), also: RIV_ID(r[3]), fact: r[4], cont: m.key }));
  },
  start(g) { g.mbox = CONTS[g.qs[g.qi].cont].box; g.view = view0(); g.st = { found: [], err: 0, over: null }; },
  view(g) {
    const q = g.qs[g.qi], st = g.st, rev = g.phase === "reveal", d = g.diffs[g.round];
    if (!MAP.ready) return `<div class="mapwrap"><div class="mapfail">${MAP.failed ? `La carte n'a pas pu se charger.<br><br><button class="smallbtn" data-g="rvend">Passer ce fleuve (0 pt)</button>` : "Chargement de la carte…"}</div></div>`;
    const fill = id => id === q.src ? "itfrom" : st.found.includes(id) ? "itway" : rev && q.req.includes(id) ? "itbest" : st.seen && st.seen.includes(id) ? "rvalso" : "";
    return `<div><div class="mono muted" style="margin-bottom:4px">${rev ? "Le cours du fleuve" : `Source : ${rivName(q.src)}`}</div><h2 class="qtitle">${esc(q.name)}</h2></div>
      <div class="mapwrap sprint itmap">${countriesSVG(CONTS[q.cont].box, "map", g.view, fill, "Carte : " + CONTS[q.cont].label)}${zoomCtl()}</div>
      ${rev ? `<p class="note center">${[q.src, ...q.req].map(i => esc(CBY[i].name)).join(" → ")}</p>`
        : `<p class="itchain" id="rvstat" aria-live="polite">${rivStat(g, d)}</p><p class="typemsg" id="typemsg" role="status"></p>
        <div class="btnline itbtns"><button class="smallbtn ghost" data-g="rvend">Terminer ce fleuve</button></div>`}`;
  },
  onTap(g, p, e) {
    if (g.phase !== "q") return;
    const q = g.qs[g.qi], st = g.st, id = coalHit(e); if (!id || !CBY[id]) return;
    const next = q.req[st.found.length];
    if (id === q.src || st.found.includes(id)) { flashMsg("typemsg", "Déjà sur la piste du fleuve", ""); return; }
    if (id === next) {
      st.found.push(id); document.querySelectorAll(`#map path[data-id="${id}"]`).forEach(el => el.classList.add("itway")); buzz(15);
      if (st.found.length === q.req.length) { rivEnd(g, "full"); return; }
      rivDraw(g); return;
    }
    if (q.also.includes(id)) { (st.seen = st.seen || []).push(id); document.querySelectorAll(`#map path[data-id="${id}"]`).forEach(el => el.classList.add("rvalso")); flashMsg("typemsg", `${esc(CBY[id].name)} : le fleuve ne fait que longer ce pays, il continue ailleurs`, ""); return; }
    st.err++; buzz([30, 40, 30]);
    flashMsg("typemsg", `${koIco} ${q.req.includes(id) ? "Pas encore : le fleuve passe d’abord ailleurs" : esc(CBY[id].name) + " : le fleuve n’y passe pas"}`, "bad");
    if (st.err >= RIV_ERR[g.diffs[g.round]]) { rivEnd(g, "err"); return; }
    rivDraw(g);
  },
  act(g, a) {
    if (g.phase !== "q") return;
    if (a === "rvend") { rivEnd(g, g.st.found.length ? "time" : "time"); return true; }
  },
  after(g) { const svg = document.getElementById("map"); if (svg) { bindMap(svg); rivLine(g); } }
};
function rivStat(g, d) {
  const q = g.qs[g.qi], st = g.st, left = RIV_ERR[d] - st.err;
  return `Pays suivis : <b class="num">${st.found.length}</b>${d < 2 ? ` sur <b class="num">${q.req.length}</b>` : ""} · erreurs permises : <b class="num">${left}</b>`;
}
function rivDraw(g) { const s = document.getElementById("rvstat"); if (s) s.innerHTML = rivStat(g, g.diffs[g.round]); rivLine(g); }
