/* =================== RENCONTRE D'OUKI : DERRIÈRE LA MONTAGNE ===================
   Son chapitre 1 : « il veut juste voir ce qu'il y a derrière la montagne, puis derrière la suivante ». Pendant que le joueur avançait jour après jour,
   lui aussi avançait. Un seul plan, de la nuit à l'aube : le méridien du globe se déroule et devient une crête, une petite ombre la gravit, regarde
   au loin, plonge dans les nuages, reparaît plus près. Derrière la dernière montagne, il y a le joueur.
   Chaque bond laisse un point d'or : 21 bonds, ses 21 jours. Le chemin reste visible derrière lui jusqu'à la fin.
   Le décor est peint sur une toile à part (data-c="B", derrière les familiers) ; la dernière crête sur la toile du dessus. Placé après pV_rencontre2.js. */
RENC.singe = { sky: ["#FFF0CF", "#FFC08E", "#D9776E"], ground: "#5E2A33", amb: "", fond: true, say: ["", ""], pose: ["surprise", "malin"], gene: 10.2, de: [80, 66],
  rt: { vide: 2, ind: 7.7, app: 9.7, car: 12, main: 15, nom: 16, fin: 16.8, pas: [5.1] },
  don: (g, X, Y, s, f, a, x) => { const [ax, ay] = x.P(80, 66); for (let i = 1; i < 6; i++) { const k = i / 6; if (k < f) oukiPoint(x, g, cLerp(ax, x.mainXY[0], k), cLerp(ay, x.mainXY[1], k) - Math.sin(k * Math.PI) * x.S * .16, x.S * .012, a); } rPeche(g, X, Y, s * .42, f * 6.28, a); }, draw: rencOuki };

