/* ============ CINQ NOUVEAUX FAMILIERS (v114, lot C du lore « Le Fil ») ============
   Luciole (Lumière), Éléphant (Mémoire), Baleine (Abysses), Araignée (Fil), Cigale (Temps). Même moteur de dessin que les 19 premiers.
   Ils se débloquent par des critères (comme fennec, paon, etc.) : Luciole série de 7 jours, Éléphant 100 pays tamponnés, Araignée 20 jeux différents,
   Baleine 3 000 boussoles, Cigale série de 17 jours. Le dépôt est public : aucun texte d'ici ne révèle un secret du lore.
   Placé après pH3_pets_talk.js (il complète STORY, STORY_MORE, STORY_SEASON, LINES_MORE et REL). */
Object.assign(TYPES, {
  lumiere: { label: "Lumière", color: "#F4D35E" }, memoire: { label: "Mémoire", color: "#7C6FB0" }, abysses: { label: "Abysses", color: "#2C5AA0" },
  fil: { label: "Fil", color: "#E26FA8" }, temps: { label: "Temps", color: "#3FA7A0" }
});
Object.assign(TYPE_ICO, {
  lumiere: `<path d="M12 2l2.6 6.8L22 9.6l-5.6 4.8 1.8 7.4L12 18l-6.2 3.8 1.8-7.4L2 9.6l7.4-.8z"/>`,
  memoire: `<path d="M12 3a5 5 0 0 0-5 5c0 2 1 3.5 2.5 4.5V16h5v-3.5C16 11.5 17 10 17 8a5 5 0 0 0-5-5zM9.5 18h5v2h-5z"/>`,
  abysses: `<path d="M2 8c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2v3c-2.5 0-2.5 2-5 2s-2.5-2-5-2-2.5 2-5 2-2.5-2-5-2zM2 14c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2v3c-2.5 0-2.5 2-5 2s-2.5-2-5-2-2.5 2-5 2-2.5-2-5-2z"/>`,
  fil: `<path d="M3 17l4-10 5 10 5-10 4 10" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  temps: `<path d="M6 2h12v2c0 3-2 5-4 6 2 1 4 3 4 6v2H6v-2c0-3 2-5 4-6-2-1-4-3-4-6zM9 5c.5 1.5 2 2.5 3 3 1-.5 2.5-1.5 3-3z"/>`
});
Object.assign(EVO_PAL, {
  lumiere: ["#FFF8D0", "#FFE066", "#F2B01E"], memoire: ["#EAE6FA", "#B5A8E8", "#7C6FB0"], abysses: ["#D9F6FF", "#6FC6E8", "#2C5AA0"],
  fil: ["#FFE3F1", "#F59ACB", "#C2488C"], temps: ["#D8FAF3", "#6FD6C6", "#2E8F88"]
});
const ring = (x, y, r, c, w = 2) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
Object.assign(window.EVO_EXTRA, {
  lumiere: (C, big, bx, cy) => ({ back: [-1, 1].map(sd => lin(`M${pt(60 + sd * (bx + 10), cy + 6)}Q${pt(60 + sd * (bx + 26), cy - 4)} ${pt(60 + sd * (bx + 22), cy - 20)}`, big ? 3 : 2.2, C[1])).join(""), front: [[24, 40, 4.6], [98, 44, 4.2], [28, 86, 3.6], [95, 84, 4.2]].slice(0, big ? 4 : 2).map(([x, y, s]) => star4(x, y, s, C[1])).join("") }),
  memoire: (C, big, bx, cy) => ({ back: "", front: [[24, 44, 3], [98, 52, 3.4], [30, 84, 2.8], [94, 80, 3.2]].slice(0, big ? 4 : 2).map(([x, y, r]) => ring(x, y, r + 1.4, DL, 4.2) + ring(x, y, r + 1.4, C[1], 2.4)).join("") }),
  abysses: (C, big, bx, cy) => ({ back: [-1, 1].map(sd => lin(`M${pt(60 + sd * (bx + 6), cy + 20)}Q${pt(60 + sd * (bx + 22), cy + 8)} ${pt(60 + sd * (bx + 16), cy - 8)}Q${pt(60 + sd * (bx + 30), cy - 14)} ${pt(60 + sd * (bx + 26), cy - 28)}`, big ? 3 : 2.2, C[1])).join(""), front: [[24, 40, 3.4], [96, 50, 3], [30, 84, 2.6], [92, 88, 3.4]].slice(0, big ? 4 : 2).map(([x, y, r]) => bubble(x, y, r)).join("") }),
  fil: (C, big, bx, cy) => ({ back: [-1, 1].map(sd => lin(`M${pt(60 + sd * (bx + 8), cy + 20)}Q${pt(60 + sd * (bx + 26), cy)} ${pt(60 + sd * (bx + 14), cy - 20)}`, big ? 3 : 2.2, C[1]) + ring(60 + sd * (bx + 14), cy - 20, 2.6, C[2], 2)).join(""), front: [[24, 42, 3.6], [98, 48, 3.2], [28, 88, 3]].slice(0, big ? 3 : 2).map(([x, y, s]) => star4(x, y, s, C[1])).join("") }),
  temps: (C, big, bx, cy) => ({ back: [-1, 1].map(sd => lin(`M${pt(60 + sd * (bx + 8), cy + 18)}Q${pt(60 + sd * (bx + 28), cy + 6)} ${pt(60 + sd * (bx + 20), cy - 14)}`, big ? 3 : 2.2, C[1])).join(""), front: [[24, 42, 4], [98, 48, 3.6], [28, 88, 3.2], [95, 84, 3.6]].slice(0, big ? 4 : 2).map(([x, y, r]) => ring(x, y, r + 1.2, DL, 4) + ring(x, y, r + 1.2, C[1], 2.2) + lin(`M${pt(x, y)}V${f1(y - r * .8)}M${pt(x, y)}L${pt(x + r * .6, y + r * .3)}`, 1.4, C[2])).join("") })
});

PAL.luciole = { main: "#7A5A44", shade: "#5E4232", belly: "#FFE9A8", dark: "#2E2018", wing: "#FFF6CF", wingS: "#F2D06B", glow: "#FFE45C", glowS: "#FFB627", cheek: "#FFA08A" };
PAL.elephant = { main: "#9AA7C7", shade: "#7A88AC", belly: "#E6EAF5", dark: "#2B3350", ear: "#B6C0DC", earIn: "#F2B8C6", tusk: "#FFF6DC", tuskS: "#D9C79A", string: "#E5A93A", fur: "#8B6B52", cheek: "#F7B3C2" };
PAL.baleine = { main: "#5B8FD0", shade: "#3F6FAF", belly: "#E4F0FA", dark: "#142A4A", spout: "#CFF1FF", glow: "#7DF3E0", glowS: "#35C2B0", cheek: "#FFA6B8" };
PAL.araignee = { main: "#8A6BC2", shade: "#684E9E", belly: "#EADFFB", dark: "#2A1F4A", leg: "#5B4398", thread: "#FFE08A", threadS: "#E0B040", cheek: "#FFA6C8" };
PAL.cigale = { main: "#A0904F", shade: "#7D6E36", belly: "#F4EBC4", dark: "#2A2410", wing: "#E3F6F0", wingS: "#9FD6C8", copper: "#D98A3A", copperS: "#A8601C", sand: "#FFD98A", bump: "#C9B873", cheek: "#FFAA90" };
Object.assign(SHINY, {
  luciole: { main: "#3E4A7A", shade: "#2C3660", glow: "#9BF5FF", glowS: "#35B8E0", wing: "#E6F7FF", wingS: "#8ACBEB" },
  elephant: { main: "#F2C6D6", shade: "#D79AB2", belly: "#FFF1F6", ear: "#F8D6E2", earIn: "#FFB0C8", string: "#7C6FB0" },
  baleine: { main: "#E8D4F7", shade: "#C6A8E6", belly: "#FFFFFF", glow: "#FFD76A", glowS: "#E8A91E" },
  araignee: { main: "#F2D36B", shade: "#D4AC33", belly: "#FFF8DB", leg: "#B88A1E", thread: "#FFFFFF", threadS: "#BFD0F0" },
  cigale: { main: "#5AA7D6", shade: "#3C84B3", belly: "#E6F6FF", bump: "#8FC8EA", copper: "#C9D2DE", copperS: "#8E9AAB" }
});

Object.assign(DRAW, {
  luciole(P, R, st) {
    const { hr, hy, bx, by, bcy } = R, W = 14 + st * 5;
    const wing = sd => { const x = 60 + sd * (bx + W * .35), y = bcy - by * .7, tr = `transform="rotate(${sd * (24 + st * 4)} ${f1(x)} ${f1(y)})"`;
      return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(W * .5)}" ry="${f1(W * 1.1)}" fill="${P.wing}" fill-opacity=".78" stroke="${DL}" stroke-width="1.8" ${tr}/><ellipse cx="${f1(x + sd * 1.2)}" cy="${f1(y - 2)}" rx="${f1(W * .26)}" ry="${f1(W * .8)}" fill="${P.wingS}" fill-opacity=".55" ${tr}/>`; };
    const ant = sd => { const x1 = 60 + sd * hr * .5, y1 = hy - hr * .82, x2 = 60 + sd * hr * (.95 + st * .1), y2 = hy - hr * (1.45 + st * .12);
      return lin(`M${pt(x1, y1)}Q${pt(x1 + sd * 2, y2 + 4)} ${pt(x2, y2)}`, 2) + ell(x2, y2, 3 + st * .5, 3 + st * .5, P.glow); };
    return {
      back: wing(-1) + wing(1),
      bodyFront: `<ellipse cx="60" cy="${f1(bcy + by * .32)}" rx="${f1(bx * .98)}" ry="${f1(by * .8)}" fill="${P.glow}" fill-opacity=".35"/>` + ell(60, bcy + by * .32, bx * .6, by * .5, P.glowS) + ell(59, bcy + by * .26, bx * .42, by * .34, P.glow, 0, false),
      headDeco: ell(60, hy + hr * .46, hr * .36, hr * .22, P.belly, 0, false),
      headTop: ant(-1) + ant(1) + (st === 2 ? `<ellipse cx="60" cy="${f1(hy - hr * 1.5)}" rx="${f1(hr * .7)}" ry="${f1(hr * .2)}" fill="none" stroke="${P.glow}" stroke-width="2.6"/>` : ""),
      front: st ? [[22, 36, 3.2], [100, 42, 2.8], [26, 84, 2.4]].slice(0, st + 1).map(([x, y, s]) => star4(x, y, s, P.glow)).join("") : ""
    };
  },
  elephant(P, R, st) {
    const { hr, hy, bx, by, bcy } = R;
    const ear = sd => { const x = 60 + sd * hr * 1.0, y = hy + hr * .04, rx = hr * (.58 + st * .05), ry = hr * (.76 + st * .05), rot = sd * 10;
      return sell(x, y, rx, ry, P.ear, P.shade, rot) + ell(x - sd * rx * .05, y + 1, rx * .6, ry * .62, P.earIn, rot, false); };
    const t0 = [60, hy + hr * .3], t1 = [60 - hr * .22, hy + hr * .85], t2 = [60 - hr * .3, hy + hr * 1.25], t3 = [60 + hr * .2, hy + hr * 1.5];
    const td = `M${pt(...t0)}C${pt(...t1)} ${pt(...t2)} ${pt(...t3)}`;
    const bz = t => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * t0[0] + b * t1[0] + c * t2[0] + d * t3[0], a * t0[1] + b * t1[1] + c * t2[1] + d * t3[1]]; };
    const knots = [[.45], [.4, .75], [.3, .55, .8]][st].map(t => { const [x, y] = bz(t); return ell(x, y, 3.1, 3.1, P.string); }).join("");
    const tusk = sd => pth(`M${pt(60 + sd * hr * .22, hy + hr * .5)}Q${pt(60 + sd * hr * .8, hy + hr * .95)} ${pt(60 + sd * hr * (.95 + .08 * st), hy + hr * (.55 - .12 * st))}Q${pt(60 + sd * hr * .55, hy + hr * .8)} ${pt(60 + sd * hr * .12, hy + hr * .62)}Z`, P.tusk);
    const rope = st ? (() => { const x0 = 60 - bx * .92, x1 = 60 + bx * .92, y0 = bcy - by * .55, yc = bcy + by * .2;
      return lin(`M${pt(x0, y0)}Q${pt(60, yc)} ${pt(x1, y0)}`, 2.4, P.string) + [.2, .4, .6, .8].slice(0, st + 2).map(t => ell(x0 + (x1 - x0) * t, y0 * ((1 - t) * (1 - t) + t * t) + 2 * (1 - t) * t * yc, 2.5, 2.5, P.string)).join(""); })() : "";
    return {
      back: (st ? spikes(60, bcy - by * .1, bx + 3 + st * 2, bx + 8 + st * 3, 9, P.fur, .2) : "") + ell(60 + bx + 3, bcy + by * .4, 3, 5.5, P.shade, 20),
      bodyFront: rope,
      headBack: ear(-1) + ear(1),
      headDeco: lin(td, 11.5) + lin(td, 8, P.main) + knots + (st ? tusk(-1) + tusk(1) : ""),
      headTop: st ? [-1, 0, 1].map(i => ell(60 + i * hr * .36, hy - hr * (.9 - Math.abs(i) * .08), hr * (.2 + st * .05), hr * (.26 + st * .06), P.fur, i * 16)).join("") : "",
      noMouth: true
    };
  },
  baleine(P, R, st) {
    const { hr, hy, bx, by, bcy } = R, tx = 90 + st * 3, ty = bcy - by * .35 - st * 3;
    const drop = (x, y, s) => pth(`M${pt(x, y - s)}C${pt(x + s * .8, y - s * .1)} ${pt(x + s * .8, y + s * .7)} ${pt(x, y + s * .7)}C${pt(x - s * .8, y + s * .7)} ${pt(x - s * .8, y - s * .1)} ${pt(x, y - s)}Z`, P.spout);
    const stalk = `M${pt(66, bcy + by * .55)}Q${pt(86, bcy + by * .8)} ${pt(tx, ty)}`;
    const spout = [[drop(60, hy - hr * 1.4, 3.8)], [drop(60, hy - hr * 1.45, 4.2), drop(53, hy - hr * 1.15, 2.8), drop(67, hy - hr * 1.15, 2.8)], [drop(60, hy - hr * 1.5, 4.6), drop(52, hy - hr * 1.25, 3.2), drop(68, hy - hr * 1.25, 3.2), drop(45, hy - hr * 1.0, 2.4), drop(75, hy - hr * 1.0, 2.4)]][st].join("");
    const dots = st ? [[-1, .3], [-1, -.1], [1, .1], [1, -.3], [0, -.5]].slice(0, st + 3).map(([sd, y]) => `<circle cx="${f1(60 + sd * bx * .6)}" cy="${f1(bcy + by * y)}" r="${1.8 + st * .3}" fill="${P.glow}" stroke="${P.glowS}" stroke-width=".8"/>`).join("") : "";
    return {
      back: lin(stalk, 9.5) + lin(stalk, 6, P.main) + pth(`M${pt(tx, ty)}Q${pt(tx - 10, ty - 8)} ${pt(tx - 12, ty - 16)}Q${pt(tx - 2, ty - 12)} ${pt(tx + 2, ty - 18)}Q${pt(tx + 6, ty - 12)} ${pt(tx + 14, ty - 16)}Q${pt(tx + 10, ty - 6)} ${pt(tx, ty)}Z`, P.main),
      bodyFront: lin(`M${pt(60 - bx * .5, bcy + by * .1)}Q${pt(60, bcy + by * .3)} ${pt(60 + bx * .5, bcy + by * .1)}M${pt(60 - bx * .45, bcy + by * .45)}Q${pt(60, bcy + by * .65)} ${pt(60 + bx * .45, bcy + by * .45)}`, 1.4, P.shade) + dots,
      arms: [-1, 1].map(sd => ell(60 + sd * bx * .95, bcy - by * .05, 5 + st, 9 + st, P.shade, sd * -30)).join(""),
      headDeco: ell(60, hy + hr * .5, hr * .74, hr * .4, P.belly, 0, false) + lin(`M${pt(60 - hr * .45, hy + hr * .62)}Q${pt(60, hy + hr * .78)} ${pt(60 + hr * .45, hy + hr * .62)}`, 1.2, P.shade),
      headTop: spout
    };
  },
  araignee(P, R, st) {
    const { hr, hy, bx, by, bcy } = R;
    const legs = [[.7, -.4, 16, -1.7, 22, -.2], [.75, -.1, 20, -.8, 26, .5], [.75, .2, 18, .2, 24, 1.1], [.7, .5, 12, .9, 16, 1.25]];
    const leg = sd => legs.map(([sx, sy, mx, my, ex, ey]) => { const d = `M${pt(60 + sd * bx * sx, bcy + by * sy)}Q${pt(60 + sd * (bx + mx), bcy + by * my)} ${pt(60 + sd * (bx + ex), bcy + by * ey)}`; return lin(d, 5.8) + lin(d, 3.4, P.leg); }).join("");
    const eyes = (st ? [[-.4, -.5], [-.18, -.62], [.18, -.62], [.4, -.5]] : [[-.2, -.55], [.2, -.55]]).map(([dx, dy]) => ell(60 + dx * hr, hy + dy * hr, 2.2, 2.6, P.dark, 0, false) + ell(59.4 + dx * hr, hy + dy * hr - .8, .8, .8, "#fff", 0, false)).join("");
    const web = (x, y, sx, s) => [[0, 1], [1, 1], [1, 0]].map(([a, b]) => lin(`M${pt(x, y)}L${pt(x + sx * s * a, y + s * b)}`, 1.2, P.threadS)).join("") + [.4, .7, 1].map(k => lin(`M${pt(x + sx * s * k, y)}Q${pt(x + sx * s * k * .6, y + s * k * .6)} ${pt(x, y + s * k)}`, 1.2, P.threadS)).join("");
    return {
      back: leg(-1) + leg(1),
      arms: "",
      bodyFront: st ? lin(`M60 ${f1(bcy - by * .3)}V${f1(bcy + by * .6)}M${pt(60 - bx * .4, bcy)}L${pt(60 + bx * .4, bcy + by * .3)}M${pt(60 + bx * .4, bcy)}L${pt(60 - bx * .4, bcy + by * .3)}`, 1.3, P.thread) + ring(60, bcy + by * .15, bx * .35, P.thread, 1.3) : "",
      headDeco: eyes + ell(60, hy + hr * .46, hr * .34, hr * .2, P.belly, 0, false),
      headTop: lin(`M60 ${f1(hy - hr * .9)}V-4`, 1.6, P.thread) + (st ? ell(60, hy - hr * 1.5, 2.2, 3, P.thread) : ""),
      front: st ? web(0, 0, 1, 20 + st * 8) + (st === 2 ? web(120, 0, -1, 24) : "") : ""
    };
  },
  cigale(P, R, st) {
    const { hr, hy, bx, by, bcy } = R, W = 11 + st * 3;
    const wing = sd => { const x = 60 + sd * (bx + 8), y = bcy - by * .9, tr = `transform="rotate(${sd * 20} ${f1(x)} ${f1(y)})"`;
      return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(W * .8)}" ry="${f1(W * 2.2)}" fill="${P.wing}" fill-opacity=".8" stroke="${DL}" stroke-width="1.8" ${tr}/><g ${tr}>${lin(`M${pt(x, y - W * 2)}V${f1(y + W * 1.9)}M${pt(x, y - W)}L${pt(x + sd * W * .6, y - W * 1.5)}M${pt(x, y + W * .2)}L${pt(x + sd * W * .6, y - W * .4)}`, 1.1, P.wingS)}</g>`; };
    const bump = sd => ell(60 + sd * hr * .84, hy - hr * .08, hr * .3, hr * .34, P.bump);
    const s = [.8, 1, 1.25][st], gx = 60, gy = bcy + by * .12;
    const glass = `<g transform="translate(${gx} ${f1(gy)}) scale(${s})">${pth("M-5 -7H5L1 0L5 7H-5L-1 0Z", P.copper)}${pth("M-3 5H3L0 2Z", P.sand, false)}${lin("M-6 -7.5H6M-6 7.5H6", 1.8, P.copperS)}</g>`;
    const clock = st === 2 ? ring(60, hy, hr * 1.55, P.copper, 2.4) + Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return lin(`M${pt(60 + hr * 1.55 * Math.cos(a), hy + hr * 1.55 * Math.sin(a))}L${pt(60 + hr * 1.7 * Math.cos(a), hy + hr * 1.7 * Math.sin(a))}`, 1.6, P.copperS); }).join("") : "";
    return {
      back: clock + wing(-1) + wing(1),
      bodyFront: glass,
      headBack: bump(-1) + bump(1),
      headDeco: ell(60, hy + hr * .46, hr * .34, hr * .2, P.belly, 0, false),
      headTop: [-1, 1].map(sd => lin(`M${pt(60 + sd * hr * .3, hy - hr * .85)}Q${pt(60 + sd * hr * .45, hy - hr * 1.2)} ${pt(60 + sd * hr * .7, hy - hr * 1.3)}`, 1.8) + ell(60 + sd * hr * .7, hy - hr * 1.3, 2, 2, P.copper)).join(""),
      front: st ? [-1, 1].map(sd => lin(`M${pt(60 + sd * (hr + 12), hy - 6)}q${sd * 5} 6 0 12`, 1.8, "#fff")).join("") + (st === 2 ? [-1, 1].map(sd => lin(`M${pt(60 + sd * (hr + 18), hy - 10)}q${sd * 7} 10 0 20`, 1.8, "#fff")).join("") : "") : ""
    };
  }
});

