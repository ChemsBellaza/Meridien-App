/* =================== LE GRAND TOUR  ===================
   Une boucle dans une seule région : 5 ou 6 villes à visiter, retour au départ, le moins de kilomètres possible (à vol d'oiseau). Toutes les routes sont calculées :
   100 % pour la plus courte, puis de moins en moins selon les kilomètres en trop. Les voyages sont choisis pour qu'« aller toujours à la ville la plus
   proche » soit un piège. Facile : toutes les villes sur la carte ; Moyen et Difficile : seulement le départ.
   Mêmes villes que Distance (CITIES). En semaine dès le 28 décembre 2026, et le dimanche (pQ_exped.js). Essai par l'adresse ?essai=grandtour : rien ne compte. */
FORMATS.grandtour = { name: "Le Grand Tour", color: "#1F7A6B", eng: "tour", per: 2, max: 300, man: "kinds", kinds: { france: { label: "France", color: "#1F7A6B" }, europe: { label: "Europe", color: "#2F5AA8" }, ameriques: { label: "Amériques", color: "#B0662A" }, asie: { label: "Asie", color: "#8A4FA8" } }, map: true, special: true,
  sub: "Tu pars en voyage : toutes les villes à visiter, puis retour à la maison, avec le moins de kilomètres possible.",
  how: ["Tu pars d'une ville et tu y reviens à la fin.", "Touche les villes dans l'ordre où tu veux les visiter.", "Évite les allers-retours : la boucle la plus courte rapporte tout."] };
CHRONO.grandtour = 60;
ART2.grandtour = (r, rot) => bgr("#1F7A6B", "#2A8878", rot) + `
  <g transform="translate(-26 0)">
  <path d="M204 176L246 74 304 142 340 58 384 156" fill="none" stroke="#134F45" stroke-width="13" stroke-linejoin="round" stroke-linecap="round" transform="translate(5 7)"/>
  <path d="M204 176L246 74 304 142 340 58 384 156" fill="none" stroke="#FFF6EC" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>
  ${[[204, 176, "#FFD45C", ""], [246, 74, "#FFF6EC", 1], [304, 142, "#FFF6EC", 2], [340, 58, "#FFF6EC", 3], [384, 156, "#E8483B", ""]].map(([x, y, c, t]) => `<circle cx="${x}" cy="${y}" r="18" fill="${c}" stroke="#2A2333" stroke-width="5"/>${t ? `<text x="${x}" y="${y + 7}" text-anchor="middle" font-size="19" font-weight="900" font-family="Unbounded, sans-serif" fill="#2A2333">${t}</text>` : ""}`).join("")}
  ${spark(394, 40, 8, "#FFD45C")}${spark(200, 56, 7, "#BFE6DC")}</g>`;

