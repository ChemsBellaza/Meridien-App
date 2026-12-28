/* =================== DÉCORS DES RENCONTRES : les outils communs ===================
   La scène d'Ouki (pV_ouki.js) sert de référence : un seul plan continu, un monde peint derrière le familier, ses dessins officiels qui y jouent
   leur histoire, puis il vient jusqu'au joueur. decor(x, d) prépare tout cela ; chaque scène ne raconte plus que son récit.
     d.mots   [[début, texte], …] : le récit, puis sa réplique (la dernière)          d.calme  la phrase de l'image fixe, animations réduites
     d.la     l'instant où le grand dessin prend la suite du petit (voir s.vers)      d.im     les dessins officiels qui jouent dans le décor
   Le méridien du globe devient toujours quelque chose : une tige, une corde, une vague… (s.fil). Placé après pV_rencontre2.js. */
const dMix = (a, b, u) => { const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), A = p(a), B = p(b), k = Math.max(0, Math.min(1, u)); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
const dBosse = (t, c, l) => Math.exp(-Math.pow((t - c) / l, 2));
const dImgs = {}, dOmbres = {}; let dPolice, dCh = null; // dCh : l'espèce qui évolue en couleurs chromatiques (posé à chaque image par evolDraw et rencDraw) ; ses amis gardent les leurs
function dImg(n) {
  const ch = !!dCh && n.startsWith(dCh + "-"), k = (ch ? "*" : "") + n; if (dImgs[k]) return dImgs[k];
  const i = dImgs[k] = new Image(); if (ch) i.addEventListener("error", () => { if (!illusKO.has("*" + n)) { illusKO.add("*" + n); i.src = illusURL(n); } }); i.src = illusURL(n, ch); return i;
}
// un dessin officiel posé sur ses pieds ; o.nuit : part de silhouette, o.c : sa couleur, o.mid : tourne autour de son milieu
function dPose(g, n, X, Y, H, o = {}) {
  const im = dImg(n), a = o.a === undefined ? 1 : o.a; if (!im.complete || !im.naturalWidth || a <= 0 || H <= 0) return;
  const W = H * im.naturalWidth / im.naturalHeight, m = o.mid ? H / 2 : 0; g.save(); g.translate(X, Y - m); g.rotate(o.rot || 0); g.scale((o.dir || 1) * (o.sx || 1), o.sy || 1); g.globalAlpha = Math.min(1, a); if (!(o.nuit >= 1)) g.drawImage(im, -W / 2, -H + m, W, H);
  if (o.nuit > 0) { const c = o.c || "#1C1238", id = n + c; if (!dOmbres[id]) { const k = dOmbres[id] = document.createElement("canvas"); k.width = im.naturalWidth; k.height = im.naturalHeight; const q = k.getContext("2d"); q.drawImage(im, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = c; q.fillRect(0, 0, k.width, k.height); } g.globalAlpha = Math.min(1, a * o.nuit); g.drawImage(dOmbres[id], -W / 2, -H + m, W, H); }
  g.restore();
}

function decor(x, d) {
  const { t, w, h, S, foot, calm, q } = x, C = x.g, T = x.RT, D = RENC[x.e.species]; (d.im || []).forEach(dImg);
  x.zn = 1; if (t < d.la) x.py = h * 4;
  let m; for (const [a, s] of d.mots) if (t >= a) m = s; x.mot = calm && t < T.ind ? d.calme : t < T.vide || t >= T.car + .2 ? undefined : m || "";
  if (t < 1.8) return null;
  const B = q("B"), dpr = Math.min(2, devicePixelRatio || 1); x.reveal = "all"; x.sol = dMix("#130D29", D.ground, cK(t, d.sol || 7, (d.sol || 7) + 1.6)); q("N").style.opacity = cK(t, 1.9, 2.6);
  if (B.width !== Math.round(w * dpr) || B.height !== Math.round(h * dpr)) { B.width = Math.round(w * dpr); B.height = Math.round(h * dpr); }
  const g = B.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, w, h); g.lineCap = g.lineJoin = C.lineCap = C.lineJoin = "round";
  const F = h * (h < 420 ? .52 : h < 600 ? .6 : .7), U = Math.min(w, F * .95), px = v => w / 2 + v * U, V = X => (X - w / 2) / U;
  if (!calm && !d.doux) { const a = cK(t, d.la, d.la + .4); if (a > 0 && a < 1) { x.sy = 1 - .1 * Math.sin(a * Math.PI) * (1 - a) * 1.6; x.sx = 2 - x.sy; } }
  const s = { x, g, C, t, w, h, S, foot, F, U, px, V, calm, T, la: d.la, k: (a, b) => cInOut(cK(t, a, b)), l: (a, b) => cK(t, a, b), o: (a, b) => cOut(cK(t, a, b)), y: f => foot - F * f,
    ciel(...c) { const k = g.createLinearGradient(0, 0, 0, foot); c.forEach((v, i) => k.addColorStop(i / (c.length - 1), v)); g.globalAlpha = 1; g.fillStyle = k; g.fillRect(0, 0, w, h); },
    etoiles(n, a, bas = .6) { if (a <= 0) return; g.fillStyle = "#FFF3D0"; for (let i = 0; i < n; i++) { g.globalAlpha = a * (.35 + .5 * cH(i + 70)) * (calm ? 1 : .75 + .25 * Math.sin(t * 2 + i)); g.beginPath(); g.arc(w * cH(i), foot * bas * cH(i + 30), .8 + cH(i + 9) * 1.2, 0, 7); g.fill(); } g.globalAlpha = 1; },
    halo(c, X, Y, r, a, k = g) { if (a <= 0 || r <= 0) return; k.globalAlpha = Math.min(1, a); k.drawImage(cineGlow(c), X - r, Y - r, r * 2, r * 2); k.globalAlpha = 1; },
    lum(c, X, Y, r, a, k = g) { k.globalCompositeOperation = "lighter"; s.halo(c, X, Y, r, a, k); k.globalCompositeOperation = "source-over"; },
    astre(X, Y, r, c, halo, a = 1) { s.halo(halo, X, Y, r * 4.4, .7 * a); g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); g.globalAlpha = 1; },
    // un relief : y(X) donne sa crête
    mont(y, c1, c2, h1, h2, k = g, bas = foot + 40) { const f = k.createLinearGradient(0, foot - F * h1, 0, foot - F * h2); f.addColorStop(0, c1); f.addColorStop(1, c2); k.fillStyle = f; k.beginPath(); k.moveTo(-4, bas); for (let i = 0; i <= 70; i++) { const X = -4 + (w + 8) * i / 70; k.lineTo(X, y(X)); } k.lineTo(w + 4, bas); k.fill(); },
    trait(y, c, l, a = 1, k = g) { k.globalAlpha = a; k.strokeStyle = c; k.lineWidth = l; k.beginPath(); for (let i = 0; i <= 70; i++) { const X = -4 + (w + 8) * i / 70; k.lineTo(X, y(X)); } k.stroke(); k.globalAlpha = 1; },
    herbe(y, n, l, c, k = g, a = 1, trou) { k.strokeStyle = c; k.globalAlpha = a; k.lineWidth = Math.max(2, S * .008); k.beginPath(); for (let i = 0; i < n; i++) { const X = w * (i + cH(i)) / n, L = l * (.5 + .7 * cH(i + 11)) * (trou ? trou(X) : 1), b = (calm ? 0 : Math.sin(t * 1.8 + i) * .2) + (cH(i + 5) - .5) * .8; k.moveTo(X, y(X) + 4); k.quadraticCurveTo(X, y(X) - L * .6, X + b * L, y(X) - L); } k.stroke(); k.globalAlpha = 1; },
    // le sol où il se pose, face au joueur ; dy : combien il est encore sous l'écran
    sol(c1, c2, ch, dy = 0, e = .075) { const y = X => foot + dy - S * Math.max(-.12, e - .16 * V(X) * V(X)), k = g.createLinearGradient(0, foot + dy - S * .08, 0, foot + dy + 6); k.addColorStop(0, c1); k.addColorStop(1, c2); g.fillStyle = k; g.beginPath(); g.moveTo(-4, h); for (let i = 0; i <= 40; i++) { const X = -4 + (w + 8) * i / 40; g.lineTo(X, y(X)); } g.lineTo(w + 4, h); g.fill(); if (ch) s.herbe(y, Math.round(w / 9), S * .05, ch); return y; },
    pose: (p, X, Y, H, o) => dPose((o && o.k) || g, (o && o.sp) || x.e.species + "-1" + (p ? "-" + p : ""), X, Y, H, o),
    // la place exacte du grand dessin : le petit y arrive sans que l'on voie le passage de l'un à l'autre
    place(p) { const n = x.e.species + "-1", b = ILLUS[n + (p ? "-" + p : "")] || ILLUS[n], [X, Y] = x.P(b[0] + b[2] / 2, b[1] + b[3]); return [X, Y, b[3] / 120 * S]; },
    vers(p, X0, Y0, H0, a, o = {}) { if (t < a || t >= d.la) return false; const u = cK(t, a, d.la), f = o.lin ? u : cInOut(u), [X, Y, H] = s.place(p); s.pose(p, cLerp(X0, X, f), cLerp(Y0, Y, f) - Math.sin(u * Math.PI) * (o.arc === undefined ? .2 : o.arc) * S - (o.pas ? Math.abs(Math.sin(u * Math.PI * o.pas)) * S * .06 : 0), cLerp(H0, H, f), { ...o, rot: (o.rot || 0) * Math.sin(u * Math.PI) }); return true; },
    point: (X, Y, r, a, k = g) => oukiPoint(x, k, X, Y, r, a),
    // des riens qui passent : pétales, neige, cendre…
    vole(n, v, f) { if (calm) return; for (let i = 0; i < n; i++) { const l = (t * v * (.7 + .6 * cH(i)) + cH(i + 20)) % 1; const X = w * (cH(i + 3) * 1.1 - .05) + Math.sin(t * 1.3 + i * 2) * 12, face = t > 7 ? cK(Math.abs(V(X)), .3, .38) : 1; f(X, l, i, Math.min(1, l * 6) * (1 - cK(l, .75, 1)) * cK(t, 2, 2.8) * (l > .3 ? face : 1)); } }, // jamais devant son visage
    nuages: (y, r, v, c, seed) => oukiNuages(g, w, y, r, calm ? 5 : t * v, c, foot + 40, seed, null),
    ecrit(str, X, Y, r, c, a, rot = 0, k = g) { if (a <= 0) return; k.save(); k.globalAlpha = Math.min(1, a); k.translate(X, Y); k.rotate(rot); k.fillStyle = c; k.textAlign = "center"; k.textBaseline = "middle"; k.font = `800 ${r}px ${dPolice || (dPolice = getComputedStyle(document.body).fontFamily)}`; k.fillText(str, 0, 0); k.restore(); },
    // le méridien du globe se défait et devient autre chose : f(0→1) = le nouveau tracé
    fil(f, a = 2.9, b = 3.6) { if (t > b) return; const W = Math.min(w, h * .52, 470), R = W * .48, cy = foot - Math.min(w * .94, h * .48, 440) + W / 2, k = cInOut(cK(t, 1.8, 2.75)), al = (1 - cK(t, a, b)) * cK(t, 1.8, 1.95); for (const [l, o] of [[7, .18], [2.6, 1]]) { C.globalAlpha = al * o; C.strokeStyle = "#FFC24A"; C.lineWidth = l; C.beginPath(); for (let i = 0; i <= 60; i++) { const z = -Math.PI / 2 + Math.PI * i / 60, [X, Y] = f(i / 60); C.lineTo(cLerp(w / 2 + R * .924 * Math.cos(z), X, k), cLerp(cy + R * Math.sin(z), Y, k)); } C.stroke(); } C.globalAlpha = 1; }
  };
  return s;
}
// un arbre rond : tronc et deux masses de feuillage
function dArbre(g, X, Y, s, tr, c1, c2, n, nu) {
  g.lineCap = "round"; g.strokeStyle = tr; g.lineWidth = s * .1; g.beginPath(); g.moveTo(X, Y + s * .1); g.quadraticCurveTo(X + s * .08, Y - s * .3, X, Y - s * .7); g.moveTo(X + s * .03, Y - s * .35); g.lineTo(X + s * .27, Y - s * .62); g.moveTo(X + s * .03, Y - s * .45); g.lineTo(X - s * .24, Y - s * .7); g.stroke(); if (nu) return;
  for (const [c, k, dy] of [[c1, 1, 0], [c2, .72, .07]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + n, R = s * (.21 + .07 * cH(n * 9 + i)) * k, px = X + s * Math.cos(a) * .3 - s * dy * .6, py = Y - s * (.82 + dy + Math.sin(a) * .19); g.moveTo(px + R, py); g.arc(px, py, R, 0, 7); } g.fill(); }
}
const dTemps = { vide: 2, ind: 7.7, app: 9.7, car: 12, main: 15, nom: 16, fin: 16.8, pas: [5.1] };
