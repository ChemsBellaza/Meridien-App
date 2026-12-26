/* =================== RENCONTRES, 1 : Pandoux, Ombrigre, Brisaiglon, Plumet, Lueurette, Dunette ===================
   Chaque récit part du chapitre 1 du familier. Outils : pV_decor.js. */

/* ---------- Pandoux : il s'entraîne comme le joueur, trois jours ; deux fois le bambou gagne, et il se relève ---------- */
function dTige(g, X0, Y0, X1, Y1, plie, l, c1, c2, n = 7) { // une tige souple, du pied à la pointe
  const cx = X0, cy = cLerp(Y0, Y1, .55), P = i => { const u = i / 24; return [(1 - u) * (1 - u) * X0 + 2 * u * (1 - u) * (cx + plie * .3) + u * u * (X1 + plie), (1 - u) * (1 - u) * Y0 + 2 * u * (1 - u) * cy + u * u * (Y1 + Math.abs(plie) * .32)]; };
  g.lineCap = "butt"; for (const [c, k, d] of [[c2, 1, 0], [c1, .62, -.12]]) { g.strokeStyle = c; g.lineWidth = l * k; g.beginPath(); for (let i = 0; i <= 24; i++) { const [X, Y] = P(i); g.lineTo(X + d * l, Y); } g.stroke(); }
  g.strokeStyle = c2; g.lineWidth = Math.max(1.5, l * .16); for (let j = 1; j < n; j++) { const [X, Y] = P(j * 24 / n), [A, B] = P(j * 24 / n + .5), r = Math.atan2(B - Y, A - X) + Math.PI / 2; g.beginPath(); g.moveTo(X - Math.cos(r) * l * .62, Y - Math.sin(r) * l * .62); g.lineTo(X + Math.cos(r) * l * .62, Y + Math.sin(r) * l * .62); g.stroke(); }
  g.lineCap = "round"; return P;
}
function dFeuillage(g, P, l, c, vent, de = 12) { for (let j = de; j <= 24; j += 3) { const [X, Y] = P(j); for (const s of [-1, 1]) for (const k of [0, 1]) { g.save(); g.translate(X, Y); g.rotate(s * (1.75 + k * .5) + vent); g.fillStyle = c[(j + k) % c.length]; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .22, -l * .5, 0, -l * (1.1 - k * .2)); g.quadraticCurveTo(-l * .2, -l * .5, 0, 0); g.fill(); g.restore(); } } }
RENC.panda = { sky: ["#F4F3CF", "#A9CC86", "#4F8560"], ground: "#24493A", amb: "", fond: true, rt: dTemps, say: ["", ""], pose: ["", "malin"], gene: 10.2, de: [84, 60],
  don: (g, X, Y, s, f, a) => rencBambou(g, X, Y, s, s * .28, -.7 + f * 5.6, 1, a),
  draw: x => { const s = decor(x, { la: 9.5, im: ["panda-1", "panda-1-malin", "panda-1-joie", "panda-1-surprise", "panda-1-boude"], calme: "Il tombe, et il se relève.",
    mots: [[2, "Lui aussi, il s’entraîne."], [3, "Premier jour. Le bambou gagne."], [4.45, "Deuxième jour. Encore le bambou."], [6.15, "Troisième jour. Il respire."], [7.9, "Et cette fois, le bambou s’incline."], [10.2, "Tu tombes bien. Moi, je tombe souvent."]] }); if (!s) return;
    const { g, C, t, w, h, S, foot, F, U, px, k, l, calm } = s, L = 1 - .82 * dBosse(t, 4.32, .26) - .82 * dBosse(t, 5.98, .28), M = (a, b) => dMix(a, b, L * cLerp(.72, 1, k(5.9, 9)));
    s.ciel(M("#101F33", "#8FC0A0"), M("#1A3344", "#D8E8AE"), M("#2A4A50", "#FFF6CF")); s.etoiles(30, (1 - L) * .9, .5);
    { const p = t < 4.32 ? cK(t, 1.8, 4.32) : t < 5.98 ? cK(t, 4.32, 5.98) : .72 * cK(t, 5.98, 9.4), X = px(-.5 + p), Y = foot - F * (.5 + .34 * Math.sin(p * Math.PI)); s.astre(X, Y, U * .075, M("#D9A06A", "#FFF9DC"), "255,240,190", L); } // trois matins
    for (let i = 0; i < 13; i++) { const X = w * (i + cH(i + 3) * .8) / 13, c = M("#1E3A44", "#B7D29B"); dTige(g, X, foot, X + (cH(i) - .5) * 30, -20, 0, U * .018, c, M("#1A3340", "#9CC088")); }
    s.halo("240,248,214", w / 2, s.y(.16), w * .8, .55 * L);
    for (const [v, r] of [[-.47, .05], [-.36, .034], [.4, .038], [.49, .055]]) { const P = dTige(g, px(v), foot, px(v) + U * .02, -30, calm ? 0 : Math.sin(t * .9 + v * 9) * U * .02, U * r, M("#2C5A4E", "#8FBF69"), M("#1D4240", "#5C9450"), 6); dFeuillage(g, P, U * .12, [M("#234C48", "#6FA857"), M("#2D5C50", "#8CC066")], calm ? 0 : Math.sin(t * 1.4 + v) * .06, 9); }
    const sol = X => foot - F * (.1 + .02 * Math.cos(s.V(X) * 5)), Y0 = foot - F * .085; s.mont(sol, M("#1F443F", "#86B466"), M("#1A3A38", "#4F8560"), .12, 0); s.herbe(sol, 46, U * .035, M("#1F443F", "#6DA25A"));
    // le bambou d'entraînement : il plie, et il rend le coup
    const c1 = 3.42, c2 = 5.02, H = U * .4, res = (a, v) => t < a ? 0 : v * Math.exp(-(t - a) * 3.4) * Math.cos((t - a) * 17), plie = calm ? 0 : res(c1, U * .2) * cK(t, c1, c1 + .06) - res(c2, U * .24) * cK(t, c2, c2 + .06) - U * .32 * k(7.7, 9.2), bx = px(.13);
    s.fil(i => [bx, cLerp(-20, Y0, i)]); const P = dTige(g, bx, Y0 + 6, bx, foot - F * .82, plie, U * .055, M("#4C8A5C", "#A7D272"), M("#2C5A44", "#5A9A48"), 8); dFeuillage(g, P, U * .13, [M("#2F6650", "#79BC58"), M("#3A7556", "#5FA64E")], calm ? 0 : Math.sin(t * 2) * .05 - plie / U * .8, 15);
    const plouf = (a, X) => { const u = cK(t, a, a + .5); if (u > 0 && u < 1 && !calm) for (let i = 0; i < 10; i++) { const c = i % 2 ? 1 : -1; g.globalAlpha = (1 - u) * .8; g.fillStyle = M("#5E8A78", "#F2F0CC"); g.beginPath(); g.arc(X + c * U * (.08 + cOut(u) * (.06 + cH(i) * .14)), Y0 - cH(i + 3) * U * .06 * u, U * (.014 + cH(i + 6) * .02) * (1 - u * .4), 0, 7); g.fill(); } g.globalAlpha = 1; };
    if (calm && t < 7.7) s.pose("", px(-.16), Y0, H * 1.1);
    else if (t < 3) s.pose("malin", px(-.27), Y0, H, { sy: 1 + Math.sin(t * 5) * .012, a: s.l(2, 2.4) });
    else if (t < c1) { const u = s.l(3, c1); s.pose("joie", px(cLerp(-.27, .02, u)), Y0 - Math.sin(u * Math.PI * .72) * U * .2, H, { rot: u * .25 }); }
    else if (t < 3.86) { const u = s.l(c1, 3.86); s.pose("surprise", px(cLerp(.0, -.26, cOut(u))), Y0 - U * .15 * (1 - u * u), H, { rot: -.75 * Math.sin(u * 3.1) - .1, mid: true }); }
    else if (t < 4.5) { s.pose("surprise", px(-.26), Y0, H, { sy: 1 - .16 * Math.exp(-(t - 3.86) * 7) * Math.cos((t - 3.86) * 24) }); }
    else if (t < 4.62) s.pose("malin", px(-.27), Y0, H);
    else if (t < c2) { const u = s.l(4.62, c2); s.pose("joie", px(cLerp(-.27, .3, u)), Y0 - Math.sin(u * Math.PI) * U * .38, H, { rot: u * 1.2 - .2, mid: true }); } // plus haut… et le bambou revient par derrière
    else if (t < 5.45) { const u = s.l(c2, 5.45); s.pose("surprise", px(cLerp(.3, -.3, u)), Y0 - Math.sin(u * Math.PI) * U * .17, H, { rot: -u * 6.28, mid: true }); }
    else if (t < 6.02) s.pose("boude", px(-.3), Y0, H, { sy: 1 - .16 * Math.exp(-(t - 5.45) * 7) * Math.cos((t - 5.45) * 24) });
    else if (t < 7.75) { const b = Math.sin((t - 6.1) * 3.6); s.pose("", px(cLerp(-.3, -.16, s.k(6.02, 6.5))), Y0, H * 1.1, { sy: 1 + b * .022, sx: 1 - b * .012 }); }
    plouf(3.84, px(-.26)); plouf(5.43, px(-.3));
    if (t > 6.2 && t < 8.2 && !calm) for (let i = 0; i < 3; i++) { const u = (s.l(6.3, 8.1) * 1.8 - i * .4); if (u > 0 && u < 1) { g.globalAlpha = (1 - u) * .7; g.strokeStyle = "#FFFBE0"; g.lineWidth = 3; g.beginPath(); g.ellipse(px(-.16), Y0 - 4, U * (.12 + u * .5), U * (.03 + u * .1), 0, 0, 7); g.stroke(); } } g.globalAlpha = 1; // un souffle, et tout se calme
    if (t > 8.1) s.sol(dMix("#5F9A5C", "#7DB365", k(8, 9.5)), "#2F6048", "#5E9A55", (1 - k(8.1, 9.2)) * S * .3);
    s.vers("", px(-.16), Y0, H * 1.1, 7.75, { arc: .08 });
    s.vole(14, .16, (X, p, i, a) => cineFeuille(C, X, foot * p, U * (.014 + .012 * cH(i)), t * 1.6 + i, i, a * L, false));
    // au premier plan, le bambou se penche au-dessus de lui
    const e = k(8.3, 9.7); if (e > 0) { const Q = dTige(C, w + U * .02, foot + 5, w - U * .05, -U * .05, -U * .3 * e, U * .07, "#A7D272", "#4E8A44", 7); C.globalAlpha = 1; dFeuillage(C, Q, U * .16, ["#79BC58", "#5FA64E", "#94CB66"], calm ? 0 : Math.sin(t * 1.5) * .06, 12); }
  } };