const oukiMix = (a, b, u) => { const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(cLerp(v, B[i], u))).join(",")})`; };
const oukiPic = (v, c, s) => Math.exp(-Math.pow(Math.abs((v - c) / s), 1.45));
// hauteur des crêtes au-dessus du sol, en part de la hauteur de scène ; v = 0 au milieu de l'écran
const oukiFond = v => .52 + .13 * oukiPic(v, .3, .12) + .1 * oukiPic(v, -.02, .1) + .1 * oukiPic(v, -.46, .1) + .01 * Math.sin(v * 31);
const oukiLoin = v => .4 + .21 * oukiPic(v, -.2, .15) + .1 * oukiPic(v, .3, .13) + .008 * Math.sin(v * 43) + .005 * Math.sin(v * 91);
const oukiMi = v => .2 + .2 * oukiPic(v, .17, .2) + .1 * oukiPic(v, -.36, .14) + .008 * Math.sin(v * 37 + 1) + .004 * Math.sin(v * 83);

const oukiIm = {};
function oukiImg(n) { if (!oukiIm[n]) { oukiIm[n] = new Image(); oukiIm[n].src = illusURL(n); } return oukiIm[n]; }
// un dessin officiel, posé sur ses pieds ; nuit = 1 : sa silhouette
const oukiOmbre = {};
function oukiPose(g, n, X, Y, H, o) {
  let im = oukiImg(n); if (!im.complete || !im.naturalWidth) im = oukiImg(n = "singe-1-joie"); if (!im.complete || !im.naturalWidth) return;
  const W = H * im.naturalWidth / im.naturalHeight; g.save(); g.translate(X, Y); g.rotate(o.rot || 0); g.scale((o.dir || 1) * (o.sx || 1), o.sy || 1); g.globalAlpha = 1; g.drawImage(im, -W / 2, -H, W, H);
  if (o.nuit > 0) { if (!oukiOmbre[n]) { const c = oukiOmbre[n] = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; const k = c.getContext("2d"); k.drawImage(im, 0, 0); k.globalCompositeOperation = "source-in"; k.fillStyle = "#1C1238"; k.fillRect(0, 0, c.width, c.height); } g.globalAlpha = o.nuit; g.drawImage(oukiOmbre[n], -W / 2, -H, W, H); }
  g.restore();
}
function oukiPoint(x, g, X, Y, r, a) { if (a <= 0) return; g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = Math.min(1, a) * .75; g.drawImage(cineGlow("255,205,110"), X - r * 4.5, Y - r * 4.5, r * 9, r * 9); g.restore(); g.globalAlpha = Math.min(1, a); g.fillStyle = "#FFE9A8"; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); }
// une mer de nuages : bosses rondes et volutes, comme le nuage qu'il chevauchera un jour
function oukiNuages(g, w, y, r, t, c, bas, seed, trou) {
  const pas = r * 1.25, d = (t * r * .05) % pas, k0 = Math.floor(t * r * .05 / pas); g.beginPath(); const L = [];
  for (let i = -2; i < w / pas + 2; i++) { const s = cH(i - k0 + 500 + seed), X = i * pas + d, R = r * (.62 + s * .55), Y = y + r * (.35 - s * .3) + (trou ? trou(X) : 0); L.push([X, Y, R, s]); g.moveTo(X + R, Y); g.arc(X, Y, R, 0, 7); }
  const f = g.createLinearGradient(0, y - r * .8, 0, y + r * 2.2); f.addColorStop(0, c[0]); f.addColorStop(1, c[1]); g.globalAlpha = 1; g.fillStyle = f; g.fill(); g.fillRect(0, y + r * .35, w, bas - y);
  g.strokeStyle = c[2]; g.lineWidth = Math.max(1.4, r * .045); g.lineCap = "round"; g.globalAlpha = .75; for (const [X, Y, R, s] of L) if (s > .35) { g.beginPath(); for (let j = 0; j <= 16; j++) { const a = 3.5 + j * .36, q = R * (.74 - j * .036); g.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } g.stroke(); } g.globalAlpha = 1;
}
// un pêcher en fleur
function oukiArbre(g, X, Y, s, n, u) {
  g.lineCap = "round"; g.strokeStyle = oukiMix("#160F30", "#6B3A3E", u); g.lineWidth = s * .09; g.beginPath(); g.moveTo(X, Y + s * .1); g.quadraticCurveTo(X + s * .12, Y - s * .3, X - s * .02, Y - s * .6); g.moveTo(X + s * .05, Y - s * .32); g.lineTo(X + s * .28, Y - s * .55); g.stroke();
  for (const [c, k, dx, dy] of [[oukiMix("#2A1D52", "#D9788E", u), 1, 0, 0], [oukiMix("#35265F", "#F6B3BE", u), .74, -.05, -.07]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + n, R = s * (.2 + .07 * cH(n * 9 + i)) * k, px = X + s * (.08 + dx + Math.cos(a) * .27), py = Y - s * (.76 - dy + Math.sin(a) * .17); g.moveTo(px + R, py); g.arc(px, py, R, 0, 7); } g.fill(); }
}

function rencOuki(x) {
  const { t, w, h, S, foot, calm, q } = x, C = x.g, B = q("B"), dpr = Math.min(2, devicePixelRatio || 1), T = x.RT;
  [ "singe-1", "singe-1-joie", "singe-1-malin" ].forEach(oukiImg); x.zn = 1; x.mainXY = x.e.main || x.P(60, 94);
  x.mot = calm && t < T.ind ? "Il a franchi toutes ses montagnes." : t < T.vide ? undefined : t < 3.5 ? "Lui aussi, il avançait." : t < 5.1 ? "Voir derrière la montagne…" : t < 6.95 ? "… puis derrière la suivante." : t < 8.15 ? "Et derrière la dernière ?" : t < 9.9 ? "Toi." : t < 10.2 ? "" : t < T.car + .2 ? "La prochaine, on y va ensemble ?" : undefined;
  if (t < 1.8) return;
  x.reveal = "all"; if (t < 8) x.sol = "#130D29"; q("N").style.opacity = cK(t, 1.9, 2.7);
  // ---------- le décor : tout est accroché au sol, l'aube monte pendant qu'il avance
  if (B.width !== Math.round(w * dpr) || B.height !== Math.round(h * dpr)) { B.width = Math.round(w * dpr); B.height = Math.round(h * dpr); }
  const g = B.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, w, h);
  const F = h * Math.min(.7, h < 420 ? .52 : h < 600 ? .6 : .7), U = Math.min(w, F * .95), u = cInOut(cK(t, 2.6, 9.2)), dv = cInOut(cK(t, 2, 9.6)), px = v => w / 2 + v * U, V = X => (X - w / 2) / U;
  const crete = (f, k) => v => foot - f(v) * F + (1 - dv) * F * k, yF = crete(oukiFond, .02), yL = crete(oukiLoin, .05), yM = crete(oukiMi, .1); // la caméra s'élève doucement
  const ciel = g.createLinearGradient(0, 0, 0, foot); ciel.addColorStop(0, oukiMix("#120C2C", "#D9776E", u)); ciel.addColorStop(.42, oukiMix("#2A1F5C", "#FFB58A", u)); ciel.addColorStop(.75, oukiMix("#5A3F86", "#FFE9C4", u)); g.fillStyle = ciel; g.fillRect(0, 0, w, h);
  if (u < .7) { g.fillStyle = "#FFF3D0"; for (let i = 0; i < 46; i++) { g.globalAlpha = (1 - u / .7) * (.35 + .5 * cH(i + 70)) * (calm ? 1 : .75 + .25 * Math.sin(t * 2 + i)); g.beginPath(); g.arc(w * cH(i), foot * .55 * cH(i + 30), .8 + cH(i + 9) * 1.2, 0, 7); g.fill(); } }
  { const X = px(.06), Y = foot - F * cLerp(.42, .74, u), r = U * .15; g.globalAlpha = 1; g.globalAlpha = .3 + .5 * u; g.drawImage(cineGlow("255,226,176"), X - r * 4.6, Y - r * 4.6, r * 9.2, r * 9.2); g.globalAlpha = 1; g.fillStyle = oukiMix("#FF9E6E", "#FFF6DA", u); g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); } // le soleil se lève derrière ses montagnes
  const mont = (y, hi, lo, bas) => { const d = g.createLinearGradient(0, foot - F * bas[0], 0, foot - F * bas[1]); d.addColorStop(0, hi); d.addColorStop(1, lo); g.globalAlpha = 1; g.fillStyle = d; g.beginPath(); g.moveTo(-4, foot + 9); for (let i = 0; i <= 90; i++) { const X = -4 + (w + 8) * i / 90; g.lineTo(X, y(V(X))); } g.lineTo(w + 4, foot + 9); g.fill(); };
  // versants à l'ombre : un pli part de chaque sommet
  const plis = (y, L, c, l) => { g.fillStyle = c; g.globalAlpha = .5; for (const [v, e, d] of L) { g.beginPath(); g.moveTo(px(v), y(v)); for (let i = 1; i <= 8; i++) g.lineTo(px(v + e * i / 8), y(v + e * i / 8)); g.lineTo(px(v + e * .55), y(v) + F * d); g.quadraticCurveTo(px(v + e * .1), y(v) + F * d * .6, px(v + e * .16), y(v) + F * d * .32); g.closePath(); g.fill(); } g.globalAlpha = 1; };
  mont(yF, oukiMix("#352A68", "#F0A59A", u), oukiMix("#4A3878", "#FFDDBC", u), [.64, .34]);
  mont(yL, oukiMix("#241A50", "#C76F7E", u), oukiMix("#43326F", "#F6BFA8", u), [.6, .26]); plis(yL, [[-.2, .22, .2], [.3, .2, .13]], oukiMix("#1B1340", "#9E4F6B", u));
  for (const [v, s, n] of [[-.43, .05, 1], [-.02, .05, 2], [.08, .038, 3], [.42, .05, 4]]) oukiArbre(g, px(v), yL(v), U * s, n, u);

  // ---------- lui : bond après bond, un point d'or par bond
  const saut = (y, a, b, v0, v1, n) => { const p = cK(t, a, b), k = p * n, f = p >= 1 ? 0 : k % 1, v = cLerp(v0, v1, p); return { X: px(v), Y: y(v) - Math.sin(f * Math.PI) * U * .05, f, n: Math.floor(k), p, v }; }, nuit = 1 - .9 * cK(u, .1, .62);
  const traces = (y, v0, v1, n, fait, r) => { for (let i = 0; i <= n; i++) if (i <= fait) { const v = cLerp(v0, v1, i / n); oukiPoint(x, g, px(v), y(v) + 1, r, 1 - .35 * u); } };
  // le bond dans les nuages : une cloche, puis il disparaît dedans
  const plonge = (y, a, b, v0, v1, bas) => { const p = cK(t, a, b), Y0 = y(v0), Y1 = foot - F * bas; return [px(cLerp(v0, v1, p)), Y0 + (Y1 - Y0) * p * p - Math.sin(p * Math.PI) * U * .13, p]; };
  { const H = U * .19, m = saut(yL, 2.6, 3.8, -.6, -.2, 9); traces(yL, -.6, -.2, 9, m.n, U * .0075);
    if (t < 4.55) { const vu = m.p >= 1; oukiPose(g, vu ? "singe-1-malin" : "singe-1-joie", m.X, m.Y + 2, H, { nuit, rot: vu ? 0 : (m.f - .5) * .22, sy: vu ? 1 + .1 * Math.exp(-(t - 3.8) * 7) * Math.cos((t - 3.8) * 22) : 1 }); }
    else if (t < 5.05) { const [X, Y, p] = plonge(yL, 4.55, 5.05, -.2, .02, .2); oukiPose(g, "singe-1-joie", X, Y, H, { nuit, rot: -.2 + p * .55 }); } }
  const cl = [oukiMix("#6A5599", "#FFF8EA", u), oukiMix("#43326F", "#FFD9BE", u), oukiMix("#8A76B8", "#E9A596", u)], creux = (a, v) => X => { const p = t - a; return p < 0 || calm ? 0 : Math.exp(-Math.pow((X - px(v)) / (U * .12), 2)) * Math.sin(p * 9) * Math.exp(-p * 4) * U * .06; };
  oukiNuages(g, w, foot - F * .33 + (1 - dv) * F * .07, U * .085, t, cl, foot, 0, creux(4.98, .02));
  mont(yM, oukiMix("#1C143E", "#9A4A5C", u), oukiMix("#2F2358", "#D98A80", u), [.4, .06]); plis(yM, [[.17, .26, .2], [-.36, .16, .12]], oukiMix("#140E30", "#74344C", u));
  for (const [v, s, n] of [[-.46, .11, 5], [-.2, .085, 6], [-.08, .07, 7], [.47, .1, 8]]) oukiArbre(g, px(v), yM(v), U * s, n, u);
  { const H = U * .28, m = saut(yM, 5.15, 6.2, .66, .17, 11); traces(yM, .66, .17, 11, m.n, U * .011);
    if (t > 5.15 && t < 6.9) { const vu = m.p >= 1; oukiPose(g, vu ? "singe-1" : "singe-1-joie", m.X, m.Y + 3, H, { nuit, dir: -1, rot: vu ? 0 : -(m.f - .5) * .22, sy: vu ? 1 + (calm ? 0 : .08 * Math.exp(-(t - 6.2) * 6) * Math.cos((t - 6.2) * 20) + .012 * Math.sin(t * 13)) : 1 }); } // il croque sa pêche, juste une seconde
    else if (t >= 6.9 && t < 7.4) { const [X, Y, p] = plonge(yM, 6.9, 7.4, .17, .02, -.08); oukiPose(g, "singe-1-joie", X, Y, H * (1 + p * .25), { nuit, dir: -1, rot: .2 - p * .5 }); } }
  oukiNuages(g, w, foot - F * .13 + (1 - dv) * F * .1, U * .12, t * 1.4, cl, foot + 9, 40, creux(7.3, .02));

  // le sommet où il se pose, éclairé par l'aube ; caché jusque-là par la dernière crête
  if (t > 8.9) { const y = X => foot - S * (.075 - .16 * V(X) * V(X)), d = g.createLinearGradient(0, foot - S * .08, 0, foot + 6); d.addColorStop(0, "#A9525F"); d.addColorStop(1, "#7A3743"); g.fillStyle = d; g.beginPath(); g.moveTo(-4, foot + 40); for (let i = 0; i <= 40; i++) g.lineTo(-4 + (w + 8) * i / 40, y(-4 + (w + 8) * i / 40)); g.lineTo(w + 4, foot + 40); g.fill();
    g.strokeStyle = "#A9525F"; g.lineWidth = 3; g.lineCap = "round"; for (let i = 0; i < 44; i++) { const X = w * (i + cH(i)) / 44, l = S * (.02 + .035 * cH(i + 11)), b = (calm ? 0 : Math.sin(t * 1.8 + i) * .2) + (cH(i + 5) - .5) * .8; g.beginPath(); g.moveTo(X, y(X) + 3); g.quadraticCurveTo(X, y(X) - l * .6, X + b * l, y(X) - l); g.stroke(); } }

  // ---------- le méridien du globe se déroule et devient la première crête
  if (t < 3.6) { const W = Math.min(w, h * .52, 470), R = W * .48, cy = foot - Math.min(w * .94, h * .48, 440) + W / 2, k = cInOut(cK(t, 1.8, 2.75)), a = 1 - cK(t, 2.9, 3.6); C.lineCap = C.lineJoin = "round"; for (const [l, al] of [[7, .18], [2.6, 1]]) { C.globalAlpha = a * al * cK(t, 1.8, 1.95); C.strokeStyle = "#FFC24A"; C.lineWidth = l; C.beginPath(); for (let i = 0; i <= 60; i++) { const f = -Math.PI / 2 + Math.PI * i / 60, X = -4 + (w + 8) * i / 60; C.lineTo(cLerp(w / 2 + R * .924 * Math.cos(f), X, k), cLerp(cy + R * Math.sin(f), yL(V(X)), k)); } C.stroke(); } }

  // ---------- la dernière montagne : elle le cache, il se hisse, te voit, et saute par-dessus
  const tombe = cInOut(cK(t, 9, 9.75)), nH = S * .33 * cOut(cK(t, 2, 3)) * (1 - tombe), yN = X => { const v = V(X); return foot + 3 - nH * (.86 + .16 * Math.cos(v * 3.4) + .025 * Math.sin(v * 21)) + 9 * Math.pow(v * 2, 2) * tombe; };
  if (tombe < 1) { C.globalAlpha = cK(t, 1.9, 2.7); C.fillStyle = oukiMix("#130D29", "#5E2A33", cK(u, .15, 1)); C.beginPath(); C.moveTo(-4, h + 4); for (let i = 0; i <= 60; i++) { const X = -4 + (w + 8) * i / 60; C.lineTo(X, yN(X)); } C.lineTo(w + 4, h + 4); C.fill();
    C.strokeStyle = oukiMix("#6A5599", "#FFC79A", u); C.lineWidth = 3; C.globalAlpha *= .8 * (1 - tombe); C.beginPath(); for (let i = 0; i <= 60; i++) { const X = -4 + (w + 8) * i / 60; C.lineTo(X, yN(X)); } C.stroke();
    // l'herbe de la crête, qui frémit quand il arrive derrière
    const fr2 = calm ? 0 : Math.sin(t * 38) * Math.sin(cK(t, 7.4, 8) * Math.PI) * .5; C.strokeStyle = C.fillStyle; C.globalAlpha = cK(t, 1.9, 2.7) * (1 - tombe); C.lineWidth = 3.4; for (let i = 0; i < 40; i++) { const X = w * (i + cH(i)) / 40, l = S * (.03 + .04 * cH(i + 11)) * (1 - .8 * cK(t, 7.7, 8) * Math.exp(-Math.pow((X - w / 2) / (S * .24), 4))), b = Math.sin(t * 1.8 + i) * .2 + (cH(i + 5) - .5) * .8 + fr2 * Math.exp(-Math.pow(V(X) / .16, 2)); C.beginPath(); C.moveTo(X, yN(X) + 4); C.quadraticCurveTo(X, yN(X) - l * .6, X + b * l, yN(X) - l); C.stroke(); } }
  if (t < T.app + .2) { const m = cOut(cK(t, 7.75, 8.15)), s = calm ? 1 : cK(t, 8.95, 9.65); x.py = s <= 0 ? S * cLerp(.62, .015, m) : S * (.015 * (1 - s) - .3 * Math.sin(s * Math.PI)); x.ech = cLerp(.9, 1, s);
    if (t < 7.7) x.py = h; if (s > 0 && s < 1) { x.sy = 1 + .07 * Math.sin(s * Math.PI); x.sx = 2 - x.sy; } const a = cK(t, 9.65, 10.05); if (a > 0 && a < 1 && !calm) { x.sy = 1 - .1 * Math.sin(a * Math.PI) * (1 - a); x.sx = 2 - x.sy; } }
  if (t > 10.15) rSaut(x, 10.2, .32, .05);

  // ---------- une branche de pêcher au premier plan, et ses pétales
  const br = cOut(cK(t, 2.3, 3.6)), bx = -U * .3 * (1 - br), bal = calm ? 0 : Math.sin(t * 1.1) * .02; C.save(); C.translate(bx, 0); C.rotate(bal); C.globalAlpha = br; C.lineCap = "round"; C.strokeStyle = oukiMix("#0D0820", "#5A2E34", u);
  for (const [l, p] of [[U * .028, [-9, U * .1, U * .14, U * .07, U * .34, U * .15]], [U * .014, [U * .15, U * .1, U * .24, U * .2, U * .22, U * .27]], [U * .012, [U * .26, U * .12, U * .34, U * .08, U * .4, U * .07]]]) { C.lineWidth = l; C.beginPath(); C.moveTo(p[0], p[1]); C.quadraticCurveTo(p[2], p[3], p[4], p[5]); C.stroke(); }
  [[.04, .07, .04], [.12, .11, .034], [.19, .06, .04], [.23, .2, .032], [.22, .28, .038], [.29, .1, .034], [.35, .155, .042], [.4, .07, .032]].forEach(([a, b, r], i) => { rFleur(C, U * a, U * b, U * r, i, br, oukiMix(i % 2 ? "#5B3F80" : "#74559A", i % 2 ? "#F59DB5" : "#FBC7D4", cK(u, 0, .7))); }); C.restore(); // la nuit, elle reste sombre
  if (!calm) for (let i = 0; i < 16; i++) { const l = (t * (.1 + .05 * cH(i)) + cH(i + 20)) % 1, X = w * (cH(i + 3) * 1.1 - .15) + l * U * .5 + Math.sin(t * 1.3 + i * 2) * 12, Y = foot * (l * 1.02); rPetale(C, X, Y, U * (.008 + .009 * cH(i + 6)), t * 1.6 + i, br * Math.min(1, l * 6) * (1 - cK(l, .5, .72)) * (.45 + .5 * u), i % 3 ? "#F7AFC3" : "#FFF"); }
  const e2 = cK(t, 9.6, 10.6); if (e2 > 0 && e2 < 1 && !calm) for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, d = cOut(e2) * S * (.2 + .4 * cH(i)); rPetale(C, w / 2 + s * d, foot - Math.sin(e2 * Math.PI) * S * (.06 + .22 * cH(i + 7)), S * .02, e2 * 7 + i, 1 - e2, i % 3 ? "#F7AFC3" : "#FFF"); }
}
