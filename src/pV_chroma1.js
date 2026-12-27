/* =================== COULEURS CHROMATIQUES : les scènes ===================
   L'évolution change sa forme. Ici sa forme ne change pas : on voit ce que le monde a laissé en lui, et le phénomène réel de sa palette
   (pP7_chroma.js) entre dans la scène. Même lecteur et mêmes outils que les évolutions (pV_evolution.js), pour les trois stades avec un seul récit.
     CHROS[espèce] = { ground, im, dit, choc, fixe, nom, pas, draw(s) }     dans « im », 0 = son stade actuel
     s.A  le dessin normal     s.B  le même dessin, chromatique     e.jours  les cinq jours joués ensemble
   Les fissures ne sont pas inventées : ce sont celles du dessin chromatique officiel, retrouvées en comparant les deux images (chroMasque).
   Pilote : l'ours. Placé après pV_evo6.js. */
const chroJours = sp => { const X = ((store.profile && store.profile.petBook) || {})[sp] || {}, D = (X.days || []).slice(-5); return (D.length === 5 ? D : [0, 1, 2, 3, 4].map(i => addDays(today(), i - 4))).map(k => ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"][new Date(k + "T12:00:00Z").getUTCDay()]); };
function vChroFin(e) {
  const nm = SPECIES[e.species].names[e.to - 1], [n, fait] = CHROMA[e.species];
  return `<small>${esc(nm)}, chromatique</small><h2>${fr(n)}</h2><p>${fr(fait)}</p>
        <div class="cbtn">${e.demo ? `<button class="btn ghost" data-act="cinereplay">Revoir</button>` : ""}<button class="btn" data-act="evoclose">Continuer</button></div>`;
}

const chroM = {};
// les traits d'or du dessin chromatique, en deux calques : la fissure sombre, puis l'or. null tant que les images ne sont pas là
function chroMasque(s, n) {
  if (chroM[n] !== undefined) return chroM[n];
  let a, b; s.avec(false, () => { a = dImg(n); }); s.avec(true, () => { b = dImg(n); }); if (![a, b].every(i => i.complete && i.naturalWidth)) return null;
  const W = a.naturalWidth, H = a.naturalHeight, K = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; }, lit = i => { const k = K().getContext("2d", { willReadFrequently: true }); k.drawImage(i, 0, 0, W, H); return k.getImageData(0, 0, W, H).data; };
  try {
    const A = lit(a), B = lit(b), [d, o] = [K(), K()], kd = d.getContext("2d"), ko = o.getContext("2d"), D = kd.createImageData(W, H), O = ko.createImageData(W, H), Q = new Float32Array(W * H), I = new Float32Array((W + 1) * (H + 1));
    for (let i = 0; i < A.length; i += 4) {
      if (B[i + 3] < 120) continue; const r = B[i], v = B[i + 1], c = B[i + 2], gris = Math.max(A[i], A[i + 1], A[i + 2]) - Math.min(A[i], A[i + 1], A[i + 2]) < 34; // la pierre grise devient de l'or, ce n'est pas une fissure
      const f = gris || r < 118 || A[i + 1] > A[i] ? 0 : Math.max(0, Math.min(1, (r - c - 28) / 50)) * Math.max(0, Math.min(1, (v - c - 12) / 30)) * Math.max(0, Math.min(1, (Math.abs(A[i] - r) + Math.abs(A[i + 1] - v) + Math.abs(A[i + 2] - c) - 10) / 24)); if (f >= .08) Q[i / 4] = f;
    }
    // un trait est fin : une surface dorée pleine (sa pierre) n'est pas une fissure
    for (let y = 0; y < H; y++) { let l = 0; for (let x = 0; x < W; x++) { l += Q[y * W + x]; I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + l; } } const Z = 8;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const f = Q[y * W + x]; if (!f) continue; const x0 = Math.max(0, x - Z), x1 = Math.min(W, x + Z + 1), y0 = Math.max(0, y - Z), y1 = Math.min(H, y + Z + 1); if (I[y1 * (W + 1) + x1] - I[y0 * (W + 1) + x1] - I[y1 * (W + 1) + x0] + I[y0 * (W + 1) + x0] > .4 * (x1 - x0) * (y1 - y0)) continue;
      const i = (y * W + x) * 4, r = B[i], v = B[i + 1], c = B[i + 2]; D.data[i] = 44; D.data[i + 1] = 24; D.data[i + 2] = 30; D.data[i + 3] = 255 * f; O.data[i] = Math.min(255, r * 1.12 + 18); O.data[i + 1] = Math.min(255, v * 1.1 + 14); O.data[i + 2] = c * .8; O.data[i + 3] = 255 * f;
    }
    kd.putImageData(D, 0, 0); ko.putImageData(O, 0, 0); return chroM[n] = { W, H, sombre: d, or: o };
  } catch (e) { return chroM[n] = { W, H }; } // image illisible : la scène se joue sans les fissures
}
let chroK = null;
/* le grand dessin normal, ses fissures et ses éclats chromatiques, à la même place et dans la même respiration
   o.fis  les fissures gagnent depuis le point d'impact     o.or  l'or monte des pieds     o.ecl  les éclats basculent dans leur nouvelle couleur, de bas en haut */