const NP2 = (names, type, num, bg, traits, quote, dex, ex, lines, need) => ({ names, name: names[0], kind: "Type " + TYPES[type].label, type, num, bg, traits, quote, dex, ex, lines, need });
Object.assign(SPECIES, {
  luciole: NP2(["Lueurette", "Luminelle", "Aurélume"], "lumiere", 20, "night", ["Discrète", "Joyeuse"], "Là ! Tu me vois ?",
    ["Un point de lumière qui clignote toujours au même rythme. Elle ne sait pas pourquoi, mais elle ne rate jamais un battement.", "Une boule de lumière entre les mains, elle éclaire ce qu'on regarde, et le garde net tant qu'on le regarde.", "La lumière au creux de ses mains montre, la nuit, le chemin d'un autre Veilleur. Elle clignote à 14 h 30 précises."],
    { eye: "round", iris: "#FFB627", mouth: "smile", spark: true },
    { hello: ["Là ! Tu me vois ?", "Je clignote, donc je suis."], good: ["J'ai brillé tout du long.", "On a tout éclairé."], mid: ["Un clignotement de plus et c'était parfait.", "Je brille un peu, tu verras demain."], bad: ["Je me suis éteinte une seconde. Une seule.", "Regarde-moi encore, je me rallume."] }, { k: "streak", v: 7 }),
  elephant: NP2(["Ivoirin", "Mémivoire", "Mammouthéon"], "memoire", 21, "violet", ["Serein", "Serviable"], "Je m'en souviens. Je m'en souviendrai.",
    ["Une ficelle noueuse autour de la trompe : un nœud par chose apprise. Il en est déjà à douze.", "Il se souvient de la date, de l'heure et de la couleur du ciel. Il remercie les objets qu'il perd.", "De longues défenses, un pelage d'un autre âge et une ficelle qui fait trois fois le tour de son corps. Il n'a rien oublié."],
    { eye: "round", iris: "#6B7BA8", lid: .2, mouth: "none" },
    { hello: ["Je me souviens d'hier. Et d'avant-hier. Et de…", "Tu as bien dormi ? Je m'en souviendrai."], good: ["Une date de plus à garder.", "Ça, je ne l'oublierai pas."], mid: ["Je note ça quelque part… avec mes lunettes.", "Presque. Je m'en souviens, c'est déjà ça."], bad: ["Je ne l'oublie pas. Je ne t'en veux pas non plus.", "Un nœud de plus pour demain."] }, { k: "carnet", v: 100 }),
  baleine: NP2(["Écumette", "Sonalène", "Abyssonge"], "abysses", 22, "cobalt", ["Lente", "Apaisante"], "Je te réponds. Compte jusqu'à vingt et un.",
    ["Elle murmure en dormant, si bas qu'on croit entendre la mer. Elle répond toujours un peu après.", "Casquette de capitaine sur la tête, elle chante sans viser personne, et c'est pour ça que son chant arrive à tous.", "Des étoiles courent sur son dos et ses bulles forment des lettres. Son chant met une saison entière à arriver."],
    { eye: "round", iris: "#35C2B0", lid: .15, mouth: "smile" },
    { hello: ["Mmmh… je te réponds, mais compte jusqu'à vingt et un.", "L'eau est calme. Le défi arrive."], good: ["Mon chant arrivera loin.", "Quelle belle vague de réponses."], mid: ["Je réponds un peu en retard. Comme toujours.", "On a nagé, c'est déjà bien."], bad: ["Ce n'était pas la bonne vague. Je reste avec toi.", "Le fond est calme. On y retourne demain."] }, { k: "gems", v: 3000 }),
  araignee: NP2(["Filine", "Tisseline", "Arachnelle"], "fil", 23, "saffron", ["Méticuleuse", "Réservée"], "Je ne tends pas de piège. Je tends des liens.",
    ["Elle tisse de petits liens entre une date et un lieu, un nom et un visage. Elle les cache de peur qu'on les prenne pour des pièges.", "Elle voit les liens entre les gens autant qu'entre les mots. Elle ne s'en sert pas : elle les garde propres.", "Un fil au bout de chaque patte. Chaque groupe d'amis est une toile qu'elle entretient en silence."],
    { eye: "round", iris: "#FFC24A", mouth: "smile", spark: true },
    { hello: ["Je tisse un lien entre toi et le défi du jour.", "Rien n'est perdu tant qu'on peut relier."], good: ["Tout se tient, tout est relié.", "Une belle toile aujourd'hui."], mid: ["Quelques fils à resserrer.", "On répare ce qui a lâché."], bad: ["Un fil a cassé. On le renoue.", "Je ne tends pas de piège, mais je me suis prise dans le mien."] }, { k: "fmts", v: 20 }),
  cigale: NP2(["Larvette", "Stridora", "Chronigale"], "temps", 24, "pine", ["Discrète", "Accueillante"], "Te revoilà. Je comptais.",
    ["Elle dort sous une racine, chante un peu, puis se rendort. Elle ne sait pas combien de temps.", "Elle chante au réveil, très fort, pour savoir s'il reste quelqu'un. Elle compte les jours manqués sur ses ailes.", "Elle garde dans ses bras la carapace où elle a dormi. Elle sort pour ceux qui sont là chaque jour, et attend ceux qui sont partis."],
    { eye: "round", iris: "#46B5A0", lid: .1, mouth: "calm" },
    { hello: ["Te revoilà. Je comptais.", "Je chante pour que tu saches que je suis là."], good: ["Chant d'été, victoire d'été.", "Ça valait le réveil."], mid: ["Quelques jours à rattraper, mais ça va.", "Je retourne ranger mes ailes."], bad: ["Rien de grave. Le temps reviendra.", "Je compte sur toi demain."] }, { k: "streak", v: 17 })
});
// conditions du nouveau chapitre (voir debloc) ; un familier absent de cette table garde la sienne, comptée depuis le nouveau départ
const NEED_V2 = {
  panda: ["plays", 3], fennec: ["plays", 20], chouette: ["plays", 30], cigale: ["plays", 45],
  colibri: ["games", 45], faon: ["games", 80], tortueninja: ["games", 120],
  tigre: ["gems", 1000], aigleair: ["gems", 3000], baleine: ["gems", 7000],
  aigle: ["fmts", 15], araignee: ["fmts", 35], lion: ["wins", 5]
};
Object.keys(SPECIES).forEach(id => {
  const o = SPECIES[id].need, [k, v] = NEED_V2[id] || (o ? [o.k, o.v] : []);
  if (o) SPECIES[id].need = debloc(o, { k, v }, "n_");
  else Object.defineProperty(SPECIES[id], "need", { enumerable: true, get: () => nvEtape(id) }); // les cinq du départ : libres avant, à rencontrer ensuite
});
ITEMS.species.list = Object.entries(SPECIES).map(([id, S]) => ({ id, label: S.names[0], get need() { return S.need; } }));

