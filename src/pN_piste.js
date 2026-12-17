/* =================== LA PISTE (v136) : mini-jeu du dimanche (acte « Départ ») ===================
   Un lieu mystère : on ne donne PAS son nom. Trois indices arrivent un par un (à 0 s, 12 s, 24 s, ou tout de suite avec « Indice suivant ») et la zone
   où il se cache se resserre. On pose son repère quand on veut : plus tôt, plus de points (×1, ×0,8, ×0,6), puis la précision (comme La Carte).
   Les lieux viennent de La Carte (mêmes données, mêmes régions) : aucune donnée à écrire. Jeu réservé au dimanche (hors rotation de la semaine). */
FORMATS.piste = { name: "La Piste", color: "#B5476B", eng: "piste", per: 3, max: 300, man: "themes", themes: FORMATS.carte.themes, map: true, special: true,
  sub: "Un lieu mystère : les indices arrivent un par un et la zone se resserre. Pose ton repère quand tu veux, plus tôt rapporte plus." };
CHRONO.piste = 40;
const PISTE_AT = [0, 12000, 24000], PISTE_MULT = [1, .8, .6], PISTE_ZONE = [4, 1.8, .7]; // moment d'arrivée des indices, coefficient, rayon de la zone (× l'échelle de la région)
const pisteWords = name => String(name).split(/[\s'’,.()-]+/).filter(w => w.length >= 4 && !/^(les|des|dans|entre|sous|près)$/i.test(w));
function pisteMask(txt, name) { // cache le nom du lieu dans un indice
  let t = String(txt); const esc2 = x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  [name, ...pisteWords(name)].forEach(w => { t = t.replace(new RegExp(esc2(w), "gi"), "…"); });
  return t;
}
function pisteClues(g) {
  const q = g.qs[g.qi], th = g.manches[g.round].label || "";
  return [`Un lieu de la catégorie « ${fr(th)} », quelque part en ${REGIONS[q[4]].label}.`, pisteMask(q[5], q[0]), pisteMask(q[1], q[0])];
}
function pisteZoneSVG(g) { // la zone contient toujours le lieu, mais son centre est décalé (stable pour une même question)
  const q = g.qs[g.qi], st = g.st.stage || 1, r = rng(`${g.k}|piste|${q[0]}`), ang = r() * 2 * Math.PI, k = REGIONS[q[4]].k;
  const R = PISTE_ZONE[st - 1] * k, off = R * .55, c = boxView(g.mbox).c;
  const lat = q[2] + (off * Math.sin(ang)) / 111, lon = q[3] + (off * Math.cos(ang)) / (111 * Math.cos(q[2] * Math.PI / 180));
  return `<ellipse cx="${lon * c}" cy="${-lat}" rx="${(R / 111) * (c / Math.cos(lat * Math.PI / 180))}" ry="${R / 111}" fill="#FFC24A" fill-opacity=".22" stroke="#E08A00" stroke-width="3" stroke-dasharray="8 5" vector-effect="non-scaling-stroke"/>`;
}
function pisteDraw(g) {
  const z = document.getElementById("pzone"); if (z) z.innerHTML = g.phase === "q" ? pisteZoneSVG(g) : "";
  const l = document.getElementById("pclues"); if (l) l.innerHTML = pisteCluesHTML(g);
  const t = document.getElementById("pstage"); if (t) t.textContent = `Indice ${g.st.stage} sur 3`;
  const nb = document.querySelector('[data-g="pnext"]'); if (nb && g.st.stage >= 3) nb.remove();
}
const pisteCluesHTML = g => pisteClues(g).slice(0, g.st.stage || 1).map((c, i) => `<li class="${i === (g.st.stage || 1) - 1 ? "new" : ""}"><b>${i + 1}</b><span>${esc(c)}</span></li>`).join("");
function pisteStage(g, s) {
  if (game !== g || g.phase !== "q" || (g.st.stage || 1) >= s) return;
  g.st.stage = s; pisteDraw(g); announce(`Indice ${s} : ${pisteClues(g)[s - 1]}`); buzz(10);
}
function answerPiste() {
  const g = game, q = g.qs[g.qi]; if (g.phase !== "q" || !g.pin) return;
  const dist = haversine(g.pin, { lat: q[2], lon: q[3] }), k = REGIONS[q[4]].k, st = g.st.stage || 1;
  const base = Math.round(unitOf(g) * PISTE_MULT[st - 1] * (dist < k * .15 ? 1 : Math.exp(-dist / k)));
  g.dist = Math.round(dist);
  award(base, { ans: `${q[0]} : tu étais à ${fmtNum(dist)} km, à l'indice ${st} sur 3.`, fact: q[5], learn: [{ t: q[0], f: q[5] }] });
}
ENG.piste = Object.assign({}, ENG.carte, {
  build(g, m, d) { return fromPool(g, cartePool(m.key, d, g.k), 3, `piste|${m.key}|${d}`); },
  start(g) { ENG.carte.start(g); g.st.stage = 1; const qi = g.qi; PISTE_AT.forEach((ms, i) => { if (i > 0) later(() => { if (g.qi === qi) pisteStage(g, i + 1); }, ms); }); },
  view(g) {
    const q = g.qs[g.qi], rev = g.phase === "reveal", rk = q[4];
    let html = `<div><h2 class="qtitle">${rev ? fr(q[0]) : "Lieu mystère"}</h2><p class="qsub" style="margin-top:4px" id="pstage">${rev ? fr(q[1]) : `Indice ${g.st.stage || 1} sur 3`}</p></div>`;
    if (!rev) html += `<ol class="pclues" id="pclues" aria-live="polite">${pisteCluesHTML(g)}</ol>`;
    if (MAP.ready) {
      html += `<div class="mapwrap">${mapSVG(rk, `<g id="pzone"></g><g id="pins"></g>`, "map", g.view)}<span class="maphint">${esc(REGIONS[rk].label)}${rev ? "" : " · touche pour placer"}</span>${zoomCtl()}</div>`;
    } else html += `<div class="mapwrap"><div class="mapfail">${MAP.failed ? `La carte n'a pas pu se charger. Vérifie ta connexion puis recharge la page.${rev ? "" : `<br><br><button class="smallbtn" data-g="skipmap">Passer cette question (0 pt)</button>`}` : "Chargement de la carte…"}</div></div>`;
    if (!rev) html += `<div class="btnline">${(g.st.stage || 1) < 3 ? `<button class="smallbtn ghost" data-g="pnext">Indice suivant</button>` : ""}</div><button class="btn stickybtn" data-g="validate" id="valbtn" ${g.pin ? "" : "disabled"}>Valider</button>`;
    return html;
  },
  act(g, a) {
    if (a === "validate") { answerPiste(); return true; }
    if (a === "pnext" && g.phase === "q") { pisteStage(g, (g.st.stage || 1) + 1); return true; }
    if (a === "skipmap" && g.phase === "q") { award(0, { ans: "Question passée.", fact: g.qs[g.qi][5] }); return true; }
  },
  after(g) { ENG.carte.after(g); if (g.phase === "q") { const z = document.getElementById("pzone"); if (z) z.innerHTML = pisteZoneSVG(g); } }
});
