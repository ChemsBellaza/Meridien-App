/* ---------- Veilleurs « kawaii premium » (v143) ----------
   Refonte visuelle des 24 familiers, piste A « L'Aventurier » validée par le propriétaire (17 déc. 2026).
   Remplace le dessin de creatureSVG (p4_draw.js) sans rien changer d'autre : espèces, stades, déblocages,
   variantes chromatiques (SHINY), effets d'évolution (evoFX), humeurs (opt.mood) et silhouettes (opt.sil).
   Règles du dessin : contour encre, aplats, une signature visible aux trois stades ; stade 1 bébé assis,
   stade 2 debout avec un seul objet, stade 3 posé et majestueux. Le Renard sert de référence. */
const MASCOT = (() => {
let C = {}, INK = "#2B2240", SIL = false, MOOD = null;
const f = n => +n.toFixed(2), pt = (x, y) => f(x) + " " + f(y);
const OL = (w = 2.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const col = c => SIL ? "#1F1A2B" : c;
const pth = (d, fill, line = true, w) => `<path d="${d}" fill="${col(fill)}" ${line ? OL(w) : ""}/>`;
const ell = (cx, cy, rx, ry, fill, rot = 0, line = true) => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${col(fill)}"${rot ? ` transform="rotate(${rot} ${f(cx)} ${f(cy)})"` : ""} ${line ? OL() : ""}/>`;
const sell = (cx, cy, rx, ry, m, s, rot = 0) => ell(cx, cy, rx, ry, s, rot) + ell(cx - rx * .08, cy - ry * .1, rx * .88, ry * .86, m, rot, false);
const lin = (d, w = 2, c) => `<path d="${d}" fill="none" stroke="${c || INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function flame(x, y, s, c1, c2) {
  const o = `M${pt(x, y - s * 1.7)}C${pt(x + s * .4, y - s)} ${pt(x + s * 1.15, y - s * .6)} ${pt(x + s * .9, y + s * .2)}C${pt(x + s * .75, y + s * .8)} ${pt(x + s * .3, y + s)} ${pt(x, y + s)}C${pt(x - s * .3, y + s)} ${pt(x - s * .75, y + s * .8)} ${pt(x - s * .9, y + s * .2)}C${pt(x - s * 1.15, y - s * .6)} ${pt(x - s * .5, y - s * .8)} ${pt(x - s * .2, y - s * 1.25)}C${pt(x - s * .05, y - s * 1.1)} ${pt(x, y - s * 1.4)} ${pt(x, y - s * 1.7)}Z`;
  const i = `M${pt(x, y - s * .9)}C${pt(x + s * .3, y - s * .3)} ${pt(x + s * .5, y + s * .2)} ${pt(x, y + s * .8)}C${pt(x - s * .5, y + s * .2)} ${pt(x - s * .3, y - s * .3)} ${pt(x, y - s * .9)}Z`;
  return pth(o, c2) + (SIL ? "" : pth(i, c1, false));
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// oreille : A base externe, B pointe, Cc base interne ; tip = part sombre ; burn = petite flamme à la pointe
function ear(A, B, Cc, o = {}) {
  const bulge = (p, q, k) => { const m = mix(p, q, .5), dx = q[1] - p[1], dy = -(q[0] - p[0]), L = Math.hypot(dx, dy); return [m[0] + dx / L * k, m[1] + dy / L * k]; };
  const sd = A[0] < 60 ? 1 : -1;
  const q1 = bulge(A, B, 4 * sd), q2 = bulge(B, Cc, 3 * sd);
  let s = pth(`M${pt(...A)}Q${pt(...q1)} ${pt(...B)}Q${pt(...q2)} ${pt(...Cc)}Z`, C.main);
  const a2 = mix(A, B, .38), c2 = mix(Cc, B, .38), m = mix(mix(A, Cc, .5), B, .18);
  if (!SIL) s += pth(`M${pt(...a2)}Q${pt(...mix(a2, B, .4))} ${pt(...mix(B, m, .2))}Q${pt(...mix(c2, B, .4))} ${pt(...c2)}Q${pt(...m)} ${pt(...a2)}Z`, o.inner || C.belly, false);
  if (o.tip && !SIL) { const a3 = mix(A, B, .72), c3 = mix(Cc, B, .72); s += pth(`M${pt(...a3)}Q${pt(...mix(q1, B, .7))} ${pt(...B)}Q${pt(...mix(q2, B, .7))} ${pt(...c3)}Q${pt(...mix(mix(a3, c3, .5), B, -.15))} ${pt(...a3)}Z`, o.tip, false); }
  s += `<path d="M${pt(...A)}Q${pt(...q1)} ${pt(...B)}Q${pt(...q2)} ${pt(...Cc)}" fill="none" ${OL()}/>`;
  if (o.burn) s += flame(B[0] + sd * .5, B[1] - 1, o.burn, C.fl1, C.fl2);
  return s;
}
function eye(x, y, r, kind = "open", side = 1) {
  if (SIL) return "";
  if (MOOD === "joy") kind = "wink";
  if (MOOD === "sad") { kind = "open"; if (side > 0) return eye(x, y, r, "open", -1) + pth(`M${pt(x + r * .7, y + r * .8)}q${f(r * .35)} ${f(r * .6)} 0 ${f(r * .85)}q${f(-r * .35)} ${f(-r * .25)} 0 ${f(-r * .85)}Z`, "#7FD0FF", false); }
  if (kind === "wink") return lin(`M${pt(x - r * .95, y + r * .1)}Q${pt(x, y - r * 1.1)} ${pt(x + r * .95, y + r * .1)}`, 2.8);
  let s = `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r * .82)}" ry="${f(r)}" fill="#1F1830"/>`;
  s += `<ellipse cx="${f(x)}" cy="${f(y + r * .45)}" rx="${f(r * .55)}" ry="${f(r * .38)}" fill="${C.iris||C.fl2}" opacity=".9"/>`;
  s += `<circle cx="${f(x - r * .25)}" cy="${f(y - r * .38)}" r="${f(r * .36)}" fill="#fff"/><circle cx="${f(x + r * .32)}" cy="${f(y + r * .3)}" r="${f(r * .15)}" fill="#fff"/>`;
  if (kind === "lash") s += pth(`M${pt(x + side * r * .62, y - r * .6)}Q${pt(x + side * r * 1.15, y - r * .85)} ${pt(x + side * r * 1.45, y - r * 1.25)}Q${pt(x + side * r * 1.1, y - r * .45)} ${pt(x + side * r * .78, y - r * .3)}Z`, "#1F1830", false);
  if (kind === "sly") s += `<path d="M${pt(x - r * 1.2, y - r * 1.25)}H${f(x + r * 1.2)}V${f(y - r * (side > 0 ? .35 : .55))}H${f(x - r * 1.2)}Z" fill="${C.main}"/>` + lin(`M${pt(x - r * .95, y - r * (side > 0 ? .35 : .55))}L${pt(x + r * .95, y - r * (side > 0 ? .35 : .55))}`, 2.2);
  return s;
}
const fang = (mx, my, k = 1, open = false) => SIL ? "" : MOOD === "sad" ? lin(`M${pt(mx - 4 * k, my + 2 * k)}Q${pt(mx, my - 1.5 * k)} ${pt(mx + 4 * k, my + 2 * k)}`, 2) : (open || MOOD === "joy")
  ? pth(`M${pt(mx - 6 * k, my - 1)}Q${pt(mx, my + 8 * k)} ${pt(mx + 6 * k, my - 1)}Q${pt(mx, my + 1.5 * k)} ${pt(mx - 6 * k, my - 1)}Z`, "#7A2638", true, 1.8) + `<ellipse cx="${f(mx)}" cy="${f(my + 4.2 * k)}" rx="${f(2.8 * k)}" ry="${f(1.6 * k)}" fill="#FF8DA1"/><path d="M${pt(mx + 3.4 * k, my - .1)}l${f(-1.3 * k)} ${f(3 * k)}l${f(-1.3 * k)} ${f(-2.7 * k)}Z" fill="#fff"/>`
  : lin(`M${pt(mx - 5 * k, my)}Q${pt(mx - 2.5 * k, my + 2.8 * k)} ${pt(mx, my + .3)}Q${pt(mx + 2.5 * k, my + 2.8 * k)} ${pt(mx + 5 * k, my)}`, 1.9) + `<path d="M${pt(mx + 1.6 * k, my + 1.3 * k)}l${f(1.2 * k)} ${f(2.8 * k)}l${f(1.1 * k)} ${f(-2.4 * k)}Z" fill="#fff" ${OL(1.1)}/>`;
const nose = (x, y, k = 1) => SIL ? "" : pth(`M${pt(x - 3 * k, y - 1.2 * k)}Q${pt(x, y - 2.6 * k)} ${pt(x + 3 * k, y - 1.2 * k)}Q${pt(x + 1, y + 2.2 * k)} ${pt(x, y + 2.2 * k)}Q${pt(x - 1, y + 2.2 * k)} ${pt(x - 3 * k, y - 1.2 * k)}Z`, "#2B2240", false) + `<ellipse cx="${f(x - k)}" cy="${f(y - .9 * k)}" rx="${f(1 * k)}" ry="${f(.6 * k)}" fill="#fff" opacity=".7"/>`;
const cheeks = (hy, dx, dy, kind) => SIL ? "" : [-1, 1].map(sd => kind === "flame"
  ? `<g opacity=".9">${pth(`M${pt(60 + sd * dx - 3, hy + dy + 1.6)}q${f(sd * 0)} -4 ${f(3)} -5.2q-.4 2.4 1.2 3.2q.6-1.4 1.4-1.8q1 2.6-1.2 4.2Z`.replace(/q/g, "q"), C.fl2, false)}</g>`
  : `<ellipse cx="${f(60 + sd * dx)}" cy="${f(hy + dy)}" rx="3.6" ry="2.2" fill="${C.cheek}" opacity=".75"/>`).join("");
// masque crème en cœur (signature), découpé par la tête
function mask(id, hy, rx, ry) {
  if (SIL) return "";
  return `<clipPath id="${id}"><ellipse cx="60" cy="${hy}" rx="${rx}" ry="${ry}"/></clipPath><path clip-path="url(#${id})" d="M${pt(60 - rx, hy + 1)}Q${pt(60 - rx * .45, hy - ry * .45)} ${pt(60, hy + ry * .2)}Q${pt(60 + rx * .45, hy - ry * .45)} ${pt(60 + rx, hy + 1)}V${f(hy + ry + 2)}H${f(60 - rx)}Z" fill="${C.belly}"/><ellipse cx="60" cy="${hy}" rx="${rx}" ry="${ry}" fill="none" ${OL()}/>`;
}
const head = (id, hy, rx, ry) => sell(60, hy, rx, ry, C.main, C.shade) + mask(id, hy, rx, ry);
// queue dodue (local : base en 0,0, pointe vers le haut) avec bout-braise
function tail(x, y, rot, len, w, fl, curl = 0) {
  const d = `M${pt(-w * .35, 0)}C${pt(-w * 1.05, -len * .25)} ${pt(-w * .95 + curl, -len * .75)} ${pt(curl * .6, -len)}C${pt(w * .95 + curl, -len * .78)} ${pt(w * 1.1, -len * .3)} ${pt(w * .35, 0)}Z`;
  const tipD = `M${pt(-w * .82 + curl * .7, -len * .66)}C${pt(-w * .5 + curl, -len * .98)} ${pt(w * .5 + curl, -len * .98)} ${pt(w * .84 + curl * .7, -len * .66)}Q${pt(curl * .7, -len * .58)} ${pt(-w * .82 + curl * .7, -len * .66)}Z`;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})">${pth(d, C.main)}${SIL ? "" : pth(tipD, C.belly, false) + `<path d="${d}" fill="none" ${OL()}/>`}${fl ? flame(curl * .6, -len - fl * .5, fl, C.fl1, C.fl2) : ""}</g>`;
}
// mèche du front : stade 1 éteinte, puis flamme
const tuft = (x, y) => pth(`M${pt(x - 4, y + 3)}C${pt(x - 6, y - 4)} ${pt(x - 1, y - 9)} ${pt(x + 4, y - 7)}C${pt(x + 7, y - 5.5)} ${pt(x + 5, y - 1.5)} ${pt(x + 2.4, y - 2.6)}C${pt(x + 3.6, y - 4.4)} ${pt(x + 1.4, y - 5.2)} ${pt(x, y - 3.6)}C${pt(x - 1.4, y - 2)} ${pt(x - .5, y + 1)} ${pt(x + 3, y + 3)}Z`, C.main);
const shadow = rx => SIL ? "" : `<ellipse cx="60" cy="108" rx="${rx}" ry="4.5" fill="#000" opacity=".16"/>`;
const sock = (x, y, rx, ry, rot = 0) => ell(x, y, rx, ry, C.dark, rot);

/* ---------- outils communs ---------- */
const R = [
  { hy: 60, rx: 27, ry: 23.5, by: 95, brx: 16.5, bry: 12.5, ex: 11.5, ey: 4, er: 6.8, ny: 10, my: 14.4, ck: [20, 12], top: 36.5 },
  { hy: 51, rx: 25, ry: 22, by: 88, brx: 17, bry: 16, ex: 11, ey: 3, er: 6.2, ny: 9, my: 13.2, ck: [19, 11], top: 29 },
  { hy: 45, rx: 24.5, ry: 21.5, by: 86, brx: 18.5, bry: 18.5, ex: 11.5, ey: 3, er: 6.2, ny: 9, my: 13, ck: [19, 11], top: 23.5 }];
const glow = (id, x, y, r, c, o = .85) => SIL ? "" : `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#${id})"/>`;
const star = (x, y, r, c, w = 1.6) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; d += (i ? "L" : "M") + pt(x + rr * Math.cos(a), y + rr * Math.sin(a)); } return pth(d + "Z", c, true, w); };
const sparkle = (x, y, r, c = "#fff") => SIL ? "" : `<path d="M${pt(x, y - r)}Q${pt(x, y)} ${pt(x + r, y)}Q${pt(x, y)} ${pt(x, y + r)}Q${pt(x, y)} ${pt(x - r, y)}Q${pt(x, y)} ${pt(x, y - r)}Z" fill="${c}"/>`;
const circ = (x, y, r, c, line = true) => ell(x, y, r, r, c, 0, line);
const rear = (x, y, r, main, inner) => circ(x, y, r, main) + (SIL || !inner ? "" : circ(x + (60 - x) * .06, y + r * .1, r * .58, inner, false));
function ruffAt(cx, y0, w, h, n = 7, bump = 6.5, c) { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([cx - w / 2 + t * w, y0 + Math.sin(t * Math.PI) * h]); }
  let d = `M${pt(...pts[0])}`; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1], m = mix(a, b, .5), dx = b[1] - a[1], dy = -(b[0] - a[0]), L = Math.hypot(dx, dy); d += `Q${pt(m[0] - dx / L * bump, m[1] - dy / L * bump)} ${pt(...b)}`; }
  return pth(d + `Q${pt(cx, y0 - 7)} ${pt(...pts[0])}Z`, c || C.belly); }
// queue dodue (locale : base 0,0 vers le haut)
function ftail(x, y, rot, len, w, o = {}) { const curl = o.curl || 0;
  const d = `M${pt(-w * .35, 0)}C${pt(-w * 1.05, -len * .25)} ${pt(-w * .95 + curl, -len * .75)} ${pt(curl * .6, -len)}C${pt(w * .95 + curl, -len * .78)} ${pt(w * 1.1, -len * .3)} ${pt(w * .35, 0)}Z`;
  const tipD = `M${pt(-w * .82 + curl * .7, -len * .66)}C${pt(-w * .5 + curl, -len * .98)} ${pt(w * .5 + curl, -len * .98)} ${pt(w * .84 + curl * .7, -len * .66)}Q${pt(curl * .7, -len * .58)} ${pt(-w * .82 + curl * .7, -len * .66)}Z`;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})">${pth(d, o.main || C.main)}${SIL || !o.tip ? "" : pth(tipD, o.tip, false) + `<path d="${d}" fill="none" ${OL()}/>`}${o.end ? o.end(curl * .6, -len) : ""}</g>`; }
// aile en plumes (locale : épaule 0,0, vers le bas-extérieur) sd = côté
function wing(x, y, sd, len, w, main, tip, rot = 0) {
  const d = `M${pt(0, -w * .3)}C${pt(sd * len * .5, -w * .9)} ${pt(sd * len * 1.05, -w * .2)} ${pt(sd * len, w * .5)}Q${pt(sd * len * .78, w * .55)} ${pt(sd * len * .72, w * .95)}Q${pt(sd * len * .5, w * .85)} ${pt(sd * len * .42, w * 1.15)}Q${pt(sd * len * .2, w)} ${pt(0, w * .8)}Z`;
  const t = `M${pt(sd * len * .62, -w * .25)}C${pt(sd * len * .9, -w * .2)} ${pt(sd * len * 1.04, 0)} ${pt(sd * len, w * .5)}Q${pt(sd * len * .78, w * .55)} ${pt(sd * len * .72, w * .95)}Q${pt(sd * len * .62, w * .4)} ${pt(sd * len * .62, -w * .25)}Z`;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})">${pth(d, main)}${SIL || !tip ? "" : pth(t, tip, false) + `<path d="${d}" fill="none" ${OL()}/>`}</g>`; }