/* ---------- histoire : chapitres 1 à 5, chapitre de saison, répliques, relations ---------- */
Object.assign(STORY, {
  luciole: { c: ["Lueurette est minuscule et clignote à un rythme très régulier, toujours le même, sans savoir pourquoi. Elle suit ceux qui la regardent, de peur de s'éteindre toute seule.", "Luminelle comprend qu'une lumière sert surtout à montrer ce qui est déjà là. Elle éclaire le coin d'une page, un mot à moitié effacé, et le garde net aussi longtemps qu'on le regarde.", "Aurélume garde au creux des mains une lumière qui indique, dans la nuit, le chemin d'un autre Veilleur. Elle clignote à 14 h 30 précises, et ceux qui l'ont vue disent que le jour passe un peu plus doucement."], s: "une lumière n'a pas besoin d'être grande, seulement d'arriver au bon moment." },
  elephant: { c: ["Ivoirin noue une ficelle autour de sa trompe chaque fois qu'il apprend quelque chose, pour ne pas l'oublier. Il en est déjà à douze nœuds, et il ne les défait jamais.", "Mémivoire retient tout : la date, l'heure, la couleur du ciel ce jour-là. Il remercie les objets qu'il perd, car il sait toujours où ils sont. Ses souvenirs sont si nombreux qu'il avance plus lentement que les autres.", "Mammouthéon ressemble à un monument : de longues défenses recourbées, un pelage d'un autre âge, une ficelle de nœuds qui fait trois fois le tour de son corps. Il n'a rien oublié. Il dit que c'est une façon d'être fidèle, et que c'est aussi une charge."], s: "tout garder est une façon d'aimer, et parfois une façon de ne pas avancer." },
  baleine: { c: ["Écumette murmure en dormant, si bas qu'on croit entendre la mer. Quand on lui pose une question, elle répond, mais toujours un peu après.", "Sonalène apprend que son chant ne s'adresse à personne en particulier, et que c'est pour cela qu'il arrive à tous. Elle le garde pour une seule nuit par saison, quand le fil vibre le plus fort.", "Abyssonge est si grande que ses bulles forment des lettres. Son chant traverse l'océan pendant une saison entière avant d'atteindre quelqu'un. Elle ne s'en inquiète pas : un chant arrive toujours à l'heure de celui qui l'écoute."], s: "ce qu'on transmet arrive toujours, même tard." },
  araignee: { c: ["Filine tisse de petits liens entre les choses : un nom et un lieu, une date et un visage. Elle les cache dans un coin, de peur qu'on les prenne pour des pièges.", "Tisseline découvre qu'elle voit les liens entre les gens autant qu'entre les mots : qui est ami de qui, qui cherche qui. Elle ne s'en sert pas, elle les garde propres.", "Arachnelle tient au bout de chaque patte un fil si fin qu'on ne le voit que de profil. Chaque groupe d'amis est une toile qu'elle entretient en silence, nœud après nœud."], s: "un lien se tisse avec soin, et on le tient à plusieurs." },
  cigale: { c: ["Larvette dort sous une racine et ne sait pas combien de temps. Elle sort de terre de temps en temps, chante un peu, puis retourne dormir.", "Stridora chante au réveil, très fort, pour s'assurer qu'il reste quelqu'un pour l'entendre. Elle compte sur ses ailes les jours manqués, et se trompe presque toujours d'un.", "Chronigale garde chez elle un sablier de cuivre qui ne se vide jamais tout à fait. Elle sort pour ceux qui sont là chaque jour, et attend ceux qui sont partis."], s: "le temps passé n'est pas perdu tant que quelqu'un le garde." }
});
Object.assign(STORY_MORE, {
  luciole: [
    "Aurélume suivit Vibracolibri pendant tout un après-midi sans qu'il la remarque. Elle clignotait. Il battait des ailes. À la fin, il s'arrêta au milieu du vol et regarda ce petit point qui revenait toujours au même endroit. Elle crut qu'il allait la chasser. Il lui demanda seulement de recommencer, plus lentement, pour compter. Elle clignota vingt et une fois.",
    "Son morceau de carte est celui des heures : ce qui n'existe qu'à un moment précis. Un marché qui n'ouvre qu'à l'aube, un pont qu'on ne voit qu'à marée basse. Les cartographes n'ont pas su les dessiner, faute de savoir quand regarder. Aurélume les note au crayon de lumière, mais seulement quand quelqu'un l'a regardée assez longtemps pour y croire."
  ],
  elephant: [
    "Mammouthéon vint voir Banquisa pour comparer leurs mémoires. Il énuméra cent dates ; elle en donna une. « C'est tout ? » demanda-t-il. « C'est celle d'hier », dit-elle. Il chercha la date d'hier parmi les siennes et ne la trouva pas : il n'avait pas pensé à la noter. Il resta un moment silencieux, puis noua sa première ficelle depuis longtemps.",
    "Son morceau de carte est celui des lieux tels qu'ils étaient : un village avant sa première route, une vallée avant son premier mur. Ils ne figurent sur aucune carte actuelle. Mammouthéon les redessine de mémoire, mais seulement quand quelqu'un lui demande à quoi ça ressemblait. Un souvenir que personne ne demande reste lourd."
  ],
  baleine: [
    "Tornaigle voulut porter le chant d'Abyssonge. Il le cria à tous les vents, et le chant se perdit. Abyssonge ne dit rien. Elle chanta de nouveau, plus bas. Cette fois, le vent le porta sans le raconter : Tornaigle apprit à tenir un message sans le dire. La note arriva à l'autre bout du monde une saison plus tard, intacte.",
    "Son morceau de carte est celui des profondeurs, que personne n'a vues. Les cartographes y ont écrit « ici, des monstres », par prudence. Abyssonge y chante pour dire qu'il n'y en a pas. Elle n'est jamais sûre d'être crue. Chaque fois que tu cherches un nom au fond d'un fleuve, un fond se dessine."
  ],
  araignee: [
    "Perlodragon s'arrêta devant la toile d'Arachnelle et lui demanda ce qu'elle attrapait. « Rien, dit-elle. Je relie. » Il lui demanda de relier deux de ses questions. Elle y passa une nuit. Le matin, la toile avait une forme qu'aucun des deux n'avait prévue, et ils n'en parlèrent plus.",
    "Son morceau de carte est celui des liens : les routes entre deux lieux, mais aussi les amitiés, les héritages, les dettes. Aucun cartographe ne les dessinait, faute de savoir où les poser. Arachnelle les tisse avec sa soie, qu'elle ne retrouve pas. Elle ne s'en plaint jamais. Chaque fois que tu joues avec d'autres, un lien s'ajoute."
  ],
  cigale: [
    "Chronigale remonta voir Banquisa après un long sommeil. « Combien de temps ? » demanda-t-elle. « Trois couches », dit la tortue. Elle fit le compte sur ses ailes et se trompa d'une. Banquisa ne la corrigea pas. Elle lui montra la couche manquante, sous le glacier, et dit qu'elle l'avait gardée au chaud.",
    "Son morceau de carte est celui des retours : l'ordre dans lequel les choses reviennent. Les cartographes dessinaient des lieux, pas des retours. Chronigale les dessine en cercle. Elle ne sait pas exactement ce qu'elle a fait pendant ses sommeils, mais les retours qu'elle a tracés tiennent, et elle en est fière."
  ]
});
Object.assign(STORY_SEASON, {
  luciole: "À la fin de la saison, Aurélume clignote plus longtemps que d'habitude, comme pour finir une phrase commencée il y a très longtemps. Elle ne sait pas laquelle. Elle attend, sans inquiétude, que quelqu'un la lui lise.",
  elephant: "À la fin de la saison, Mammouthéon défait un nœud. Un seul. Il dit qu'il l'a choisi longtemps, et qu'il ne le regrette pas. Il ne dit pas ce qu'il y avait dedans.",
  baleine: "Le chant d'Abyssonge de la saison précédente arrive aujourd'hui. Elle l'écoute avec toi, sans rien dire, parce qu'elle sait qu'il est en retard et qu'il est quand même arrivé.",
  araignee: "À la fin de la saison, Arachnelle compte les fils de la toile. Il y en a plus qu'au début. Elle ne dit pas lesquels sont les siens. Elle dit seulement qu'elle a relié quelques mains de plus, et que ça tient.",
  cigale: "À la fin de la saison, Chronigale chante, et son chant est plus court qu'avant. Elle dit que c'est parce qu'elle a moins de choses à rattraper. Elle ne s'est pas endormie une seule fois. Elle ne sait pas si elle doit s'en réjouir."
});
Object.assign(LINES_MORE, {
  luciole: { hello: ["Je suis là. Enfin, là, puis là.", "Un petit clignotement pour dire bonjour."], good: ["J'ai brillé jusqu'au bout, et tu m'as regardée.", "Ça valait la peine de ne pas s'éteindre."], mid: ["Je brille à moitié. C'est déjà de la lumière.", "On a éclairé un coin. Demain, deux."], bad: ["Je me suis éteinte, mais je suis revenue.", "Ne pars pas tout de suite, regarde-moi encore un peu."] },
  elephant: { hello: ["Hier, tu as joué à cette heure-là. Je m'en souviens.", "Où ai-je mis mes lunettes ? Sur mon front, je crois."], good: ["Je noue une ficelle pour ça.", "Une belle journée, bien rangée dans ma mémoire."], mid: ["Je l'ai noté. À la bonne page, cette fois.", "Ni bien ni mal : un souvenir comme un autre."], bad: ["Je m'en souviendrai, mais gentiment.", "On ne défait pas ce nœud-là, on en noue un autre à côté."] },
  baleine: { hello: ["Je te réponds. Pas tout de suite.", "Un chant, une question : on avance."], good: ["Ça résonne jusqu'au fond.", "Ton score voyage déjà. Il arrivera."], mid: ["La vague est passée à moitié. Je la suivrai.", "On nage, doucement. C'est déjà beaucoup."], bad: ["Ce n'est pas grave. Le fond est large.", "J'ai entendu ce que tu n'as pas dit."] },
  araignee: { hello: ["Un fil de plus, et la journée tient.", "Chaque question est un nœud. Allons-y."], good: ["Tout est bien tendu.", "Même les petits fils ont tenu."], mid: ["Un fil à resserrer, et ça ira.", "Ça se noue. Doucement."], bad: ["Un nœud a lâché. On repart du dernier.", "Je ne tends pas de piège, mais je m'excuse quand même."] },
  cigale: { hello: ["Te voilà. Je ne comptais pas, enfin si.", "Bonjour, bonjour. Le temps passe bien avec toi."], good: ["Un chant dont je me souviendrai longtemps.", "Je chante pour toi. Sans modération."], mid: ["Un bon chant, un peu court.", "Je range mes ailes, et je reviens."], bad: ["Je compte sur le prochain.", "Rien n'est perdu, les cycles reviennent."] }
});
Object.assign(REL, {
  "luciole>colibri": ["{n} de {p} bat des ailes sans se poser. Moi, je clignote sans bouger. On s'accorde bien."],
  "colibri>luciole": ["{n} de {p} clignote toujours au même endroit. Je compte ses éclats."],
  "elephant>tortue": ["{n} de {p} garde les années en couches. Moi, en nœuds. On compare, parfois."],
  "tortue>elephant": ["{n} de {p} se souvient de tout. Moi, de l'important."],
  "elephant>ours": ["{n} de {p} pose une pierre à chaque échec. Je noue une ficelle à chaque souvenir."],
  "ours>elephant": ["{n} de {p} porte beaucoup. On se comprend sans parler."],
  "baleine>aigleair": ["{n} de {p} porte mon chant sans le raconter. Il apprend."],
  "aigleair>baleine": ["{n} de {p} répond toujours après les autres. Moi, avant. On se complète."],
  "araignee>dragonperle": ["{n} de {p} pose des questions. Moi, je tisse les réponses ensemble."],
  "dragonperle>araignee": ["{n} de {p} relie mes questions. Je ne sais pas comment elle fait."],
  "cigale>tortue": ["{n} de {p} a gardé la couche que j'avais manquée."],
  "tortue>cigale": ["{n} de {p} revient toujours. Je garde sa place."],
  "cigale>koala": ["{n} de {p} dort par choix. Moi, par cycle. On se croise au réveil."],
  "koala>cigale": ["{n} de {p} dort par cycles. Moi, par plaisir. On se comprend."]
});
PET_PAIRS.push(["luciole", "colibri"], ["elephant", "tortue"], ["baleine", "aigleair"], ["araignee", "dragonperle"], ["cigale", "koala"]);
