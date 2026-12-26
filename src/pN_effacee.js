/* =================== LA CARTE EFFACÉE (pilote) ===================
   Des signes sont posés sur des pays. On les regarde quelques secondes, ils s'effacent, on les remet à leur place. Le bon pays : tout ; un voisin : la moitié.
   Même atlas qu'À l'échelle (echAtlas). Un toucher pose le signe sur le pays le plus proche du doigt. Hors calendrier. Essai : ?essai=effacee */
FORMATS.effacee = { name: "La Carte effacée", color: "#4A3B78", eng: "efface", per: 1, max: 300, man: "kinds", special: true, map: true,
  kinds: { eu: { label: "Europe", color: "#2F5AA8" }, af: { label: "Afrique", color: "#C2562F" }, as: { label: "Asie", color: "#8A4FA8" }, mo: { label: "Balkans et Moyen-Orient", color: "#1F7A6B" } },
  sub: "Des signes apparaissent sur la carte, puis s'effacent. Remets-les à leur place.",
  how: ["Regarde bien : les signes restent quelques secondes.", "Choisis un signe, puis touche le pays où il était.", "Bon pays : tous les points. Pays voisin : la moitié."] };
CHRONO.effacee = 90;
ECH_MAP.mo = [50, 32, 3.1, "as"]; // cadre propre à ce jeu
const EFF_N = [4, 6, 8], EFF_LOOK = [10, 10, 12];
// dix signes simples, dessinés dans un carré de 24 : [nom, article, couleur, dessin]
const EFF_SIGN = [
  ["phare", "le phare", "#E8483B", `<path d="M9 21l1.6-12h2.8L15 21zM9.5 5h5v4h-5zM12 2l3 3H9z"/>`], ["bateau", "le bateau", "#2F6FD0", `<path d="M3 15h18l-3 5H6zM11 3v10H5zM13 5l6 8h-6z"/>`],
  ["feu", "le feu", "#E07B12", `<path d="M12 2c1 5 6 7 6 12a6 6 0 0 1-12 0c0-3 2-4 3-7 1 1 2 2 2 4 1-2 2-5 1-9z"/>`], ["tente", "la tente", "#1F8A5F", `<path d="M12 3l10 18h-7l-3-7-3 7H2z"/>`],
  ["arbre", "l’arbre", "#3C8C34", `<path d="M12 2l6 8h-3l4 6h-5.500v6h-3v-6H5l4-6H6z"/>`], ["étoile", "l’étoile", "#C99700", `<path d="M12 2l3 7 7 .6-5.400 4.700L18.300 22 12 17.800 5.700 22l1.700-7.700L2 9.600 9 9z"/>`],
  ["ancre", "l’ancre", "#24506E", `<path d="M12 2a3 3 0 0 0-1.500 5.600V9H7v2.500h3.500v7C7.500 18 6 16 5.500 14L3 15c1 4 4.500 7 9 7s8-3 9-7l-2.500-1c-.5 2-2 4-5 4.500v-7H17V9h-3.500V7.600A3 3 0 0 0 12 2z"/>`], ["cœur", "le cœur", "#D0357A", `<path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7-10 13z"/>`],
  ["lune", "la lune", "#6A4FC0", `<path d="M15 2a10 10 0 1 0 7 14A9 9 0 0 1 15 2z"/>`], ["cloche", "la cloche", "#96601A", `<path d="M12 2a6.500 6.500 0 0 0-6.500 6.500V14L3 18h18l-2.500-4V8.500A6.500 6.500 0 0 0 12 2zM9.500 19.500a2.500 2.500 0 0 0 5 0z"/>`]
];
ART2.effacee = (r, rot) => bgr("#4A3B78", "#574789", rot) + `
  <g transform="translate(-24 0)"><path d="M206 62l58-18 58 18 62-18v126l-62 18-58-18-58 18z" fill="#FFF6EC" stroke="#2A2333" stroke-width="6" stroke-linejoin="round"/><path d="M264 44v126M322 62v126" stroke="#D9C9B8" stroke-width="4"/>
  ${[[235, 98, 0], [292, 130, 3], [352, 88, 1]].map(([x, y, i]) => `<g transform="translate(${x - 21} ${y - 21}) scale(1.75)" fill="${i === 3 ? "none" : EFF_SIGN[i][2]}" stroke="#2A2333" stroke-width="${i === 3 ? 1.6 : 0}" stroke-dasharray="3 2">${EFF_SIGN[i][3]}</g>`).join("")}${spark(392, 34, 8, "#FFD45C")}</g>`;