/* ---------- Ombrigre : une ombre immense que tout le monde craint ; la lumière du joueur approche, et l'ombre rétrécit jusqu'à son propriétaire ---------- */
RENC.tigre = { sky: ["#B7A6F2", "#6A55B8", "#2C2063"], ground: "#1F1547", amb: "", fond: true, rt: dTemps, say: ["", ""], pose: ["surprise", "malin"], gene: 10.2, de: [60, 104], don: (g, X, Y, s, f, a, x) => oukiPoint(x, g, X, Y, s * .12, a),
  draw: x => { const s = decor(x, { la: 9, im: ["tigre-1", "tigre-1-surprise", "tigre-1-dodo"], calme: "Une ombre immense. Et si on éclairait ?",
    mots: [[2, "Une ombre passe."], [3.3, "Immense. Toujours devant les autres."], [4.9, "On dit qu’elle n’a peur de rien."], [6.4, "Et si on éclairait ?"], [8.3, "Il avait surtout peur d’être deuxième."], [10.2, "Pour l’ombre… tu ne diras rien ?"]] }); if (!s) return;
    const { g, C, t, w, h, S, foot, F, U, px, k, l, calm } = s, L = k(6.4, 9), M = (a, b) => dMix(a, b, L);
    s.ciel(M("#0E0A26", "#3A2C82"), M("#1D1548", "#6A55B8"), M("#3A2C78", "#CDB4F2")); s.etoiles(50, 1 - L * .5, .5);
    const mx = px(-.27), my = foot - F * .84, mr = U * .1; s.halo("214,196,255", mx, my, mr * 4.4, .7); g.fillStyle = "#F4ECC8"; g.beginPath(); g.arc(mx, my, mr, .72, 5.2); g.quadraticCurveTo(mx - mr * .55, my - mr * .1, mx + Math.cos(.72) * mr, my + Math.sin(.72) * mr); g.fill();
    s.fil(i => { const a = -Math.PI / 2 - i * 6.28; return [mx + Math.cos(a) * mr, my + Math.sin(a) * mr]; });
    // un village endormi, sur la falaise
    const crete = X => s.y(.6 + .1 * Math.sin(s.V(X) * 4 + 1) + .05 * oukiPic(s.V(X), .32, .12)), mur = X => s.y(.17 + .03 * Math.sin(s.V(X) * 7)); s.mont(crete, M("#2C2063", "#8A74D0"), M("#241A52", "#6A55B8"), .7, .1);
    const MAIS = [[-.4, .47], [-.3, .5], [-.2, .46], [-.08, .5], [.04, .47], [.17, .5], [.29, .47], [.41, .51]], pas = calm ? .5 : l(2.3, 6.3), ox = px(cLerp(-.95, .0, 1 - Math.pow(1 - pas, 1.6)));
    MAIS.forEach(([v, y], i) => { const X = px(v), Y = s.y(y), z = U * .062, peur = calm ? 1 : cK(ox, X - U * .5, X - U * .36), on = Math.max(1 - peur, k(8.2 + i * .1, 8.6 + i * .1)); g.fillStyle = M("#1B1242", "#4E3DA0"); g.beginPath(); g.moveTo(X - z * .7, Y); g.lineTo(X - z * .7, Y - z * .7); g.lineTo(X - z * .95, Y - z * .7); g.quadraticCurveTo(X, Y - z * 1.1, X, Y - z * 1.45); g.quadraticCurveTo(X, Y - z * 1.1, X + z * .95, Y - z * .7); g.lineTo(X + z * .7, Y - z * .7); g.lineTo(X + z * .7, Y); g.fill(); g.fillStyle = dMix("#120B30", "#FFD67A", on); g.fillRect(X - z * .26, Y - z * .52, z * .52, z * .34); s.lum("255,200,110", X, Y - z * .35, z * 1.3, .5 * on); }); // les fenêtres s'éteignent sur son passage
    // l'ombre : son propre dessin, projeté sur la falaise ; elle rétrécit quand la lumière avance
    const ret = k(6.9, 8.4), dep = calm ? 0 : Math.sin(t * 5.2) * U * .008 * (1 - ret), H0 = U * 1.12 * (1 + .03 * Math.sin(t * 1.7)), [fx, fy, fH] = s.place("surprise");
    if (t < 8.4) { const tr = k(6.35, 6.7) * (1 - ret) * (calm ? 0 : Math.sin(t * 50) * 3); s.pose("", cLerp(ox, fx, ret) + tr, cLerp(s.y(.13), fy, ret) + dep, cLerp(H0, fH * .96, ret), { nuit: 1, c: "#0C0722", a: .9 }); }
    s.mont(mur, M("#1A1140", "#5A469E"), M("#150D36", "#33256E"), .2, 0); s.herbe(mur, 40, U * .035, M("#1A1140", "#5A469E"));
    // la lumière : les boussoles gagnées, une à une
    const lx = w / 2, ly = foot - S * .02, n = 34; for (let i = 0; i < n; i++) { const a = 6.35 + i * .032, u = cInOut(cK(t, a, a + .75)), v = cK(t, a, a + .1); if (v <= 0 || u >= 1 || calm) continue; s.point(cLerp(w * cH(i + 5), lx, u) + Math.sin(u * 6 + i) * 24 * (1 - u), cLerp(h + 20, ly - S * .3, u) - Math.sin(u * Math.PI) * F * .3 * cH(i), U * .009, v, C); }
    if (t > 6.6) s.halo("255,226,150", lx, ly - S * .34, S * (.2 + 1.15 * L), .85 * Math.min(1, L * 3));
    s.sol(M("#1A1140", "#6E58B8"), M("#130D29", "#33256E"), M("#1A1140", "#5A469E"));
    if (t > 8 && t < 9) { x.py = 0; const a = k(8, 8.6); s.pose("surprise", fx, fy, fH, { nuit: 1 - a, c: "#0C0722" }); x.py = h * 4; }
    if (t > 8.4 && !calm) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + t * .4, r = S * (.52 + .05 * Math.sin(t * 2 + i)); s.point(lx + Math.cos(a) * r, foot - S * .48 + Math.sin(a) * r * .8, U * .0065, k(8.4, 9) * .8, g); }
    if (t > 10.15) rSaut(x, 10.2, .3, .04);
  } };