const beak = (x, y, k = 1, c, cs) => pth(`M${pt(x - 4.2 * k, y - 1.5 * k)}Q${pt(x, y - 3.4 * k)} ${pt(x + 4.2 * k, y - 1.5 * k)}Q${pt(x + 1.5 * k, y + 4.2 * k)} ${pt(x, y + 4.6 * k)}Q${pt(x - 1.5 * k, y + 4.2 * k)} ${pt(x - 4.2 * k, y - 1.5 * k)}Z`, c) + (SIL ? "" : lin(`M${pt(x - 3 * k, y)}Q${pt(x, y + 1.2 * k)} ${pt(x + 3 * k, y)}`, 1.2, cs));
const M = { // bouches
  w: (x, y, k) => fang(x, y, k), wo: (x, y, k) => fang(x, y, k, true),
  smile: (x, y, k = 1) => SIL ? "" : lin(`M${pt(x - 4.5 * k, y - .5)}Q${pt(x, y + 3.6 * k)} ${pt(x + 4.5 * k, y - .5)}`, 2),
  open: (x, y, k = 1) => SIL ? "" : pth(`M${pt(x - 5 * k, y - 1)}Q${pt(x, y + 8 * k)} ${pt(x + 5 * k, y - 1)}Q${pt(x, y + 1.5 * k)} ${pt(x - 5 * k, y - 1)}Z`, "#7A2638", true, 1.8) + `<ellipse cx="${f(x)}" cy="${f(y + 4 * k)}" rx="${f(2.6 * k)}" ry="${f(1.5 * k)}" fill="#FF8DA1"/>`,
  o: (x, y) => SIL ? "" : `<ellipse cx="${f(x)}" cy="${f(y + 1.5)}" rx="2.3" ry="2.9" fill="#7A2638" ${OL(1.6)}/>`,
  calm: (x, y, k = 1) => SIL ? "" : lin(`M${pt(x - 3.2 * k, y)}Q${pt(x, y + 2.2 * k)} ${pt(x + 3.2 * k, y)}`, 1.9),
  buck: (x, y, k = 1) => SIL ? "" : lin(`M${pt(x - 4.5 * k, y - 1)}Q${pt(x - 2.2 * k, y + 2 * k)} ${pt(x, y - .5)}Q${pt(x + 2.2 * k, y + 2 * k)} ${pt(x + 4.5 * k, y - 1)}`, 1.9) + `<rect x="${f(x - 2.3 * k)}" y="${f(y)}" width="${f(4.6 * k)}" height="${f(3.6 * k)}" rx="1" fill="#fff" ${OL(1.2)}/>`,
  sad: (x, y, k = 1) => SIL ? "" : lin(`M${pt(x - 4 * k, y + 2 * k)}Q${pt(x, y - 1.5 * k)} ${pt(x + 4 * k, y + 2 * k)}`, 2),
  none: () => "" };
function eyeK(x, y, r, kind, side) { // ajoute « half » (paupière lourde)
  if (kind === "half" && !SIL) return eye(x, y, r, "open", side) + `<path d="M${pt(x - r * 1.2, y - r * 1.3)}H${f(x + r * 1.2)}V${f(y - r * .3)}Q${pt(x, y - r * .75)} ${pt(x - r * 1.2, y - r * .3)}Z" fill="${C.main}"/>` + lin(`M${pt(x - r * .9, y - r * .38)}Q${pt(x, y - r * .78)} ${pt(x + r * .9, y - r * .38)}`, 2.2);
  if (kind === "big" && !SIL) return eye(x, y, r * 1.12, "open", side);
  if (kind === "bold" && !SIL) return eye(x, y, r, "open", side) + pth(`M${pt(x + side * r * 1.15, y - r * 1.75)}Q${pt(x, y - r * 1.95)} ${pt(x - side * r * .9, y - r * 1.3)}L${pt(x - side * r * .85, y - r * 1.05)}Q${pt(x, y - r * 1.55)} ${pt(x + side * r * 1.1, y - r * 1.4)}Z`, INK, false);
  return eye(x, y, r, kind, side); }
// masques de visage (découpés par la tête)
function face(id, R, kind, c) { if (SIL || !kind) return ""; const { hy, rx, ry } = R; let d = "";
  if (kind === "heart") d = `M${pt(60 - rx, hy + 1)}Q${pt(60 - rx * .45, hy - ry * .45)} ${pt(60, hy + ry * .2)}Q${pt(60 + rx * .45, hy - ry * .45)} ${pt(60 + rx, hy + 1)}V${f(hy + ry + 2)}H${f(60 - rx)}Z`;
  if (kind === "muzzle") return ell(60, hy + ry * .5, rx * .42, ry * .3, c || C.belly, 0, false);
  if (kind === "low") d = `M${pt(60 - rx, hy + ry * .28)}Q60 ${f(hy + ry * .05)} ${pt(60 + rx, hy + ry * .28)}V${f(hy + ry + 2)}H${f(60 - rx)}Z`;
  if (kind === "disc") d = `M${pt(60, hy - ry * .55)}C${pt(60 - rx * .5, hy - ry * 1.05)} ${pt(60 - rx * 1.15, hy - ry * .45)} ${pt(60 - rx * .9, hy + ry * .3)}C${pt(60 - rx * .7, hy + ry * .8)} ${pt(60 - rx * .2, hy + ry * .95)} ${pt(60, hy + ry * .95)}C${pt(60 + rx * .2, hy + ry * .95)} ${pt(60 + rx * .7, hy + ry * .8)} ${pt(60 + rx * .9, hy + ry * .3)}C${pt(60 + rx * 1.15, hy - ry * .45)} ${pt(60 + rx * .5, hy - ry * 1.05)} ${pt(60, hy - ry * .55)}Z`;
  if (kind === "monkey") d = `M${pt(60, hy - ry * .15)}C${pt(60 - rx * .3, hy - ry * .7)} ${pt(60 - rx * .95, hy - ry * .5)} ${pt(60 - rx * .78, hy + ry * .15)}C${pt(60 - rx * .85, hy + ry * .7)} ${pt(60 - rx * .4, hy + ry * .92)} ${pt(60, hy + ry * .92)}C${pt(60 + rx * .4, hy + ry * .92)} ${pt(60 + rx * .85, hy + ry * .7)} ${pt(60 + rx * .78, hy + ry * .15)}C${pt(60 + rx * .95, hy - ry * .5)} ${pt(60 + rx * .3, hy - ry * .7)} ${pt(60, hy - ry * .15)}Z`;
  return `<clipPath id="${id}"><ellipse cx="60" cy="${hy}" rx="${rx}" ry="${ry}"/></clipPath><path clip-path="url(#${id})" d="${d}" fill="${c || C.belly}"/><ellipse cx="60" cy="${hy}" rx="${rx}" ry="${ry}" fill="none" ${OL()}/>`; }
function arms(st, o = {}) { const c = o.paw || C.main, t = o.tip;
  const p = (x, y, rx, ry, rot) => ell(x, y, rx, ry, c, rot) + (t && !SIL ? ell(x, y + ry * .45, rx * .8, ry * .42, t, rot, false) : "");
  if (st === 0) return p(52.5, 99, 3.2, 3.8, 12) + p(67.5, 99, 3.2, 3.8, -12);
  if (st === 1) return p(42.5, 85, 4.4, 7.6, 30) + (o.noWave ? p(77.5, 85, 4.4, 7.6, -30) : ell(82, 70, 4.4, 8.4, c, 35) + (t && !SIL ? ell(84.6, 65.5, 4, 4, t) : ""));
  return p(54, 99, 4, 5.6, 6) + p(66, 99, 4, 5.6, -6); }