function chroCorps(s, p, o = {}) {
  const { g, t, sp, e, calm } = s, n = sp + "-" + e.from + (p ? "-" + p : ""), [X, Y, H] = o.pl || s.place(e.from, p), m = chroMasque(s, n), v = calm || o.pl ? 0 : Math.sin(t * 2.4) * .008, op = o.a === undefined ? 1 : o.a; if (op <= 0) return;
  if (!o.pl) { g.globalAlpha = .22 * op; g.fillStyle = "#120A24"; g.beginPath(); g.ellipse(X, Y - H * .01, H * .36, H * .035, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
  const dx = o.dx || 0; s.A(p, X + dx, Y, H, { sy: 1 + v, sx: 1 - v * .7, a: op }); if (!m || !m.or) return;
  const W = H * m.W / m.H; g.save(); g.translate(X + dx, Y); g.scale(1 - v * .7, 1 + v); g.globalAlpha = op;
  if (o.fis > 0) { g.save(); if (o.fis < 1) { g.beginPath(); for (let i = 0; i < 40; i++) { const A = i / 40 * 6.283, R = H * 1.15 * o.fis * (.62 + .5 * cH(i + 3)); g.lineTo(-W * .02 + Math.cos(A) * R, -H * .42 + Math.sin(A) * R); } g.closePath(); g.clip(); } for (const [a, b] of [[0, 0], [H * .0025, 0], [0, H * .0025], [-H * .0025, 0]]) g.drawImage(m.sombre, -W / 2 + a, -H + b, W, H); g.restore(); }
  if (o.ecl > 0) { // les éclats : la silhouette est découpée en morceaux, chacun bascule à son tour
    if (!chroK) chroK = document.createElement("canvas"); if (chroK.width !== m.W || chroK.height !== m.H) { chroK.width = m.W; chroK.height = m.H; } const k = chroK.getContext("2d"), C = 6, L = 7, P = (i, j) => [(i + (i % C ? (cH(i * 31 + j) - .5) * .8 : 0)) / C * m.W, (j + (j % L ? (cH(i * 17 + j + 90) - .5) * .8 : 0)) / L * m.H];
    k.globalCompositeOperation = "source-over"; k.globalAlpha = 1; k.clearRect(0, 0, m.W, m.H); k.fillStyle = k.strokeStyle = "#fff"; k.lineJoin = "round"; const vif = [];
    for (let i = 0; i < C; i++) for (let j = 0; j < L; j++) for (let q = 0; q < 2; q++) { const c = cH(i + j) > .5, T = q ? [P(i, j), P(i + 1, c ? j + 1 : j), P(i + 1, j + 1)] : c ? [P(i, j), P(i + 1, j + 1), P(i, j + 1)] : [P(i, j), P(i + 1, j + 1), P(i, j + 1)]; if (q && c) T[1] = P(i + 1, j); const u = (o.ecl * 1.25 - (1 - (j + .5) / L) * .8 - cH(i * 7 + j * 3 + q) * .2) / .16; if (u <= 0) continue; const z = Math.min(1, u), mx = (T[0][0] + T[1][0] + T[2][0]) / 3, my = (T[0][1] + T[1][1] + T[2][1]) / 3; k.beginPath(); T.forEach(([a, b]) => k.lineTo(cLerp(mx, a, z), cLerp(my, b, z))); k.closePath(); k.lineWidth = z === 1 ? 2 : .1; k.fill(); k.stroke(); if (u < 2.4) vif.push([T, u]); }
    k.globalCompositeOperation = "source-in"; s.avec(true, () => k.drawImage(dImg(n), 0, 0, m.W, m.H)); k.globalCompositeOperation = "source-atop"; k.strokeStyle = "#FFD36A"; for (const [T, u] of vif) { k.globalAlpha = 1 - cK(u, .9, 2.2); k.lineWidth = m.H * .007; k.beginPath(); T.forEach(q => k.lineTo(...q)); k.closePath(); k.stroke(); } k.globalAlpha = 1; g.drawImage(chroK, -W / 2, -H, W, H);
  }
  if (o.or > 0) { g.save(); if (o.or < 1) { const y0 = -H * (o.or * 1.12 - .06); g.beginPath(); g.moveTo(-W, 9); for (let i = 0; i <= 24; i++) g.lineTo(-W + W * 2 * i / 24, y0 + (cH(i + 8) - .5) * H * .16); g.lineTo(W, 9); g.closePath(); g.clip(); } for (const [a, b] of [[0, 0], [H * .0022, 0], [0, H * .0022]]) g.drawImage(m.or, -W / 2 + a, -H + b, W, H); g.restore(); }
  g.restore();
}

/* ---------- l'ours : la pierre réparée à l'or (kintsugi) ---------- */
CHROS.ours = { ground: "#2B3148", im: "0 0-triste 0-surprise 0-malin 0-joie", choc: 10.2, fixe: 6.6, nom: 14.2, pas: [3.2, 5.4, 8], dit: [[.5, "Cinq jours ensemble."], [1.9, "Une pierre pour chacun."], [3.2, "La dernière glisse."], [4.2, "Crac."], [5.6, "Il pourrait cacher la fissure."], [7.7, "Il préfère la réparer."], [9.7, "L’or ne cache rien."], [11.9, "Il montre que ça a tenu."]],
  draw: s => { const { g, C, t, w, S, foot, F, U, px, k, y, calm, e } = s, L = k(8.6, 12), M = (a, b) => dMix(a, b, L), J = e.jours || (e.jours = chroJours(e.species)), or = "#FFCB5C", fi = k(4.15, 4.9), ov = s.l(7.7, 9.9);
    s.cadre(1.05 + .1 * k(3.2, 4.2) - .1 * k(4.9, 5.7) + .12 * k(5.7, 7.4) - .12 * k(7.6, 9), w * .5, foot * .6, 2.2 * s.b(4.2, .16));
    s.ciel(M("#232B4C", "#31507E"), M("#4A4A72", "#93A4BE"), M("#8A6E80", "#FFDFA0")); s.etoiles(46, .8 - .7 * L, .5); s.astre(px(.34), y(cLerp(.5, .8, L)), U * .075, M("#E8D9DA", "#FFF0C0"), L < .5 ? "190,170,200" : "255,214,130", .35 + .5 * L);
    // la montagne, faite de la même pierre que lui : elle se fend et se répare avec lui
    const y1 = X => y(.4 + .2 * Math.exp(-Math.pow((s.V(X) + .34) / .34, 2)) + .13 * Math.exp(-Math.pow((s.V(X) - .5) / .26, 2)) + .03 * Math.sin(s.V(X) * 17)); s.mont(y1, M("#3C4468", "#5C6E92"), M("#2C3150", "#3E4C70"), .6, .1);
    s.mont(X => y(.2 + .05 * Math.sin(s.V(X) * 7 + 2)), M("#2D3354", "#465678"), M("#20243E", "#2F3A58"), .26, 0);
    const VE = [[-.4, 0, 1, 3], [-.27, .05, -1, 11], [.44, 0, 1, 23], [.36, .07, -1, 31]], veine = (vx, vy, d, n) => u => { const q = Math.min(5.999, u * 6), i = Math.floor(q), p = j => { const X = vx + d * .016 * j + (cH(n + j) - .5) * .06, h = (foot - y1(px(X))) / F - .015; return [X, cLerp(h - vy, .1, j / 6)]; }, A = p(i), B = p(i + 1); return [px(cLerp(A[0], B[0], q - i)), y(cLerp(A[1], B[1], q - i))]; };
    VE.forEach(([a, b, d, n], i) => { const f = veine(a, b, d, n); s.ruban(f, U * .007, "#191B30", .85, 36, g, 0, s.o(4.2 + i * .08, 4.9 + i * .1)); const u = s.k(8 + i * .25, 9.8 + i * .3); s.ruban(q => f(1 - q), U * .008, "#C98A2C", 1, 36, g, 0, u); s.ruban(q => f(1 - q), U * .0035, "#FFE08C", 1, 36, g, 0, u); });
    const so = s.colline(.12, .012, 6, 0, M("#3B4060", "#5C6884"), M("#23263C", "#363F58"), 0);
    // cinq pierres, cinq jours. Elles tombent, se fendent, puis tiennent par l'or
    const R = [.105, .094, .082, .071, .062], bx = .25, haut = i => .1 + R.slice(0, i).reduce((a, r) => a + r * 1.42, 0) + R[i] * .74, posé = i => [px(bx + (cH(i + 5) - .5) * .024), y(haut(i))], SOL = [[-.55, .06], [.56, .07], [-.42, .012], [.43, .015], [-.6, .135]], chute = [4.25, 4.12, 4, 3.86, 3.34];
    const fin = i => { const [a, b] = SOL[i], X = w / 2 + a * Math.min(w * .7, S * 1.35); return [X, foot - S * (b - .01)]; }, gris = ["#8C90A2", "#6D7188", "#B2B6C4"];
    const pierre = (i, X, Y, r, rot, fend, soude) => { const lab = (kk, dx) => { evRoc(g, X + dx, Y, r, i * 5 + 40, rot, 1, soude > 0 ? [dMix(gris[0], "#7684A6", soude), dMix(gris[1], "#56658A", soude), dMix(gris[2], "#9AAACA", soude)] : gris); }; if (fend <= 0) lab(0, 0); else { const ec = r * .1 * fend * (1 - soude), z = q => [r * .12 * (q % 2 ? 1 : -1) + X, Y - r * 1.05 + q * r * .42]; for (const c of [-1, 1]) s.decoupe(kk => { kk.moveTo(X + c * r * 2, Y - r * 1.5); for (let q = 0; q < 6; q++) { const [a, b] = z(q); kk.lineTo(a + c * ec, b); } kk.lineTo(X + c * r * 2, Y + r * 1.5); }, () => lab(0, c * ec)); s.decoupe(kk => kk.ellipse(X, Y, r * .98, r * .84, 0, 0, 7), () => { const f = u => { const q = Math.min(4.999, u * 5), j = Math.floor(q), A = z(j), B = z(j + 1); return [cLerp(A[0], B[0], q - j), cLerp(A[1], B[1], q - j)]; }; if (soude > 0) { s.ruban(f, r * .13, "#B87A24", 1, 20, g, 0, soude); s.ruban(f, r * .07, "#FFE08C", 1, 20, g, 0, soude); } }); }
      s.ecrit(J[i], X, Y + r * .04, r * .62, "rgba(28,24,48,.9)", 1, rot * .3); };
    const dess = [];
    for (let i = 0; i < 5; i++) { const a = .5 + i * .42, u = s.l(a, a + .32); if (u <= 0 && !calm) continue; const [X0, Y0] = posé(i), r0 = U * R[i], c = s.l(chute[i], chute[i] + (i === 4 ? .84 : .75)), [X1, Y1] = fin(i), r1 = S * (.074 - i * .004), vac = t > 2.9 && t < 4.2 ? Math.sin(t * 13) * (t - 2.9) * U * .006 * (i + 1) : 0;
      if (c <= 0) { const Y = cLerp(y(1.15), Y0, u * u); pierre(i, X0 + vac, Y, r0, 0, 0, 0); if (u >= 1) s.fumee(X0, Y0 + r0 * .7, r0 * (1 + 2 * s.l(a + .32, a + .8)), "#9AA0B8", .16 * (1 - s.l(a + .32, a + .8)), 6); }
      else { let X, Y, rot; if (i === 4 && c < 1 && t < 4.18) { const [ox, oy] = [px(-.16), y(.1) - U * .3]; X = cLerp(X0, ox, c); Y = cLerp(Y0, oy, c * c) - Math.sin(c * Math.PI) * U * .1; rot = -c * 4; } else { const q = i === 4 ? s.l(4.18, 4.8) : c, A = i === 4 ? [px(-.16), y(.1) - U * .3] : [X0, Y0]; X = cLerp(A[0], X1, q); Y = cLerp(A[1], Y1, q * q) - Math.sin(q * Math.PI) * U * .14; rot = (1 - q) * 3 * (i % 2 ? 1 : -1); }
        dess.push([i, X, Y, cLerp(r0, r1, c), rot, s.l(4.5, 4.9), s.k(8.1 + i * .12, 9.3 + i * .14)]); } }
    // lui, d'abord dans le paysage : il regarde la pile monter, puis se jette sous la dernière pierre
    const H0 = U * (e.from === 3 ? .36 : .42), X0 = px(cLerp(e.from === 3 ? -.2 : -.27, -.16, k(3.3, 3.9))), Y0 = so(X0) + 6; if (t < 4.95) { const buste = e.from > 1, p = t < 3.2 ? "" : t < 4.16 ? (buste ? "" : "malin") : buste ? "triste" : "surprise", b = calm ? 0 : Math.abs(Math.sin(t * 7.5)) * U * .012 * (t < 2.9 ? 1 : 0) + (t > 3.3 && t < 3.9 ? Math.sin(s.l(3.3, 3.9) * Math.PI) * U * .06 : 0); chroCorps(s, p, { pl: [X0, Y0 - b, H0], fis: fi }); }
    else if (t < 5.6) { const u = cInOut(s.l(4.95, 5.6)), [X, Y, H] = s.place(e.from, "triste"); chroCorps(s, "triste", { pl: [cLerp(X0, X, u), cLerp(Y0, Y, u), cLerp(H0, H, u)], fis: 1 }); }
    s.eclats(px(-.16), y(.1) - U * .3, 18, 4.18, 1.1, U * .42, U * .3, (X, Y, i, u) => evRoc(g, X, Y, U * .013 * (1 + cH(i)), i, u * 7, 1 - u, gris));
    dess.forEach(d => { if (d[0] % 2 === 0) pierre(...d); });
    // il se retourne, fissures comprises
    if (t >= 5.6 && t < 7.75) chroCorps(s, "triste", { fis: 1 });
    // l'or sort des cinq pierres, court sur le sol et monte en lui
    if (t >= 7.6 && t < 12.1) { const [X, Y] = s.place(e.from, ""); if (t < 11.6) dess.forEach(([i, a, b]) => { const z = j => [cLerp(a, X, j / 7) + (cH(i * 9 + j) - .5) * S * .03, cLerp(b, Y - S * .02, j / 7) + (cH(i * 5 + j + 3) - .5) * S * .035 * Math.sin(j / 7 * 3.14)], f = u => { const q = Math.min(6.999, u * 7), j = Math.floor(q), A = z(j), B = z(j + 1); return [cLerp(A[0], B[0], q - j), cLerp(A[1], B[1], q - j)]; }; const u1 = s.o(7.7 + i * .1, 8.9), u0 = s.k(9.7, 11.2); s.ruban(f, S * .013, "#B87A24", 1, 26, g, u0, u1); s.ruban(f, S * .006, "#FFE08C", 1, 26, g, u0, u1); if (u1 > 0 && u1 < 1) { const [a1, b1] = f(u1); s.point(a1, b1, S * .012, 1); } });
      chroCorps(s, "", { fis: 1, or: s.k(8.5, 10.4), ecl: s.l(9.8, 11.8) }); if (t < 7.95) chroCorps(s, "triste", { fis: 1, a: 1 - s.l(7.6, 7.95) }); }
    if (t >= 12.1) { const j = t < 13.3; if (j) { const u = calm || e.from === 3 ? 0 : s.l(12.1, 12.75), [X, Y0, H] = s.place(e.from, "joie"), Y = Y0 + (e.from === 3 ? H * .05 : 0); g.globalAlpha = .22; g.fillStyle = "#120A24"; g.beginPath(); g.ellipse(X, Y, H * .34 * (1 - .3 * Math.sin(u * Math.PI)), H * .034, 0, 0, 7); g.fill(); g.globalAlpha = 1; s.B("joie", X, Y - Math.sin(u * Math.PI) * S * .13, H, { sy: 1 + (u >= 1 && !calm ? -.09 * Math.exp(-(t - 12.75) * 6) * Math.cos((t - 12.75) * 20) : 0) }); } else s.fin("", 13.3); }
    dess.forEach(d => { if (d[0] % 2) pierre(...d); });
    // de la poussière d'or, peu, qui retombe
    s.eclats(w / 2, foot - S * .4, 26, 10.4, 2.4, S * .85, S * .45, (X, Y, i, u) => rObj(C, X, Y, u * 6 + i, 1 - u, () => { C.fillStyle = i % 3 ? or : "#8FA2C8"; C.beginPath(); C.moveTo(0, -S * .014); C.lineTo(S * .01, S * .004); C.lineTo(-S * .008, S * .01); C.fill(); })); } };
