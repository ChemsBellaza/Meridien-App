/* RETIRÉE le 27 déc. 2026 (décision de Chems) : plus aucun dimanche. Le code reste pour l'expédition du 27 décembre (rattrapage, historique). */
/* =================== LA PISTE (v136) : mini-jeu du dimanche (acte « Départ ») ===================
   Un lieu mystère : on ne donne PAS son nom. Il est dans le cercle orange. On pose son repère, ou on demande un indice : le cercle se resserre et la
   carte s'en rapproche, mais la question vaut moins (×1, ×0,8, ×0,6), puis la précision compte (comme La Carte).
   27 déc. 2026 : les indices ne tombent plus tout seuls, c'est le joueur qui choisit ; le cercle et les points sont expliqués à l'écran.
   Les lieux viennent de La Carte (mêmes données, mêmes régions) : aucune donnée à écrire. Jeu réservé au dimanche (hors rotation de la semaine). */
FORMATS.piste = { name: "La Piste", color: "#B5476B", eng: "piste", per: 3, max: 300, man: "themes", themes: FORMATS.carte.themes, map: true, special: true,
  sub: "Un lieu mystère se cache dans le cercle orange. Trouve-le sur la carte avec le moins d’indices possible.",
  how: ["Un lieu se cache dans le cercle orange.", "Lis l’indice, puis touche la carte là où il est.", "Un indice de plus rétrécit le cercle, mais coûte des points."] };