/* ---------- assemblage ---------- */
function build(D, st, id) {
  const r = D.rig ? { ...R[st], ...D.rig[st] } : R[st]; C = D.pal;
  const st3 = st === 2;
  let s = shadow([28, 28, 30][st]);
  s += D.back ? D.back(st, r, id) : "";
  if (!D.noBody) { s += sell(60, r.by, r.brx, r.bry, D.bodyC || C.main, D.bodyS || C.shade) + (SIL || D.noBelly ? "" : ell(60, r.by + [2.5, 3, 4][st], r.brx * .62, r.bry * .68, C.belly, 0, false));
    s += [-1, 1].map(sd => ell(60 + sd * [8.5, 9, 8][st], 105, [6.2, 6.8, 6.8][st], [3.8, 4, 4][st], D.feet || C.main)).join(""); }
  s += D.body ? D.body(st, r, id) : "";
  s += D.noArms || (D.armsAt && !D.armsAt[st]) ? "" : arms(st, D.arms || {});
  s += D.front ? D.front(st, r, id) : "";
  s += D.ears ? D.ears(st, r, id) : "";
  if (!D.noHead) s += sell(60, r.hy, r.rx, r.ry, D.headC || C.main, D.headS || C.shade) + face(id + "f", r, D.mask && D.mask(st), D.maskC);
  s += D.face ? D.face(st, r, id) : "";
  const ek = D.eyes[st], ex = D.ex ? D.ex[st] : r.ex, ey = r.hy + (D.ey ? D.ey[st] : r.ey), er = r.er * (D.er || 1);
  s += eyeK(60 - ex, ey, er, Array.isArray(ek) ? ek[0] : ek, -1) + eyeK(60 + ex, ey, er, Array.isArray(ek) ? ek[1] : ek, 1);
  if (!SIL && D.cheeks !== false) s += [-1, 1].map(sd => `<ellipse cx="${f(60 + sd * r.ck[0])}" cy="${f(r.hy + r.ck[1])}" rx="3.6" ry="2.2" fill="${C.cheek}" opacity=".75"/>`).join("");
  if (D.nose === "beak") s += beak(60, r.hy + r.ny - 1, [1.05, 1, 1][st], C.beak, C.beakS);
  else if (D.nose !== false) s += D.noseF ? D.noseF(st, r) : nose(60, r.hy + r.ny, st ? .95 : 1);
  if (D.nose !== "beak") { const mk = MOOD === "joy" && D.mouth[st] !== "none" ? "open" : MOOD === "sad" && D.mouth[st] !== "none" ? "sad" : D.mouth[st]; s += (M[mk] || M.smile)(60, r.hy + r.my, st ? .95 : 1); }
  s += D.top ? D.top(st, r, id) : "";
  s += D.over ? D.over(st, r, id) : "";
  return st3 ? `<g transform="translate(60 108) scale(.94) translate(-60 -108)">${s}</g>` : s;
}
const SP = {};
const PAL = {
  loutre: { main: "#52A9E8", shade: "#2E82C6", belly: "#E4F6FF", dark: "#173A63", accent: "#9BE3FF", accentS: "#5FC3EE", cheek: "#FF9FB8", iris: "#2F7FD0", pebble: "#C9C2D6", strap: "#FF7A59" },
  lapin: { main: "#8FC8FF", shade: "#5EA2E8", belly: "#F3F9FF", dark: "#22345E", bolt: "#FFD23F", boltS: "#E2A70F", inner: "#FFE59A", cheek: "#FFD23F", iris: "#2F5FC4", pink: "#FF8DA1" },
  ours: { main: "#A8825E", shade: "#85613F", belly: "#E8CFAA", dark: "#3A281A", rock: "#9493A2", rockS: "#6B6979", rockL: "#C4C2CE", cheek: "#F2A08A", iris: "#8A5A3C", cord: "#E5A93A", crys: "#B7A8F0" },
  tortue: { main: "#A7E2F5", shade: "#79C3DD", belly: "#EFFBFF", dark: "#1E4560", shell: "#3F7DC0", shellS: "#2C5F99", ice: "#F0FCFF", iceS: "#A9E7F8", cheek: "#FFB3C7", iris: "#2B6CB0", wool: "#FF8FA3", woolS: "#E5607A" },
  panda: { main: "#FFFFFF", shade: "#D9DAE3", belly: "#FFFFFF", dark: "#2A2A36", vest: "#E8A317", trim: "#3A2A16", red: "#D93A2B", redS: "#A82A1E", gold: "#FFD45C", bamboo: "#6CBF4A", bambooS: "#3F8F2E", cheek: "#FFB3C0", iris: "#2A2A36" },
  koala: { main: "#A2B6AA", shade: "#7E9587", belly: "#ECF3E9", dark: "#2D3B33", leaf: "#5CC24A", leafS: "#3C9131", flower: "#FF8FB4", flowerC: "#FFD84A", inner: "#F6E8EC", cheek: "#FFB0C0", iris: "#4E6B5A", stick: "#8A5A3C" },
  tigre: { main: "#7262B6", shade: "#53428F", belly: "#D2C8F0", dark: "#221A3B", glow: "#FFE15A", wisp: "#3B2D6E", wispL: "#9C8CF0", cheek: "#C9B6FF", iris: "#FFE15A", moon: "#FFE27A" },
  aigle: { main: "#79B4EC", shade: "#4E8ED0", belly: "#FFF6E6", dark: "#1F3558", beak: "#F7B733", beakS: "#D48D10", wing: "#3E76C2", wingS: "#2A5A9E", crest: "#FF8A3D", crestS: "#E0621E", cheek: "#FFB3A0", iris: "#F2C230", lens: "#9BE3FF", leather: "#8A5A3C" },
  lion: { main: "#F4BC4F", shade: "#D79A2B", belly: "#FFEBB8", dark: "#4E2C14", mane: "#F08A2A", maneS: "#C96A14", maneL: "#FFB547", gold: "#FFD24A", goldS: "#D9961A", jewel: "#E5393B", turq: "#2BC4B0", cheek: "#FF9F7A", iris: "#C2410C" },
  fennec: { main: "#F4D6A0", shade: "#D9AE6E", belly: "#FFF3DC", dark: "#5A3A1E", inner: "#F6B9A5", cloth: "#E8704A", clothS: "#B5482A", gold: "#FFC93C", goldS: "#D9961A", gem: "#2BC4B0", cheek: "#FF9F8A", iris: "#8A4B1F", gourd: "#C98A3C" },
  tortueninja: { main: "#6BBF59", shade: "#4C9A3E", belly: "#F2E9B8", dark: "#1E2A3A", shell: "#7B5B35", shellS: "#5A3F22", shellL: "#A9824E", hood: "#3B4A8A", hoodS: "#28346A", gold: "#FFC93C", cheek: "#FFB3A8", iris: "#1E2A3A" },
  singe: { main: "#B8793A", shade: "#8F5A24", belly: "#F6D9A8", face: "#F9DDB5", dark: "#3B2312", gold: "#FFC93C", goldS: "#D9961A", red: "#D93A2B", redS: "#A5261B", feather: "#E8401C", cheek: "#FF9F7A", iris: "#F2B035", peach: "#FFA8A0", peachS: "#F07A78", cloud: "#FFFFFF", cloudS: "#DCE6F5" },
  paon: { main: "#FFC94D", shade: "#E89A22", belly: "#FFF0C2", dark: "#5A2E0E", tail: "#2BB3A0", tailS: "#1E8A7C", ocR: "#FFE066", ocM: "#E8401C", ocC: "#5A2E0E", gold: "#FFE066", beak: "#E8701C", beakS: "#B5500F", cheek: "#FF9F7A", iris: "#E8701C", shade2: "#2A2333" },
  aigleair: { main: "#EEF6FB", shade: "#C5D8E6", belly: "#FFFFFF", dark: "#2D4A63", beak: "#FFC857", beakS: "#D99A1E", wing: "#9ADCF2", wingS: "#5BB8DE", gust: "#CFF3FF", cap: "#5BB8DE", cheek: "#FFB3A0", iris: "#3A7FB8", bag: "#E8A33A", bagS: "#B87A1E", paper: "#FFFFFF" },
  chouette: { main: "#7B6BB8", shade: "#5B4C96", belly: "#E9E2F7", face: "#FFF3DA", dark: "#1E1740", wing: "#5B4C96", wingL: "#8E7DD0", star: "#FFE27A", beak: "#F29A3A", beakS: "#C46E1A", gold: "#FFD45C", cheek: "#E9A0C0", iris: "#FFB627" },
  faon: { main: "#E9B27A", shade: "#CC8F55", belly: "#FFF1DD", dark: "#4B2C17", spot: "#FFF6E8", pink: "#FF8FB4", pinkS: "#E5608F", yellow: "#FFD84A", leaf: "#5CC24A", leafS: "#3C9131", antler: "#B77A4A", cheek: "#FF9FB8", iris: "#6B4226", can: "#5EC0DA", canS: "#3A93B0", inner: "#FFC7CF" },
  dragonperle: { main: "#3CC8A0", shade: "#22A07C", belly: "#F4F0C8", dark: "#0E3D33", gold: "#FFC93C", goldS: "#D9961A", mane: "#7DE8D0", maneS: "#43B8A0", pearl: "#F4FBFF", pearlS: "#A9D8F5", cheek: "#FFB3A0", iris: "#1E9E80" },
  colibri: { main: "#3DD1A8", shade: "#1E9E80", belly: "#FFF3E0", dark: "#173A33", wing: "#7BE0C9", wingS: "#3DB89A", gorget: "#FF5FA8", crest: "#FF7AB6", crestS: "#D94A8C", bloom: "#FF7AB6", bloomC: "#FFD84A", beak: "#2A2333", beakS: "#2A2333", cheek: "#FFB0C8", iris: "#FF5FA8" },
  luciole: { main: "#7A5A44", shade: "#5E4232", belly: "#FFE9A8", dark: "#2E2018", wing: "#FFF6CF", wingS: "#F2D06B", glow: "#FFE45C", glowS: "#FFB627", cheek: "#FFA08A", iris: "#FFB627", ribbon: "#FF7AB6" },
  elephant: { main: "#9AA7C7", shade: "#7A88AC", belly: "#E6EAF5", dark: "#2B3350", ear: "#B6C0DC", earIn: "#F2B8C6", tusk: "#FFF6DC", tuskS: "#D9C79A", string: "#E5A93A", fur: "#8B6B52", furS: "#6A4E3A", cheek: "#F7B3C2", iris: "#6B7BA8", book: "#D94A6A", paper: "#FFF6E0" },
  baleine: { main: "#5B8FD0", shade: "#3F6FAF", belly: "#E4F0FA", dark: "#142A4A", spout: "#CFF1FF", spoutS: "#8FD8F5", glow: "#7DF3E0", glowS: "#35C2B0", cheek: "#FFA6B8", iris: "#35C2B0", hat: "#FFFFFF", hatS: "#D6E2F0", band: "#2C5AA0" },
  araignee: { main: "#8A6BC2", shade: "#684E9E", belly: "#EADFFB", dark: "#2A1F4A", leg: "#5B4398", thread: "#FFE08A", threadS: "#E0B040", cheek: "#FFA6C8", iris: "#FFC24A", yarn: "#FF8FB4", yarnS: "#E5608F", needle: "#C9C2D6" },
  cigale: { main: "#A0904F", shade: "#7D6E36", belly: "#F4EBC4", dark: "#2A2410", wing: "#E3F6F0", wingS: "#9FD6C8", copper: "#D98A3A", copperS: "#A8601C", sand: "#FFD98A", cheek: "#FFAA90", iris: "#46B5A0" }
};
const BGC = { loutre: "#4A90E2", lapin: "#E8B417", ours: "#A58A55", tortue: "#5EC0DA", panda: "#D2453B", koala: "#4FAE4A", tigre: "#5A4A78", aigle: "#7F8EE6", lion: "#E3A72F", fennec: "#E0A458", tortueninja: "#4A5A9A", singe: "#C8372D", paon: "#FFB627", aigleair: "#7BD3EA", chouette: "#4B3F8F", faon: "#C99A5B", dragonperle: "#6E4FD6", colibri: "#7F8EE6", luciole: "#F4D35E", elephant: "#7C6FB0", baleine: "#2C5AA0", araignee: "#E26FA8", cigale: "#3FA7A0" };
const leafAt = (x, y, s, rot, c = C.leaf, cs = C.leafS) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})">${pth(`M0 0Q${f(s * .62)} ${f(-s * .45)} 0 ${f(-s * 1.5)}Q${f(-s * .62)} ${f(-s * .45)} 0 0Z`, c)}${SIL ? "" : lin(`M0 ${f(-s * .1)}L0 ${f(-s * 1.2)}`, 1.1, cs)}</g>`;
const flower = (x, y, r, c, cc) => [0, 1, 2, 3, 4].map(i => { const a = i / 5 * Math.PI * 2 - Math.PI / 2; return `<circle cx="${f(x + Math.cos(a) * r)}" cy="${f(y + Math.sin(a) * r)}" r="${f(r * .78)}" fill="${col(c)}" ${OL(1.1)}/>`; }).join("") + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .5)}" fill="${col(cc)}" ${OL(1)}/>`;
const pearl = (x, y, r, id) => glow(id, x, y, r * 2.2, "#E6F6FF", .9) + circ(x, y, r, C.pearl) + (SIL ? "" : ell(x + r * .25, y + r * .3, r * .6, r * .5, C.pearlS, 0, false) + circ(x - r * .35, y - r * .35, r * .28, "#fff", false) + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="none" ${OL()}/>`);
const strap = (x1, y1, x2, y2, w, c) => pth(`M${pt(x1 - w / 2, y1)}L${pt(x1 + w / 2, y1 + w * .3)}L${pt(x2 + w / 2, y2)}L${pt(x2 - w / 2, y2 - w * .3)}Z`, c);
const roundEars = (r, k, c, inner) => [-1, 1].map(sd => rear(60 + sd * r.rx * .8, r.hy - r.ry * .72, k, c || C.main, inner)).join("");
const wavyRuff = (y, w, h, c) => ruffAt(60, y, w, h, 7, 6.5, c);

SP.loutre = { pal: PAL.loutre, mask: () => "low",
  ears: (st, r) => roundEars(r, [5.5, 5.4, 5.2][st], C.main, C.dark),
  back: st => ftail(70, 102, [70, 62, 55][st], [28, 36, 44][st], [7, 8, 9][st], { main: C.shade, end: st === 2 ? (x, y) => pth(`M${pt(x - 4, y + 2)}q4 -10 9 -3q-3 -1 -4 3z`, C.accent) : null }),
  face: (st, r) => SIL ? "" : [-1, 1].map(sd => circ(60 + sd * 6, r.hy + r.ny + 3, .9, C.dark, false) + circ(60 + sd * 8.5, r.hy + r.ny + 1.6, .9, C.dark, false)).join(""),
  top: (st, r) => { const t = r.hy - r.ry;
    const drop = (x, y, s) => pth(`M${pt(x, y - s * 1.6)}C${pt(x + s * .9, y - s * .5)} ${pt(x + s, y + s * .7)} ${pt(x, y + s * .8)}C${pt(x - s, y + s * .7)} ${pt(x - s * .9, y - s * .5)} ${pt(x, y - s * 1.6)}Z`, C.accent) + (SIL ? "" : circ(x - s * .3, y - s * .2, s * .22, "#fff", false));
    if (st === 0) return drop(60, t + 1, 4.2);
    if (st === 1) return drop(60, t - 1, 5) + strap(36, r.hy - 9, 84, r.hy - 9, 3.4, C.strap) + [-1, 1].map(sd => circ(60 + sd * 9.5, r.hy - 10, 5.2, C.accent) + (SIL ? "" : circ(60 + sd * 9.5 - 1.5, r.hy - 11.5, 1.4, "#fff", false))).join("");
    return [-8, 0, 8].map(dx => drop(60 + dx, t + (dx ? 1 : -2), dx ? 3.4 : 4.6)).join(''); },
  over: (st, r) => st === 0 ? ell(60, 94, 6, 4.6, C.pebble) + arms(0, {}) : st === 2 ? wavyRuff(63, 46, 13, C.accent) + pth(`M${pt(55, 96)}q5 -9 10 0q-5 5 -10 0z`, "#FFD6E0") + arms(2, {}) : "",
  eyes: ["big", ["wink", "open"], ["lash", "lash"]], mouth: ["open", "open", "smile"], noseF: (st, r) => ell(60, r.hy + r.ny, 3.6, 2.6, C.dark) };

SP.lapin = { pal: PAL.lapin, mask: () => "muzzle",
  ears: (st, r) => { const t = r.hy - r.ry * .55, L = [26, 32, 36][st];
    const one = (sd, bend) => { const x = 60 + sd * 10, d = bend ? `M${pt(x - 5.5, t + 4)}C${pt(x - 7, t - L * .6)} ${pt(x + sd * 4, t - L * .9)} ${pt(x + sd * 16, t - L * .55)}C${pt(x + sd * 12, t - L * .45)} ${pt(x + 6, t - L * .4)} ${pt(x + 5.5, t + 4)}Z` : `M${pt(x - 5.8, t + 4)}C${pt(x - 8, t - L * .7)} ${pt(x - 2, t - L)} ${pt(x + sd * 2, t - L)}C${pt(x + 6, t - L)} ${pt(x + 8, t - L * .7)} ${pt(x + 5.8, t + 4)}Z`;
      return pth(d, C.main) + (SIL || bend ? "" : ell(x + sd * .4, t - L * .42, 2.6, L * .36, C.inner, 0, false)) + (st === 2 && !SIL ? pth(`M${pt(x - 2 + sd * 2, t - L + 3)}l4 -1l-2 4l4 -1l-5 7l1 -5l-3 1z`, C.bolt, true, 1.2) : ""); };
    return one(-1, false) + one(1, st === 0); },
  back: st => { const x = 79, y = 101 - st * 2, rr = [6.5, 7, 8][st]; return circ(x, y, rr, C.belly) + (st === 2 && !SIL ? pth(`M${pt(x - 1, y - rr + 1)}l3 4h-3l3 5`, "none") + lin(`M${pt(x - 1, y - rr + 2)}l3 4h-3l3 5`, 1.6, C.boltS) : ""); },
  top: (st, r) => st === 1 ? pth(`M${pt(37, r.hy - 11)}Q60 ${f(r.hy - 19)} ${pt(83, r.hy - 11)}L${pt(82, r.hy - 6)}Q60 ${f(r.hy - 14)} ${pt(38, r.hy - 6)}Z`, C.bolt) + (SIL ? "" : pth(`M${pt(58, r.hy - 16)}l4 -1l-2 3.6l3.4 -.6l-5.6 6l1.2 -4.4l-2.6.6z`, "#fff", false)) : st === 2 ? pth(`M${pt(56, r.hy - r.ry + 2)}l6 -9l-1 6l6 -3l-6 10l1 -5z`, C.bolt) : "",
  front: (st) => st === 2 ? wavyRuff(63, 44, 12) + pth(`M${pt(58, 72)}l4 -3l-1 3l3 -1l-4 5l1 -3z`, C.bolt, true, 1.2) : "",
  eyes: ["big", ["open", "wink"], ["lash", "lash"]], mouth: ["buck", "buck", "buck"], noseF: (st, r) => pth(`M${pt(57.6, r.hy + r.ny - 1.4)}h4.8l-2.4 3z`, C.pink, true, 1.4) };

SP.ours = { pal: PAL.ours, mask: () => "muzzle",
  ears: (st, r) => roundEars(r, [7, 6.8, 6.6][st], C.main, C.belly),
  face: (st, r) => rock(60, r.hy - r.ry * .55, [3.2, 3.6, 3.4][st]),
  over: (st, r) => st === 0 ? rock(60, 95, 7.5) + arms(0, {}) : "",
  front: (st, r) => { const n = [0, 3, 7][st]; if (!n) return ""; let s = lin(`M${pt(42, 70)}Q60 ${f(st === 1 ? 84 : 82)} ${pt(78, 70)}`, 1.6, SIL ? "#1F1A2B" : C.cord); for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = 44 + t * 32, y = 70 + Math.sin(t * Math.PI) * (st === 1 ? 12 : 10); s += rock(x, y + 1.5, st === 1 ? 3.2 : 2.6, i); } return (st === 2 ? wavyRuff(63, 44, 10) : "") + s; },
  top: (st, r) => st === 2 ? crystalTop(r) : "",
  eyes: ["big", "open", ["wink", "wink"]], mouth: ["smile", "open", "smile"], noseF: (st, r) => ell(60, r.hy + r.ny - .5, 4, 2.8, C.dark) };
function rock(x, y, s, seed = 1) { const n = 7; let d = ""; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2, rr = s * (.8 + .2 * Math.abs(Math.sin(seed * 3.1 + i * 1.7))); d += (i ? "L" : "M") + pt(x + rr * Math.cos(a), y + rr * Math.sin(a) * .85); }
  return pth(d + "Z", C.rock || "#9493A2", true, 1.8) + (SIL ? "" : pth(`M${pt(x - s * .5, y - s * .1)}L${pt(x - s * .1, y - s * .55)}L${pt(x + s * .3, y - s * .4)}L${pt(x, y)}Z`, C.rockL || "#C4C2CE", false)); }
function crystalTop(r) { const t = r.hy - r.ry; return [[-9, 5, -18], [0, 9, 0], [9, 5, 18]].map(([dx, h, rot]) => `<g transform="rotate(${rot} ${60 + dx} ${t + 4})">${pth(`M${pt(60 + dx - 3, t + 4)}L${pt(60 + dx - 3, t + 4 - h * .7)}L${pt(60 + dx, t + 4 - h)}L${pt(60 + dx + 3, t + 4 - h * .7)}L${pt(60 + dx + 3, t + 4)}Z`, C.crys)}</g>`).join(""); }

SP.tortue = { pal: PAL.tortue, mask: () => null,
  back: (st, r) => { const cx = 60, cy = r.by - 3, rx = r.brx + 7, ry = r.bry + 6; let s = sell(cx, cy, rx, ry, C.shell, C.shellS);
    if (!SIL) s += [[-.45, -.25], [.45, -.25], [0, -.55], [-.5, .3], [.5, .3]].map(([a, b]) => ell(cx + a * rx, cy + b * ry, rx * .2, ry * .17, C.iceS, 0, false)).join("");
    if (st === 2) s += [[-1, -.3, -40], [1, -.3, 40], [-.6, -.85, -15], [.6, -.85, 15]].map(([a, b, rot]) => `<g transform="rotate(${rot} ${cx + a * rx} ${cy + b * ry})">${pth(`M${pt(cx + a * rx - 3, cy + b * ry + 2)}L${pt(cx + a * rx, cy + b * ry - 10)}L${pt(cx + a * rx + 3, cy + b * ry + 2)}Z`, C.ice)}</g>`).join("");
    return s; },
  body: (st, r) => SIL ? "" : lin(`M${pt(60 - r.brx * .5, r.by + 1)}H${f(60 + r.brx * .5)}M${pt(60 - r.brx * .45, r.by + r.bry * .45)}H${f(60 + r.brx * .45)}`, 1.3, C.iceS),
  top: (st, r) => { const t = r.hy - r.ry;
    const flake = (x, y, s) => SIL ? "" : lin(`M${pt(x, y - s)}V${f(y + s)}M${pt(x - s * .87, y - s * .5)}L${pt(x + s * .87, y + s * .5)}M${pt(x - s * .87, y + s * .5)}L${pt(x + s * .87, y - s * .5)}`, 1.8, "#fff");
    if (st === 0) return circ(60, t + 1, 4.6, C.ice) + flake(60, t + 1, 3);
    if (st === 1) return pth(`M${pt(60 - r.rx * .92, r.hy - 4)}C${pt(60 - r.rx, t - 8)} ${pt(60 + r.rx, t - 8)} ${pt(60 + r.rx * .92, r.hy - 4)}Q60 ${f(r.hy - 9)} ${pt(60 - r.rx * .92, r.hy - 4)}Z`, C.wool) + (SIL ? "" : lin(`M${pt(60 - r.rx * .7, t + 3)}Q60 ${f(t - 2)} ${pt(60 + r.rx * .7, t + 3)}`, 3, C.woolS)) + pth(`M${pt(60 - r.rx * .95, r.hy - 3)}Q60 ${f(r.hy - 10)} ${pt(60 + r.rx * .95, r.hy - 3)}L${pt(60 + r.rx * .9, r.hy + 1)}Q60 ${f(r.hy - 6)} ${pt(60 - r.rx * .9, r.hy + 1)}Z`, C.ice) + circ(60, t - 6, 5, C.ice);
    return [[-8, 4, -20], [0, 7, 0], [8, 4, 20]].map(([dx, h, rot]) => `<g transform="rotate(${rot} ${60 + dx} ${t + 3})">${pth(`M${pt(60 + dx - 2.6, t + 3)}L${pt(60 + dx, t + 3 - h)}L${pt(60 + dx + 2.6, t + 3)}Z`, C.ice)}</g>`).join("") + flake(60, r.hy - r.ry * .45, 3.2); },
  eyes: ["big", ["open", "wink"], ["wink", "wink"]], mouth: ["smile", "open", "calm"], nose: false };

SP.panda = { pal: PAL.panda, feet: PAL.panda.dark, arms: { paw: PAL.panda.dark }, mask: () => null,
  ears: (st, r) => roundEars(r, [7, 6.6, 6.4][st], C.dark),
  face: (st, r) => SIL ? "" : [-1, 1].map(sd => ell(60 + sd * (r.ex + .5), r.hy + r.ey + 1, r.er * 1.25, r.er * 1.55, C.dark, sd * -25, false) + circ(60 + sd * r.ex, r.hy + r.ey, r.er * 1.02, "#fff", false)).join(""),
  back: (st, r) => st === 2 ? `<g transform="rotate(-30 60 80)">${pth(`M${pt(57, 30)}h6v76h-6z`, C.bamboo)}${SIL ? "" : lin(`M57 48h6M57 66h6M57 84h6`, 1.6, C.bambooS)}</g>` : "",
  front: (st, r) => st === 2 ? pth(`M${pt(42, 72)}Q${pt(38, 92)} ${pt(46, 101)}L${pt(55, 101)}L${pt(55, 74)}Z`, C.vest) + pth(`M${pt(78, 72)}Q${pt(82, 92)} ${pt(74, 101)}L${pt(65, 101)}L${pt(65, 74)}Z`, C.vest) + pth(`M${pt(43, 92)}Q60 96 ${pt(77, 92)}L${pt(77, 97)}Q60 101 ${pt(43, 97)}Z`, C.red) + circ(60, 72, 3.2, C.gold) : "",
  over: (st, r) => st === 0 ? `<g transform="rotate(-20 60 92)">${pth(`M${pt(58, 82)}h4.4v18h-4.4z`, C.bamboo)}${leafAt(62, 84, 5, 40, C.bamboo, C.bambooS)}</g>` + arms(0, { paw: C.dark }) : "",
  top: (st, r) => st === 1 ? pth(`M${pt(36, r.hy - 8)}Q60 ${f(r.hy - 16)} ${pt(84, r.hy - 8)}L${pt(84, r.hy - 3)}Q60 ${f(r.hy - 11)} ${pt(36, r.hy - 3)}Z`, C.red) + pth(`M${pt(83, r.hy - 6)}Q${pt(94, r.hy - 10)} ${pt(99, r.hy - 2)}L${pt(95, r.hy)}Q${pt(91, r.hy - 5)} ${pt(84, r.hy - 2)}Z`, C.redS) + pth(`M${pt(83, r.hy - 5)}Q${pt(92, r.hy + 2)} ${pt(95, r.hy + 9)}L${pt(91, r.hy + 9)}Q${pt(88, r.hy + 2)} ${pt(82, r.hy - 1)}Z`, C.red) : "",
  eyes: ["big", "open", ["wink", "wink"]], mouth: ["o", "wo", "calm"], noseF: (st, r) => ell(60, r.hy + r.ny - .5, 3.4, 2.4, C.dark), cheeks: true };

SP.koala = { pal: PAL.koala, mask: () => "muzzle",
  ears: (st, r) => [-1, 1].map(sd => rear(60 + sd * r.rx * .9, r.hy - r.ry * .45, [10, 9.6, 9.4][st], C.main, C.inner)).join(""),
  back: (st, r) => st === 1 ? lin(`M${pt(84, 68)}L${pt(92, 24)}`, 2.6, SIL ? "#1F1A2B" : C.stick) + `<g transform="rotate(-15 92 22)">${pth(`M${pt(70, 24)}Q${pt(92, 0)} ${pt(114, 24)}Q${pt(92, 18)} ${pt(70, 24)}Z`, C.leaf)}${SIL ? "" : lin(`M${pt(92, 6)}V22M80 20l12 -8M104 20l-12 -8`, 1.2, C.leafS)}</g>` : "",
  top: (st, r) => { const t = r.hy - r.ry; if (st === 0) return leafAt(58, t + 3, 4, -30) + leafAt(62, t + 3, 4.6, 30);
    if (st === 2) return [-16, -8, 0, 8, 16].map((dx, i) => flower(60 + dx, t + 4 + Math.abs(dx) * .35, 3.4, i % 2 ? C.flowerC : C.flower, i % 2 ? "#fff" : C.flowerC)).join("");
    return leafAt(60, t + 3, 5, 10); },
  front: (st) => st === 2 ? ruffAt(60, 63, 46, 12, 7, 6, C.leaf) : "",
  over: (st) => st === 0 ? leafAt(52, 102, 7, 25) + arms(0, {}) : "",
  eyes: [["wink", "wink"], "open", ["wink", "wink"]], mouth: ["o", "smile", "calm"], noseF: (st, r) => ell(60, r.hy + r.ny - 1, 4.2, 5.2, C.dark) };

SP.tigre = { pal: PAL.tigre, mask: () => "low",
  ears: (st, r) => { const t = r.hy - r.ry, k = [1, 1.05, 1.1][st]; return ear([60 - r.rx * .9, r.hy - 6], [60 - r.rx * .78, t - 8 * k], [60 - r.rx * .25, t + 3], { tip: C.dark }) + ear([60 + r.rx * .9, r.hy - 6], [60 + r.rx * .78, t - 8 * k], [60 + r.rx * .25, t + 3], { tip: C.dark }); },
  back: st => ftail(72, 102, [60, 40, 30][st], [32, 44, 50][st], [4.5, 5, 5.5][st], { main: C.main, curl: -6, end: (x, y) => flame(x, y - 3, [3.5, 4.5, 5.5][st], C.wispL, C.wisp) }),
  face: (st, r) => SIL ? "" : [0, -6, 6].map((dx, i) => pth(`M${pt(60 + dx - 1.6, r.hy - r.ry + 2)}L${pt(60 + dx, r.hy - r.ry + (i ? 7 : 9))}L${pt(60 + dx + 1.6, r.hy - r.ry + 2)}Z`, C.dark, false)).join("") + [-1, 1].map(sd => pth(`M${pt(60 + sd * r.rx, r.hy + 2)}L${pt(60 + sd * (r.rx - 6), r.hy + 3.5)}L${pt(60 + sd * r.rx, r.hy + 5)}Z`, C.dark, false)).join(""),
  top: (st, r) => st === 1 ? pth(`M${pt(76, r.hy - r.ry - 2)}A6 6 0 1 0 ${pt(84, r.hy - r.ry + 7)}A4.6 4.6 0 1 1 ${pt(76, r.hy - r.ry - 2)}Z`, C.moon) : "",
  back2: true,
  front: (st, r) => st === 2 ? wavyRuff(63, 44, 11) : "",
  eyes: ["big", ["wink", "open"], ["lash", "lash"]], mouth: ["w", "wo", "w"] };
SP.tigre.back = ((b) => (st, r, id) => (st === 2 ? (SIL ? circ(60, r.hy - 1, 30, "#1F1A2B", false) : glow(id + "e", 60, r.hy - 1, 36, C.glow, .7) + circ(60, r.hy - 1, 29.5, C.wisp) + `<circle cx="60" cy="${r.hy - 1}" r="27.5" fill="none" stroke="${C.glow}" stroke-width="1.6"/>`) : "") + b(st))(SP.tigre.back);

SP.aigle = { pal: PAL.aigle, nose: "beak", noArms: true, feet: PAL.aigle.beak, mask: () => "low",
  back: (st, r) => st === 2 ? wing(42, 76, -1, 28, 12, C.wing, C.wingS, 20) + wing(78, 76, 1, 28, 12, C.wing, C.wingS, -20) : "",
  body: (st, r) => st === 0 ? wing(45, 92, -1, 9, 7, C.wing, null, -40) + wing(75, 92, 1, 9, 7, C.wing, null, 40) : st === 1 ? wing(46, 80, -1, 12, 8, C.wing, C.wingS, -50) + wing(76, 76, 1, 14, 8, C.wing, C.wingS, -45) : "",
  front: st => st === 2 ? wavyRuff(63, 44, 13) : "",
  top: (st, r) => { const t = r.hy - r.ry, n = [1, 2, 3][st]; let s = ""; const fs = [[0, 10, 0], [-4, 11, -15], [4, 11, 15]];
    for (let i = n - 1; i >= 0; i--) { const [dx, h, rot] = st === 1 ? [[-3, 11, -12], [3, 12, 14]][i] : fs[i]; s += `<g transform="rotate(${rot} ${60 + dx} ${t + 3})">${pth(`M${pt(60 + dx, t + 3)}C${pt(60 + dx - 4, t - h * .4)} ${pt(60 + dx - 2, t - h)} ${pt(60 + dx + 2, t - h)}C${pt(60 + dx + 3, t - h * .5)} ${pt(60 + dx + 3, t)} ${pt(60 + dx, t + 3)}Z`, C.crest)}</g>`; }
    if (st === 1) s += strap(35, r.hy - 9, 85, r.hy - 9, 3.4, C.leather) + [-1, 1].map(sd => circ(60 + sd * 9, r.hy - 10, 5, C.lens) + (SIL ? "" : circ(60 + sd * 9 - 1.4, r.hy - 11.4, 1.3, "#fff", false))).join("");
    return s; },
  eyes: ["big", ["open", "wink"], ["lash", "lash"]], mouth: ["none", "none", "none"] };

SP.lion = { pal: PAL.lion, mask: () => "muzzle",
  back: (st, r, id) => { const n = [9, 11, 13][st], R0 = [r.rx + 3, r.rx + 4.5, r.rx + 6][st], pr = [6, 7, 7.6][st]; let s = "";
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2; s += ell(60 + Math.cos(a) * R0, r.hy + Math.sin(a) * R0 * .93, pr, pr * 1.15, st === 2 && i % 2 ? C.maneL : C.mane, a * 180 / Math.PI + 90); }
    return s + ftail(73, 102, [62, 48, 40][st], [26, 34, 40][st], 3.6, { main: C.main, curl: -4, end: (x, y) => circ(x, y - 2, [3.6, 4.4, 5][st], C.mane) }); },
  ears: (st, r) => roundEars(r, [5.2, 5, 5][st], C.main, C.belly),
  over: (st, r) => st === 0 ? circ(60, 94, 5, C.gold) + star(60, 94, 2.8, C.goldS, 1) + arms(0, {}) : "",
  front: (st, r) => st === 1 ? lin(`M${pt(48, 70)}L${pt(60, 78)}L${pt(72, 70)}`, 1.6, SIL ? "#1F1A2B" : C.goldS) + circ(60, 80, 4.4, C.gold) + circ(60, 80, 2, C.jewel, false) : st === 2 ? wavyRuff(63, 44, 10) : "",
  top: (st, r) => st === 2 ? pth(`M${pt(51, r.hy - r.ry + 4)}L${pt(50, r.hy - r.ry - 7)}L${pt(55, r.hy - r.ry - 2)}L${pt(60, r.hy - r.ry - 10)}L${pt(65, r.hy - r.ry - 2)}L${pt(70, r.hy - r.ry - 7)}L${pt(69, r.hy - r.ry + 4)}Z`, C.gold) + circ(60, r.hy - r.ry, 1.8, C.jewel, false) : "",
  eyes: ["big", "open", ["lash", "lash"]], mouth: ["w", "wo", "smile"], noseF: (st, r) => nose(60, r.hy + r.ny, .95) };

SP.fennec = { pal: PAL.fennec, mask: () => "low",
  ears: (st, r) => { const t = r.hy - r.ry, k = [1.15, 1.2, 1.25][st]; return ear([60 - r.rx * .95, r.hy - 2], [60 - r.rx * 1.25, t - 26 * k], [60 - r.rx * .2, t + 4], { inner: C.inner }) + ear([60 + r.rx * .95, r.hy - 2], [60 + r.rx * 1.25, t - 26 * k], [60 + r.rx * .2, t + 4], { inner: C.inner }) + (st === 2 ? [-1, 1].map(sd => ell(60 + sd * r.rx * 1.02, r.hy - 6, 2.6, 3.4, "none") + `<ellipse cx="${f(60 + sd * r.rx * 1.02)}" cy="${f(r.hy - 7)}" rx="2.8" ry="3.6" fill="none" stroke="${SIL ? "#1F1A2B" : C.gold}" stroke-width="1.8"/>`).join("") : ""); },
  back: st => ftail(72, 102, [58, 42, 30][st], [30, 40, 50][st], [9, 10, 11][st], { tip: C.dark, curl: -5 }),
  front: (st, r) => st === 1 ? strap(77, 72, 46, 98, 3, C.cloth) + ell(44, 99, 6, 7, C.gourd) + `<rect x="42" y="90" width="4" height="3" rx="1" fill="${col(C.clothS)}" ${OL(1.4)}/>` : st === 2 ? pth(`M${pt(42, 70)}Q60 82 ${pt(78, 70)}L${pt(76, 76)}Q60 88 ${pt(44, 76)}Z`, C.cloth) : "",
  top: (st, r) => st === 2 ? pth(`M${pt(60, r.hy - r.ry + 3)}l3.4 4l-3.4 4l-3.4 -4z`, C.gem, true, 1.6) : "",
  eyes: ["big", ["wink", "open"], ["lash", "lash"]], mouth: ["smile", "open", "w"] };