/* ---------- Brisaiglon : il traverse le ciel avec un message ; il va trop vite, le vent emporte tout, sauf une lettre ---------- */
function dIle(g, X, Y, s, c, n) { g.fillStyle = c[1]; g.beginPath(); g.moveTo(X - s, Y); g.quadraticCurveTo(X - s * .55, Y + s * .5, X - s * .12, Y + s * .95); g.quadraticCurveTo(X + s * .1, Y + s * .8, X + s * .3, Y + s * .5); g.quadraticCurveTo(X + s * .8, Y + s * .4, X + s, Y); g.fill(); g.fillStyle = c[0]; g.beginPath(); g.ellipse(X, Y, s, s * .22, 0, 0, 7); g.fill(); dArbre(g, X - s * .35, Y, s * .62, "#6B4A3A", c[2], c[3], n); g.fillStyle = "#FFF4DF"; g.fillRect(X + s * .12, Y - s * .34, s * .34, s * .34); g.fillStyle = "#D9705A"; g.beginPath(); g.moveTo(X + s * .04, Y - s * .32); g.lineTo(X + s * .29, Y - s * .6); g.lineTo(X + s * .54, Y - s * .32); g.fill(); }
RENC.aigleair = { sky: ["#F2FAFF", "#A5D3F2", "#4E86C6"], ground: "#28508A", amb: "", fond: true, rt: dTemps, say: ["", ""], pose: ["malin", ""], gene: 10.2, don: (g, X, Y, s, f, a) => rencLettre(g, X, Y, s, Math.sin(f * 7) * .5 * (1 - f) - .12, a), de: [82, 62],
  draw: x => { const s = decor(x, { la: 9.4, im: ["aigleair-1", "aigleair-1-joie", "aigleair-1-surprise", "aigleair-1-malin", "aigleair-1-triste"], calme: "Il traverse le ciel avec un message.",
    mots: [[2, "Il a un message à porter."], [3.4, "Il vole vite."], [4.5, "Un peu trop vite."], [5.9, "Le vent a presque tout emporté."], [7.6, "Il en reste une."], [8.8, "La tienne."], [10.2, "C’était quoi, déjà… Ah oui : bonjour !"]] }); if (!s) return;
    const { g, C, t, w, h, S, foot, F, U, px, k, l, calm } = s, u = k(2.4, 8.4), M = (a, b) => dMix(a, b, u), vit = 1 + 1.6 * dBosse(t, 4.6, .8), cam = calm ? 2 : (t - 2) + 1.6 * .8 * (Math.atan((t - 4.6) / .5) / 1.6 + .9) - 1.1 * Math.max(0, t - 7.4) * .7; // le monde défile
    s.ciel(M("#1B2A66", "#5E9BD8"), M("#4A64A8", "#A9D7F4"), M("#E8A98E", "#F4FBFF")); s.etoiles(26, 1 - u * 1.6, .4); s.astre(px(.3), s.y(cLerp(.45, .82, u)), U * .08, "#FFF8DE", "255,236,190");
    const cl = [M("#8A8CC4", "#FFFFFF"), M("#C99AB0", "#DDF0FC"), M("#A9A4D4", "#A9D3EE")];
    oukiNuages(g, w, s.y(.36), U * .07, -cam * 26, [M("#6C78B8", "#D5ECFA"), M("#9A8EB8", "#C2E2F7"), M("#8791C8", "#EDF8FF")], foot + 40, 9, null);
    for (let i = 0; i < 5; i++) { const p = ((i * .46 + .75 - cam * .15) % 2.3 + 2.3) % 2.3 - .75, Y = s.y([.6, .42, .68, .5, .38][i]) + (calm ? 0 : Math.sin(t + i * 2) * 5); dIle(g, px(p), Y, U * [.11, .15, .08, .13, .1][i], [M("#6E9A8E", "#9CCB78"), M("#5E5480", "#B08A72"), M("#4E7E7A", "#74AF62"), M("#6A9A88", "#98CC74")], i); }
    oukiNuages(g, w, s.y(.2), U * .11, -cam * 40, cl, foot + 40, 31, null);
    // sa route : une ligne de vent qu'il laisse derrière lui, avec une boucle
    const pos = z => { const b = cK(z, 3.9, 4.9), a = b * 6.283; return [px(cLerp(-.62, .02, cOut(cK(z, 2.2, 3.7))) + Math.sin(a) * .22 + .03 * Math.sin(z * 2)), s.y(cLerp(.3, .46, cInOut(cK(z, 2.2, 3.7))) + (1 - Math.cos(a)) * .13 + .015 * Math.sin(z * 4)), a]; };
    s.fil(i => { const a = i * 6.283 * .9; return [px(-.55 + i * 1.1) + Math.sin(a) * U * .1, s.y(.42 + .1 * Math.sin(i * 5) + (1 - Math.cos(a)) * .05)]; });
    if (!calm && t < 7.6) for (const [d, c, lw] of [[0, "#FFFFFF", 5], [9, "#FFE2A0", 2.5], [-9, "#D5ECFA", 3]]) { g.strokeStyle = c; g.lineWidth = lw; g.globalAlpha = .75 * (1 - k(5.4, 6.4)); g.beginPath(); for (let i = 0; i <= 26; i++) { const z = t - (26 - i) * .032; if (z < 2.2) continue; const [X, Y] = pos(z); g.lineTo(X - (t - z) * U * .5 * vit, Y - U * .12 + d); } g.stroke(); g.globalAlpha = 1; }
    // les lettres s'échappent une à une
    for (let i = 0; i < 26 && !calm; i++) { const a = 3.5 + 2.6 * Math.pow(i / 26, .8), z = (t - a) / 1.7; if (z <= 0 || z >= 1) continue; const [X, Y] = pos(a), c = i % 2 ? C : g; rencLettre(c, X - z * U * (.5 + cH(i) * .6) * vit, Y - U * .1 + (cH(i + 4) - .6) * U * .8 * z + z * z * U * .3, U * (.05 + .035 * cH(i + 8)), z * 9 + i, 1 - cK(z, .75, 1), Math.max(.3, Math.abs(Math.cos(z * 9 + i)))); }
    const H = U * .3; if (t < 7.7) { const [X, Y, a] = pos(calm ? 3.8 : t), p = t < 4.95 ? "joie" : t < 5.9 ? "surprise" : t < 6.9 ? "triste" : "malin"; s.pose(p, X, Y + (calm ? 0 : Math.sin(t * 14) * U * .006), H, { rot: t < 4.95 ? .16 - a : t < 5.9 ? Math.sin(t * 24) * .08 : 0, mid: true, a: s.l(2.1, 2.5) }); }
    if (!calm) rencVent({ g, t: t * vit, w, foot, calm }, .8 * (1 - k(6.6, 8)));
    s.nuages && t > 7.4 && s.sol("#A6D486", "#5C9A6A", "#83BC6C", (1 - k(7.6, 9)) * S * .5);
    const [X, Y] = pos(7.7); s.vers("malin", X, Y, H, 7.7, { arc: .16, rot: -.12 });
    const p = cK(t, 9.4, 10); if (p > 0 && p < 1 && !calm) for (let i = 0; i < 12; i++) { const c = i % 2 ? 1 : -1; C.globalAlpha = (1 - p) * .9; C.fillStyle = "#F4FBFF"; C.beginPath(); C.arc(w / 2 + c * S * (.14 + cOut(p) * (.15 + cH(i) * .3)), foot - 4 - cH(i + 3) * 30 * p, S * (.025 + cH(i + 6) * .035) * (1 - p * .4), 0, 7); C.fill(); } C.globalAlpha = 1;
    s.vole(5, .1, (X, z, i, a) => rPlume(C, X, foot * z, U * .085, Math.sin(t * 2 + i) * .8, a * .9 * u, "#fff"));
  } };