const effSpotsC = {};
function effSpots(kind) { // pays assez grands et bien dans le cadre : leur centre sur l'atlas
  if (effSpotsC[kind]) return effSpotsC[kind]; const [lo, la, H] = ECH_MAP[kind], V = H * ECH_RATIO, pr = echProj(lo, la);
  return (effSpotsC[kind] = COUNTRIES.map(c => { const s = MAP.shapes[c.id]; if (!s || !s.cen || c.id === "RUS" && kind !== "eu" || c.id === "PSE") return null; const p = pr(s.cen[0], s.cen[1]); return Math.abs(p[0]) < H * .88 && Math.abs(p[1]) < V * .88 && Math.sqrt(c.area / 1000) > H * .05 ? { id: c.id, x: p[0], y: p[1] } : null; }).filter(Boolean));
}
const effDist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function effMake(kind, d, r) {
  const S = effSpots(kind), H = ECH_MAP[kind][2]; let best = [];
  for (let t = 0; t < 200 && best.length < EFF_N[d]; t++) { const L = []; for (const s of shuffle(S, r)) { if (L.every(x => effDist(x, s) > H * (d === 2 ? .2 : .26))) L.push(s); if (L.length === EFF_N[d]) break; } if (L.length > best.length) best = L; } // signes assez écartés pour se lire
  const sg = shuffle(EFF_SIGN.map((_, i) => i), r); return best.map((s, i) => ({ id: s.id, s: sg[i] }));
}
const effPart = (kind, want, got) => { if (!got) return 0; if (want === got) return 1; const G = itinGraph()[want]; return G && G.has(got) ? .5 : 0; };
const effShare = (q, at) => q.L.reduce((n, x, i) => n + effPart(q.kind, x.id, at[i]), 0) / q.L.length;
function effMap(q, marks, names) { // marks : [pays, signe, classe]
  const A = echAtlas(q.kind), S = effSpots(q.kind), z = A.H * 2 / 343, pos = id => S.find(x => x.id === id);
  return `<svg id="effsvg" viewBox="${-A.H} ${-A.V} ${A.H * 2} ${A.V * 2}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(FORMATS.effacee.kinds[q.kind].label)}"><path class="eatl" d="${A.d}" vector-effect="non-scaling-stroke"/>${names ? `<g class="enam" aria-hidden="true">${A.names}</g>` : ""}
    ${marks.filter(m => m[3]).map(m => { const a = pos(m[0]), b = pos(m[3]); return `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" class="eflink" vector-effect="non-scaling-stroke"/>`; }).join("")}
    ${marks.map(([id, s, cls]) => { const p = pos(id); return `<g class="efs ${cls || ""}" transform="translate(${p.x} ${p.y})"><circle r="${z * 16}" vector-effect="non-scaling-stroke"/><g transform="scale(${z * .92}) translate(-12 -12)" fill="${EFF_SIGN[s][2]}">${EFF_SIGN[s][3]}</g></g>`; }).join("")}</svg>`;
}
const effIcon = s => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${EFF_SIGN[s][2]}">${EFF_SIGN[s][3]}</svg>`;

ENG.efface = {
  needsMap: true, board: true, nextWord: "Suite",
  diffHint: ["4 signes, 10 secondes, noms sur la carte", "6 signes, 10 secondes, noms sur la carte", "8 signes, 12 secondes, carte muette"],
  build(g, m, d) { return [{ kind: m.key, d }]; },
  start(g) {
    const q = g.qs[g.qi]; if (!MAP.ready) { g.st = { wait: !MAP.failed }; return; }
    if (!q.L) q.L = effMake(q.kind, q.d, roundRng(g, "eff"));
    const st = g.st = { look: EFF_LOOK[q.d], at: q.L.map(() => null), cur: 0, order: shuffle(q.L.map((_, i) => i), roundRng(g, "eff2")) }; st.cur = st.order[0];
    const tick = () => { if (game !== g || g.st !== st || !st.look || g.phase !== "q") return; st.look--; if (!st.look) { effHide(g); return; } const e = document.getElementById("efft"); if (e) e.textContent = st.look; later(tick, 1000); };
    later(tick, 1000);
  },
  view(g) {
    const q = g.qs[g.qi], st = g.st, rev = g.phase === "reveal";
    if (!MAP.ready || !q.L) return `<div class="mapwrap"><div class="mapfail">${MAP.failed ? `La carte n'a pas pu se charger.<br><br><button class="smallbtn" data-g="efffail">Passer (0 pt)</button>` : "La carte se déplie…"}</div></div>`;
    if (rev) {
      const M = q.L.map((x, i) => { const p = effPart(q.kind, x.id, st.at[i]); return [x.id, x.s, p === 1 ? "good" : p ? "near" : "miss", p < 1 && st.at[i]]; });
      return `<div class="mapwrap ewrap fwrap">${effMap(q, M, true)}</div><p class="note center colegend"><span class="efg">Bien placé</span><span class="efn">Pays voisin</span><span class="efm">Manqué</span></p>`;
    }
    if (st.look) return `<p class="effhd">Retiens les ${q.L.length} signes : <b class="num" id="efft">${st.look}</b> s</p><div class="mapwrap ewrap fwrap">${effMap(q, q.L.map(x => [x.id, x.s]), q.d < 2)}</div>
      <p class="sr">${q.L.map(x => `${EFF_SIGN[x.s][1]} : ${esc(CBY[x.id].name)}`).join(", ")}</p><button class="btn stickybtn" data-g="effgo">C’est retenu</button>`;
    const left = st.at.filter(x => !x).length, sg = q.L[st.cur].s;
    return `<p class="effhd" role="status">${left ? `Où était <b>${EFF_SIGN[sg][1]}</b> ?` : "Tout est posé. Tu peux encore déplacer un signe."}</p>
      <div class="mapwrap ewrap fwrap" id="effwrap">${effMap(q, st.at.map((id, i) => id && [id, q.L[i].s, i === st.cur ? "cur" : ""]).filter(Boolean), q.d < 2)}</div>
      <div class="efftray" role="group" aria-label="Signes">${st.order.map(i => `<button class="effb${i === st.cur ? " cur" : ""}${st.at[i] ? " on" : ""}" data-g="effsel" data-v="${i}" aria-pressed="${i === st.cur}" aria-label="${EFF_SIGN[q.L[i].s][0]}${st.at[i] ? `, posé : ${esc(CBY[st.at[i]].name)}` : ", à poser"}">${effIcon(q.L[i].s)}</button>`).join("")}</div>
      <label class="sr" for="effl">Pays pour ${EFF_SIGN[sg][1]}</label><select id="effl" class="srf"><option value="">Choisir un pays</option>${[...effSpots(q.kind)].sort((a, b) => CBY[a.id].name.localeCompare(CBY[b.id].name, "fr")).map(s => `<option value="${s.id}">${esc(CBY[s.id].name)}</option>`).join("")}</select>
      <button class="btn stickybtn" data-g="effok"${left ? " disabled" : ""}>${left ? `Encore ${left} signe${left > 1 ? "s" : ""}` : "Valider"}</button>`;
  },
  act(g, a, v) {
    if (g.phase !== "q") return; const st = g.st;
    if (a === "efffail") { award(0, { ans: "Manche passée." }); return true; }
    if (!st.at) return;
    if (a === "effgo") { effHide(g); return true; }
    if (a === "effsel") { st.cur = +v; g._keepScroll = true; renderGame(); g._keepScroll = false; return true; }
    if (a === "effok" && !st.look && st.at.every(Boolean)) { effEnd(g); return true; }
  },
  timeout(g) { if (g.st.at) effEnd(g, true); else award(0, { ans: "Temps écoulé." }); },
  after(g) { if (g.st && g.st.wait && MAP.ready) { ENG.efface.start(g); renderGame(); } }
};
function effHide(g) { g.st.look = 0; g._keepScroll = true; renderGame(); g._keepScroll = false; }
function effPut(g, id) { // un pays ne porte qu'un signe : l'ancien occupant retourne dans la réserve
  const st = g.st, q = g.qs[g.qi], old = st.at.indexOf(id); if (old >= 0 && old !== st.cur) st.at[old] = null;
  st.at[st.cur] = id; const next = st.order.find(i => !st.at[i]); if (next !== undefined) st.cur = next; buzz(8);
  g._keepScroll = true; renderGame(); g._keepScroll = false;
}
function effEnd(g, time) {
  const q = g.qs[g.qi], st = g.st, P = q.L.map((x, i) => effPart(q.kind, x.id, st.at[i])), a = P.filter(x => x === 1).length, b = P.filter(x => x === .5).length, n = P.length; st.look = 0;
  award(Math.round(unitOf(g) * effShare(q, st.at)), {
    ans: `${time ? "Temps écoulé. " : ""}${a === n ? "La carte est intacte : tous les signes sont à leur place." : `${a} signe${a > 1 ? "s" : ""} sur ${n} à sa place${b ? `, ${b} chez un voisin` : ""}.`.replace(/signes (.*) à sa place/, "signes $1 à leur place")}`,
    extra: a === n ? "" : `<p class="note">${q.L.map((x, i) => (P[i] < 1 ? `${EFF_SIGN[x.s][1]} : ${esc(CBY[x.id].name)}` : "")).filter(Boolean).join(" · ")}</p>`,
    fact: "Pour retenir plus de signes, raconte-toi une histoire avec le nom des pays : « le phare d’Espagne éclaire le bateau d’Italie ».", learn: []
  });
}
document.addEventListener("click", e => { // toucher la carte : le pays le plus proche du doigt
  const w = e.target.closest && e.target.closest("#effwrap"), g = game; if (!w || !g || g.phase !== "q" || !g.st.at || g.st.look) return;
  const m = document.getElementById("effsvg").getScreenCTM(), p = { x: (e.clientX - m.e) / m.a, y: (e.clientY - m.f) / m.d }, L = effSpots(g.qs[g.qi].kind).map(s => [effDist(s, p), s.id]).sort((a, b) => a[0] - b[0]);
  if (L[0][0] < ECH_MAP[g.qs[g.qi].kind][2] * .3) effPut(g, L[0][1]);
});
document.addEventListener("change", e => { const g = game; if (g && g.phase === "q" && e.target.id === "effl" && e.target.value && g.st.at && !g.st.look) { effPut(g, e.target.value); const s = document.getElementById("effl"); if (s) s.focus(); } });
PILOTES.effacee = "effacee";