SP.tortueninja = { pal: PAL.tortueninja, mask: () => null,
  back: (st, r) => { let s = sell(60, r.by - 3, r.brx + 7, r.bry + 6, C.shell, C.shellS) + (SIL ? "" : [-.4, 0, .4].map(a => ell(60 + a * (r.brx + 7), r.by - 6, 4, 3.4, C.shellL, 0, false)).join(""));
    if (st === 2) s += pth(`M${pt(78, 60)}Q${pt(96, 58)} ${pt(104, 70)}L${pt(100, 73)}Q${pt(93, 64)} ${pt(80, 66)}Z`, C.hood) + pth(`M${pt(79, 63)}Q${pt(94, 70)} ${pt(98, 84)}L${pt(93, 85)}Q${pt(90, 73)} ${pt(78, 68)}Z`, C.hoodS);
    return s; },
  face: (st, r) => { const t = r.hy - r.ry; let s = pth(`M${pt(60 - r.rx - 1, r.hy - 1)}C${pt(60 - r.rx - 2, t - 6)} ${pt(60 + r.rx + 2, t - 6)} ${pt(60 + r.rx + 1, r.hy - 1)}Q60 ${f(r.hy - 9)} ${pt(60 - r.rx - 1, r.hy - 1)}Z`, C.hood);
    if (st === 0) s += pth(`M${pt(60 + r.rx - 2, r.hy - 4)}Q${pt(60 + r.rx + 8, r.hy - 2)} ${pt(60 + r.rx + 9, r.hy + 6)}L${pt(60 + r.rx + 4, r.hy + 6)}Q${pt(60 + r.rx + 3, r.hy + 1)} ${pt(60 + r.rx - 3, r.hy)}Z`, C.hoodS);
    if (st >= 1) s += pth(`M${pt(60 - r.rx * .95, r.hy + 7)}Q60 ${f(r.hy + 4)} ${pt(60 + r.rx * .95, r.hy + 7)}C${pt(60 + r.rx * .8, r.hy + r.ry + 2)} ${pt(60 - r.rx * .8, r.hy + r.ry + 2)} ${pt(60 - r.rx * .95, r.hy + 7)}Z`, C.hood);
    if (st === 2) s += pth(`M${pt(60, t + 2)}A4 4 0 1 0 ${pt(64, t + 7)}A3 3 0 1 1 ${pt(60, t + 2)}Z`, C.gold, true, 1.4);
    return s; },
  eyes: ["big", "open", ["lash", "lash"]], mouth: ["smile", "none", "none"], nose: false };

SP.singe = { pal: PAL.singe, mask: () => "monkey", maskC: PAL.singe.face,
  ears: (st, r) => [-1, 1].map(sd => rear(60 + sd * (r.rx + 2), r.hy + 1, [7.4, 7, 6.8][st], C.main, C.face)).join(""),
  back: (st, r) => lin(`M${pt(72, 100)}C${pt(92, 100)} ${pt(94, 80)} ${pt(86, 76)}C${pt(80, 73)} ${pt(78, 82)} ${pt(84, 83)}`, 4.6) + lin(`M${pt(72, 100)}C${pt(92, 100)} ${pt(94, 80)} ${pt(86, 76)}C${pt(80, 73)} ${pt(78, 82)} ${pt(84, 83)}`, 2.2, SIL ? "#1F1A2B" : C.main),
  over: (st, r) => { if (st === 0) return circ(60, 94, 5.8, C.peach) + (SIL ? "" : lin(`M60 89q-1 4 0 9`, 1.1, C.peachS)) + leafAt(61, 89, 3.4, 35, "#6CBF4A", "#3F8F2E") + arms(0, {});
    const cl = y => [[-16, 0, 6], [-7, -3, 7.5], [3, -3, 7.5], [13, 0, 6.5], [-2, 2, 7]].map(([dx, dy, rr]) => circ(60 + dx, y + dy, rr, C.cloud)).join("") + (SIL ? "" : ell(60, y + 2, 20, 4, C.cloud, 0, false));
    return cl(106); },
  front: (st, r) => st === 2 ? pth(`M${pt(42, 68)}Q60 80 ${pt(78, 68)}L${pt(77, 74)}Q60 86 ${pt(43, 74)}Z`, C.red) + [0, 1, 2, 3, 4].map(i => circ(46 + i * 7, 74 + Math.sin((i + .5) / 5 * Math.PI) * 4.5, 1.8, C.gold, false)).join("") : "",
  top: (st, r) => st === 2 ? flower(60 + r.rx + 1, r.hy - 9, 3.4, C.peach, C.gold) + flower(60 + r.rx - 5, r.hy - 15, 2.4, "#FFD6E0", C.gold) : "",
  eyes: ["big", ["wink", "open"], ["sly", "open"]], mouth: ["wo", "wo", "w"], noseF: (st, r) => SIL ? "" : [-1, 1].map(sd => ell(60 + sd * 1.8, r.hy + r.ny - .5, 1, 1.4, C.dark, 0, false)).join("") };

SP.paon = { pal: PAL.paon, nose: "beak", noArms: true, mask: () => "low",
  back: (st, r) => { const n = [3, 5, 9][st], spread = [70, 110, 190][st], L = [20, 30, 40][st]; let s = "";
    for (let i = 0; i < n; i++) { const a = -90 - spread / 2 + spread * (n === 1 ? .5 : i / (n - 1)), rad = a * Math.PI / 180, x = 60 + Math.cos(rad) * L, y = r.by - 4 + Math.sin(rad) * L;
      s += `<g transform="rotate(${a + 90} 60 ${r.by - 4})">${pth(`M${pt(57, r.by - 4)}C${pt(52, r.by - 4 - L * .6)} ${pt(54, r.by - 4 - L - 8)} ${pt(60, r.by - 4 - L - 9)}C${pt(66, r.by - 4 - L - 8)} ${pt(68, r.by - 4 - L * .6)} ${pt(63, r.by - 4)}Z`, C.tail)}${circ(60, r.by - 4 - L - 2, 4.2, C.ocR)}${SIL ? "" : circ(60, r.by - 4 - L - 2, 2.4, C.ocM, false) + circ(60, r.by - 4 - L - 2, 1, C.ocC, false)}</g>`; }
    return s; },
  body: (st, r) => wing(46, r.by - 4, -1, [8, 10, 12][st], 7, C.shade, null, -45) + wing(74, r.by - 4, 1, [8, 10, 12][st], 7, C.shade, null, 45),
  top: (st, r) => { const t = r.hy - r.ry, n = [3, 3, 5][st]; let s = ""; for (let i = 0; i < n; i++) { const a = (-30 + 60 * i / (n - 1)) * Math.PI / 180, L = [9, 11, 12][st] - Math.abs(i - (n - 1) / 2) * 1.5; s += lin(`M${pt(60, t + 3)}L${pt(60 + Math.sin(a) * L, t + 3 - Math.cos(a) * L)}`, 1.6) + circ(60 + Math.sin(a) * L, t + 3 - Math.cos(a) * L, 2.4, C.gold, true); }
    if (st === 1) s += lin(`M${pt(38, r.hy - 2)}L${pt(82, r.hy - 2)}`, 2.2) + pth(`M${pt(46, r.hy - 3)}h12q0 9 -6 9q-6 0 -6 -9z`, C.shade2) + pth(`M${pt(62, r.hy - 3)}h12q0 9 -6 9q-6 0 -6 -9z`, C.shade2) + (SIL ? "" : lin(`M${pt(49, r.hy)}l3 -2M${pt(65, r.hy)}l3 -2`, 1.6, "#fff"));
    return s; },
  eyes: ["big", ["none", "none"], ["lash", "lash"]], mouth: ["none", "none", "none"] };

SP.aigleair = { pal: PAL.aigleair, nose: "beak", noArms: true, feet: PAL.aigleair.beak, mask: () => null,
  face: (st, r, id) => SIL ? "" : `<clipPath id="${id}c"><ellipse cx="60" cy="${r.hy}" rx="${r.rx}" ry="${r.ry}"/></clipPath><path clip-path="url(#${id}c)" d="M${pt(60 - r.rx, r.hy - 2)}Q60 ${f(r.hy - 9)} ${pt(60 + r.rx, r.hy - 2)}V${f(r.hy - r.ry - 2)}H${f(60 - r.rx)}Z" fill="${C.cap}"/><ellipse cx="60" cy="${r.hy}" rx="${r.rx}" ry="${r.ry}" fill="none" ${OL()}/>`,
  back: (st, r) => st === 2 ? wing(42, 76, -1, 30, 12, C.wing, C.wingS, 25) + wing(78, 76, 1, 30, 12, C.wing, C.wingS, -25) + (SIL ? "" : lin(`M${pt(10, 60)}q6 -6 12 0q-6 6 -2 10M${pt(110, 60)}q-6 -6 -12 0q6 6 2 10`, 2, C.wingS)) : "",
  body: (st, r) => st === 0 ? wing(45, 92, -1, 9, 7, C.wing, null, -40) + wing(75, 92, 1, 9, 7, C.wing, null, 40) : st === 1 ? wing(46, 80, -1, 12, 8, C.wing, C.wingS, -50) + wing(76, 76, 1, 14, 8, C.wing, C.wingS, -45) : "",
  front: (st, r) => st === 1 ? strap(45, 72, 76, 98, 3, C.bagS) + pth(`M${pt(68, 92)}h16a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2z`, C.bag) + pth(`M${pt(71, 89)}h10v5h-10z`, C.paper, true, 1.4) : st === 2 ? wavyRuff(63, 44, 12) : "",
  top: (st, r) => { const t = r.hy - r.ry; return pth(`M${pt(57, t + 3)}C${pt(55, t - 5)} ${pt(60, t - 9)} ${pt(65, t - 7)}C${pt(62, t - 5)} ${pt(62, t)} ${pt(63, t + 3)}Z`, C.cap) + (st === 2 ? pth(`M${pt(55, t + 3)}C${pt(50, t - 4)} ${pt(52, t - 9)} ${pt(55, t - 10)}C${pt(55, t - 5)} ${pt(57, t)} ${pt(58, t + 3)}Z`, C.wing) : ""); },
  eyes: ["big", ["wink", "open"], ["lash", "lash"]], mouth: ["none", "none", "none"] };