/* ---------- Plumet : on voit ce qu'il voit, une fourmi à cent mètres, chaque partie du joueur… mais plus rien de près ---------- */
function dFourmi(g, X, Y, r, t) { g.strokeStyle = "#3A2220"; g.lineWidth = r * .09; for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const b = Math.sin(t * 14 + i * 2 + s) * r * .12; g.beginPath(); g.moveTo(X + (i - 1) * r * .26, Y); g.lineTo(X + (i - 1) * r * .42 + b, Y + s * 0 + r * .42); g.stroke(); } g.beginPath(); g.moveTo(X + r * .7, Y - r * .3); g.quadraticCurveTo(X + r * .95, Y - r * .75, X + r * 1.2, Y - r * .55); g.moveTo(X + r * .62, Y - r * .3); g.quadraticCurveTo(X + r * .7, Y - r * .8, X + r * .95, Y - r * .85); g.stroke(); g.fillStyle = "#6B3B32"; for (const [a, b, c, d] of [[-.62, -.12, .42, .3], [0, -.05, .24, .2], [.56, -.14, .3, .28]]) { g.beginPath(); g.ellipse(X + a * r, Y + b * r, c * r, d * r, 0, 0, 7); g.fill(); } g.fillStyle = "#fff"; g.beginPath(); g.arc(X + r * .66, Y - r * .2, r * .09, 0, 7); g.fill(); }
RENC.aigle = { sky: ["#FBF6FF", "#B9BFF4", "#6670C2"], ground: "#303878", amb: "", fond: true, rt: dTemps, say: ["", ""], pose: ["surprise", ""], gene: 10.2, don: (g, X, Y, s, f, a) => rPlume(g, X, Y, s * 1.3, .5 - f * .3, a),
  draw: x => { const s = decor(x, { la: 9, doux: true, im: ["aigle-1", "aigle-1-malin", "aigle-1-surprise"], calme: "De là-haut, il voit chacune de tes parties.",
    mots: [[2, "Là-haut, quelqu’un voit tout."], [3.3, "Une fourmi, à cent mètres."], [4.9, "Chacune de tes parties."], [6.4, "Mais là, il ne te trouve plus."], [7.9, "Plus près…"], [9, "Trop près."], [10.2, "Tu étais plus petit, vu de là-haut."]] }); if (!s) return;
    const { g, C, t, w, h, S, foot, F, U, px, k, l, calm } = s, u = k(2, 6), M = (a, b) => dMix(a, b, u);
    s.ciel(M("#1E2358", "#7C86DC"), M("#5A5CA8", "#C3C8F8"), M("#F0B8A8", "#FFF7F0")); s.etoiles(30, 1 - 1.5 * u, .4); s.astre(px(.3), s.y(.86), U * .07, "#FFF6DC", "255,232,196");
    const d = calm ? 0 : t * 2, loin = X => s.y(.34 + .1 * oukiPic(s.V(X), -.3, .16) + .13 * oukiPic(s.V(X), .36, .15) + .01 * Math.sin(s.V(X) * 30)), val = X => s.y(.2 + .05 * Math.sin(s.V(X) * 5 + 2) + .006 * Math.sin(s.V(X) * 40)); s.mont(loin, M("#4A4C94", "#A6AEEE"), M("#8A7AB0", "#E6E3FC"), .5, .1);
    s.nuages(s.y(.22), U * .07, 1.4, [M("#8C86C0", "#FFFFFF"), M("#7A78B4", "#D8DAF8"), M("#A09AD0", "#B9BFF0")], 3); s.mont(val, M("#3A3E84", "#8A93DC"), M("#343874", "#5D66B8"), .28, 0);
    for (let i = 0; i < 9; i++) dArbre(g, px(-.48 + i * .12 + cH(i) * .05), val(px(-.48 + i * .12 + cH(i) * .05)) + 3, U * (.05 + .02 * cH(i + 2)), M("#2A2C60", "#5D66B8"), M("#33386F", "#6E78C8"), M("#3E4480", "#8E97E4"), i);
    // son perchoir, très haut
    const bx = px(.2), by = s.y(.4), H = U * .33, de = k(7.6, 8.3) * F * .75; g.fillStyle = M("#2A2C66", "#5A62B0"); g.beginPath(); g.moveTo(bx - U * .1, by + de); g.quadraticCurveTo(bx + U * .02, by - U * .02 + de, bx + U * .13, by + de); g.quadraticCurveTo(bx + U * .12, by + U * .3 + de, bx + U * .24, foot + 30 + de); g.lineTo(bx - U * .2, foot + 30 + de); g.quadraticCurveTo(bx - U * .08, by + U * .3 + de, bx - U * .1, by + de); g.fill(); g.strokeStyle = M("#6A6CB0", "#C3C8F8"); g.lineWidth = 4; g.beginPath(); g.moveTo(bx - U * .1, by + de); g.quadraticCurveTo(bx + U * .02, by - U * .02 + de, bx + U * .13, by + de); g.stroke();
    const cherche = t > 6.3 && t < 7.8, dir = cherche ? (Math.floor((t - 6.3) / .36) % 2 ? 1 : -1) : -1; if (t < 7.8) s.pose(cherche ? "surprise" : t > 3.2 && t < 6.3 ? "malin" : "", bx + U * .01, by + 3, H, { dir, a: s.l(2.1, 2.5), sy: 1 + (calm ? 0 : Math.sin(t * 4) * .012) });
    // ce qu'il voit : une longue-vue ronde
    const vx = px(-.17), vy = s.y(.68), R = U * .245 * (calm ? 1 : rPop(t, 2.9, .45)) * (1 - k(7.5, 7.9)); s.fil(i => { const a = -Math.PI / 2 - i * 6.28; return [vx + Math.cos(a) * U * .245, vy + Math.sin(a) * U * .245]; }, 2.8, 3.2);
    if (R > 2) { const ex = bx - H * .06, ey = by - H * .66; g.strokeStyle = "#FFE2A0"; g.lineWidth = 2; g.setLineDash([7, 7]); g.globalAlpha = .8; g.beginPath(); g.moveTo(ex, ey); g.lineTo(vx + R * .45, vy - R * .9); g.moveTo(ex, ey); g.lineTo(vx + R * .6, vy + R * .8); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
      g.save(); g.beginPath(); g.arc(vx, vy, R, 0, 7); g.clip(); const z = t < 4.85 ? 0 : t < 6.35 ? 1 : 2, fl = g.createLinearGradient(0, vy - R, 0, vy + R); const cc = [["#DFF0C8", "#8FC47C"], ["#2E3A86", "#6A78C8"], ["#D9DCF4", "#AEB4E4"]][z]; fl.addColorStop(0, cc[0]); fl.addColorStop(1, cc[1]); g.fillStyle = fl; g.fillRect(vx - R, vy - R, R * 2, R * 2);
      if (z === 0) { const m = calm ? 0 : cK(t, 3, 4.9); cineFeuille(g, vx, vy + R * .55, R * 1.1, 1.45, 1, 1, false); cineFeuille(g, vx - R * .75, vy - R * .5, R * .5, .7, 3, 1, false); dFourmi(g, vx + R * (-.5 + m * .9), vy + R * .12, R * .42, t); rFleur(g, vx + R * .72, vy - R * .55, R * .2, 1, 1); }
      else if (z === 1) { for (let i = 0; i < 15; i++) { const o = calm ? 1 : rPop(t, 4.95 + i * .07, .3), a = Math.PI * (1.08 + .84 * ((i % 5) / 4)), rr = R * (.92 - Math.floor(i / 5) * .24), X = vx + Math.cos(a) * rr * .92, Y = vy + R * .52 + Math.sin(a) * rr; s.point(X, Y, R * .05 * o, o); if (i && i % 5) { const b = Math.PI * (1.08 + .84 * ((i % 5 - 1) / 4)); g.globalAlpha = .55 * o; g.strokeStyle = "#FFE2A0"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X, Y); g.lineTo(vx + Math.cos(b) * rr * .92, vy + R * .52 + Math.sin(b) * rr); g.stroke(); g.globalAlpha = 1; } } } // quinze jeux, quinze lumières
      else { for (let i = 0; i < 5; i++) s.halo("150,158,222", vx + (cH(i) - .5) * R * 1.4 + Math.sin(t * 9 + i) * 8, vy + (cH(i + 4) - .5) * R * 1.4, R * .6, .8); s.ecrit("?", vx, vy, R * .9, "#5D66B8", 1, Math.sin(t * 5) * .15); }
      g.restore(); g.strokeStyle = M("#7A7CC4", "#4A52A4"); g.lineWidth = Math.max(5, R * .07); g.beginPath(); g.arc(vx, vy, R, 0, 7); g.stroke(); g.strokeStyle = "#FFE2A0"; g.lineWidth = 2.4; g.beginPath(); g.arc(vx, vy, R * 1.05, 0, 7); g.stroke(); }
    if (t > 7.7) s.sol("#8B95E0", "#4F58A8", "#7680D0", (1 - k(7.8, 8.8)) * S * .5);
    // il plonge vers le joueur, et freine le bec contre l'écran
    if (t >= 7.8 && t < 9) { const z = l(7.8, 9), a = z * z, [X, Y, HH] = s.place("surprise"); s.pose("surprise", cLerp(bx, X, cOut(z)), cLerp(by, Y + S * .3, a) - Math.sin(z * Math.PI) * U * .22, cLerp(H, HH * 1.75, a), { rot: Math.sin(z * Math.PI) * -.18 }); }
    if (t >= 9 && t < 10.1) { const z = cOut(cK(t, 9.35, 9.9)); x.ech = cLerp(1.75, 1, z); x.py = S * .3 * (1 - z); if (!calm) { x.px = t < 9.35 ? Math.sin(t * 60) * 2 : 0; const b = cK(t, 9.7, 10.1), e = Math.exp(-b * 4) * Math.cos(b * 13) * cK(t, 9.7, 9.75); x.sy = 1 - .1 * e; x.sx = 1 + .08 * e; } }
    if (!calm) for (let i = 0; i < 10; i++) { const z = cK(t, 9.35, 10.6); if (z > 0 && z < 1) rPlume(C, w / 2 + (i - 4.5) * S * .12 + Math.sin(z * 6 + i) * 12, foot - S * (.4 + .4 * Math.sin(z * 2) - .75 * z * z + cH(i) * .1), S * .09, z * 5 + i, 1 - z, i % 3 ? "#fff" : "#4A5488"); }
  } };