const TOUR_STEPS = [5, 5, 6], TOUR_TRAP = 1.05;
// chaque voyage reste dans une seule région : aucun détour absurde
const TOUR_CITIES = { france: CITIES.france.filter(c => c[0] !== "Ajaccio"), europe: CITIES.europe.filter(c => c[0] !== "Reykjavik"), ameriques: CITIES.monde.filter(c => c[2] < -40 && c[0] !== "Honolulu" && c[0] !== "Anchorage"), asie: CITIES.monde.filter(c => c[2] > 28 && c[1] > -10 && !["Moscou", "Le Caire", "Nairobi", "Johannesburg"].includes(c[0])) };
const TOUR_BOX = { france: [-6, 10, 41.5, 51.6], europe: [-12, 40, 35, 63], ameriques: [-130, -34, -42, 54], asie: [25, 146, -11, 48] }, TOUR_GAP = { france: 110, europe: 330, ameriques: 700, asie: 700 };
const tourKm = (a, b) => haversine({ lat: a[1], lon: a[2] }, { lat: b[1], lon: b[2] });
function tourAll(v) { // toutes les routes possibles, de la plus courte à la plus longue ; v[0] = départ, dernier = arrivée
  const n = v.length, D = v.map(a => v.map(b => tourKm(a, b))), out = [];
  const go = (path, km) => { if (path.length === n - 1) { out.push({ o: path.slice(1), km: km + D[path[path.length - 1]][n - 1] }); return; } for (let i = 1; i < n - 1; i++) if (!path.includes(i)) go([...path, i], km + D[path[path.length - 1]][i]); };
  go([0], 0); return out.sort((a, b) => a.km - b.km);
}
function tourNear(v) { // la route de qui va toujours au plus proche
  const n = v.length, o = [0]; let km = 0;
  while (o.length < n - 1) { const at = o[o.length - 1]; let b = -1; for (let i = 1; i < n - 1; i++) if (!o.includes(i) && (b < 0 || tourKm(v[at], v[i]) < tourKm(v[at], v[b]))) b = i; km += tourKm(v[at], v[b]); o.push(b); }
  return km + tourKm(v[o[o.length - 1]], v[n - 1]);
}
function tourMake(kind, n, r, skip) {
  let keep = null;
  for (let t = 0; t < 400; t++) {
    const v = shuffle(TOUR_CITIES[kind], r).slice(0, n + 1); if (skip.has(v[0][0]) || v.filter(c => skip.has(c[0])).length > n - 2) continue; // un autre départ, et au moins trois villes nouvelles
    let close = false; v.forEach((a, i) => v.forEach((b, j) => { if (j > i && tourKm(a, b) < TOUR_GAP[kind]) close = true; })); // villes trop proches : illisible
    if (close) continue;
    v.push(v[0]); // retour au départ
    const all = tourAll(v), q = { v, kind, best: all[0], mean: all.reduce((s, x) => s + x.km, 0) / all.length };
    if (all[2].km < all[0].km * 1.015) continue; // deux routes presque égales : la correction paraîtrait injuste
    if (tourNear(v) >= all[0].km * TOUR_TRAP) return q;
    keep = keep || q;
  }
  return keep;
}
const tourLen = (q, o) => [0, ...o, q.v.length - 1].reduce((s, x, i, L) => (i ? s + tourKm(q.v[L[i - 1]], q.v[x]) : 0), 0);
const tourShare = (q, km) => (km <= q.best.km * 1.001 ? 1 : Math.max(0, 1 - (km - q.best.km) / (q.mean - q.best.km) / .8));
const tourNames = (q, o) => [0, ...o, q.v.length - 1].map(i => esc(q.v[i][0]));