SP.chouette = { pal: PAL.chouette, nose: "beak", noArms: true, feet: PAL.chouette.beak, mask: () => "disc", maskC: PAL.chouette.face, er: 1.15,
  ears: (st, r) => [-1, 1].map(sd => pth(`M${pt(60 + sd * r.rx * .45, r.hy - r.ry + 3)}L${pt(60 + sd * r.rx * .95, r.hy - r.ry - [6, 8, 10][st])}L${pt(60 + sd * r.rx * .9, r.hy - r.ry * .4)}Z`, C.main)).join(""),
  body: (st, r) => (SIL ? "" : [0, 1, 2].map(i => lin(`M${pt(55 + i * 0, r.by - 2 + i * 4)}q2.5 2 5 0q2.5 2 5 0`, 1.3, C.shade)).join("")) + (st < 2 ? wing(44, r.by - 6, -1, [9, 11][st], 8, C.wing, C.wingL, -60) + wing(76, r.by - 6, 1, [9, 11][st], 8, C.wing, C.wingL, 60) : ""),
  back: (st, r) => st === 2 ? wing(42, 74, -1, 28, 13, C.wing, C.wingL, 25) + wing(78, 74, 1, 28, 13, C.wing, C.wingL, -25) + (SIL ? "" : [[22, 76], [28, 66], [98, 76], [92, 66]].map(([x, y]) => star(x, y, 2.4, C.star, 1)).join("")) : "",
  over: (st, r) => st === 1 ? [-1, 1].map(sd => `<circle cx="${f(60 + sd * r.ex)}" cy="${f(r.hy + r.ey)}" r="${f(r.er * 1.5)}" fill="none" stroke="${SIL ? "#1F1A2B" : C.gold}" stroke-width="2"/>`).join("") + lin(`M${pt(60 - r.ex + r.er * 1.5, r.hy + r.ey)}h${f(2 * (r.ex - r.er * 1.5))}`, 2, SIL ? "#1F1A2B" : C.gold) : "",
  top: (st, r) => st === 2 ? pth(`M${pt(58, r.hy - r.ry * .55)}A5 5 0 1 0 ${pt(64, r.hy - r.ry * .55 + 7)}A3.8 3.8 0 1 1 ${pt(58, r.hy - r.ry * .55)}Z`, C.star, true, 1.4) : "",
  eyes: ["big", "open", ["lash", "lash"]], mouth: ["none", "none", "none"] };

SP.faon = { pal: PAL.faon, mask: () => "muzzle",
  ears: (st, r) => { const t = r.hy - r.ry; let s = [-1, 1].map(sd => `<g transform="rotate(${sd * 55} ${60 + sd * r.rx * .75} ${t + 6})">${ell(60 + sd * r.rx * .75, t - 2, 5.4, 11, C.main)}${SIL ? "" : ell(60 + sd * r.rx * .75, t - 1, 2.8, 7, C.inner, 0, false)}</g>`).join("");
    if (st >= 1) s = [-1, 1].map(sd => st === 1 ? lin(`M${pt(60 + sd * 7, t + 4)}l${sd * 1} -8`, 3.4) + lin(`M${pt(60 + sd * 7, t + 4)}l${sd * 1} -8`, 1.6, SIL ? "#1F1A2B" : C.antler) : lin(`M${pt(60 + sd * 7, t + 4)}c${sd * 0} -8 ${sd * 3} -14 ${sd * 10} -18M${pt(60 + sd * 8.5, t - 5)}l${sd * -5} -6M${pt(60 + sd * 13, t - 9)}l${sd * 6} -3`, 3.6) + lin(`M${pt(60 + sd * 7, t + 4)}c${sd * 0} -8 ${sd * 3} -14 ${sd * 10} -18M${pt(60 + sd * 8.5, t - 5)}l${sd * -5} -6M${pt(60 + sd * 13, t - 9)}l${sd * 6} -3`, 1.8, SIL ? "#1F1A2B" : C.antler)).join("") + s;
    return s; },
  face: (st, r) => SIL ? "" : [[-5, -.6], [4, -.7], [0, -.45]].map(([dx, k]) => circ(60 + dx, r.hy + r.ry * k, 1.6, C.spot, false)).join(""),
  body: (st, r) => SIL ? "" : [[-10, -4], [-12, 3], [11, -3]].map(([dx, dy]) => circ(60 + dx, r.by + dy, 1.5, C.spot, false)).join(""),
  back: st => ftail(70, 99, 60, 10, 5, { tip: C.spot }),
  top: (st, r) => { const t = r.hy - r.ry; if (st === 0) return flower(60 + r.rx * .7, t + 4, 2.6, C.pink, C.yellow); if (st === 1) return flower(53, t + 1, 2.2, C.yellow, "#fff");
    return flower(46, t - 8, 2.8, C.pink, C.yellow) + flower(74, t - 8, 2.8, C.pink, C.yellow) + flower(41, t - 15, 2, C.yellow, "#fff") + flower(79, t - 15, 2, C.yellow, "#fff"); },
  front: (st, r) => st === 2 ? ruffAt(60, 63, 44, 11, 7, 6, C.leaf) : "",
  over: (st, r) => st === 1 ? `<g transform="rotate(-12 90 64)">${pth(`M${pt(83, 60)}h12l-1 11h-10z`, C.can)}${lin(`M${pt(95, 62)}l8 -6`, 3)}${lin(`M${pt(95, 62)}l8 -6`, 1.6, SIL ? "#1F1A2B" : C.can)}${SIL ? "" : [0, 1, 2].map(i => circ(105 + i * 1.5, 57 + i * 3, 1, "#7FD0FF", false)).join("")}</g>` : "",
  eyes: ["big", "open", ["lash", "lash"]], mouth: ["smile", "open", "smile"] };

SP.dragonperle = { pal: PAL.dragonperle, mask: () => "muzzle",
  ears: (st, r) => { const t = r.hy - r.ry; return [-1, 1].map(sd => pth(`M${pt(60 + sd * 8, t + 4)}Q${pt(60 + sd * 10, t - 4)} ${pt(60 + sd * (12 + st * 2), t - 8 - st * 2)}Q${pt(60 + sd * 13, t + 1)} ${pt(60 + sd * 14, t + 6)}Z`, C.gold)).join("") + [-1, 1].map(sd => pth(`M${pt(60 + sd * r.rx * .95, r.hy - 2)}Q${pt(60 + sd * (r.rx + 7), r.hy - 8)} ${pt(60 + sd * (r.rx + 9), r.hy - 3)}Q${pt(60 + sd * (r.rx + 5), r.hy - 1)} ${pt(60 + sd * r.rx * .9, r.hy + 3)}Z`, C.mane)).join(""); },
  back: (st, r) => ftail(72, 102, [62, 45, 35][st], [26, 36, 46][st], [6, 7, 8][st], { main: C.main, curl: -5, end: (x, y) => pth(`M${pt(x - 5, y + 3)}Q${pt(x - 6, y - 6)} ${pt(x + 1, y - 9)}Q${pt(x + 1, y - 3)} ${pt(x + 6, y - 3)}Q${pt(x + 4, y + 2)} ${pt(x, y + 3)}Z`, C.mane) }),
  face: (st, r) => SIL ? "" : [-1, 1].map(sd => lin(`M${pt(60 + sd * (r.rx - 4), r.hy + r.ny)}q${sd * 8} ${[0, 1, 2][st]} ${sd * [8, 12, 15][st]} ${[4, 8, 12][st]}`, 1.8, C.goldS)).join(""),
  top: (st, r) => pth(`M${pt(55, r.hy - r.ry + 3)}Q${pt(57, r.hy - r.ry - 6)} ${pt(62, r.hy - r.ry - 7)}Q${pt(60, r.hy - r.ry - 2)} ${pt(66, r.hy - r.ry - 2)}Q${pt(64, r.hy - r.ry + 2)} ${pt(63, r.hy - r.ry + 4)}Z`, C.mane),
  front: (st, r) => st === 2 ? wavyRuff(63, 44, 11, C.mane) : "",
  over: (st, r, id) => st === 0 ? pearl(60, 93, 6.4, id + "p") + arms(0, {}) : st === 1 ? pearl(87, 54, 5, id + "p") : pearl(60, 92, 6.6, id + "p") + arms(2, {}),
  eyes: ["big", ["wink", "open"], ["lash", "lash"]], mouth: ["w", "wo", "w"] };

SP.colibri = { pal: PAL.colibri, noArms: true, nose: false, mask: () => null,
  face: (st, r) => SIL ? "" : ell(60, r.hy + r.ry * .62, r.rx * .36, r.ry * .2, C.gorget, 0, false),
  noseF: null,
  body: (st, r) => st === 0 ? wing(46, 90, -1, 10, 7, C.wing, null, -30) + wing(74, 90, 1, 10, 7, C.wing, null, 30) : st === 1 ? wing(46, 80, -1, 13, 8, C.wing, C.wingS, -40) + wing(76, 76, 1, 15, 8, C.wing, C.wingS, -55) : "",
  back: (st, r) => st === 2 ? wing(42, 74, -1, 30, 11, C.wing, C.wingS, 35) + wing(78, 74, 1, 30, 11, C.wing, C.wingS, -35) + (SIL ? "" : lin(`M${pt(14, 58)}q-3 6 0 12M${pt(106, 58)}q3 6 0 12`, 1.8, "#fff")) + [-1, 0, 1].map(k => `<g transform="rotate(${k * 22} 60 100)">${pth(`M${pt(57, 100)}C${pt(55, 110)} ${pt(58, 116)} ${pt(60, 118)}C${pt(62, 116)} ${pt(65, 110)} ${pt(63, 100)}Z`, k ? C.wing : C.crest)}</g>`).join("") : "",
  top: (st, r) => { const t = r.hy - r.ry; let s = pth(`M${pt(58, t + 3)}C${pt(56, t - 6)} ${pt(62, t - [8, 10, 12][st])} ${pt(67, t - [7, 9, 12][st])}C${pt(63, t - 4)} ${pt(63, t)} ${pt(63, t + 3)}Z`, C.crest);
    if (st === 1) s = [-14, -7, 0, 7, 14].map((dx, i) => ell(60 + dx, t + 1 + Math.abs(dx) * .3, 5, 7, i % 2 ? C.bloom : C.crest, dx * 2)).join("") + circ(60, t - 2, 3, C.bloomC);
    if (st === 2) s += pth(`M${pt(56, t + 3)}C${pt(52, t - 5)} ${pt(53, t - 10)} ${pt(56, t - 11)}C${pt(56, t - 6)} ${pt(58, t - 1)} ${pt(59, t + 3)}Z`, C.crestS);
    const y = r.hy + r.ny - 1, L = [10, 14, 17][st]; return s + pth(`M${pt(57.6, y - 1)}L${pt(60, y + L)}L${pt(62.4, y - 1)}Z`, C.beak, true, 1.6); },
  eyes: ["big", ["wink", "open"], ["lash", "lash"]], mouth: ["none", "none", "none"] };
SP.colibri.nose = false;

SP.luciole = { pal: PAL.luciole, mask: () => "low", maskC: "#B08A6A",
  back: (st, r, id) => { const k = [.5, .8, 1.15][st]; return [-1, 1].map(sd => `<g transform="rotate(${sd * 25} 60 80)">${ell(60 + sd * 16 * k, 72 - 4 * k, 9 * k, 16 * k, C.wing)}${SIL ? "" : ell(60 + sd * 16 * k, 72 - 4 * k, 5 * k, 11 * k, C.wingS, 0, false) + (st === 2 ? circ(60 + sd * 16 * k, 66, 2, "#fff", false) + circ(60 + sd * 18 * k, 78, 1.6, "#fff", false) : "")}</g>`).join("") + glow(id + "g", 60, r.by + 2, [12, 16, 24][st], C.glow, .9); },
  body: (st, r) => SIL ? "" : ell(60, r.by + 3, r.brx * .62, r.bry * .68, C.glow, 0, false) + ell(60, r.by + 1, r.brx * .35, r.bry * .38, "#FFFBE0", 0, false),
  ears: (st, r) => { const t = r.hy - r.ry; return [-1, 1].map(sd => lin(`M${pt(60 + sd * 6, t + 3)}Q${pt(60 + sd * 8, t - 8)} ${pt(60 + sd * 14, t - 12)}`, 2.2) + (st === 2 ? star(60 + sd * 14, t - 13, 4, C.glow) : circ(60 + sd * 14, t - 12, 3, C.glow)) + (st === 1 && sd > 0 ? pth(`M${pt(74, t - 7)}l-4 -4v8z M${pt(74, t - 7)}l4 -4v8z`, C.ribbon, true, 1.4) : "")).join(""); },
  eyes: ["big", ["wink", "open"], ["lash", "lash"]], mouth: ["smile", "open", "smile"] };

SP.elephant = { pal: PAL.elephant, mask: () => null,
  ears: (st, r) => [-1, 1].map(sd => ell(60 + sd * (r.rx + 4), r.hy + 1, [13, 13.5, 14][st], [14, 15, 16][st], C.ear, sd * -10) + (SIL ? "" : ell(60 + sd * (r.rx + 5), r.hy + 2, [8, 8.5, 9][st], [9, 10, 11][st], C.earIn, sd * -10, false))).join(""),
  noseF: (st, r) => { const y = r.hy + 3, L = r.ry - 1 + [5, 6, 6][st]; const d = `M${pt(55.5, y)}C${pt(55, y + L * .6)} ${pt(55.5, y + L)} ${pt(61, y + L + 1)}C${pt(66, y + L + 1)} ${pt(69, y + L - 4)} ${pt(67, y + L - 6)}C${pt(65, y + L - 7)} ${pt(63, y + L - 4)} ${pt(62, y + L - 4.5)}C${pt(63, y + L * .6)} ${pt(64.5, y + L * .4)} ${pt(64.5, y)}Z`;
    return (st === 2 ? [-1, 1].map(sd => pth(`M${pt(60 + sd * 8, r.hy + r.ry - 4)}q${sd * 3} 7 ${sd * 8} 8q${sd * -5} -6 ${sd * -4} -9z`, C.tusk, true, 1.6)).join("") : "") + pth(d, C.main) + (SIL ? "" : lin(`M${pt(57, y + L * .45)}h5M${pt(57, y + L * .62)}h5`, 1.1, C.shade)) + (st === 0 ? pth(`M${pt(60, y + L * .3)}l-5 -3v6z M${pt(60, y + L * .3)}l5 -3v6z`, C.string, true, 1.3) : ""); },
  top: (st, r) => st === 2 ? pth(`M${pt(52, r.hy - r.ry + 4)}C${pt(50, r.hy - r.ry - 6)} ${pt(58, r.hy - r.ry - 10)} ${pt(60, r.hy - r.ry - 4)}C${pt(62, r.hy - r.ry - 10)} ${pt(70, r.hy - r.ry - 6)} ${pt(68, r.hy - r.ry + 4)}Z`, C.fur) : "",
  over: (st, r) => st === 1 ? `<g transform="rotate(-15 86 66)">${pth(`M${pt(78, 58)}h16v13h-16z`, C.book)}${pth(`M${pt(80, 59)}h13v11h-13z`, C.paper, false)}${lin(`M86 59v11`, 1.2)}</g>` : st === 2 ? wavyRuff(63, 44, 10, C.ear) + pth(`M${pt(58, 72)}l-4 -3v6z M${pt(58, 72)}l4 -3v6z`, C.string, true, 1.3) : "",
  eyes: ["big", "open", ["lash", "lash"]], mouth: ["none", "none", "none"] };

SP.baleine = { pal: PAL.baleine, noBody: true, noArms: true, mask: () => "low",
  rig: [{ hy: 82, rx: 31, ry: 24, ex: 12, ey: -2, er: 6.4, ny: 4, my: 7, ck: [22, 4] }, { hy: 78, rx: 31, ry: 28, ex: 12, ey: -4, er: 6.4, ny: 3, my: 6.5, ck: [22, 3] }, { hy: 75, rx: 32, ry: 31, ex: 12.5, ey: -5, er: 6.2, ny: 3, my: 6.5, ck: [22, 2] }],
  back: (st, r) => { const x = 86, y = r.hy - 2, s = [1, 1.15, 1.35][st]; return pth(`M${pt(78, r.hy + 8)}Q${pt(96, r.hy + 4)} ${pt(x + 8 * s, y - 12 * s)}Q${pt(x + 14 * s, y - 22 * s)} ${pt(x + 20 * s, y - 16 * s)}Q${pt(x + 12 * s, y - 12 * s)} ${pt(x + 10 * s, y - 6 * s)}Q${pt(x + 18 * s, y - 6 * s)} ${pt(x + 22 * s, y + 2 * s)}Q${pt(x + 12 * s, y)} ${pt(80, r.hy + 14)}Z`, C.main); },
  face: (st, r) => (SIL ? "" : [0, 1, 2].map(i => lin(`M${pt(48 + i * 0, r.hy + r.ry * (.45 + i * .14))}Q60 ${f(r.hy + r.ry * (.52 + i * .14))} ${pt(72, r.hy + r.ry * (.45 + i * .14))}`, 1.2, "#B9D3EE")).join("")) + [-1, 1].map(sd => ell(60 + sd * (r.rx - 2), r.hy + r.ry * .55, 5, 9, C.shade, sd * 50)).join("") + (st === 2 && !SIL ? [[-18, -14], [-22, -4], [18, -14], [22, -4], [-12, -20], [12, -20]].map(([dx, dy]) => circ(60 + dx, r.hy + dy, 1.5, C.glow, false)).join("") : ""),
  top: (st, r, id) => { const t = r.hy - r.ry;
    const sp = (k) => pth(`M${pt(60, t + 2)}C${pt(58, t - 6 * k)} ${pt(52, t - 10 * k)} ${pt(46, t - 8 * k)}C${pt(50, t - 12 * k)} ${pt(57, t - 14 * k)} ${pt(60, t - 9 * k)}C${pt(63, t - 14 * k)} ${pt(70, t - 12 * k)} ${pt(74, t - 8 * k)}C${pt(68, t - 10 * k)} ${pt(62, t - 6 * k)} ${pt(60, t + 2)}Z`, C.spout);
    if (st === 0) return sp(.8);
    if (st === 1) return pth(`M${pt(46, t + 8)}C${pt(46, t - 4)} ${pt(74, t - 4)} ${pt(74, t + 8)}Z`, C.hat) + pth(`M${pt(44, t + 7)}h32v4h-32z`, C.band) + pth(`M${pt(40, t + 10)}Q60 ${f(t + 6)} ${pt(80, t + 10)}Q60 ${f(t + 15)} ${pt(40, t + 10)}Z`, C.hat);
    return glow(id + "s", 60, t - 8, 16, C.glow, .6) + sp(1.25) + circ(48, t - 13, 2.2, C.spout) + circ(72, t - 13, 2.2, C.spout); },
  eyes: ["big", ["wink", "open"], ["lash", "lash"]], mouth: ["smile", "open", "smile"], nose: false };