/* ---------- Lueurette : sept soirs, la même petite lumière ; et un soir, une autre lui répond ---------- */
RENC.luciole = { sky: ["#6C7FC8", "#33428A", "#141A48"], ground: "#0F1338", amb: "", fond: true, rt: dTemps, say: ["", ""], pose: ["surprise", ""], gene: 10.4, don: (g, X, Y, s, f, a, x) => { x.g.globalCompositeOperation = "lighter"; x.glow("255,226,120", X, Y, s * (.8 + .3 * Math.sin(x.t * 9)), a); x.g.globalCompositeOperation = "source-over"; oukiPoint(x, g, X, Y, s * .09, a); }, de: [40, 84],
  draw: x => { const s = decor(x, { la: 9, im: ["luciole-1", "luciole-1-surprise", "luciole-1-triste"], calme: "Chaque soir, elle regarde si quelqu’un regarde.",
    mots: [[2, "Chaque soir, la même petite lumière."], [3.6, "Elle regarde si quelqu’un regarde."], [5.2, "D’habitude, personne."], [6.9, "Puis il y a eu ta lumière."], [8.6, "Et elle ne s’est plus éteinte."], [10.4, "Là ! Tu me vois ?"]] }); if (!s) return;
    const { g, C, t, w, h, S, foot, F, U, px, k, l, calm } = s, L = k(8, 10), M = (a, b) => dMix(a, b, L), eau = s.y(.3);
    s.ciel(M("#080A20", "#1F2A6E"), M("#121640", "#40539E"), M("#232A60", "#8FA2DC")); s.etoiles(60, .55 + .4 * L, .55); s.astre(px(.34), s.y(.86), U * .05, "#EDF0FF", "170,184,240", .8);
    s.fil(i => [cLerp(-4, w + 4, i), eau]);
    const bois = X => s.y(.42 + .05 * Math.sin(s.V(X) * 9) + .03 * Math.sin(s.V(X) * 23 + 1)); s.mont(bois, M("#0C0F2C", "#2C3A80"), M("#10143A", "#34458E"), .5, .28);
    { const f = g.createLinearGradient(0, eau, 0, foot); f.addColorStop(0, M("#1A2050", "#6478C0")); f.addColorStop(1, M("#0B0E2A", "#26336F")); g.fillStyle = f; g.fillRect(0, eau, w, foot - eau + 40); g.strokeStyle = "#A9B8F0"; for (let i = 0; i < 12; i++) { const X = w * cH(i) + Math.sin(t * .7 + i) * 9, Y = eau + (foot - eau) * (.08 + .5 * cH(i + 9)); g.globalAlpha = .16 + .2 * L; g.lineWidth = 2; g.beginPath(); g.moveTo(X - U * .05, Y); g.lineTo(X + U * .05, Y); g.stroke(); } g.globalAlpha = 1; }
    const rive = X => s.y(.13 + .02 * Math.sin(s.V(X) * 6)); s.mont(rive, M("#0A0D28", "#263472"), M("#0A0C26", "#1B2558"), .16, 0);
    // sept soirs : elle s'allume, un peu plus près à chaque fois, puis plus rien
    const P = [[.34, .33, .1], [-.3, .31, .13], [.14, .26, .16], [-.12, .22, .2], [.3, .18, .25], [-.26, .14, .31], [.06, .09, .38]], a0 = 2.25, d = .68, z = calm ? 5.4 : (t - a0) / d, n = Math.floor(z), bat = calm ? 1 : Math.pow(Math.sin((z - n) * Math.PI), .8);
    const brin = (X, Y, H, a) => { g.strokeStyle = dMix("#0F1536", "#A8B860", a); g.lineWidth = Math.max(1.4, H * .022); g.beginPath(); for (let i = 0; i < 11; i++) { const q = X + (i - 5) * H * .11, b = Math.sin(t * 1.6 + i) * H * .04; g.moveTo(q, Y + 5); g.quadraticCurveTo(q + b * .3, Y - H * .3, q + b + (i - 5) * H * .05, Y - H * (.3 + .4 * cH(i + (H | 0)))); } g.stroke(); };
    P.forEach(([v, y, H], i) => { const X = px(v), Y = s.y(y), on = n === i && t < 7.2 ? bat : 0; if (on > 0) { s.lum("255,214,96", X - U * H * .2, Y - U * H * .26, U * H * 1.7 * (.6 + .4 * on), .8 * on); s.lum("255,214,96", X - U * H * .2, Y + U * .05, U * H * .8, .25 * on); s.pose(i === 5 ? "triste" : "", X, Y, U * H, { a: on, dir: v > 0 ? -1 : 1 }); } brin(X, Y + 3, U * H, on * .8); });
    // la lumière du joueur répond, d'en bas
    const r = k(6.9, 7.6), lx = w / 2, ly = foot - S * .12; if (t > 6.8 && t < 10.5) { const b = calm ? 1 : .75 + .25 * Math.sin(t * 9); s.halo("255,232,150", lx, ly, S * (.18 + .9 * L) * r, .95 * r * b * (1 - .5 * L)); s.point(lx, ly, U * .016 * r, (1 - k(8.3, 9)) * b); }
    if (t > 7.6) s.sol(M("#141A44", "#3E50A0"), M("#0A0C26", "#1E2A62"), M("#141A44", "#5468B8"), (1 - k(7.6, 8.4)) * S * .2);
    if (t >= 7.7 && t < 9) { const q = k(7.7, 8.2); s.lum("255,214,96", cLerp(px(.06), w / 2, k(7.9, 9)) - S * .12, cLerp(s.y(.16), foot - S * .28, k(7.9, 9)), S * .5, .8 * q); s.vers("surprise", px(.06), s.y(.09), U * .38, 7.9, { arc: .12, a: q }); }
    if (t > 8.9) s.lum("255,214,96", w / 2 - (t < 10.4 ? 0 : S * .16), foot - S * .24, S * .42, .3 + .12 * Math.sin(t * 5));
    // et toute la prairie s'allume
    for (let i = 0; i < 46; i++) { const on = cK(t, 8.4 + cH(i) * 1.3, 8.9 + cH(i) * 1.3) * (calm ? .8 : .45 + .55 * Math.sin(t * (1.6 + cH(i + 3)) + i * 2)); if (on <= 0) continue; const X = w * cH(i + 50) + Math.sin(t * .6 + i) * 14, Y = foot * (.2 + .76 * cH(i + 80)) + Math.cos(t * .5 + i) * 10; s.point(X, Y, U * (.004 + .006 * cH(i + 7)), on, i % 3 ? g : C); }
    s.herbe(X => foot + 6, 26, S * .16, M("#070922", "#141C4C"), C, cK(t, 2, 2.6), X => .25 + 1.5 * Math.pow(Math.abs(s.V(X)) * 1.9, 2));
  } };

