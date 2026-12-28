/* =================== L'ÉVEIL : l'ouverture du nouveau chapitre ===================
   Une seule fois, à la première ouverture. Le familier que le joueur connaît est sur une vieille carte, dans son ancien dessin.
   Le fil le touche : l'aquarelle gagne l'encre, il apparaît endormi. Il s'éveille, et son geste déchire la carte : le pays dessiné était vrai.
     e.neuf   nouveau joueur : Braisille, sans étoiles ni remise à zéro, 13 secondes        e.total   parties jouées (les étoiles)
     e.comp   le compagnon touché, à la fin        e.T   les instants de la scène (EV_T)
   Un seul temps e.t commande tout : eveilDraw(e) peint l'image exacte de cet instant. Unités : 780 de haut, ancrées en bas de l'écran ; EV.W de large.
   Lecteur, étapes, passer, revoir : pV_cine.js. Ensuite : les cadeaux (pV_retro.js) ou l'inscription (p5_ui.js). Placé avant pV_retro.js. */
const EV_T = { fil: 2, touche: 3.1, peint: 5.1, leve: 6.3, ouvre: 6.6, monde: 8.8, reste: 13, jour: 16, choix: 19 };
const evFin = e => e.neuf ? EV_T.reste : EV_T.choix, evTemps = e => e.neuf && e.t > EV_T.reste ? e.t + EV_T.choix - EV_T.reste : e.t;
const evCinq = () => typeof NV_ORDRE === "undefined" ? ["renard", "loutre", "lapin", "ours", "tortue"] : NV_ORDRE;
const EV_CLAIR = "#FFF6DF", EV_ENCRE = "#5E4A30";
let EV = {}; // ce qui se prépare une fois par taille d'écran : le papier, ses morceaux, la tache d'aquarelle
function openEveil(pet, o = {}) {
  const neuf = !pet, p = pet || defaultPet("renard"); EV = {};
  ui.evo = { kind: "eveil", species: p.species, stage: String(neuf ? 1 : stageOf(p)), shiny: p.shiny || "normal", bg: "type", from: neuf ? 1 : stageOf(p), to: 1, neuf, total: neuf ? 0 : gamesTotal(), comp: "", demo: true, ...o };
}
// première ouverture : la scène part seule, une fois ; derrière elle, l'écran du choix reste là si elle ne peut pas s'afficher
function eveilNeuf() { if (ui.eveilVu || !cineOn({ kind: "eveil" })) return; ui.eveilVu = true; openEveil(null); }
const evOn = e => !!e && e.kind === "eveil", evEtapes = e => { const T = EV_T, L = [T.fil, T.touche, T.leve - .1, T.monde]; return e.neuf ? [...L, T.reste] : [...L, T.reste, T.jour, T.choix]; };
const evCalme = e => e.neuf ? [1, 5.7, 8.5, EV_T.reste + 1.4] : [1, 5.7, 8.5, 15, 18.6, EV_T.choix + 1.4]; // animations réduites : des images fixes
function evNext(e) {
  if (!e.ready) return; if (reduceMotion()) { e.k = Math.min(evCalme(e).length - 1, (e.k || 0) + 1); e.hold = 0; if (!document.querySelector('.eveil [data-c="E"]:not([hidden])')) cineStart(e); return; }
  const n = evEtapes(e).find(x => x > e.t + .05); if (n) e.t = n;
}