SP.araignee = { pal: PAL.araignee, mask: () => null,
  back: (st, r, id) => { let s = "";
    if (st === 2) s += SIL ? "" : glow(id + "w", 60, r.hy, 44, C.thread, .35) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * Math.PI * 2; return lin(`M${pt(60, r.hy)}L${pt(60 + Math.cos(a) * 46, r.hy + Math.sin(a) * 46)}`, 1.2, C.threadS); }).join("") + [22, 32, 42].map(rr => `<circle cx="60" cy="${r.hy}" r="${rr}" fill="none" stroke="${C.threadS}" stroke-width="1.2" stroke-dasharray="2 3"/>`).join("");
    if (st === 0) s += lin(`M60 -2V${f(r.hy - r.ry)}`, 1.4, SIL ? "#1F1A2B" : C.threadS);
    const legs = [-1, 1].map(sd => [0, 1, 2, 3].map(i => { const y0 = r.by - 6 + i * 4.5, x0 = 60 + sd * (r.brx - 3); const d = `M${pt(x0, y0)}Q${pt(x0 + sd * 10, y0 - 8 + i * 3)} ${pt(x0 + sd * (14 + i), y0 + 4 + i * 2)}`; return lin(d, 6.2) + lin(d, 3.4, SIL ? "#1F1A2B" : C.leg); }).join("")).join("");
    return s + legs; },
  face: (st, r) => SIL ? "" : [-1, 1].map(sd => circ(60 + sd * 4.5, r.hy - r.ry * .45, 1.8, "#1F1830", false) + circ(60 + sd * 4.5 - .5, r.hy - r.ry * .45 - .6, .6, "#fff", false)).join(""),
  over: (st, r) => st === 1 ? circ(84, 72, 6.5, C.yarn) + (SIL ? "" : lin(`M80 68q4 4 8 0M79 73q5 4 10 0`, 1.2, C.yarnS)) + lin(`M${pt(78, 60)}L${pt(90, 80)}M${pt(90, 60)}L${pt(78, 80)}`, 2.2, SIL ? "#1F1A2B" : C.needle) + lin(`M84 78q-6 10 -18 6`, 1.4, SIL ? "#1F1A2B" : C.threadS) : st === 2 ? wavyRuff(63, 44, 10, C.thread) : "",
  eyes: ["big", ["wink", "open"], ["lash", "lash"]], mouth: ["smile", "open", "smile"], nose: false };

SP.cigale = { pal: PAL.cigale, mask: () => "low", ex: [13.5, 13, 13.5], er: 1.05,
  back: (st, r, id) => { if (st === 0) return ""; const k = st === 1 ? .9 : 1.25; let s = (st === 2 ? (SIL ? "" : `<circle cx="60" cy="${r.hy}" r="34" fill="none" stroke="${C.copper}" stroke-width="2.4" stroke-dasharray="1 6.2" stroke-linecap="round"/>` + `<circle cx="60" cy="${r.hy}" r="30" fill="none" stroke="${C.copperS}" stroke-width="1.2"/>`) : "");
    return s + [-1, 1].map(sd => `<g transform="rotate(${sd * 30} 60 76)">${pth(`M${pt(60 + sd * 4, 70)}C${pt(60 + sd * 16 * k, 50)} ${pt(60 + sd * 30 * k, 64)} ${pt(60 + sd * 26 * k, 92)}C${pt(60 + sd * 20 * k, 100)} ${pt(60 + sd * 8, 92)} ${pt(60 + sd * 4, 70)}Z`, C.wing)}${SIL ? "" : lin(`M${pt(60 + sd * 6, 72)}Q${pt(60 + sd * 18 * k, 70)} ${pt(60 + sd * 24 * k, 88)}M${pt(60 + sd * 10 * k, 75)}l${sd * 6 * k} 12`, 1.2, st === 2 ? C.copper : C.wingS)}</g>`).join(""); },
  body: (st, r) => (SIL ? "" : [0, 1, 2].map(i => lin(`M${pt(60 - r.brx * .45, r.by - 2 + i * 4)}Q60 ${f(r.by + i * 4)} ${pt(60 + r.brx * .45, r.by - 2 + i * 4)}`, 1.2, C.shade)).join("")) + (st >= 1 ? pth(`M${pt(56, st === 1 ? 74 : 72)}h8l-4 5z M${pt(56, st === 1 ? 84 : 82)}h8l-4 -5z`, C.sand, true, 1.4) + lin(`M${pt(55, st === 1 ? 74 : 72)}h10M${pt(55, st === 1 ? 84 : 82)}h10`, 1.8, SIL ? "#1F1A2B" : C.copper) : ""),
  ears: (st, r) => [-1, 1].map(sd => lin(`M${pt(60 + sd * 5, r.hy - r.ry + 3)}l${sd * 3} -${[4, 7, 8][st]}`, 2)).join(""),
  eyes: ["big", ["wink", "open"], ["lash", "lash"]], mouth: ["smile", "open", "smile"], nose: false };

/* ---------- itération 5 : retours de Chems ---------- */
const aura = (id, y, r, c, o = .55) => glow(id, 60, y, r, c, o);
const cape = (c, cs, trim) => pth(`M${pt(41, 66)}Q${pt(24, 90)} ${pt(21, 106)}Q60 113 ${pt(99, 106)}Q${pt(96, 90)} ${pt(79, 66)}Z`, c) + (SIL || !trim ? "" : lin(`M${pt(35, 80)}Q${pt(28, 94)} ${pt(27, 106)}M${pt(85, 80)}Q${pt(92, 94)} ${pt(93, 106)}`, 1.6, trim));
const crown5 = (y, c, cs, jewel, w = 22, h = 11) => pth(`M${pt(60 - w / 2, y)}L${pt(60 - w / 2 - 2, y - h)}L${pt(60 - w / 4, y - h * .45)}L${pt(60, y - h * 1.25)}L${pt(60 + w / 4, y - h * .45)}L${pt(60 + w / 2 + 2, y - h)}L${pt(60 + w / 2, y)}Z`, c) + (SIL ? "" : lin(`M${pt(60 - w / 2, y - 2)}H${f(60 + w / 2)}`, 1.4, cs)) + (jewel ? circ(60, y - h * .5, 2.2, jewel) : "");
const drop = (x, y, s, c) => pth(`M${pt(x, y - s * 1.6)}C${pt(x + s * .9, y - s * .5)} ${pt(x + s, y + s * .7)} ${pt(x, y + s * .8)}C${pt(x - s, y + s * .7)} ${pt(x - s * .9, y - s * .5)} ${pt(x, y - s * 1.6)}Z`, c) + (SIL ? "" : circ(x - s * .3, y - s * .2, s * .22, "#fff", false));
const keep = k => ({ ...SP[k] });
const sword = (x1, y1, x2, y2) => lin(`M${pt(x1, y1)}L${pt(x2, y2)}`, 5) + lin(`M${pt(x1, y1)}L${pt(x2, y2)}`, 2.6, SIL ? "#1F1A2B" : "#D9DEE8");
const handle = (x, y, rot) => `<g transform="rotate(${rot} ${x} ${y})">${pth(`M${pt(x - 1.8, y - 9)}h3.6v9h-3.6z`, "#3A2A16", true, 1.6)}${pth(`M${pt(x - 4.5, y)}h9v2.4h-9z`, "#FFC93C", true, 1.4)}</g>`;

/* Ondelou : Marélou majestueux */
PAL.loutre.gold = "#FFC24A"; PAL.loutre.goldS = "#D9962B"; PAL.loutre.conch = "#FFD6C8"; PAL.loutre.conchS = "#F0A08A";
{ const B = keep("loutre");
  SP.loutre.back = (st, r, id) => st < 2 ? B.back(st, r, id) : aura(id + "a", 62, 52, C.accent) + cape(C.accentS, C.shade, "#fff") + ftail(72, 102, 52, 50, 11, { main: C.shade, curl: -6, end: (x, y) => pth(`M${pt(x - 6, y + 3)}q3 -12 12 -6q-4 0 -5 6z`, C.accent) });
  SP.loutre.top = (st, r, id) => { if (st < 2) return B.top(st, r, id); const t = r.hy - r.ry; return pth(`M${pt(44, t + 7)}Q60 ${f(t - 1)} ${pt(76, t + 7)}L${pt(75, t + 11)}Q60 ${f(t + 4)} ${pt(45, t + 11)}Z`, C.gold) + drop(49, t + 1, 3.6, C.accent) + drop(71, t + 1, 3.6, C.accent) + drop(60, t - 4, 5.4, C.accent) + circ(60, t + 5, 1.8, C.accentS); };
  SP.loutre.over = (st, r, id) => st < 2 ? B.over(st, r, id) : wavyRuff(63, 48, 14, C.accent) + pth(`M${pt(53, 99)}C${pt(52, 88)} ${pt(64, 86)} ${pt(68, 93)}C${pt(70, 98)} ${pt(64, 102)} ${pt(58, 101)}Z`, C.conch) + (SIL ? "" : lin(`M${pt(56, 97)}q4 -6 9 -3M${pt(58, 100)}q3 -3 6 -2`, 1.2, C.conchS)) + arms(2, {}); }

/* Caillourson : Montourse majestueux */
{ const B = keep("ours");
  SP.ours.back = (st, r, id) => st < 2 ? "" : aura(id + "a", 58, 50, C.crys, .5) + cape("#6B5B4A", "#4E4032", C.rockL);
  SP.ours.top = (st, r) => { if (st < 2) return ""; const t = r.hy - r.ry; return [[-13, 9, -26], [-6, 13, -10], [0, 18, 0], [6, 13, 10], [13, 9, 26]].map(([dx, h, rot]) => `<g transform="rotate(${rot} ${60 + dx} ${t + 5})">${pth(`M${pt(60 + dx - 3.4, t + 5)}L${pt(60 + dx - 3.4, t + 5 - h * .7)}L${pt(60 + dx, t + 5 - h)}L${pt(60 + dx + 3.4, t + 5 - h * .7)}L${pt(60 + dx + 3.4, t + 5)}Z`, C.crys)}${SIL ? "" : pth(`M${pt(60 + dx, t + 5 - h)}L${pt(60 + dx + 3.4, t + 5 - h * .7)}L${pt(60 + dx + 3.4, t + 5)}L${pt(60 + dx, t + 5)}Z`, "#9583D8", false)}</g>`).join(""); };
  SP.ours.over = (st, r) => st === 0 ? B.over(st, r) : st === 2 ? rock(40, 70, 8.5, 2) + rock(80, 70, 8.5, 5) : ""; }

/* Givrette : bonnet sans rose, Banquisa majestueuse */
Object.assign(PAL.tortue, { wool: "#F4FBFF", woolS: "#79C3DD" });
{ const B = keep("tortue");
  SP.tortue.back = (st, r, id) => { if (st < 2) return B.back(st, r, id); const cx = 60, cy = r.by - 3, rx = r.brx + 8, ry = r.bry + 7;
    let s = aura(id + "a", 60, 54, "#E6FBFF", .7) + [[-1.05, -.2, -55, 18], [1.05, -.2, 55, 18], [-.75, -.8, -25, 22], [.75, -.8, 25, 22], [-1.1, .45, -95, 13], [1.1, .45, 95, 13]].map(([a, b, rot, h]) => `<g transform="rotate(${rot} ${cx + a * rx} ${cy + b * ry})">${pth(`M${pt(cx + a * rx - 4, cy + b * ry + 2)}L${pt(cx + a * rx, cy + b * ry - h)}L${pt(cx + a * rx + 4, cy + b * ry + 2)}Z`, C.ice)}${SIL ? "" : pth(`M${pt(cx + a * rx, cy + b * ry - h)}L${pt(cx + a * rx + 4, cy + b * ry + 2)}L${pt(cx + a * rx, cy + b * ry + 2)}Z`, C.iceS, false)}</g>`).join("");
    s += sell(cx, cy, rx, ry, C.shell, C.shellS) + (SIL ? "" : [[-.45, -.25], [.45, -.25], [0, -.55], [-.5, .3], [.5, .3]].map(([a, b]) => ell(cx + a * rx, cy + b * ry, rx * .2, ry * .17, C.iceS, 0, false)).join(""));
    return s; };
  SP.tortue.top = (st, r, id) => { if (st < 2) return B.top(st, r, id); const t = r.hy - r.ry;
    return [[-12, 7, -22], [-6, 11, -10], [0, 16, 0], [6, 11, 10], [12, 7, 22]].map(([dx, h, rot]) => `<g transform="rotate(${rot} ${60 + dx} ${t + 4})">${pth(`M${pt(60 + dx - 3, t + 4)}L${pt(60 + dx, t + 4 - h)}L${pt(60 + dx + 3, t + 4)}Z`, C.ice)}</g>`).join("") + pth(`M${pt(46, t + 5)}Q60 ${f(t)} ${pt(74, t + 5)}L${pt(73, t + 8)}Q60 ${f(t + 3)} ${pt(47, t + 8)}Z`, C.iceS) + circ(60, t + 3, 2.4, "#BFF2FF"); };
  SP.tortue.front = (st) => st === 2 ? ruffAt(60, 63, 48, 13, 8, 4, C.ice) : ""; }

/* Plumet : tête blanche, corps bleu nuit, bec crochu */
Object.assign(PAL.aigle, { main: "#3E6FC2", shade: "#2A5196", wing: "#2A5196", wingS: "#1C3A72", belly: "#FFF6E6", headW: "#FFFFFF", headWS: "#D5DDEC", gold: "#FFC93C" });
{ const B = keep("aigle");
  SP.aigle.headC = PAL.aigle.headW; SP.aigle.headS = PAL.aigle.headWS; SP.aigle.mask = () => null; SP.aigle.nose = undefined; SP.aigle.mouth = ["none", "none", "none"];
  SP.aigle.noseF = (st, r) => { const x = 60, y = r.hy + r.ny - 1, k = [1.05, 1.1, 1.15][st]; return pth(`M${pt(x - 5 * k, y - 2 * k)}Q${pt(x, y - 5 * k)} ${pt(x + 5 * k, y - 2 * k)}Q${pt(x + 4.5 * k, y + 4 * k)} ${pt(x + .5 * k, y + 7.5 * k)}Q${pt(x, y + 4.5 * k)} ${pt(x - 1.5 * k, y + 4 * k)}Q${pt(x - 4.5 * k, y + 2 * k)} ${pt(x - 5 * k, y - 2 * k)}Z`, C.beak) + (SIL ? "" : lin(`M${pt(x - 3.5 * k, y + 1 * k)}Q${pt(x, y + 2.5 * k)} ${pt(x + 3 * k, y + 1 * k)}`, 1.2, C.beakS)); };
  SP.aigle.back = (st, r, id) => st < 2 ? "" : aura(id + "a", 64, 54, "#BFD6FF", .55) + wing(42, 74, -1, 36, 14, C.wing, C.wingS, 28) + wing(78, 74, 1, 36, 14, C.wing, C.wingS, -28);
  SP.aigle.front = st => st === 2 ? wavyRuff(63, 44, 12, "#FFFFFF") + star(60, 84, 4.6, C.gold) : ""; }

/* Pandoux : Grandmaîtrao en posture de kung-fu */
SP.panda.armsAt = [true, true, false];
{ const B = keep("panda");
  SP.panda.back = (st, r, id) => st < 2 ? B.back(st, r, id) : aura(id + "a", 70, 52, "#FFD45C", .55) + `<g transform="rotate(-62 60 80)">${pth(`M${pt(57, 22)}h6v86h-6z`, C.bamboo)}${SIL ? "" : lin(`M57 42h6M57 62h6M57 82h6`, 1.6, C.bambooS)}</g>` + (SIL ? "" : lin(`M${pt(10, 72)}h10M${pt(8, 80)}h14M${pt(12, 88)}h8`, 2, "#fff"));
  SP.panda.top = (st, r, id) => st === 0 ? "" : B.top(1, r, id);
  SP.panda.over = (st, r, id) => { if (st < 2) return B.over(st, r, id);
    return `<g transform="rotate(-70 44 80)">${ell(44, 80, 5, 11, C.dark)}</g>` + circ(30, 76, 6, C.dark) + (SIL ? "" : lin(`M${pt(27, 74)}h5M${pt(27, 77)}h5`, 1, "#4A4A58")) + `<g transform="rotate(25 80 74)">${ell(80, 74, 4.6, 10, C.dark)}</g>` + pth(`M${pt(82, 58)}C${pt(80, 54)} ${pt(86, 52)} ${pt(88, 56)}L${pt(90, 66)}L${pt(83, 67)}Z`, C.dark); };
  SP.panda.eyes = ["big", "bold", ["bold", "bold"]]; SP.panda.mouth = ["o", "wo", "w"]; }