/* ---------- Dunette : le désert fait un vacarme ; elle cherche le seul bruit qui compte, les pas du joueur ---------- */
RENC.fennec = { sky: ["#FFF3D8", "#F3BF86", "#C9756A"], ground: "#6B3A34", amb: "", fond: true, rt: dTemps, say: ["", ""], pose: ["surprise", "malin"], gene: 10.2, don: (g, X, Y, s, f, a) => rGoutte(g, X, Y, s * .36, 0, a), de: [60, 104],
  draw: x => { const s = decor(x, { la: 9.4, im: ["fennec-1", "fennec-1-boude", "fennec-1-triste", "fennec-1-surprise"], calme: "Elle entend tout. Même tes pas.",
    mots: [[2, "Elle entend tout."], [3.2, "Le vent. Les insectes. Les secrets."], [4.7, "Beaucoup trop de bruit."], [6.2, "Sauf celui-là."], [7.6, "Régulier. Chaque jour un peu plus près."], [10.2, "Je connais tes pas par cœur."]] }); if (!s) return;
    const { g, C, t, w, h, S, foot, F, U, px, k, l, calm } = s, soir = k(5.7, 7.4), u = k(2, 3), M = (a, b, c) => dMix(dMix(a, b, u), c, soir);
    s.ciel(M("#2A1A48", "#E89A5E", "#5C4A9A"), M("#5A3560", "#FFC987", "#D98AA0"), M("#A8606A", "#FFF0CC", "#FFD9B0")); s.etoiles(40, soir * .9, .45); s.astre(px(.26), s.y(cLerp(.84, .5, soir)), U * .1, M("#F0A070", "#FFFBE6", "#FFE0A8"), "255,226,160");
    // l'onde du bruit : le méridien tremble, puis se calme et devient la crête d'une dune
    const bruit = calm ? 0 : k(3, 4.6) * (1 - k(5.7, 6.3)), dn = X => .33 + .09 * Math.sin(s.V(X) * 3.4 + .6) + .05 * oukiPic(s.V(X), -.32, .2), d1 = X => s.y(dn(X)), onde = X => d1(X) + Math.sin(X * .09 + t * 30) * U * .02 * bruit * cH((X / 9 | 0) + (t * 14 | 0)); s.fil(i => { const X = cLerp(-4, w + 4, i); return [X, d1(X)]; });
    s.mont(X => s.y(.42 + .06 * Math.sin(s.V(X) * 4.4 + 3)), M("#5A3A62", "#F2C283", "#B87A98"), M("#7A4A62", "#FFDDA6", "#E8A8A0"), .5, .2); s.mont(onde, M("#6A4058", "#E8A862", "#A4607E"), M("#4A2C4C", "#F7CC8C", "#D98E88"), .42, .1);
    const d2 = X => s.y(.17 + .05 * Math.cos(s.V(X) * 3.6 + .5)); s.mont(d2, M("#4A2C48", "#D98F4E", "#8A4A62"), M("#3A2240", "#EDB470", "#B86A70"), .22, 0); g.strokeStyle = M("#7A4A62", "#FFE0AA", "#E8A8A0"); g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.globalAlpha = .4; g.beginPath(); for (let j = 0; j <= 14; j++) { const X = w * (i * .17 + j * .012); g.lineTo(X, d2(X) + 14 + i % 3 * 16 + Math.sin(j * .9) * 3); } g.stroke(); } g.globalAlpha = 1;
    const vx = px(-.02), vy = s.y(.2), H = U * .4;
    // le vacarme
    const BR = [["bzz", -.36, .5, 3.1], ["fouuu", .3, .62, 3.3], ["crrr", .37, .36, 3.6], ["cui", -.24, .72, 3.9], ["clac", .1, .8, 4.2], ["bzz bzz", -.32, .32, 4.5], ["psst", .34, .78, 4.7], ["frrr", -.08, .62, 4.9]];
    if (!calm && t < 6.4) for (const [m, v, y, a] of BR) { const on = rPop(t, a, .3) * (1 - k(5.6 + cH(a * 10 | 0) * .4, 6 + cH(a * 10 | 0) * .4)); if (on <= .02) continue; const X = px(v) + Math.sin(t * 40 + a) * 3, Y = s.y(y) + Math.cos(t * 37 + a) * 3; for (let i = 0; i < 2; i++) { const z = (t * 1.8 + i * .5 + a) % 1; g.globalAlpha = (1 - z) * on * .8; g.strokeStyle = "#A8432E"; g.lineWidth = 3; g.beginPath(); for (let j = 0; j <= 22; j++) { const q = j / 22 * 6.283, r = U * (.07 + z * .11) * (j % 2 ? 1.1 : .92); g.lineTo(X + Math.cos(q) * r, Y + Math.sin(q) * r * .8); } g.stroke(); } g.globalAlpha = 1; s.ecrit(m, X, Y, U * .052 * on, "#7A2E22", on, Math.sin(a * 9) * .2); }
    const tr = bruit > .3 ? Math.sin(t * 46) * 2.5 * bruit : 0; if (t < 8.2) s.pose(t < 3.3 ? "" : t < 4.7 ? "boude" : t < 6.25 ? "triste" : "", vx + tr, vy, H * (t >= 4.7 && t < 6.25 ? .9 : 1), { a: s.l(2.1, 2.5), nuit: .5 * (1 - u), rot: t > 6.4 && !calm ? Math.sin(cK(t, 6.9, 7.3) * Math.PI) * .07 : 0, sy: t > 6.25 ? 1 + .07 * Math.exp(-(t - 6.25) * 6) * Math.cos((t - 6.25) * 20) : 1 });
    // un seul bruit, doux et rond : il vient d'en bas, de ton côté
    for (const a of [6.3, 6.85, 7.4, 7.95, 8.5]) { const z = calm ? .4 : cK(t, a, a + 1.1); if (z <= 0 || z >= 1 || (calm && a > 6.3)) continue; C.strokeStyle = "#FFE9B0"; for (const o of [0, .22]) { const q = z - o; if (q <= 0) continue; C.globalAlpha = (1 - z) * .95; C.lineWidth = 4 * (1 - z) + 1; C.beginPath(); C.ellipse(w / 2, foot + 4, S * (.05 + q * .7), S * (.02 + q * .27), 0, Math.PI, 0); C.stroke(); } s.lum("255,220,140", w / 2, foot, S * .3 * (1 - z), .7 * (1 - z), C); } C.globalAlpha = 1;
    if (t > 7.8) s.sol("#E9A468", "#A85C52", "#C97E58", (1 - k(7.8, 9)) * S * .3);
    s.vers("surprise", vx, vy, H, 8.2, { arc: .06, pas: 3 });
    s.vole(22, .22, (X, z, i, a) => { C.globalAlpha = a * .8; C.fillStyle = "#FFF0CC"; C.beginPath(); C.arc((X + z * w * .6) % (w * 1.1), foot * (.3 + .66 * cH(i + 40)) - z * 40, 1.2 + cH(i) * 1.6, 0, 7); C.fill(); }); C.globalAlpha = 1;
    if (t > 10.15) rSaut(x, 10.2, .3, .04);
  } };