/* ---------- la fenêtre ---------- */
function vEveil() {
  const e = ui.evo; setTimeout(() => cineStart(e), 0);
  return `<div class="confirm cine" data-act="cinenext"><div class="cinebox evol eveil" role="dialog" aria-label="Un nouveau chapitre">
    <canvas data-c="C" aria-hidden="true"></canvas>
    <div class="evcinq" data-c="Q" role="group" aria-label="Qui part avec toi ?" hidden>${evCinq().map(k => `<button data-act="eveilcomp" data-v="${k}" aria-pressed="${e.comp === k}" aria-label="${esc(SPECIES[k].names[0])}${k === e.species && !e.neuf ? ", ton compagnon d’avant" : ""}"></button>`).join("")}</div>
    <div class="ctxt" data-c="T"><p class="csay" data-c="S" aria-hidden="true"></p>
      <div class="cend" data-c="E" hidden><button class="btn" data-act="eveilgo" ${e.comp ? "" : "disabled"}>${evBouton(e)}</button><button class="linkbtn evtard" data-act="${e.neuf ? "cinereplay" : "retro"}" data-v="sortir">${e.neuf ? "Revoir" : "Pas maintenant"}</button></div></div>
    <div class="evoskips" data-c="K"><button class="linkbtn evoskip" data-act="cineskip">Passer</button></div>
  </div></div>`;
}
const evBouton = e => e.comp ? `Partir avec ${esc(SPECIES[e.comp].names[0])}` : "Touche un compagnon";
function eveilComp(k) { // sans tout réafficher : la scène continue
  const e = ui.evo; if (!evOn(e) || !evCinq().includes(k) || e.comp === k) return; e.avant = e.comp; e.comp = k; e.tc = e.t; buzz(12);
  document.querySelectorAll(".evcinq button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === k)); const b = document.querySelector('.eveil [data-act="eveilgo"]'); if (b) { b.disabled = false; b.innerHTML = evBouton(e); }
  if (reduceMotion()) cineDraw(e);
}
function eveilGo() {
  const e = ui.evo, k = evOn(e) && e.comp; if (!k) return;
  if (e.neuf) { ui.evo = null; ui.draftPet = k; ui.onbStep = "pet"; if (k === e.species || !rencDepart(k, "onbnext")) ui.onbStep = "form"; render(); return; }
  if (ui.retro) { ui.retro.comp = k; ui.retro.dons = ui.retro.dons.filter(x => x !== k); retroVa("dons"); } else { ui.evo = null; render(); }
}

/* ---------- ce qui se prépare d'avance ---------- */
const evToile = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
// un bruit doux, en deux dimensions
function evBruit(x, y, n = 0) { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, q = (a, b) => cH(a * 157 + b * 311 + n * 977 + 5000), s = z => z * z * (3 - 2 * z); return cLerp(cLerp(q(X, Y), q(X + 1, Y), s(u)), cLerp(q(X, Y + 1), q(X + 1, Y + 1), s(u)), s(v)); }
const evFlou = (x, y, n) => (evBruit(x, y, n) + evBruit(x * 2.1, y * 2.1, n + 1) * .5 + evBruit(x * 4.3, y * 4.3, n + 2) * .25) / 1.75;
// les crêtes du pays : les mêmes pour l'encre de la carte et pour le vrai paysage derrière
const EV_CRETES = [X => 452 - 58 * Math.sin(X * .0092 + .4) - 26 * Math.sin(X * .023 + 1) - 7 * Math.sin(X * .07), X => 524 - 26 * Math.sin(X * .012 + 2.1) - 12 * Math.sin(X * .031), X => 628 - 8 * Math.sin(X * .016)];
function evVieux(e) { // l'ancien dessin du joueur, celui qu'il a toujours vu
  const k = "vieux-" + e.species + e.stage + e.shiny; if (dImgs[k]) return dImgs[k]; const i = dImgs[k] = new Image(), s = illusVect({ species: e.species, stage: e.stage, shiny: e.shiny, bg: "type" }, { noFX: true }).svg;
  i.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="-12 -12 144 144" width="600" height="600">${s}</svg>`); return i;
}
function evPrepare(e, w, h, dpr) {
  const cle = [w, h, dpr].join(); if (EV.cle === cle) return; const k = Math.min(h / 780, w / 344), W = w / k, H = h / k, z = k * dpr, o = H - 780;
  EV = { cle, pre: {}, k, W, H, z, o }; const c = EV.papier = evToile(W * z, H * z), g = c.getContext("2d"); g.setTransform(z, 0, 0, z, 0, o * z);
  // le papier : teinte, fibres, taches de thé, plis
  const F = g.createRadialGradient(W / 2, 380, 60, W / 2, 380, Math.max(W, H) * .72); F.addColorStop(0, "#F8ECCF"); F.addColorStop(.6, "#F0DFB9"); F.addColorStop(1, "#D6BB88"); g.fillStyle = F; g.fillRect(0, -o, W, H);
  for (const [x, y, r] of [[.9, .3, 88], [.04, .93, 120]]) { const X = W * x, Y = H * y - o, f = g.createRadialGradient(X, Y, r * .2, X, Y, r); f.addColorStop(0, "rgba(168,120,60,.10)"); f.addColorStop(.86, "rgba(168,120,60,.07)"); f.addColorStop(.94, "rgba(140,92,40,.13)"); f.addColorStop(1, "rgba(140,92,40,0)"); g.fillStyle = f; g.fillRect(X - r, Y - r, r * 2, r * 2); }
  g.lineWidth = .7; for (let i = 0; i < W * H / 520; i++) { const X = W * cH(i * 3 + 7), Y = H * cH(i * 3 + 8) - o, a = 6.283 * cH(i * 3 + 9), l = 2 + 7 * cH(i + 400); g.strokeStyle = i % 2 ? "rgba(120,84,40,.13)" : "rgba(255,252,238,.4)"; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); g.stroke(); }
  for (const [x, y, v] of [[W * .27, 0, 1], [W * .74, 0, 1], [0, 250, 0], [0, 560, 0]]) { const f = v ? g.createLinearGradient(x - 9, 0, x + 9, 0) : g.createLinearGradient(0, y - 9, 0, y + 9); f.addColorStop(0, "rgba(110,76,36,0)"); f.addColorStop(.48, "rgba(110,76,36,.17)"); f.addColorStop(.52, "rgba(255,252,238,.65)"); f.addColorStop(1, "rgba(255,252,238,0)"); g.fillStyle = f; v ? g.fillRect(x - 9, -o, 18, H) : g.fillRect(0, y - 9, W, 18); }
  // l'encre : quadrillage, crêtes en hachures, mer, rose des vents, notes du cartographe
  g.strokeStyle = g.fillStyle = EV_ENCRE; g.lineCap = "round"; g.globalAlpha = .26; g.lineWidth = .8; for (let i = 0; i <= W / 58 + 1; i++) { g.beginPath(); g.moveTo(W / 2 + 29 + (i - Math.ceil(W / 116)) * 58, -o); g.lineTo(W / 2 + 29 + (i - Math.ceil(W / 116)) * 58, 780); g.stroke(); } for (let Y = 26 - Math.ceil(o / 58) * 58; Y < 780; Y += 58) { g.beginPath(); g.moveTo(0, Y); g.lineTo(W, Y); g.stroke(); }
  for (const [n, f, a] of [[0, EV_CRETES[0], .62], [1, EV_CRETES[1], .75], [2, EV_CRETES[2], .8]]) { g.globalAlpha = a; g.lineWidth = 1.5; g.beginPath(); for (let X = 0; X <= W; X += 3) g.lineTo(X, f(X - W / 2) + (cH(X) - .5) * 1.1); g.stroke(); if (n === 2) continue; g.lineWidth = .9; for (let X = 3; X < W; X += 6 + 3 * cH(X | 0)) { const y = f(X - W / 2), p = (f(X - W / 2 + 4) - y), l = (7 + 17 * cH(X * 7 | 0)) * (p > 0 ? 1.25 : .5); g.beginPath(); g.moveTo(X, y + 2); g.quadraticCurveTo(X + p * .7, y + l * .5, X + p * 1.7, y + l); g.stroke(); } }
  g.globalAlpha = .6; for (let i = 0; i < 11; i++) { const X = W * (.05 + .9 * cH(i + 31)), Y = 574 + 34 * cH(i + 41); if (Math.abs(X - W / 2) < 92) continue; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y - 17); g.moveTo(X - 6, Y - 4); g.lineTo(X, Y - 19); g.lineTo(X + 6, Y - 4); g.closePath(); g.stroke(); }
  g.save(); g.translate(W / 2 + 118, 104); g.globalAlpha = .75; g.lineWidth = 1.1; for (const r of [31, 27]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } for (let i = 0; i < 32; i++) { const a = i / 32 * 6.283; g.beginPath(); g.moveTo(Math.cos(a) * 27, Math.sin(a) * 27); g.lineTo(Math.cos(a) * (i % 4 ? 24 : 20), Math.sin(a) * (i % 4 ? 24 : 20)); g.stroke(); } for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, L = i % 2 ? 19 : 41; g.beginPath(); g.moveTo(Math.sin(a) * L, -Math.cos(a) * L); g.lineTo(Math.sin(a + .4) * 7, -Math.cos(a + .4) * 7); g.lineTo(0, 0); g.closePath(); g.fill(); g.beginPath(); g.moveTo(Math.sin(a) * L, -Math.cos(a) * L); g.lineTo(Math.sin(a - .4) * 7, -Math.cos(a - .4) * 7); g.lineTo(0, 0); g.closePath(); g.stroke(); } g.restore();
  g.globalAlpha = .8; g.textAlign = "center"; g.font = "italic 600 15px Georgia, 'Times New Roman', serif"; g.fillText(`${SPECIES[e.species].names[e.from - 1]}, d’après nature`, W / 2, 664); g.globalAlpha = 1;
  evMorceaux(e); evTache();
  for (const o of evOmbres(e)) { const im = dImg(o[0] + "-3"), l = o[3] * (im.naturalWidth || 1) / (im.naturalHeight || 1); evReduit("or" + o[0], im, l, o[3], 1, "#FFDF93"); evReduit("nuit" + o[0], im, l, o[3], 0, "#231A50"); }
}
// la carte se déchire le long de morceaux irréguliers ; deux voisins partagent exactement le même bord
function evMorceaux(e) {
  const { W, H, z, o } = EV, C = 5 + Math.round((W - 344) / 110), R = 8, P = []; for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) P.push([W * (i + .5 + (cH(i * 7 + j * 31) - .5) * .85) / C, H * (j + .5 + (cH(i * 11 + j * 17 + 90) - .5) * .8) / R - o]);
  const dep = (x, y, n = 0) => [x + (evFlou(x * .045, y * .045, 20 + n) - .5) * 34 + (evBruit(x * .3, y * .3, 26 + n) - .5) * 5, y + (evFlou(x * .045, y * .045, 30 + n) - .5) * 34 + (evBruit(x * .3, y * .3, 36 + n) - .5) * 5];
  EV.mx = P.map(([X, Y], n) => {
    let Q = [[-60, -o - 60], [W + 60, -o - 60], [W + 60, 840], [-60, 840]];
    P.forEach(([a, b], m) => { if (m === n || !Q.length) return; const nx = a - X, ny = b - Y, d = (a * a + b * b - X * X - Y * Y) / 2, S = []; Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length], u = p[0] * nx + p[1] * ny - d, v = q[0] * nx + q[1] * ny - d; if (u <= 0) S.push(p); if (u * v < 0) S.push([p[0] + (q[0] - p[0]) * u / (u - v), p[1] + (q[1] - p[1]) * u / (u - v)]); }); Q = S; });
    // les bords se resserrent en petits pas, toujours calculés dans le même sens : aucun jour entre deux morceaux avant la déchirure
    const L = []; Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length], m = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5)); for (let s = 0; s < m; s++) L.push(dep(p[0] + (q[0] - p[0]) * s / m, p[1] + (q[1] - p[1]) * s / m)); });
    const x0 = Math.max(-6, Math.min(...L.map(p => p[0])) - 5), x1 = Math.min(W + 6, Math.max(...L.map(p => p[0])) + 5), y0 = Math.max(-o - 6, Math.min(...L.map(p => p[1])) - 5), y1 = Math.min(786, Math.max(...L.map(p => p[1])) + 5), c = evToile((x1 - x0) * z, (y1 - y0) * z), c0 = evToile(c.width, c.height), g = c.getContext("2d"), g0 = c0.getContext("2d"); for (const q of [g, g0]) q.setTransform(z, 0, 0, z, -x0 * z, -y0 * z);
    const tr = (q, g) => { g.beginPath(); L.forEach(p => g.lineTo(p[0] + q * (evBruit(p[0] * .21, p[1] * .21, 50) - .35) * Math.sign(X - p[0]), p[1] + q * (evBruit(p[0] * .21, p[1] * .21, 60) - .35) * Math.sign(Y - p[1]))); g.closePath(); };
    g.fillStyle = "#FFFBEF"; tr(0, g); g.fill(); g.save(); tr(9, g); g.clip(); g.drawImage(EV.papier, 0, -o, W, H); g.restore(); tr(0, g0); g0.save(); g0.clip(); g0.drawImage(EV.papier, 0, -o, W, H); g0.restore(); g0.strokeStyle = "#EFDFBA"; g0.lineWidth = 1.4; g0.globalCompositeOperation = "destination-over"; g0.stroke(); // l'âme blanche du papier dépasse, comme sur une vraie déchirure
    return { c, c0, x0, y0, l: x1 - x0, h: y1 - y0, X: (x0 + x1) / 2, Y: (y0 + y1) / 2, n, d: Math.hypot(X - W / 2, (Y - 470) * .8) };
  }).sort((a, b) => b.d - a.d);
}
// l'instant où l'aquarelle atteint chaque point (0 à 1), avec les doigts et les retards d'une vraie tache
// la couleur du pigment : la teinte moyenne du dessin peint, un peu ravivée
function evPigment(e, im) {
  if (EV.pig || !im.complete || !im.naturalWidth) return EV.pig || TYPES[SPECIES[e.species].type].color;
  try { const c = evToile(24, 24), k = c.getContext("2d"); k.drawImage(im, 0, 0, 24, 24); const D = k.getImageData(0, 0, 24, 24).data, S = [0, 0, 0]; let n = 0; for (let i = 0; i < D.length; i += 4) { const mx = Math.max(D[i], D[i + 1], D[i + 2]), p = D[i + 3] / 255 * (.02 + (mx - Math.min(D[i], D[i + 1], D[i + 2])) / 255); S.forEach((_, j) => { S[j] += D[i + j] * p; }); n += p; } const m = S.map(v => v / n), g = (m[0] + m[1] + m[2]) / 3; EV.pig = "#" + m.map(v => Math.round(Math.max(0, Math.min(255, g + 26 + (v - g) * 1.5))).toString(16).padStart(2, "0")).join(""); }
  catch (x) { EV.pig = TYPES[SPECIES[e.species].type].color; } return EV.pig;
}
function evTache() {
  const N = 132, T = EV.tache = new Float32Array(N * N); let mx = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N - .5, y = j / N - .56, d = Math.hypot(x, y) * 1.35, v = d * (.5 + 1.1 * evBruit(i * .055, j * .055, 70)) + .15 * evBruit(i * .13, j * .13, 80) + .035 * evBruit(i * .3, j * .3, 81); T[j * N + i] = v; mx = Math.max(mx, v); }
  EV.mx1 = .86; EV.mq = evToile(N, N); EV.md = EV.mq.getContext("2d", { willReadFrequently: true }).createImageData(N, N); EV.cal = evToile(8, 8); EV.ca2 = evToile(8, 8);
}
// un dessin réduit une fois pour toutes à sa taille d'écran ; ombre : sa silhouette, avec ou sans liseré d'or
function evReduit(n, im, w, h, or, c) {
  if (EV.pre[n]) return EV.pre[n]; if (!im.complete || !im.naturalWidth) return null; const m = or ? 5 : 0, k = EV.pre[n] = evToile((w + m * 2) * EV.z, (h + m * 2) * EV.z), g = k.getContext("2d"); g.scale(EV.z, EV.z); g.imageSmoothingQuality = "high";
  for (const [x, y] of or ? [[-1.8, 0], [1.8, 0], [0, -1.8], [-1.3, -1.3], [1.3, -1.3]] : [[0, 0]]) g.drawImage(im, m + x, m + y, w, h); if (c) { g.globalCompositeOperation = "source-in"; g.fillStyle = c; g.fillRect(0, 0, w + m * 2, h + m * 2); } return k;
}
// f(v) : opacité à l'endroit que la tache atteint à l'instant v
function evMasque(f) { const D = EV.md.data, T = EV.tache; for (let i = 0; i < T.length; i++) D[i * 4 + 3] = 255 * Math.max(0, Math.min(1, f(T[i]))); EV.mq.getContext("2d").putImageData(EV.md, 0, 0); return EV.mq; }
// un dessin, vu seulement à travers la tache ; teinte : une couleur unie à la place de ses couleurs
function evMouille(g, n, im, X, Y, w, h, f, a = 1, teinte = "") {
  im = evReduit(n, im, w, h, 0, teinte); if (!im) return; const R = Math.max(w, h) * 1.12, x = X - R / 2, y = Y - h / 2 - R / 2, q = Math.min(380, Math.ceil(R * EV.z)), c = EV.cal; if (c.width !== q) c.width = c.height = q; const k = c.getContext("2d", { willReadFrequently: true }); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = "source-over"; k.clearRect(0, 0, q, q); const m = q / R; k.drawImage(im, (X - w / 2 - x) * m, (Y - h - y) * m, w * m, h * m);
  k.globalCompositeOperation = "destination-in"; k.imageSmoothingQuality = "high"; k.drawImage(evMasque(f), 0, 0, q, q); g.globalAlpha = a; g.drawImage(c, x, y, R, R); g.globalAlpha = 1;
}

/* ---------- les tableaux ---------- */
const evFil = (g, f, a, b, l = 3) => { if (b <= a) return; const T = () => { g.beginPath(); for (let i = 0; i <= 64; i++) g.lineTo(...f(cLerp(a, b, i / 64))); g.stroke(); }; g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#FFC24A"; for (const [m, o] of [[4.4, .13], [2.3, .24]]) { g.globalAlpha = o; g.lineWidth = l * m; T(); } g.globalAlpha = 1; g.strokeStyle = "#FFDF93"; g.lineWidth = l; T(); };
function evEtoile(g, x, y, r, a = 1, c = "#FFF0C4") { if (a <= 0 || r <= 0) return; g.globalAlpha = Math.min(1, a); g.fillStyle = c; g.beginPath(); for (let q = 0; q < 8; q++) { const A = q * .7854, R = q % 2 ? r * .27 : r; g.lineTo(x + Math.sin(A) * R, y - Math.cos(A) * R); } g.fill(); g.globalAlpha = 1; }
const evHalo = (g, c, x, y, r, a) => { if (a <= 0) return; g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = Math.min(1, a); g.drawImage(cineGlow(c), x - r, y - r, r * 2, r * 2); g.restore(); };
const evTaille = (im, L, H) => { const r = (im.naturalWidth || 1) / (im.naturalHeight || 1); return Math.min(H, L / r); };
function evCiel(g, a, b, c) { const k = g.createLinearGradient(0, -EV.o, 0, 640); k.addColorStop(0, a); k.addColorStop(.62, b); k.addColorStop(1, c); g.fillStyle = k; g.fillRect(-60, -EV.o - 60, EV.W + 120, EV.H + 120); }
function evCrete(g, f, c1, c2, dx = 0, y1 = 420, y2 = 700) { const k = g.createLinearGradient(0, y1, 0, y2); k.addColorStop(0, c1); k.addColorStop(1, c2); g.fillStyle = k; g.beginPath(); g.moveTo(-60, 860); for (let x = -60; x <= EV.W + 60; x += 5) g.lineTo(x, f(x - EV.W / 2 + dx)); g.lineTo(EV.W + 60, 860); g.fill(); }
const evBrume = (g, y, h, c, a) => { const k = g.createLinearGradient(0, y - h, 0, y + h); k.addColorStop(0, `rgba(${c},0)`); k.addColorStop(.5, `rgba(${c},${a})`); k.addColorStop(1, `rgba(${c},0)`); g.fillStyle = k; g.fillRect(-60, y - h, EV.W + 120, h * 2); };
const evBas = (g, a = 1) => { const k = g.createLinearGradient(0, 636, 0, 780); k.addColorStop(0, "rgba(18,12,48,0)"); k.addColorStop(.36, `rgba(18,12,48,${.78 * a})`); k.addColorStop(1, `rgba(18,12,48,${.96 * a})`); g.fillStyle = k; g.fillRect(-60, 636, EV.W + 120, 220); };
const EV_TERRE = [["#1D1950", "#5E50A8", "#F2AE98", "#7C6CB4", "#5A4E9A", "#3C3478", "#231C58"], ["#2A3678", "#8590D2", "#FBD3B0", "#8E96C6", "#6A6EA8", "#46477F", "#2C2A5C"], ["#4A478F", "#DB9490", "#FFD79A", "#B8889E", "#8E6A94", "#5C4678", "#38295E"], ["#2A2870", "#8674C6", "#FFC4AC", "#9A86C2", "#7362AC", "#4C4088", "#2C2460"]];
const evTerre = x => { const i = Math.max(0, Math.min(2.9999, x)), k = Math.floor(i); return EV_TERRE[k].map((c, j) => dMix(c, EV_TERRE[k + 1][j], i - k)); };
// le vrai pays ; cx : la caméra, le long du fil. Les autres Veilleurs n'y sont que des ombres : ni couleurs, ni nom
const EV_OMBRES = [["faon", 1.12, 634, 250], ["tigre", 1.72, 636, 205], ["aigle", 2.02, 300, 165, 1], ["elephant", 2.38, 636, 240], ["lion", 2.98, 636, 215], ["dragonperle", 3.5, 480, 330, 1]], EV_REMPLACE = { dragonperle: "aigleair", aigle: "colibri" };
const evOmbres = e => EV_OMBRES.map(o => o[0] === e.species ? [EV_REMPLACE[o[0]] || "panda", o[1], o[2], Math.min(o[3], 230), o[4]] : o);
function evMonde(g, e, t, cx) {
  const P = evTerre(cx), { W } = EV, dx = cx * 390, B = calmT(t); evCiel(g, P[0], P[1], P[2]);
  for (let i = 0; i < 60; i++) { const X = ((W * 1.3 * cH(i) - cx * 26) % (W + 40) + W + 40) % (W + 40) - 20; g.globalAlpha = (.7 - .16 * cx) * (.4 + .6 * cH(i + 9)) * (.75 + .25 * Math.sin(B * 2 + i)); g.fillStyle = "#FFF3D0"; g.beginPath(); g.arc(X, -EV.o + (330 + EV.o) * cH(i + 60), .7 + 1.2 * cH(i + 4), 0, 7); g.fill(); } g.globalAlpha = 1;
  evHalo(g, "255,176,120", W / 2 + 40 - cx * 40, 470, 270, .3); evCrete(g, EV_CRETES[0], P[3], P[4], dx * .3); evBrume(g, 540, 60, "255,226,200", .28); evCrete(g, EV_CRETES[1], P[4], P[5], dx * .6);
  for (let i = -8; i < 40; i++) { const X = i * 46 + 30 * cH(i + 40) - dx * .6 + W / 2, s = 26 + 30 * cH(i + 80); if (X < -40 || X > W + 40) continue; dSapin(g, X, EV_CRETES[1](X - W / 2 + dx * .6) + 6 + 16 * cH(i + 7), s, dMix(P[5], P[6], .35 + .4 * cH(i + 3))); } evBrume(g, 610, 42, "214,196,244", .24);
  const F = X => [(X - cx) * 390 + W / 2 - 195, 404 + 62 * Math.sin(X * 2.3 + .4) + 20 * Math.sin(X * 5.1) + 3 * Math.sin(B * 6 + X * 9)], tete = cx + .5 + (W + 0) / 780 * .5, a = cx - W / 780 - .1;
  const ombre = ([n, x, y, h, air]) => { const im = dImg(n + "-3"), X = (x - cx) * 390 + W / 2 - 195; if (X < -260 || X > W + 260 || !im.complete || !im.naturalWidth) return; const Y = y + (air ? 6 * Math.sin(B * 1.6 + x * 5) : 0), l = K2(tete - x, -.02, .16) * (1 - .6 * K2(tete - x, .35, .9)); const w = h * im.naturalWidth / im.naturalHeight; if (l > .02) { g.globalAlpha = l; g.drawImage(evReduit("or" + n, im, w, h, 1, "#FFDF93"), X - w / 2 - 5, Y - h - 5, w + 10, h + 10); g.globalAlpha = 1; } g.drawImage(evReduit("nuit" + n, im, w, h, 0, "#231A50"), X - w / 2, Y - h, w, h); };
  const O = evOmbres(e); O.filter(o => o[4]).forEach(ombre); evFil(g, F, a, tete, 3); evEtoile(g, ...F(tete), 12); evHalo(g, "255,220,140", ...F(tete), 38, .45); evCrete(g, EV_CRETES[2], P[5], P[6], dx, 610, 760); O.filter(o => !o[4]).forEach(ombre); evBas(g);
}
const calmT = t => reduceMotion() ? 0 : t, K2 = (t, a, b) => cInOut(cK(t, a, b));

// 1. La carte, le fil, l'aquarelle ; puis il s'éveille, et la carte se déchire
function evCarte(g, e, t) {
  const T = EV_T, { W, o, H } = EV, sp = e.species, st = "-" + e.from, B = calmT(t), cX = W / 2, sol = 632, lv = cK(t, T.leve, T.leve + .75), ouv = t >= T.ouvre;
  if (ouv) { evMonde(g, e, t, 0); const j = cK(t, T.ouvre, T.ouvre + .25) * (1 - K2(t, T.ouvre + .5, T.monde)); evHalo(g, "255,196,96", cX, 440, 360, .62 * j); }
  else { // le papier frémit : une onde passe, bande par bande
    const v = 3.4 * K2(t, T.fil - .3, T.fil + .5) * (1 - K2(t, T.touche + .1, T.touche + .9)), n = 60; if (v < .05 || reduceMotion()) g.drawImage(EV.papier, 0, -o, W, H); else { const c = EV.papier; g.drawImage(c, 0, -o, W, H); for (let i = 0; i < n; i++) g.drawImage(c, 0, c.height * i / n, c.width, Math.ceil(c.height / n), v * Math.sin(i * .34 - B * 11), H * i / n - o, W, H / n + .8); }
  }
  // le fil quitte le bord de la carte et vient se poser sur lui, comme un pinceau
  const des = K2(t, T.fil, T.touche), rel = K2(t, T.peint, T.leve), pt = [cX, 470], f = u => { const am = 5 * Math.sin(u * 3.14) * Math.sin(B * 13 + u * 6) * (1 - des * .6), bord = [26 + am, -o - 10 + u * (H + 20)], c = [cX - 150 + 210 * u + 46 * Math.sin(u * 5.2 + .2) * (1 - u) + am - 60 * u, -o - 10 + u * (pt[1] + o + 10) * (1 - .12 * Math.sin(u * 3.14))]; c[0] = cLerp(c[0], pt[0], Math.pow(u, 3)); c[1] = cLerp(c[1], pt[1], Math.pow(u, 4)); return [cLerp(bord[0], c[0], des), cLerp(bord[1], c[1], des)]; };
  const vieux = evVieux(e), vh = 316, vy = sol + 26, pe = cK(t, T.touche, T.peint), fr = pe * 1.02;
  if (!ouv && t < T.leve + .02) {
    // avant : l'encre. pendant : le pigment déborde un peu sur le papier, l'encre cède, le peint apparaît endormi
    const im = dImg(sp + st + "-dodo"), dh = evTaille(im, Math.min(W * .84, 318), 292), dw = dh * (im.naturalWidth || 1) / (im.naturalHeight || 1), s1 = 1 + .014 * Math.sin((B - T.peint) * 3.3) * cK(t, T.peint, T.peint + .5) - .1 * K2(t, T.leve - .42, T.leve - .02), tr = calmT(1) * 1.5 * Math.sin(B * 27) * K2(t, T.fil, T.fil + .5) * (1 - cK(t, T.touche, T.touche + .4));
    if (pe > 0) { const c = evPigment(e, im); g.save(); g.globalCompositeOperation = "multiply"; evAureole(g, c, cX, sol - dh * .45, Math.max(dw, dh) * 1.35, fr); g.restore(); }
    if (pe < 1) pe > 0 ? evMouille(g, "vieux", vieux, cX, vy, vh, vh, v => (v - fr + .05) * 9) : evReduit("vieux", vieux, vh, vh) && g.drawImage(EV.pre.vieux, cX - vh / 2 + tr, vy - vh, vh, vh);
    if (pe > 0) { g.save(); g.translate(cX, sol); g.scale(2 - s1, s1); g.translate(-cX, -sol); if (pe < 1) { evMouille(g, "dodo", im, cX, sol, dw, dh, v => (fr - v) * 11); evMouille(g, "bord", im, cX, sol, dw, dh, v => 1 - Math.abs(v - fr + .05) * 17, .5, dMix("#3A2450", evPigment(e, im), .45)); } else dPose(g, sp + st + "-dodo", cX, sol, dh); g.restore(); }
    if (pe > 0 && pe < 1) for (let i = 0; i < 9; i++) { const a = i * 2.4 + 1, r = 30 + 150 * cH(i + 5), q = cK(pe, .1 + r / 260, .24 + r / 260) * (1 - .45 * pe); g.globalAlpha = .3 * q; g.fillStyle = evPigment(e, im); g.beginPath(); g.arc(cX + Math.cos(a) * r, 480 + Math.sin(a) * r * .9, 2 + 4 * cH(i + 15), 0, 7); g.fill(); } g.globalAlpha = 1;
    // juste avant : la lumière passe déjà à travers le papier
    evHalo(g, "255,190,90", cX, 470, 300, .4 * K2(t, T.leve - .5, T.ouvre));
    if (rel < 1) { evFil(g, u => { const [x, y] = f(u); return [x, y - rel * 90 * u]; }, 0, 1 - rel, 2.8); if (des > .02) { const [x, y] = f(1); evHalo(g, "255,214,120", x, y, 30 + 60 * Math.exp(-Math.pow((t - T.touche) * 3, 2)), des * (1 - rel)); evEtoile(g, x, y, 9 * des * (1 - cK(t, T.touche, T.touche + .5))); } }
    if (t >= T.touche && t < T.touche + .9) { const u = cK(t, T.touche, T.touche + .9); g.strokeStyle = "#FFDF93"; g.globalAlpha = (1 - u) * .8; g.lineWidth = 2.4 * (1 - u) + .4; g.beginPath(); g.ellipse(cX, 470, 14 + 120 * cOut(u), 10 + 96 * cOut(u), 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
  }
  if (!ouv && t >= T.leve + .02) evHalo(g, "255,190,90", cX, 470, 300, .4);
  if (ouv) { evEnvol(g, t, false); evHalo(g, "255,190,90", cX, 470, 300, .4 * (1 - cK(t, T.ouvre, T.ouvre + .45))); }
  // il se dresse : surpris, puis il regarde le joueur
  if (t >= T.leve) { const n = sp + st, im = dImg(n), h0 = evTaille(im, Math.min(W * .94, 350), e.neuf ? 300 : 350), u = lv, saut = Math.sin(cInOut(u) * 3.14) * 74, po = cK(t, T.leve + .75, T.leve + 1.3), S = .72 + .28 * cOut(cK(t, T.leve, T.leve + .4)), sy = u < 1 ? 1 + .1 * Math.sin(u * 3.14) : 1 - .085 * Math.sin(po * 3.14) * (1 - po) * 1.8 + .008 * Math.sin(B * 2.4); dPose(g, n, cX, sol - saut, h0 * S, { sy, sx: 2 - sy }); }
  if (ouv) evEnvol(g, t, true);
}
function evAureole(g, c, X, Y, R, f) { // le pigment qui file dans les fibres, autour de lui
  const q = 200, k0 = EV.ca2; if (k0.width !== q) k0.width = k0.height = q; const k = k0.getContext("2d"); k.globalCompositeOperation = "source-over"; k.clearRect(0, 0, q, q); k.drawImage(evMasque(v => Math.min(1, Math.max(0, (f - v) * 26)) * (.3 + .55 * Math.max(0, 1 - (f - v) * 9))), 0, 0, q, q); k.globalCompositeOperation = "source-in"; const d = k.createRadialGradient(q / 2, q / 2, q * .2, q / 2, q / 2, q * .5); d.addColorStop(0, c); d.addColorStop(.75, c); d.addColorStop(1, c + "00"); k.fillStyle = d; k.fillRect(0, 0, q, q); g.globalAlpha = .8 * (1 - .55 * cK(f, .8, 1.02)); g.drawImage(k0, X - R / 2, Y - R / 2, R, R); g.globalAlpha = 1;
}
// les morceaux de carte : une fente de lumière, puis le vent les emporte vers le joueur ; leur dos est nu
function evEnvol(g, t, avant) { // avant : quelques morceaux passent devant lui
  const { W } = EV; for (const m of EV.mx) { if (avant !== (m.d > 250 && m.n % 3 === 1 && t > EV_T.ouvre + .5 + m.d / 470)) continue;
    const a = EV_T.ouvre + .1 + m.d / 470 + .12 * cH(m.n), fente = cOut(cK(t, a - .16, a + .2)), u = cK(t, a + .16, a + 1.35 + .35 * cH(m.n + 3)); if (u >= 1) continue; const v = u * u * (1.6 - .6 * u), dx = (m.X - W / 2) / 200, dy = (m.Y - 480) / 260, sw = Math.sin(u * 5 + m.n) * 26 * u;
    const X = m.X + dx * (5 * fente + 330 * v) + sw, Y = m.Y + dy * (4 * fente + 150 * v) - 420 * v + 60 * Math.sin(u * 3.14), z = 1 - .012 * fente + 1.15 * v, r = (cH(m.n + 9) - .5) * 3.4 * v + .02 * fente * (cH(m.n) - .5), tour = u * (2.2 + 2.6 * cH(m.n + 5)), c = Math.cos(tour), al = 1 - cK(u, .82, 1);
    g.save(); g.translate(X, Y); g.rotate(r); g.transform(1, .16 * Math.sin(tour), 0, 1, 0, 0); g.scale(z * (Math.abs(c) < .05 ? .05 : c), z); g.globalAlpha = al; g.drawImage(fente > 0 ? m.c : m.c0, -m.l / 2, -m.h / 2, m.l, m.h);
    g.restore();
  }
}

// 2. Le voyage le long du fil, puis ce qui reste et ce qui repart
function evVoyage(g, e, t) {
  const u = cK(t, EV_T.monde, EV_T.reste), v = u < .15 ? u * u / .3 : u > .85 ? .775 + (.15 - Math.pow(1 - u, 2) / .15) / 2 : u - .075, { W } = EV; evMonde(g, e, t, 3 * v / .85);
  const s = K2(t, EV_T.monde, EV_T.monde + 1.4), im = dImg(e.species + "-" + e.from); if (s < 1) { evHalo(g, "255,206,150", W / 2 + s * W, 450, 200, .2 * (1 - s)); dPose(g, e.species + "-" + e.from, W / 2 + s * (W * .5 + 260), 632 - 60 * Math.sin(s * 3.14), evTaille(im, Math.min(W * .94, 350), e.neuf ? 300 : 350) * (1 - .22 * s), { rot: .05 * Math.sin(s * 3.14) }); }
}
function evReste(g, e, t) {
  const T = EV_T, { W, o } = EV, B = calmT(t), sp = e.species, j = K2(t, T.jour, T.choix), M = (a, b) => dMix(a, b, j); evCiel(g, M("#17134A", "#4C5AA8"), M("#4A3C8E", "#C79BC0"), M("#C08CB4", "#FFD2A0"));
  const n = Math.max(12, Math.min(90, e.total)), nb = n * cOut(cK(t, T.reste + .2, T.reste + 2.4)), et = i => { const a = cH(i + 11), b = cH(i + 47); return [18 + (W - 36) * a, -o + 24 + (290 + o * .6) * Math.pow(b, 1.05) + (Math.abs(a - .5) * W < 105 && b < .42 ? 150 : 0)]; };
  for (let i = 0; i < nb; i++) { const [x, y] = et(i), p = nb - i; evEtoile(g, x, y, (4.5 + 5 * cH(i + 3)) * (p < 1.5 ? 1.8 : 1), Math.min(1, p) * (.78 + .22 * Math.sin(B * 2 + i)), i % 4 ? "#FFF3CF" : "#FFD98A"); }
  if (e.total > 1) { const a = cK(t, T.reste + .3, T.reste + .8) * (1 - cK(t, T.jour - .4, T.jour)); g.globalAlpha = a; g.textAlign = "center"; g.fillStyle = "#FFE2A0"; const po = getComputedStyle(document.body); g.font = `800 58px ${po.getPropertyValue("--fd") || po.fontFamily}`; g.fillText(fmtNum(Math.round(e.total * (reduceMotion() ? 1 : cOut(cK(t, T.reste + .2, T.reste + 2.2))))), W / 2, 116 - o * .4); g.fillStyle = "#F7EFFF"; g.font = `800 18px ${po.fontFamily}`; g.fillText("parties jouées", W / 2, 146 - o * .4); g.globalAlpha = 1; }
  evCrete(g, EV_CRETES[0], M("#6A5AA6", "#C79AB4"), M("#4C4088", "#A583B0")); evBrume(g, 540, 60, "255,226,200", .24); evCrete(g, EV_CRETES[1], M("#4A3F86", "#8F80B8"), M("#332A6A", "#6A609C")); evCrete(g, EV_CRETES[2], M("#3A3178", "#6C8F78"), M("#1C1644", "#2E4A50"), 0, 610, 760);
  // un stade, un nœud : ceux qui se défont ; le premier reste
  const F = u => [-20 + u * (W + 40), 662 + 6 * Math.sin(u * 7 + B)], noeuds = [.2, .5, .8].slice(0, e.from); evFil(g, F, 0, 1, 2.8); noeuds.forEach((u, i) => { const [x, y] = F(u), r = 11 * (i ? 1 - K2(t, T.jour + .3 + (noeuds.length - 1 - i) * .45, T.jour + 1.2 + (noeuds.length - 1 - i) * .45) : 1); if (r < .5) return; g.strokeStyle = "#FFDF93"; g.lineWidth = 3; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(x + d * r * .62, y - r * .5, r, r * .62, -d * .7, 0, 7); g.stroke(); } });
  const m = e.from > 1 ? K2(t, T.jour + .7, T.jour + 1.9) : 1, im = dImg(sp + "-" + e.from), h = evTaille(im, Math.min(W * .84, 320), 320), en = cOut(cK(t, T.reste, T.reste + .7)), br = 1 + .008 * Math.sin(B * 2.4); evHalo(g, "255,206,130", W / 2, 540, 200, .5 * Math.sin(m * 3.14) * (e.from > 1));
  if (m < .5) dPose(g, sp + "-" + e.from, W / 2, 632, cLerp(h, 205, m * 2), { a: en, nuit: m * 2, c: "#FFF0C4", sy: br }); else { const u = cK(t, T.jour + 1.9, T.jour + 2.6); dCh = null; dPose(g, sp + "-1", W / 2, 632 - 26 * Math.sin(u * 3.14), 176, { a: e.from > 1 ? 1 : en, nuit: 2 - m * 2, c: "#FFF0C4", sy: br }); }
  evBas(g);
}
// 3. Le matin : les cinq compagnons ; celui que l'on touche s'avance
const evCercle = e => { const L = evCinq(), k = L.includes(e.species) ? e.species : "", q = L.filter(x => x !== k); if (k) q.splice(2, 0, k); const { W } = EV, l = Math.min(134, W * .37); return q.map((n, i) => [n, W / 2 + [0, -1, 0, 1, 0][i] * l + [-l * .5, 0, 0, 0, l * .5][i], [540, 586, 630, 586, 540][i] - (EV.monte || 0), [104, 116, 126, 116, 104][i]]); };
function evChoix(g, e, t) {
  const T = EV_T, { W, o } = EV, B = calmT(t); evCiel(g, "#4C5AA8", "#C79BC0", "#FFD9A8"); evHalo(g, "255,206,140", W / 2, 420, 280, .42); evCrete(g, EV_CRETES[0], "#C79AB4", "#A583B0"); evBrume(g, 520, 60, "255,238,214", .34); evCrete(g, EV_CRETES[1], "#8F80B8", "#6A609C"); evCrete(g, x => EV_CRETES[2](x) - 116 - (EV.monte || 0), "#8DAF8E", "#2E4A50", 0, 500, 750);
  const po = getComputedStyle(document.body); g.globalAlpha = cK(t, T.choix, T.choix + .5); g.textAlign = "center"; g.fillStyle = "#FFFBF0"; g.shadowColor = "rgba(40,24,90,.5)"; g.shadowBlur = 12; g.font = `800 25px ${po.getPropertyValue("--fd") || po.fontFamily}`; g.fillText("Qui part", W / 2, 128 - o * .45); g.fillText("avec toi ?", W / 2, 161 - o * .45); g.shadowBlur = 0; g.globalAlpha = 1;
  const p = e.comp ? K2(t, evTC(e), evTC(e) + .5) : 0;
  evCercle(e).forEach(([n, x, y, h], i) => { const ici = n === e.species && !e.neuf, a = reduceMotion() ? 1 : cK(t, T.choix + (ici ? -1 : .1 + i * .12), T.choix + (ici ? 0 : .6 + i * .12)), s = n === e.comp ? p : n === e.avant ? 1 - p : 0, au = e.comp && n !== e.comp ? (e.avant ? 1 : p) : 0, sa = n === e.comp ? Math.abs(Math.sin(cK(t, evTC(e) + .1, evTC(e) + 1) * 6.283)) * 15 * calmT(1) : 0; if (a <= 0) return;
    g.globalAlpha = .2 * a; g.fillStyle = "#1A1240"; g.beginPath(); g.ellipse(x, y, h * .36, h * .055, 0, 0, 7); g.fill(); g.globalAlpha = 1; if (s > 0) evHalo(g, "255,232,170", x, y - h * .5, h * (.7 + .3 * s), .75 * s);
    dPose(g, n + "-1", x, y - 20 * Math.sin(a * 3.14) * calmT(1) - sa, h * (1 + .2 * s), { a: a * (1 - .3 * au), sy: 1 + .01 * Math.sin(B * 2.2 + i) }); });
  evBas(g);
}
const evTC = e => (e.tc || 0) + (e.neuf ? EV_T.choix - EV_T.reste : 0);

/* ---------- une image ---------- */
const EV_DIT = e => [[.4, e.neuf ? "Moi, c’est Braisille." : "Tu me connais."], [EV_T.fil + .1, "Sur cette carte, je ne bougeais pas."], [EV_T.touche + .8, ""], [EV_T.ouvre + 1.65, e.neuf ? "Voilà. C’est mieux ici." : "Me voilà pour de vrai."], [EV_T.monde + 1.05, "Les autres t’attendent, le long du fil."], [EV_T.reste + .15, "Tout ce qu’on a appris reste au ciel."], [EV_T.jour + .1, "Moi, je repars du premier jour. Avec toi."], [EV_T.choix - .3, ""]];
function eveilDraw(e) {
  const box = document.querySelector(".eveil"); if (!box) return; const q = n => box.querySelector(`[data-c="${n}"]`), w = box.clientWidth, h = box.clientHeight, dpr = Math.min(2, devicePixelRatio || 1), cv = q("C"), t = evTemps(e), T = EV_T, sp = e.species, av = dCh;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  dCh = chOn(e) ? sp : null; for (const n of [sp + "-" + e.from + "-dodo", sp + "-" + e.from]) dImg(n); dCh = null; dImg(sp + "-1"); evCinq().forEach(k => dImg(k + "-1")); evOmbres(e).forEach(o => dImg(o[0] + "-3")); evPrepare(e, w, h, dpr);
  dCh = chOn(e) ? sp : null; const g = cv.getContext("2d"), z = EV.z; g.setTransform(z, 0, 0, z, 0, EV.o * z); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  (t < T.monde ? evCarte : t < T.reste ? evVoyage : t < T.choix ? evReste : evChoix)(g, e, t); dCh = av;
  if (e.neuf && e.t > T.reste - .5 && e.t < T.reste + .01 && !reduceMotion()) { g.globalAlpha = cK(e.t, T.reste - .5, T.reste); evChoix(g, e, T.choix); }
  if (t < .6 && !reduceMotion()) { g.globalAlpha = 1 - t / .6; g.fillStyle = "#0E0922"; g.fillRect(-60, -EV.o - 60, EV.W + 120, EV.H + 120); g.globalAlpha = 1; }
  let m = ""; for (const [a, b] of EV_DIT(e)) if (t >= a) m = b; const S = q("S"); if (S.textContent !== m) { S.textContent = m; S.classList.remove("in"); void S.offsetWidth; S.classList.add("in"); } S.style.color = t < T.ouvre ? "#4A3820" : "#fff"; if (q("E").hidden) q("T").style.top = (EV.o + 686) * EV.k + "px"; q("K").classList.toggle("encre", t < T.ouvre + .4);
  const E = q("E"); if (e.t >= evFin(e) + (reduceMotion() ? 0 : .6) && E.hidden) {
    E.hidden = false; q("K").hidden = true; const Q = q("Q"); Q.hidden = false; const c = evCinq().includes(sp) && !e.comp ? sp : ""; if (c) eveilComp(c); (Q.querySelector('[aria-pressed="true"]') || Q.firstChild).focus({ preventScroll: true });
    if (!e.dit) { e.dit = true; announce("Un nouveau chapitre commence. Qui part avec toi ?"); }
  }
  if (!E.hidden) { const top = Math.min((EV.o + 676) * EV.k, h - E.offsetHeight - 10); EV.monte = Math.max(0, EV.o + 676 - top / EV.k); E.parentNode.style.top = top + "px"; for (const [n, x, y, H] of evCercle(e)) { const b = box.querySelector(`.evcinq [data-v="${n}"]`), l = Math.max(48, H * .86 * EV.k); b.style.cssText = `left:${x * EV.k - l / 2}px;top:${(y - H + EV.o) * EV.k}px;width:${l}px;height:${Math.max(48, H * EV.k)}px`; } }
  if (e.t >= T.ouvre && !e.buzz) { e.buzz = true; if (!reduceMotion()) buzz([20, 60, 20, 60, 120]); }
}