/* Ombrigre : plus masculin, Éclipsigre ténébreux */
PAL.tigre.cloak = "#2B2154"; PAL.tigre.cloakS = "#1A1336";
{ const B = keep("tigre");
  SP.tigre.top = () => "";
  SP.tigre.front = (st, r) => st === 1 ? pth(`M${pt(43, 71)}Q60 79 ${pt(77, 71)}L${pt(76, 76)}Q60 84 ${pt(44, 76)}Z`, C.wisp) + pth(`M${pt(47, 77)}L${pt(42, 90)}L${pt(48, 88)}L${pt(51, 78)}Z`, C.cloak) : st === 2 ? wavyRuff(63, 46, 12, C.wisp) : "";
  SP.tigre.back = (st, r, id) => { if (st < 2) return B.back(st, r, id);
    return glow(id + "d", 60, 60, 56, "#120B26", .8) + [[-1, 34, 62, 9, -25], [1, 86, 62, 9, 25], [-1, 26, 86, 7, -40], [1, 94, 86, 7, 40]].map(([sd, x, y, s, rot]) => `<g transform="rotate(${rot} ${x} ${y})">${flame(x, y, s, C.wispL, C.wisp)}</g>`).join("")
      + (SIL ? circ(60, r.hy - 1, 31, "#1F1A2B", false) : glow(id + "e", 60, r.hy - 1, 38, C.glow, .55) + circ(60, r.hy - 1, 30.5, C.cloakS) + `<circle cx="60" cy="${r.hy - 1}" r="28.5" fill="none" stroke="${C.glow}" stroke-width="2"/>`)
      + pth(`M${pt(41, 66)}Q${pt(24, 90)} ${pt(20, 107)}L${pt(30, 102)}L${pt(36, 108)}L${pt(46, 102)}L${pt(60, 109)}L${pt(74, 102)}L${pt(84, 108)}L${pt(90, 102)}L${pt(100, 107)}Q${pt(96, 90)} ${pt(79, 66)}Z`, C.cloak)
      + ftail(72, 100, 24, 54, 5.5, { main: C.main, curl: -6, end: (x, y) => flame(x, y - 3, 6, C.wispL, C.wisp) }); };
  SP.tigre.eyes = ["big", ["wink", "bold"], ["bold", "bold"]]; }

/* Carapin (v144) : ninja de l'ombre, plus du tout de bandeau sur les yeux ni de deux sabres.
   Signature : capuche indigo nouée, demi-masque sur le museau, carapace, shurikens d'or. */
Object.assign(PAL.tortueninja, { belt: "#7B5B35", scarf: "#E8A33A", scarfS: "#B8741A", steel: "#DCE3EE", steelS: "#9AA6BA" });
const shuri = (x, y, k, rot = 0) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${k})">${pth("M0 -6L1.6 -1.6L6 0L1.6 1.6L0 6L-1.6 1.6L-6 0L-1.6 -1.6Z", C.gold, true, 1.3 / k)}${SIL ? "" : circ(0, 0, 1.2, C.hoodS, false)}</g>`;
{ SP.tortueninja.back = (st, r) => { let s = "";
    if (st >= 1) s += `<g transform="rotate(${st === 2 ? 28 : 32} 60 80)">` + pth("M57.5 40H62.5V96L60 99L57.5 96Z", C.steel, true, 1.8) + (SIL ? "" : lin("M60 43V94", 1, C.steelS)) + pth("M53 36H67V40H53Z", C.gold, true, 1.6) + pth("M57 23H63V36H57Z", C.hoodS, true, 1.6) + circ(60, 22, 2.4, C.gold, true) + "</g>";
    s += sell(60, r.by - 3, r.brx + 7 + st, r.bry + 6 + st, C.shell, C.shellS) + (SIL ? "" : [-.4, 0, .4].map(a => ell(60 + a * (r.brx + 7), r.by - 6, 4, 3.4, C.shellL, 0, false)).join(""));
    if (st === 2) s += pth(`M${pt(70, r.hy + r.ry - 2)}Q${pt(92, r.hy + r.ry + 4)} ${pt(104, r.hy + r.ry + 18)}L${pt(98, r.hy + r.ry + 21)}Q${pt(88, r.hy + r.ry + 10)} ${pt(72, r.hy + r.ry + 6)}Z`, C.scarf) + pth(`M${pt(70, r.hy + r.ry + 2)}Q${pt(86, r.hy + r.ry + 14)} ${pt(90, r.hy + r.ry + 30)}L${pt(84, r.hy + r.ry + 31)}Q${pt(82, r.hy + r.ry + 18)} ${pt(70, r.hy + r.ry + 7)}Z`, C.scarfS);
    return s; };
  SP.tortueninja.face = (st, r) => { const t = r.hy - r.ry; let s = pth(`M${pt(60 - r.rx - 1.5, r.hy + 1)}C${pt(60 - r.rx - 3, t - 7)} ${pt(60 + r.rx + 3, t - 7)} ${pt(60 + r.rx + 1.5, r.hy + 1)}Q${pt(60 + r.rx * .6, r.hy - 9)} 60 ${f(r.hy - 9.5)}Q${pt(60 - r.rx * .6, r.hy - 9)} ${pt(60 - r.rx - 1.5, r.hy + 1)}Z`, C.hood);
    s += pth(`M${pt(60 + r.rx - 1, r.hy - 6)}Q${pt(60 + r.rx + 7, r.hy - 9)} ${pt(60 + r.rx + 11, r.hy - 4)}L${pt(60 + r.rx + 8, r.hy - 1)}Q${pt(60 + r.rx + 5, r.hy - 4)} ${pt(60 + r.rx, r.hy - 2)}Z`, C.hoodS) + circ(60 + r.rx + .5, r.hy - 4.5, 2.6, C.hood);
    if (st >= 1) s += pth(`M${pt(60 - r.rx * .97, r.hy + 7)}Q60 ${f(r.hy + 3.5)} ${pt(60 + r.rx * .97, r.hy + 7)}C${pt(60 + r.rx * .8, r.hy + r.ry + 2)} ${pt(60 - r.rx * .8, r.hy + r.ry + 2)} ${pt(60 - r.rx * .97, r.hy + 7)}Z`, C.hood) + (SIL ? "" : lin(`M${pt(60 - r.rx * .5, r.hy + 12)}Q60 ${f(r.hy + 14)} ${pt(60 + r.rx * .5, r.hy + 12)}`, 1.2, C.hoodS));
    if (st === 2) s += shuri(60, t + 3, .75, 15);
    return s; };
  SP.tortueninja.front = (st, r) => st >= 1 ? pth(`M${pt(43, r.by + 2)}Q60 ${f(r.by + 6)} ${pt(77, r.by + 2)}L${pt(77, r.by + 7)}Q60 ${f(r.by + 11)} ${pt(43, r.by + 7)}Z`, C.belt) + shuri(49, r.by + 5.5, .55, 10) + shuri(71, r.by + 5.5, .55, -10) + (st === 2 && !SIL ? [[22, 52, 20], [98, 46, -25], [16, 84, 40]].map(([x, y, a]) => shuri(x, y, .7, a)).join("") : "") : "";
  SP.tortueninja.eyes = ["big", ["wink", "bold"], ["bold", "bold"]]; SP.tortueninja.mouth = ["smile", "none", "none"]; }

/* Ouki : inspiré du roi singe, bâton, nuage, cercle d'or */
Object.assign(PAL.singe, { staff: "#C8372D", staffS: "#8F2219", plume: "#E8401C", armor: "#FFC93C", armorS: "#D9961A" });
{ const B = keep("singe");
  const staff = (x1, y1, x2, y2) => lin(`M${pt(x1, y1)}L${pt(x2, y2)}`, 6) + lin(`M${pt(x1, y1)}L${pt(x2, y2)}`, 3.4, SIL ? "#1F1A2B" : C.staff) + [[x1, y1], [x2, y2]].map(([x, y]) => circ(x, y, 3.4, C.gold)).join("");
  const band = (r) => pth(`M${pt(60 - r.rx * .9, r.hy - r.ry * .35)}Q60 ${f(r.hy - r.ry * .75)} ${pt(60 + r.rx * .9, r.hy - r.ry * .35)}L${pt(60 + r.rx * .88, r.hy - r.ry * .2)}Q60 ${f(r.hy - r.ry * .6)} ${pt(60 - r.rx * .88, r.hy - r.ry * .2)}Z`, C.gold) + circ(60, r.hy - r.ry * .62, 2.2, C.red);
  SP.singe.back = (st, r, id) => (st === 1 ? staff(26, 102, 94, 30) : st === 2 ? aura(id + "a", 62, 54, "#FFD45C", .55) + cape(C.red, C.redS, C.gold) + pth(`M${pt(56, r.hy - r.ry + 2)}C${pt(48, r.hy - r.ry - 18)} ${pt(30, r.hy - r.ry - 22)} ${pt(18, r.hy - r.ry - 12)}C${pt(32, r.hy - r.ry - 16)} ${pt(46, r.hy - r.ry - 10)} ${pt(52, r.hy - r.ry + 4)}Z`, C.plume) + pth(`M${pt(64, r.hy - r.ry + 2)}C${pt(72, r.hy - r.ry - 18)} ${pt(90, r.hy - r.ry - 22)} ${pt(102, r.hy - r.ry - 12)}C${pt(88, r.hy - r.ry - 16)} ${pt(74, r.hy - r.ry - 10)} ${pt(68, r.hy - r.ry + 4)}Z`, C.plume) : "") + B.back(st, r, id);
  SP.singe.top = (st, r) => st === 0 ? "" : band(r);
  SP.singe.front = (st, r) => st === 2 ? pth(`M${pt(40, 66)}Q60 82 ${pt(80, 66)}L${pt(80, 74)}Q60 90 ${pt(40, 74)}Z`, C.armor) + (SIL ? "" : lin(`M${pt(44, 72)}Q60 84 ${pt(76, 72)}`, 1.4, C.armorS)) + circ(60, 81, 2.6, C.red) : "";
  SP.singe.over = (st, r, id) => st === 2 ? staff(96, 108, 96, 26) + `<g transform="rotate(-20 84 70)">${ell(84, 70, 4.4, 8.4, C.main)}</g>` + B.over(st, r, id) : B.over(st, r, id);
  SP.singe.eyes = ["big", ["wink", "bold"], ["bold", "bold"]]; SP.singe.mouth = ["wo", "wo", "w"]; }

/* Paonnet : sans lunettes, Héliopaon éclatant */
{ const B = keep("paon");
  SP.paon.top = (st, r, id) => { const t = r.hy - r.ry, n = [3, 3, 5][st]; let s = ""; for (let i = 0; i < n; i++) { const a = (-30 + 60 * i / (n - 1)) * Math.PI / 180, L = [9, 11, 14][st] - Math.abs(i - (n - 1) / 2) * 1.5; s += lin(`M${pt(60, t + 3)}L${pt(60 + Math.sin(a) * L, t + 3 - Math.cos(a) * L)}`, 1.6) + circ(60 + Math.sin(a) * L, t + 3 - Math.cos(a) * L, st === 2 ? 2.8 : 2.4, C.gold, true); } return s; };
  SP.paon.back = (st, r, id) => { if (st < 2) return B.back(st, r, id); let s = aura(id + "a", 64, 60, "#FFE066", .8) + (SIL ? "" : Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return lin(`M${pt(60 + Math.cos(a) * 46, 66 + Math.sin(a) * 46)}L${pt(60 + Math.cos(a) * 56, 66 + Math.sin(a) * 56)}`, 2.4, "#FFF3B0"); }).join(""));
    const fan = (n, L, sz, c, oc) => { let o = ""; for (let i = 0; i < n; i++) { const a = -90 - 110 + 220 * i / (n - 1); o += `<g transform="rotate(${a + 90} 60 ${r.by - 4})">${pth(`M${pt(57, r.by - 4)}C${pt(51, r.by - 4 - L * .6)} ${pt(53, r.by - 4 - L - 9)} ${pt(60, r.by - 4 - L - 10)}C${pt(67, r.by - 4 - L - 9)} ${pt(69, r.by - 4 - L * .6)} ${pt(63, r.by - 4)}Z`, c)}${circ(60, r.by - 4 - L - 3, sz, C.ocR)}${SIL ? "" : circ(60, r.by - 4 - L - 3, sz * .58, oc, false) + circ(60, r.by - 4 - L - 3, sz * .24, C.ocC, false)}</g>`; } return o; };
    return s + fan(13, 44, 4.6, C.tailS, C.ocM) + fan(9, 32, 4, C.tail, "#2BB3A0") + wing(44, 78, -1, 22, 10, C.shade, "#FFE066", 10) + wing(76, 78, 1, 22, 10, C.shade, "#FFE066", -10); };
  SP.paon.eyes = ["big", ["wink", "bold"], ["bold", "bold"]]; }

/* Pétalou : Édencerf couvert de bourgeons */
{ const B = keep("faon");
  SP.faon.top = (st, r, id) => { if (st < 2) return B.top(st, r, id); const t = r.hy - r.ry; let s = "";
    [[46, -8], [74, -8], [41, -15], [79, -15], [52, -12], [68, -12], [37, -6], [83, -6], [49, -19], [71, -19]].forEach(([x, dy], i) => { s += i < 4 ? flower(x, t + dy, i < 2 ? 3 : 2.2, i % 2 ? C.yellow : C.pink, i % 2 ? "#fff" : C.yellow) : pth(`M${pt(x, t + dy + 3)}C${pt(x - 3, t + dy)} ${pt(x - 1.5, t + dy - 3.5)} ${pt(x, t + dy - 4)}C${pt(x + 1.5, t + dy - 3.5)} ${pt(x + 3, t + dy)} ${pt(x, t + dy + 3)}Z`, i % 3 ? C.pink : "#FFC7DA", true, 1.2) + leafAt(x + 1, t + dy + 3, 2.2, 50); });
    return s; }; }

/* Écaillon : dragon divin */
Object.assign(PAL.dragonperle, { main: "#2FB08C", shade: "#1D8A6C", antler: "#FFC93C", antlerS: "#D9961A", cloud: "#F4FBFF", cloudS: "#CFE3F5" });
{ const B = keep("dragonperle");
  const antlers = (r, k) => { const t = r.hy - r.ry; return [-1, 1].map(sd => { const d = `M${pt(60 + sd * 8, t + 4)}C${pt(60 + sd * 9, t - 6 * k)} ${pt(60 + sd * 14, t - 12 * k)} ${pt(60 + sd * 20, t - 18 * k)}M${pt(60 + sd * 11, t - 6 * k)}L${pt(60 + sd * 17, t - 6 * k)}M${pt(60 + sd * 15, t - 12 * k)}L${pt(60 + sd * 12, t - 18 * k)}`; return lin(d, 5.2) + lin(d, 2.8, SIL ? "#1F1A2B" : C.antler); }).join(""); };
  const maneBig = (r, k) => [-1, 1].map(sd => pth(`M${pt(60 + sd * r.rx * .6, r.hy - r.ry * .7)}C${pt(60 + sd * (r.rx + 14 * k), r.hy - r.ry * .9)} ${pt(60 + sd * (r.rx + 18 * k), r.hy + 6)} ${pt(60 + sd * (r.rx + 10 * k), r.hy + 16 * k)}C${pt(60 + sd * (r.rx + 12 * k), r.hy + 6)} ${pt(60 + sd * (r.rx + 4), r.hy + 2)} ${pt(60 + sd * r.rx * .8, r.hy + 6)}Z`, C.mane)).join("");
  SP.dragonperle.ears = (st, r) => st === 0 ? B.ears(st, r) : maneBig(r, st === 2 ? 1.2 : .7) + antlers(r, st === 2 ? 1.25 : .8);
  SP.dragonperle.back = (st, r, id) => { if (st < 2) return B.back(st, r, id);
    const cl = (x, y, k) => [[-10, 0, 5], [-3, -3, 6.5], [5, -2, 6], [11, 1, 4.5]].map(([dx, dy, rr]) => circ(x + dx * k, y + dy * k, rr * k, C.cloud)).join("");
    return aura(id + "a", 60, 58, "#FFE9A8", .7) + pth(`M${pt(72, 100)}C${pt(104, 100)} ${pt(108, 70)} ${pt(92, 58)}C${pt(84, 52)} ${pt(78, 60)} ${pt(86, 64)}C${pt(96, 70)} ${pt(92, 90)} ${pt(70, 92)}Z`, C.main) + pth(`M${pt(88, 54)}q4 -10 12 -8q-6 3 -4 8z`, C.mane) + cl(20, 100, 1) + cl(100, 104, .9); };
  SP.dragonperle.front = (st, r) => st === 2 ? (SIL ? "" : [0, 1, 2].map(i => lin(`M${pt(52, 80 + i * 6)}q4 3 8 0q4 3 8 0`, 1.2, C.goldS)).join("")) : "";
  SP.dragonperle.over = (st, r, id) => st < 2 ? B.over(st, r, id) : `<g transform="rotate(30 80 76)">${ell(80, 76, 4.6, 9, C.main)}</g>` + pearl(88, 62, 7, id + "p") + arms(2, {}).split("<ellipse").slice(0, 2).join("<ellipse");
  SP.dragonperle.armsAt = [true, true, false];
  SP.dragonperle.eyes = ["big", ["wink", "bold"], ["bold", "bold"]]; SP.dragonperle.mouth = ["w", "wo", "w"]; }