// carte : points (numérotés si besoin) et routes. pts : villes à montrer ; lines : [ordre complet, classe]
function tourMap(q, pts, lines, num, fit) {
  const box = q.box || TOUR_BOX[q.kind], RV = boxView(box), c = RV.c, P = q.v.map(x => ({ x: x[2] * c, y: -x[1] })); let view = { x: RV.vb[0], y: RV.vb[1], w: RV.vb[2], h: RV.vb[3] };
  if (fit) { // cadrage sur le voyage, à la correction ou quand les villes sont déjà montrées
    const xs = P.map(p => p.x), ys = P.map(p => p.y), ratio = view.h / view.w, x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const w = Math.min(view.w * 1.2, Math.max((x1 - x0) * 1.35, (y1 - y0) * 1.45 / ratio, view.w / 3)), h = w * ratio; view = { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2, w, h };
  }
  { const k = q.k || .55, w = Math.max(view.w, view.h / k), h = w * k; view = { x: view.x + (view.w - w) / 2, y: view.y + (view.h - h) / 2, w, h }; } // toujours le même format : rien n'est coupé
  const s = view.w / 343 * 11.5, seg = (a, b, cls) => {
    const d = (p, z) => `<line x1="${f1(p.x)}" y1="${f1(p.y)}" x2="${f1(z.x)}" y2="${f1(z.y)}" class="${cls}" vector-effect="non-scaling-stroke"/>`;
    if (Math.abs(q.v[a][2] - q.v[b][2]) <= 180) return d(P[a], P[b]);
    const sh = (q.v[a][2] < q.v[b][2] ? 360 : -360) * c; return d(P[a], { x: P[b].x - sh, y: P[b].y }) + d({ x: P[a].x + sh, y: P[a].y }, P[b]); // par le Pacifique
  };
  const boxes = P.map((p, i) => (pts.includes(i) ? [p.x - s * .8, p.y - s * .8, p.x + s * .8, p.y + s * .8] : null)).filter(Boolean), hit = b => boxes.reduce((n, z) => n + (b[0] < z[2] && b[2] > z[0] && b[1] < z[3] && b[3] > z[1] ? 1 : 0), 0);
  const dots = pts.map(i => {
    const p = P[i], name = q.v[i][0], end = i === 0, n = num ? num.indexOf(i) : -1, W = name.length * s * .62, H = s * 1.2;
    const at = [[0, -s * 1.05], [0, s * 1.95], [W / 2 + s, s * .4], [-W / 2 - s, s * .4]].map(([dx, dy]) => { const X = p.x + dx, Y = p.y + dy, b = [X - W / 2, Y - H * .8, X + W / 2, Y + H * .2]; return { X, Y, b, k: hit(b) + (b[0] < view.x || b[2] > view.x + view.w || b[1] < view.y || b[3] > view.y + view.h ? 3 : 0) }; }).sort((a, b) => a.k - b.k)[0];
    boxes.push(at.b);
    return `<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="${f1(s * (end || n >= 0 ? .72 : .5))}" fill="${end ? "#FFC24A" : n >= 0 ? "#2845D6" : "#fff"}" stroke="#2A2333" stroke-width="2" vector-effect="non-scaling-stroke"/>${n >= 0 ? `<text x="${f1(p.x)}" y="${f1(p.y + s * .36)}" text-anchor="middle" font-size="${f1(s)}" font-weight="900" font-family="Nunito, sans-serif" fill="#fff">${n + 1}</text>` : ""}<text x="${f1(at.X)}" y="${f1(at.Y)}" text-anchor="middle" font-size="${f1(s * 1.15)}" font-weight="900" font-family="Nunito, sans-serif" style="fill:var(--ink);stroke:var(--paper);stroke-width:${f1(s * .3)}px;paint-order:stroke">${esc(name)}</text>`;
  });
  return `<svg viewBox="${view.x} ${view.y} ${view.w} ${view.h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(q.lab || FORMATS.grandtour.kinds[q.kind].label)}"><rect x="-2000" y="-2000" width="4000" height="4000" fill="var(--ocean)"/><g transform="scale(${c} 1)">${mapGrat()}<use href="#landp" fill="var(--land)" stroke="var(--border-c)" stroke-width="1"/><use href="#bordp" stroke="var(--border-c)" stroke-width=".7" stroke-dasharray="3 2"/></g>${q.under ? q.under(view, c, s) : ""}${lines.map(([o, cls]) => o.slice(1).map((x, i) => seg(o[i], x, cls)).join("")).join("")}${dots.join("")}</svg>`;
}