CHRONO.piste = 45;
const PISTE_MULT = [1, .8, .6], PISTE_ZONE = [4, 1.8, .7]; // coefficient de chaque indice, rayon de la zone (× l'échelle de la région)
const pisteWords = name => String(name).split(/[\s'’,.()-]+/).filter(w => w.length >= 4 && !/^(les|des|dans|entre|sous|près)$/i.test(w));
function pisteMask(txt, name) { // cache le nom du lieu dans un indice
  let t = String(txt); const esc2 = x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  [name, ...pisteWords(name)].forEach(w => { t = t.replace(new RegExp(esc2(w) + "[\\p{L}]*", "giu"), "_____"); });
  return t;
}
function pisteClues(g) {
  const q = g.qs[g.qi], nu = String(q[0]).replace(/^(les |le |la |l['’])/i, "");
  return [pisteMask(q[5], q[0]), pisteMask(q[1], q[0]), `Son nom commence par « ${nu[0].toUpperCase()} ».`];
}
const pistePts = (g, i) => Math.round(Math.round(unitOf(g) * PISTE_MULT[i]) * (g.exp ? g.exp.scale[g.round] : 1) * CONFIG.mult[g.diffs[g.round]]);
function pisteZone(g) { // la zone contient toujours le lieu, mais son centre est décalé (stable pour une même question) ; unités de la carte
  const q = g.qs[g.qi], st = g.st.stage || 1, r = rng(`${g.k}|piste|${q[0]}`), ang = r() * 2 * Math.PI, k = REGIONS[q[4]].k;
  const R = PISTE_ZONE[st - 1] * k, off = R * .55, c = boxView(g.mbox).c;
  const lat = q[2] + (off * Math.sin(ang)) / 111, lon = q[3] + (off * Math.cos(ang)) / (111 * Math.cos(q[2] * Math.PI / 180));
  return { cx: lon * c, cy: -lat, rx: (R / 111) * (c / Math.cos(lat * Math.PI / 180)), ry: R / 111 };
}
function pisteZoneSVG(g) {
  const z = pisteZone(g);
  return `<ellipse cx="${z.cx}" cy="${z.cy}" rx="${z.rx}" ry="${z.ry}" fill="#FFC24A" fill-opacity=".22" stroke="#E08A00" stroke-width="3" stroke-dasharray="8 5" vector-effect="non-scaling-stroke"/>`;
}
function pisteVue(g) { // la carte cadre toujours le cercle en entier, et s'en rapproche à chaque indice
  const v0 = view0(), z = pisteZone(g), ratio = v0.h / v0.w, w = Math.max(z.rx * 2.6, z.ry * 2.6 / ratio), v = { w: Math.min(w, v0.w * 1.4) };
  v.h = v.w * ratio; v.x = z.cx - v.w / 2; v.y = z.cy - v.h / 2;
  return clampView(v, v0);
}
const pisteCluesHTML = g => pisteClues(g).slice(0, g.st.stage || 1).map((c, i) => `<li class="${i === (g.st.stage || 1) - 1 ? "new" : ""}"><b>${i + 1}</b><span>${esc(c)}</span></li>`).join("");
function pisteStage(g, s) {
  if (game !== g || g.phase !== "q" || (g.st.stage || 1) >= s || s > 3) return;
  g.st.stage = s; renderGame(); if (MAP.ready) tweenView(pisteVue(g)); announce(`Indice ${s} : ${pisteClues(g)[s - 1]} La question vaut maintenant ${pistePts(g, s - 1)} points.`); buzz(10);
}
function answerPiste() {
  const g = game, q = g.qs[g.qi]; if (g.phase !== "q" || !g.pin) return;
  const dist = haversine(g.pin, { lat: q[2], lon: q[3] }), k = REGIONS[q[4]].k, st = g.st.stage || 1;
  const base = Math.round(unitOf(g) * PISTE_MULT[st - 1] * (dist < k * .15 ? 1 : Math.exp(-dist / k)));
  g.dist = Math.round(dist);
  award(base, { ans: `Tu étais à ${fmtNum(dist)} km. Avec ${st} indice${st > 1 ? "s" : ""}, la question valait ${pistePts(g, st - 1)} pts.`, fact: q[5], learn: [{ t: q[0], f: q[5] }] });
}
ENG.piste = Object.assign({}, ENG.carte, {
  build(g, m, d) { return fromPool(g, cartePool(m.key, d, g.k), 3, `piste|${m.key}|${d}`); },
  start(g) { ENG.carte.start(g); g.st.stage = 1; g.view = pisteVue(g); },
  view(g) {
    const q = g.qs[g.qi], rev = g.phase === "reveal", rk = q[4];
    const n = g.st.stage || 1;
    let html = rev ? `<div><h2 class="qtitle">${fr(q[0])}</h2><p class="qsub" style="margin-top:4px">${fr(q[1])}</p></div>`
      : `<div><h2 class="qtitle">Quel est ce lieu ?</h2><p class="qsub" style="margin-top:4px">Il est dans le <b class="porange">cercle orange</b>. Touche la carte.</p></div>
      ${ptsLadder(PISTE_MULT.map((_, i) => pistePts(g, i)), n - 1, 0, "Points selon le nombre d’indices")}<ol class="pclues" id="pclues">${pisteCluesHTML(g)}</ol>`;
    if (MAP.ready) {
      html += `<div class="mapwrap">${mapSVG(rk, `<g id="pzone"></g><g id="pins"></g>`, "map", g.view)}<span class="maphint">${esc(REGIONS[rk].label)}</span>${zoomCtl()}</div>`;
    } else html += `<div class="mapwrap"><div class="mapfail">${MAP.failed ? `La carte n'a pas pu se charger. Vérifie ta connexion puis recharge la page.${rev ? "" : `<br><br><button class="smallbtn" data-g="skipmap">Passer cette question (0 pt)</button>`}` : "Chargement de la carte…"}</div></div>`;
    if (!rev) html += `<div class="ibar pbar">${n < 3 ? `<button class="btn ghost" data-g="pnext"><span class="stack">Indice ${n + 1}<small>Vaudra ${pistePts(g, n)} pts</small></span></button>` : ""}<button class="btn" data-g="validate" id="valbtn" ${g.pin ? "" : "disabled"}>Valider</button></div>`;
    return html;
  },
  act(g, a) {
    if (a === "validate") { answerPiste(); return true; }
    if (a === "pnext" && g.phase === "q") { pisteStage(g, (g.st.stage || 1) + 1); return true; }
    if (a === "skipmap" && g.phase === "q") { award(0, { ans: "Question passée.", fact: g.qs[g.qi][5] }); return true; }
  },
  after(g) { ENG.carte.after(g); if (g.phase === "q") { const z = document.getElementById("pzone"); if (z) z.innerHTML = pisteZoneSVG(g); } }
});