/* Mémivoire : le livre, jusqu'au stade 3 */
{ const B = keep("elephant");
  SP.elephant.back = (st, r, id) => st < 2 ? "" : aura(id + "a", 62, 52, "#FFF1C0", .6) + [[24, 54, -20], [96, 50, 18], [18, 76, -8], [102, 74, 10]].map(([x, y, rot]) => `<g transform="rotate(${rot} ${x} ${y})">${pth(`M${pt(x - 5, y - 6)}h10v12h-10z`, C.paper, true, 1.6)}${SIL ? "" : lin(`M${pt(x - 3, y - 2)}h6M${pt(x - 3, y + 1)}h6M${pt(x - 3, y + 4)}h4`, 1, "#B9AFC6")}</g>`).join("");
  SP.elephant.armsAt = [true, true, false];
  SP.elephant.over = (st, r, id) => { if (st < 2) return B.over(st, r, id);
    return wavyRuff(63, 44, 10, C.book) + pth(`M${pt(38, 92)}L${pt(60, 96)}L${pt(82, 92)}L${pt(82, 106)}L${pt(60, 110)}L${pt(38, 106)}Z`, C.book) + pth(`M${pt(40, 89)}Q${pt(50, 86)} ${pt(60, 92)}L${pt(60, 106)}Q${pt(50, 101)} ${pt(40, 104)}Z`, C.paper) + pth(`M${pt(80, 89)}Q${pt(70, 86)} ${pt(60, 92)}L${pt(60, 106)}Q${pt(70, 101)} ${pt(80, 104)}Z`, C.paper)
      + (SIL ? "" : lin(`M${pt(44, 93)}q6 -2 12 1M${pt(44, 97)}q6 -2 12 1M${pt(64, 94)}q6 -3 12 -1M${pt(64, 98)}q6 -3 12 -1`, 1, "#B9AFC6")) + pth(`M${pt(58, 92)}v18l2 -3l2 3v-18z`, C.string, true, 1.2) + ell(41, 98, 4.4, 5, C.main) + ell(79, 98, 4.4, 5, C.main); }; }

/* Larvette : la lignée plus majestueuse */
Object.assign(PAL.cigale, { gold: "#FFC93C", goldS: "#D9961A" });
{ const B = keep("cigale");
  SP.cigale.back = (st, r, id) => { if (st === 0) return ""; const k = st === 1 ? 1.05 : 1.5; let s = "";
    if (st === 2) s += aura(id + "a", 60, 58, "#FFE3A8", .6) + (SIL ? "" : `<circle cx="60" cy="${r.hy}" r="36" fill="none" stroke="${C.gold}" stroke-width="3"/><circle cx="60" cy="${r.hy}" r="32" fill="none" stroke="${C.copper}" stroke-width="1.2"/>` + Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return lin(`M${pt(60 + Math.cos(a) * 33, r.hy + Math.sin(a) * 33)}L${pt(60 + Math.cos(a) * (i % 3 ? 35 : 38), r.hy + Math.sin(a) * (i % 3 ? 35 : 38))}`, i % 3 ? 1.4 : 2.4, C.copperS); }).join("") + lin(`M60 ${f(r.hy - 34)}V${f(r.hy - 26)}`, 2.6, C.copperS));
    return s + [-1, 1].map(sd => `<g transform="rotate(${sd * 28} 60 76)">${pth(`M${pt(60 + sd * 4, 70)}C${pt(60 + sd * 16 * k, 48)} ${pt(60 + sd * 30 * k, 62)} ${pt(60 + sd * 26 * k, 92)}C${pt(60 + sd * 20 * k, 102)} ${pt(60 + sd * 8, 92)} ${pt(60 + sd * 4, 70)}Z`, C.wing)}${SIL ? "" : lin(`M${pt(60 + sd * 6, 72)}Q${pt(60 + sd * 18 * k, 70)} ${pt(60 + sd * 24 * k, 88)}M${pt(60 + sd * 10 * k, 75)}l${sd * 6 * k} 12M${pt(60 + sd * 14 * k, 66)}q${sd * 8} 2 ${sd * 12 * k} 8`, 1.4, C.copper)}</g>`).join(""); };
  SP.cigale.ears = (st, r) => st < 2 ? B.ears(st, r) : crown5(r.hy - r.ry + 5, C.copper, C.copperS, "#46B5A0", 20, 9);
  SP.cigale.front = (st, r, id) => st === 2 ? glow(id + "h", 60, 77, 9, "#FFE3A8", .9) : "";
  SP.cigale.eyes = ["big", ["wink", "bold"], ["bold", "bold"]]; }

SP.ours.eyes = ["big", "bold", ["bold", "bold"]]; SP.tortue.eyes = ["big", ["bold", "wink"], ["bold", "bold"]];
/* plus masculin dans l'ensemble : sourcils marqués au lieu de cils, sauf quelques-unes */
const FEM = ["faon", "araignee", "luciole", "colibri"];
for (const k in SP) if (!FEM.includes(k)) SP[k].eyes = SP[k].eyes.map((e, i) => i === 0 ? e : Array.isArray(e) ? e.map(x => x === "lash" || x === "open" ? "bold" : x) : (e === "lash" || e === "open" ? "bold" : e));

/* Colibri et Araignée, stade 1 (v144) */
{ const cb = SP.colibri.body, cf = SP.colibri.face, ct = SP.colibri.top;
  SP.colibri.body = (st, r) => st ? cb(st, r) : ""; // ailes du bébé : dans back, levées (vol stationnaire)
  const cbk = SP.colibri.back;
  SP.colibri.back = (st, r, id) => st ? cbk(st, r, id) : wing(46, 92, -1, 26, 11, C.wing, C.wingS, 40) + wing(74, 92, 1, 26, 11, C.wing, C.wingS, -40) + (SIL ? "" : lin("M12 78q-4 6 0 12M18 70q-4 6 0 12M108 78q4 6 0 12M102 70q4 6 0 12", 1.6, "#fff"));
  SP.colibri.face = (st, r) => st ? cf(st, r) : "";
  SP.colibri.front = (st, r) => st ? "" : pth(`M${pt(53, r.by - 9)}Q60 ${f(r.by - 4)} ${pt(67, r.by - 9)}Q${pt(64, r.by - 2)} 60 ${f(r.by)}Q${pt(56, r.by - 2)} ${pt(53, r.by - 9)}Z`, C.gorget, true, 1.6)
    + lin("M88 106Q87 98 84 93", 1.8, SIL ? "#1F1A2B" : C.leafS || "#3C9131") + flower(84, 90, 3.6, C.bloom, C.bloomC);
  SP.colibri.top = (st, r) => { if (st) return ct(st, r); const t = r.hy - r.ry, y = r.hy + r.ny - 1;
    return pth(`M${pt(57, t + 3)}C${pt(54, t - 6)} ${pt(60, t - 9)} ${pt(66, t - 8)}C${pt(62, t - 4)} ${pt(62, t)} ${pt(63, t + 3)}Z`, C.crest) + pth(`M${pt(55, t + 3)}C${pt(50, t - 3)} ${pt(52, t - 7)} ${pt(55, t - 8)}C${pt(55, t - 3)} ${pt(57, t)} ${pt(58, t + 3)}Z`, C.crestS)
      + pth(`M${pt(57.3, y - 2)}Q${pt(60, y - 3.5)} ${pt(62.7, y - 2)}L${pt(60.4, y + 13)}L${pt(59.6, y + 13)}Z`, C.beak, true, 1.4); };
  SP.colibri.eyes[0] = "big"; SP.colibri.mouth[0] = "none"; }
{ const ab = SP.araignee.back, ao = SP.araignee.over;
  SP.araignee.back = (st, r, id) => { if (st) return ab(st, r, id);
    let s = lin(`M60 -2V${f(r.hy - r.ry)}`, 1.4, SIL ? "#1F1A2B" : C.threadS);
    s += [-1, 1].map(sd => [0, 1, 2, 3].map(i => { const x0 = 60 + sd * (r.brx - 4), y0 = r.by - 7 + i * 3.2, kx = 60 + sd * (r.brx + 6 + i * 5), ky = r.by - 24 + i * 6.5, fx = 60 + sd * (r.brx + 10 + i * 7);
      const d = `M${pt(x0, y0)}Q${pt(kx - sd * 4, ky - 3)} ${pt(kx, ky)}Q${pt(kx + sd * 4, ky + 2)} ${pt(fx, 105)}`; return lin(d, 5) + lin(d, 2.4, SIL ? "#1F1A2B" : C.leg) + (SIL ? "" : circ(fx, 105, 1.6, C.leg)); }).join("")).join("");
    return s; };
  SP.araignee.over = (st, r) => st ? ao(st, r) : SIL ? "" : circ(78, 98, 4.5, C.yarn) + lin("M75 96q3 3 6 0M74.5 99.5q3.5 3 7 0", 1, C.yarnS);
  SP.araignee.eyes[0] = "big"; }
const FOX = { main: "#F7893A", shade: "#DB6A1F", belly: "#FFEBC9", bellyS: "#F5D3A6", dark: "#5B2717", fl1: "#FFD43B", fl2: "#FF8A2A", fl3: "#E8401C", cheek: "#FF9F7A", iris: "#FFB23E", scarf: "#3FA7A0", scarfS: "#2C7F7A", pur: "#6B5BE2", purS: "#4C3EBE", gold: "#FFC24A", goldS: "#D9962B", wood: "#8A5A3C", paper: "#FFF1DE" };
const FOX_SH = { main: "#F3F1EC", shade: "#CFCAC0", belly: "#FFFFFF", bellyS: "#E4E1DA", dark: "#4A4F6B", fl1: "#BFF2FF", fl2: "#4FB2FF", fl3: "#2C6BE0", cheek: "#A9D8FF", scarf: "#7C5BD6", scarfS: "#5A3EB0", pur: "#2F3A66", purS: "#1E2648", gold: "#E8EEF8", goldS: "#AEB8CC", wood: "#6E7790", paper: "#F2F8FF" };
function s1(id) { // Braisille : bébé assis, tête énorme, queue-braise enroulée
  const hy = 60;
  return shadow(28)
    + tail(72, 101, 56, 36, 11, 6, -6)
    + sell(60, 95, 16.5, 12.5, C.main, C.shade) + (SIL ? "" : ell(60, 97.5, 10, 8.5, C.belly, 0, false))
    + sock(51.5, 105, 6.2, 3.8) + sock(68.5, 105, 6.2, 3.8)
    + sock(52.5, 99, 3, 3.6, 12) + sock(67.5, 99, 3, 3.6, -12)
    + ear([39, 52], [31, 18], [53, 41], { tip: C.dark }) + ear([81, 52], [89, 18], [67, 41], { tip: C.dark })
    + head(id + "h", hy, 27, 23.5)
    + tuft(60, 39)
    + eye(48.5, hy + 4, 6.8, "open") + eye(71.5, hy + 4, 6.8, "open")
    + cheeks(hy, 20, 12) + nose(60, hy + 10, 1) + fang(60, hy + 14.4, 1);
}
function s2(id) { // Flamérou : debout, salue, foulard d'aventurier, flamme au front
  const hy = 51;
  const arms = sock(42.5, 85, 4.4, 7.6, 30) + `<g>${ell(82, 70, 4.4, 8.4, C.main, 35)}${SIL ? "" : ell(84.6, 65.5, 4, 4, C.dark, 0)}</g>`;
  return shadow(28)
    + tail(73, 98, 38, 48, 12, 6, -8)
    + sell(60, 88, 17, 16, C.main, C.shade) + (SIL ? "" : ell(60, 91, 10.5, 10.5, C.belly, 0, false))
    + sock(51, 105, 6.8, 4) + sock(69, 105, 6.8, 4)
    + arms
    + ear([39, 44], [28, 6], [53, 33], { tip: C.dark, inner: C.fl1 }) + ear([81, 44], [92, 6], [67, 33], { tip: C.dark, inner: C.fl1 })
    + head(id + "h", hy, 25, 22)
    + flame(60, 30, 5.4, C.fl1, C.fl2)
    + pth(`M${pt(43, 71)}Q60 79 ${pt(77, 71)}L${pt(76, 76)}Q60 84 ${pt(44, 76)}Z`, C.scarf)
    + pth(`M${pt(66, 77)}L${pt(72, 90)}L${pt(76, 85)}L${pt(71, 76)}Z`, C.scarfS) + ell(68.5, 77.5, 3.6, 3, C.scarf)
    + eye(49, hy + 3, 6.2, "wink") + eye(71, hy + 3, 6.2, "open")
    + cheeks(hy, 19, 11) + nose(60, hy + 9, .95) + fang(60, hy + 13.2, 1, true);
}
function s3(id) { // Pyrénard : trois queues en éventail, collerette en flammes, couronne de feu
  const hy = 45;
  const ruff = (() => { const n = 7, pts = []; for (let i = 0; i <= n; i++) { const t = i / n, x = 37 + t * 46, y = 63 + Math.sin(t * Math.PI) * 15; pts.push([x, y]); }
    let d = `M${pt(...pts[0])}`; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1], m = mix(a, b, .5), dx = b[1] - a[1], dy = -(b[0] - a[0]), L = Math.hypot(dx, dy); d += `Q${pt(m[0] - dx / L * 6.5, m[1] - dy / L * 6.5)} ${pt(...b)}`; }
    return pth(d + `Q60 56 ${pt(...pts[0])}Z`, C.belly); })();
  return shadow(30)
    + tail(50, 100, -54, 42, 12.5, 5.4, 7) + tail(72, 101, 66, 40, 12, 5.2, -7) + tail(68, 97, 26, 52, 13, 6.2, -7)
    + sell(60, 86, 18.5, 18.5, C.main, C.shade) + (SIL ? "" : ell(60, 90, 11, 12, C.belly, 0, false))
    + sock(52, 105, 6.8, 4) + sock(68, 105, 6.8, 4)
    + sock(54, 99, 4, 5.6, 6) + sock(66, 99, 4, 5.6, -6)
    + ruff
    + ear([38, 38], [31, 8], [52, 27], { tip: C.dark, inner: C.fl1, burn: 3.2 }) + ear([82, 38], [89, 8], [68, 27], { tip: C.dark, inner: C.fl1, burn: 3.2 })
    + head(id + "h", hy, 24.5, 21.5)
    + flame(52.5, 26.5, 3.4, C.fl1, C.fl2) + flame(67.5, 26.5, 3.4, C.fl1, C.fl2) + flame(60, 24.5, 6, C.fl1, C.fl3)
    + eyeK(48.5, hy + 3, 6.2, "bold", -1) + eyeK(71.5, hy + 3, 6.2, "bold", 1)
    + cheeks(hy, 19, 11, "flame") + nose(60, hy + 9, .95) + fang(60, hy + 13, .95);
}


/* Couleurs chromatiques (v144) : une palette complète et harmonieuse par espèce.
   La teinte cible vient de SHINY (le choix d'origine du jeu, pour que les joueurs reconnaissent leur familier) :
   toutes les couleurs du nouveau dessin tournent de la même façon autour du cercle des teintes,
   sauf les couleurs neutres (blancs, gris) et les joues ; SHINY_K fixe à la main ce qui doit l'être. */
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
function toHsl(c) { const [r, g, b] = hx(c), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, s, l]; }
function toHex(h, s, l) { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return "#" + [r, g, b].map(v => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join("").toUpperCase(); }
const KEEP = ["cheek", "pink", "pinkS", "earIn", "inner"];
function shinyPal(base, sh, fix = {}) {
  const tgt = toHsl(sh.main || base.main), src = toHsl(base.main), dh = tgt[0] - src[0], ds = tgt[1] - src[1], dl = tgt[2] - src[2];
  const out = {};
  for (const k in base) { const c = base[k]; if (typeof c !== "string" || c[0] !== "#" || c.length !== 7 || KEEP.includes(k)) { out[k] = c; continue; }
    const [h, s, l] = toHsl(c); out[k] = s < .16 ? c : toHex((h + dh + 360) % 360, Math.max(0, Math.min(1, s + ds * .6)), Math.max(.04, Math.min(.97, l + dl * (k === "main" ? 1 : .6)))); }
  for (const k of ["main", "shade", "belly"]) if (sh[k]) out[k] = sh[k];
  return Object.assign(out, fix); }
const SHINY_K = {
  panda: { vest: "#5E7FD9", red: "#7C5BD6", redS: "#5A3EB0" },
  tortueninja: { hood: "#7A2E3A", hoodS: "#561E28", scarf: "#6FD3E0", scarfS: "#3BA6B8" }
};
let uid = 0;
// dessine le familier ; rend { svg, hr, hy } (hr, hy : cadrage de la tête pour les avatars ronds)
function draw(key, st, o = {}) {
  const id = "vk" + (++uid);
  SIL = !!o.sil; INK = SIL ? "#1F1A2B" : "#2B2240"; MOOD = SIL ? null : o.mood || null;
  let body, hy, hr;
  if (key === "renard") { C = { ...(o.shiny ? FOX_SH : FOX) }; body = [s1, s2, s3][st](id); hy = [60, 51, 45][st]; hr = [27, 25, 24.5][st] * .92; }
  else { const D = SP[key], base = D.pal; D.pal = o.shiny ? shinyPal(base, o.shiny, SHINY_K[key]) : base; try { body = build(D, st, id); } finally { D.pal = base; }
    const r = D.rig ? { ...R[st], ...D.rig[st] } : R[st]; hy = r.hy; hr = r.rx * .92; }
  if (st === 2) { if (key === "renard") body = `<g transform="translate(60 108) scale(.94) translate(-60 -108)">${body}</g>`; hy = 108 - (108 - hy) * .94; hr *= .94; }
  SIL = false; INK = "#2B2240"; MOOD = null;
  return { svg: body, hy, hr };
}
return { draw, has: k => k === "renard" || k in SP };
})();

const creatureSVG0 = creatureSVG;
creatureSVG = function (pet, opt = {}) {
  const key = pet.species in SPECIES ? pet.species : "renard", st = stageOf(pet) - 1;
  if (!MASCOT.has(key)) return creatureSVG0(pet, opt);
  const shiny = pet.shiny === "shiny" ? (key === "renard" ? true : SHINY[key] || true) : null;
  const m = MASCOT.draw(key, st, { sil: opt.sil, mood: opt.mood, shiny: shiny === true ? null : shiny });
  if (key === "renard" && shiny) Object.assign(m, MASCOT.draw(key, st, { sil: opt.sil, mood: opt.mood, shiny: true }));
  const P = { ...PAL[key], ...(shiny && shiny !== true ? shiny : {}) };
  const FX = st > 0 && !opt.sil && !opt.noFX ? evoFX(key, st, P, RIG[st]) : { aura: "", back: "", front: "" };
  return { svg: FX.aura + FX.back + m.svg + FX.front, hr: m.hr, hy: m.hy, st };
};