ENG.tour = {
  needsMap: true, stepWord: "Voyage", nextWord: "Voyage suivant",
  diffHint: ["5 villes, toutes sur la carte", "5 villes à situer de tête", "6 villes à situer de tête"],
  build(g, m, d) {
    const r = roundRng(g, "tour"), skip = new Set(), out = [];
    for (let i = 0; i < 2; i++) { const q = tourMake(m.key, TOUR_STEPS[d], r, skip); if (!q) break; q.v.forEach(c => skip.add(c[0])); out.push(q); }
    return out;
  },
  start(g) { g.st = { o: [] }; },
  view(g) {
    const q = g.qs[g.qi], st = g.st, d = g.diffs[g.round], n = q.v.length, rev = g.phase === "reveal", full = st.o.length === n - 2;
    const head = `<div><div class="mono muted" style="margin-bottom:4px">Départ et retour</div><h2 class="qtitle">${esc(q.v[0][0])}</h2></div>`;
    if (!MAP.ready) return `${head}<div class="mapwrap"><div class="mapfail">${MAP.failed ? "La carte n'a pas pu se charger, mais tu peux jouer sans elle." : "Chargement de la carte…"}</div></div>${MAP.failed ? tourPick(g, q, st) : ""}`;
    if (rev) {
      const same = st.done && tourShare(q, st.km) === 1;
      return `${head}<div class="mapwrap tmap">${tourMap(q, q.v.slice(0, -1).map((_, i) => i), [...(st.done && !same ? [[[0, ...st.o, n - 1], "tmine"]] : []), [[0, ...q.best.o, n - 1], "tbest"]], q.best.o, true)}</div>
        <p class="note center colegend"><span class="tlb">Meilleure route</span>${st.done && !same ? `<span class="tlm">Ta route</span>` : ""}</p>`;
    }
    const pts = d === 0 ? q.v.slice(0, -1).map((_, i) => i) : [0], line = d === 0 && st.o.length ? [[[0, ...st.o, ...(full ? [n - 1] : [])], "tmine"]] : [];
    return `${head}<div class="mapwrap tmap">${tourMap(q, pts, line, st.o, false)}</div>${tourPick(g, q, st)}`;
  },
  act(g, a, v) {
    if (g.phase !== "q") return;
    const q = g.qs[g.qi], st = g.st, redo = () => { g._keepScroll = true; renderGame(); g._keepScroll = false; return true; };
    if (a === "tstep") { const i = +v, at = st.o.indexOf(i); if (at >= 0) st.o.splice(at, 1); else st.o.push(i); return redo(); }
    if (a === "tclear") { st.o = []; return redo(); }
    if (a === "tok" && st.o.length === q.v.length - 2) { tourEnd(g); return true; }
  },
  timeout(g) { // une seule étape restante : elle se place toute seule ; sinon, le voyage n'est pas fini
    const q = g.qs[g.qi], st = g.st, rest = q.v.map((_, i) => i).slice(1, -1).filter(i => !st.o.includes(i));
    if (rest.length <= 1) { st.o.push(...rest); tourEnd(g, true); }
    else award(0, { ans: `Temps écoulé. La meilleure route faisait ${fmtNum(Math.round(q.best.km))} km : ${tourNames(q, q.best.o).join(" → ")}.` });
  }
};
function tourPick(g, q, st) {
  const n = q.v.length - 2, left = n - st.o.length;
  return `<p class="note center" role="status">${left === n ? "Fais la boucle la plus courte. Où vas-tu en premier ?" : left ? `Et ensuite ? Encore ${left} ville${left > 1 ? "s" : ""}, puis retour.` : "Voyage complet : tu peux valider."}</p>
    <div class="tsteps" role="group" aria-label="Étapes">${q.v.slice(1, -1).map((c, k) => { const i = k + 1, at = st.o.indexOf(i); return `<button class="tstep${at >= 0 ? " on" : ""}" data-g="tstep" data-v="${i}" aria-pressed="${at >= 0}" aria-label="${esc(c[0])}${at >= 0 ? `, étape ${at + 1}, toucher pour retirer` : ""}"><i class="num" aria-hidden="true">${at >= 0 ? at + 1 : ""}</i><b>${esc(c[0])}</b></button>`; }).join("")}</div>
    <div class="ibar"><button class="btn ghost" data-g="tclear"${st.o.length ? "" : " disabled"}>Effacer</button><button class="btn" data-g="tok"${left ? " disabled" : ""}>Valider</button></div>`;
}
function tourEnd(g, time) {
  const q = g.qs[g.qi], st = g.st, km = tourLen(q, st.o), f = tourShare(q, km), more = Math.round(km) - Math.round(q.best.km); st.km = km; st.done = true;
  const best = tourNames(q, q.best.o).join(" → ");
  award(Math.round(unitOf(g) * f), {
    ans: `${time ? "Temps écoulé. " : ""}${f === 1 ? `La route parfaite : ${fmtNum(Math.round(km))} km.` : `Ta route : ${fmtNum(Math.round(km))} km. La meilleure : ${fmtNum(Math.round(q.best.km))} km, soit ${fmtNum(more)} km de moins.`}`,
    extra: `<div class="mono muted">La meilleure route</div><p class="tbestl">${best}</p>${f === 1 ? "" : `<div class="mono muted">La tienne</div><p class="tbestl">${tourNames(q, st.o).join(" → ")}</p>`}`,
    learn: [{ t: `Boucle depuis ${q.v[0][0]}`, f: `par ${q.best.o.map(i => q.v[i][0]).join(", ")} : ${fmtNum(Math.round(q.best.km))} km` }]
  });
}
