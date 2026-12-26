/* =================== CINÉMATIQUE D'ÉVOLUTION (pilote : renard, koala, luciole) ===================
   Principe : ce que le joueur a appris avec son familier forme la ligne du méridien, et cette ligne le redessine.
   Même cadre pour tous : l'appel, vos souvenirs, la ligne, l'apparition, son nom. La matière et le rythme viennent de CINE[espèce].
   Un seul temps `e.t` (secondes) commande tout : cineDraw(e) dessine l'image exacte de cet instant. On peut donc avancer d'une étape, passer,
   revoir, et reprendre après un réaffichage de la page. Une espèce absente de CINE garde l'animation de pV_evo.js.
   Animations réduites : trois images fixes (souvenirs, apparition, son nom), sans mouvement. Aucun son. Rien n'est écrit dans la sauvegarde.
   Placé après pH7_lien.js, avant le premier rendu. Essai : ?essai=evolution */
const CINE = {
  renard: { sky: ["#F6A551", "#C4553F", "#6B2A4A"], ground: "#4A1D38", amb: "braise",
    say: [["Tu as senti ? Ça chauffe.", "Tout ça, on l’a appris ensemble.", ""], ["Encore ? Cette fois, c’est plus fort.", "Tout ça, c’est notre chemin.", "Une flamme par chemin."]],
    a: ["", "surprise"], b: ["", ""], draw: cineRenard },
  koala: { sky: ["#DDEBB0", "#7DB87A", "#2F6B58"], ground: "#1F4A3E", amb: "feuille",
    say: [["Chut… il dort.", "Il range vos souvenirs dans son rêve.", ""], ["Chut… il rêve encore.", "Son rêve est plein de tout ça.", "Cette fois, ça fleurit."]],
    a: ["dodo", "dodo"], b: ["dodo", "joie"], draw: cineKoala },
  luciole: { sky: ["#5A6FB5", "#2C3A7A", "#171B47"], ground: "#0F1233", amb: "lueur",
    say: [["Tu me vois ?", "Une lueur, un souvenir.", ""], ["Regarde bien.", "Une lueur, un souvenir.", "Quelqu’un répond."]],
    a: ["", ""], b: ["joie", "joie"], draw: cineLuciole }
};
// étapes, en secondes : fin de l'appel, fin des souvenirs, début de la ligne, fin de la ligne, son nom, fin
const CINE_T = { 2: [1.6, 4.4, 4.4, 6.5, 7.5, 8.4], 3: [1.8, 4.8, 5.7, 8.7, 10, 11] };
const cineOn = e => !!e && (e.kind === "species" ? rencOn(e) : cineStade(e));
const cineStade = e => (e.kind || "stage") === "stage" && e.shiny !== "shiny" && e.species in CINE && e.to === e.from + 1;

/* trois souvenirs courts, d'abord ceux des jours joués avec ce familier ; moins de deux : on montre le nombre de parties */
function cineMots(sp) {
  const L = store.learned || [], X = ((store.profile && store.profile.petBook) || {})[sp] || {}, days = new Set(X.days || []), out = [];
  const mot = l => { const m = /^(.+) \((\d{3,4})\)$/.exec(l.t || ""); return [/^Capitale d/.test(l.t || "") ? l.f : "", l.a, l.t, m && m[2]].map(x => String(x || "").trim()).find(x => x.length > 1 && x.length <= 16 && !/^(vrai|faux|oui|non)$/i.test(x)) || ""; };
  for (const l of [...L.filter(l => days.has(l.d)), ...L.filter(l => !days.has(l.d))]) { const w = mot(l); if (w && !out.includes(w)) out.push(w); if (out.length === 3) return out; }
  if (out.length === 2) return out; const n = X.games || 0; return n > 1 ? [`${n} parties ensemble`] : [];
}

function vCine() {
  if (rencOn(ui.evo)) return vRenc(); // un nouveau familier : pV_rencontre.js
  const e = ui.evo, S = SPECIES[e.species], D = CINE[e.species], q = (ui.evoQueue || []).length, i = e.to - 2;
  if (!e.mots) e.mots = e.demo ? ["Canberra", "1969", "Le Danube"] : cineMots(e.species);
  const pose = (st, m) => { const o = { noFX: true, ...(m === "joie" ? { mood: "joy" } : m ? { fine: m } : {}) }; return `<svg viewBox="0 0 120 120" aria-hidden="true">${creatureSVG({ species: e.species, stage: String(st), shiny: "normal", bg: "type" }, o).svg}</svg>`; };
  const from = S.names[e.from - 1], to = S.names[e.to - 1];
  const hills = `<svg class="chill" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90Q70 30 150 74T300 50T400 84V200H0Z" fill="${D.sky[2]}" opacity=".45"/><path d="M0 130Q90 84 190 116T400 104V200H0Z" fill="${D.sky[2]}" opacity=".8"/></svg>`;
  const globe = `<svg class="cglobe" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="#B4AAFF" stroke-width=".8"><circle cx="100" cy="100" r="96"/>${[24, 58, 84].map(a => `<ellipse cx="100" cy="100" rx="${a}" ry="96"/>`).join("")}<path d="M100 4V196M4 100H196M17 52H183M17 148H183"/></g></svg>`; // le globe et ses méridiens, en fond
  setTimeout(() => cineStart(e), 0);
  return `<div class="confirm cine" data-act="cinenext"><div class="cinebox" role="dialog" aria-label="${esc(`Évolution : ${from} devient ${to}`)}" style="--g:${D.ground}">
    <div class="clay" data-c="A">${globe}<div class="cpet" data-c="a0">${pose(e.from, "")}</div><div class="cpet" data-c="a1">${pose(e.from, D.a[i] || "")}</div></div>
    <div class="clay" data-c="N"><div class="csky" style="background:radial-gradient(circle at 50% 46%,${D.sky[0]},${D.sky[1]} 48%,${D.sky[2]})">${hills}</div><div class="cpet" data-c="n0">${pose(e.to, "")}</div><div class="cpet" data-c="n1">${pose(e.to, D.b[i])}</div></div>
    <svg class="cground" data-c="G" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 9Q200 -7 400 9V100H0Z"/></svg>
    <canvas data-c="C" aria-hidden="true"></canvas>
    ${e.mots.map(m => `<span class="cmot" aria-hidden="true">${esc(m)}</span>`).join("")}
    <div class="ctxt" data-c="T"><p class="csay" data-c="S" aria-hidden="true"></p>
      <div class="cend" data-c="E" hidden><small>${esc(from)} devient</small><h2>${esc(to)}</h2><p>${fr(S.dex[e.to - 1])}</p>
        <div class="cbtn">${e.demo ? `<button class="btn ghost" data-act="cinereplay">Revoir</button>` : !q && STORY[e.species] ? `<button class="btn ghost" data-act="cinechap" data-v="${e.to - 1}">Lire son chapitre ${e.to}</button>` : ""}<button class="btn" data-act="evoclose">Continuer</button></div></div></div>
    <div class="evoskips" data-c="K"><button class="linkbtn evoskip" data-act="cineskip">Passer</button>${q ? `<button class="linkbtn evoskip" data-act="evoskipall">Tout passer (${q + 1})</button>` : ""}</div>
  </div></div>`;
}

/* ---------- déroulé ---------- */
let cineRAF = 0;
function cineStart(e) {
  if (ui.evo !== e) return;
  cancelAnimationFrame(cineRAF); let last = 0;
  const T = cineT(e), calm = reduceMotion();
  const loop = now => {
    if (ui.evo !== e || !document.querySelector(".cine")) return;
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (e.ready) e.t = calm ? cineCalme(e, dt, T) : e.t + dt;
    cineDraw(e); if (!(calm && e.t >= T[5])) cineRAF = requestAnimationFrame(loop);
  };
  if (e.t === undefined) { // les images d'abord : jamais de vignette vide ; au plus 2,5 s d'attente
    e.t = 0; const im = [...document.querySelectorAll(".cine image")].map(n => { const i = new Image(); i.src = n.getAttribute("href"); return i.decode ? i.decode().catch(() => {}) : 0; });
    cineDraw(e); for (const i of [...Object.values(dImgs), ...Object.values(oukiIm)]) if (!i.complete) im.push(new Promise(ok => { i.onload = i.onerror = ok; })); // et les dessins qui jouent dans le décor
    Promise.race([Promise.all(im), new Promise(ok => setTimeout(ok, 2500))]).then(() => { e.ready = true; });
  }
  cineRAF = requestAnimationFrame(loop);
}
// animations réduites : trois images tenues 2,5 s chacune
function cineCalme(e, dt, T) { const K = [T[1] - 1.1, T[4] - .2, T[5]]; e.k = e.k || 0; e.hold = (e.hold || 0) + dt; if (e.hold > 2.5 && e.k < 2) { e.k++; e.hold = 0; } return K[e.k]; }
function cineNext(e) { // un toucher avance d'une étape
  if (rencOn(e)) return rencNext(e);
  if (!e.ready) return; const T = CINE_T[e.to];
  if (reduceMotion()) { e.k = Math.min(2, (e.k || 0) + 1); e.hold = 0; if (e.t >= T[5]) return; cineStart(e); return; }
  const n = [T[0], T[1], T[3], T[4], T[5]].find(x => x > e.t + .05); if (n) e.t = n;
}
function cineSkip(e) { const T = cineT(e); e.ready = true; e.k = 2; e.hold = 0; e.t = T[5]; if (reduceMotion()) cineStart(e); }

const cK = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const cOut = x => 1 - Math.pow(1 - x, 3), cInOut = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const cH = n => { let x = Math.imul(n + 1 | 0, 0x9E3779B1); x = Math.imul(x ^ x >>> 15, 0x85EBCA6B); x = Math.imul(x ^ x >>> 13, 0xC2B2AE35); return ((x ^ x >>> 16) >>> 0) / 4294967296; }; // hasard stable
const cLerp = (a, b, x) => a + (b - a) * x;
const cineGlows = {};
function cineGlow(c) { // halo doux, dessiné une fois puis recopié
  if (cineGlows[c]) return cineGlows[c];
  const k = document.createElement("canvas"); k.width = k.height = 64; const g = k.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, `rgba(${c},1)`); r.addColorStop(.35, `rgba(${c},.55)`); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return cineGlows[c] = k;
}
function cineDraw(e) {
  if (rencOn(e)) return rencDraw(e);
  const box = document.querySelector(".cinebox"); if (!box) return;
  const q = n => box.querySelector(`[data-c="${n}"]`), w = box.clientWidth, h = box.clientHeight, bas = h < 420 ? .42 : h < 600 ? .52 : .6, S = Math.min(w * .96, h * .5, h * bas, 460), foot = h * cLerp(Math.min(.7, bas + .1), bas, e.t === undefined ? 0 : cInOut(cK(e.t, CINE_T[e.to][4] - .6, CINE_T[e.to][4]))), left = (w - S) / 2, top = foot - S * 113 / 120;
  const cv = q("C"), dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, w, h);
  const T = CINE_T[e.to], t = e.t || 0, D = CINE[e.species], i = e.to - 2, calm = reduceMotion();
  box.querySelectorAll(".cpet").forEach(n => { n.style.width = n.style.height = S + "px"; n.style.left = left + "px"; n.style.top = top + "px"; });
  const G = q("G"); G.style.top = foot + "px"; G.style.height = h - foot + 2 + "px"; q("T").style.top = foot + Math.min(46, h * .045) + "px";
  box.style.setProperty("--f", h - foot + "px");
  const A = q("A"), N = q("N"), org = `${w / 2}px ${foot}px`; A.style.transformOrigin = org; N.style.transformOrigin = org;
  // caméra : elle recule pour les souvenirs, puis part de tout près quand la nouvelle forme apparaît
  const recul = cInOut(cK(t, T[0] - .2, T[0] + .6)), za = 1 - .22 * recul, zf = e.to === 3 ? 1.75 : 1.4, zn = cLerp(zf, 1, cOut(cK(t, T[3] - .5, T[4]))), souffle = calm ? 0 : Math.sin(t * 2.2) * .008;
  A.style.transform = `scale(${za},${za * (1 + souffle)})`; N.style.transform = `scale(${zn},${zn * (1 + souffle)})`;
  const show = (n, on) => { const el = q(n); if (el.style.opacity !== (on ? "1" : "0")) el.style.opacity = on ? 1 : 0; };
  const x = { e, t, T, w, h, S, g, calm, st3: e.to === 3, glow: (c, px, py, r, a) => { if (a <= 0 || r <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(cineGlow(c), px - r, py - r, r * 2, r * 2); },
    P: (px, py, z = 1) => [w / 2 + (left + px / 120 * S - w / 2) * z, foot + (top + py / 120 * S - foot) * z], za, zn, foot,
    L: (px, py) => `${(w / 2 + (px - w / 2) / zn).toFixed(1)}px ${(foot + (py - foot) / zn).toFixed(1)}px`, // point de l'écran → repère du calque agrandi, pour sa découpe
    reveal: "none", tait: false, react: t > .45 && (t < T[0] + .5 || D.a[i] === "dodo"), mots: null, dim: null };
  x.mots = e.mots.map((m, j) => { const un = e.mots.length === 1, on = cK(t, T[0] + .15 + j * .5, T[0] + .6 + j * .5); return { x: un ? w / 2 : w * [.27, .7, .4][j], y: h * (un ? .15 : [.12, .185, .25][j]) + (1 - cOut(on)) * 14, a: on, s: 1, c: "" }; });
  D.draw(x);
  show("a0", !x.react); show("a1", x.react);
  const mood = t > T[4] + .1; show("n0", !mood); show("n1", mood);
  N.style.visibility = x.reveal === "none" ? "hidden" : "visible"; N.style.clipPath = x.reveal === "none" || x.reveal === "all" ? "none" : x.reveal;
  G.style.color = t < T[3] - .4 ? "#130D29" : D.ground;
  box.querySelectorAll(".cmot").forEach((n, j) => { const m = x.mots[j]; n.style.opacity = m.a; n.style.color = m.c; n.style.transform = `translate(${m.x}px,${m.y}px) translate(-50%,-50%) scale(${m.s})`; });
  if (x.reveal === "all") cineAmb(x, D.amb);
  // textes
  const s = t < T[0] ? D.say[i][0] : t < T[1] ? (e.mots.length ? D.say[i][1] : "") : t < T[3] - .6 && !x.tait ? D.say[i][2] : "", se = q("S"); if (se.textContent !== s) { se.textContent = s; se.classList.remove("in"); void se.offsetWidth; se.classList.add("in"); }
  const fin = t >= T[4] - .15, E = q("E");
  if (fin && E.hidden) { E.hidden = false; q("K").hidden = true; const b = E.querySelector(".btn:last-child"); if (b) b.focus({ preventScroll: true }); if (!e.dit) { e.dit = true; const n = SPECIES[e.species].names; announce(`${n[e.from - 1]} devient ${n[e.to - 1]}.`); } }
  if (t >= T[3] - .5 && !e.buzz) { e.buzz = true; if (!calm) buzz(e.to === 3 ? [20, 60, 20, 60, 120] : [20, 60, 90]); }
}
// le décor vit encore un peu une fois la nouvelle forme en place
function cineAmb(x, kind) {
  if (x.calm) return; const { g, t, w, h, T } = x, a = cK(t, T[3], T[4]);
  if (kind === "braise") { g.globalCompositeOperation = "lighter"; for (let i = 0; i < 26; i++) { const l = (t * (.09 + cH(i) * .1) + cH(i + 50)) % 1; x.glow("255,190,90", w * cH(i + 9) + Math.sin(t + i) * 14, x.foot * 1.02 * (1 - l), 3 + cH(i + 3) * 5, a * Math.sin(l * Math.PI) * .8); } }
  else if (kind === "lueur") { g.globalCompositeOperation = "lighter"; for (let i = 0; i < 24; i++) x.glow("255,226,120", w * cH(i + 4) + Math.sin(t * .5 + i * 2) * 18, x.foot * (.08 + .86 * cH(i + 31)) + Math.cos(t * .4 + i) * 12, 5 + cH(i) * 8, a * (.25 + .6 * Math.pow(Math.max(0, Math.sin(t * 1.6 + cH(i) * 1.2)), 2))); }
  else for (let i = 0; i < 12; i++) { const l = (t * (.07 + cH(i) * .05) + cH(i + 20)) % 1; cineFeuille(g, w * cH(i + 7) + Math.sin(t * 1.3 + i) * 22, h * .66 * l - 20, 13 + cH(i) * 9, t * .8 + i, i, a * (1 - cK(l, .8, 1)), x.st3 && i % 2 === 0); }
}

/* ---------- le renard : les mots prennent feu, la ligne brûle comme une mèche ; au stade 3, neuf flammes s'allument ---------- */
const CINE_GOUTTE = [["#E2502B", 1, 1], ["#F8923A", .7, .74], ["#FFD66B", .42, .46]];
function cineFlamme(x, px, py, r, rot, k, a = 1) { // une flamme dessinée, comme celles de ses queues : trois gouttes l'une dans l'autre, la pointe ondule
  const { g, t } = x; if (r <= .5 || a <= 0) return; g.save(); g.globalAlpha = a; g.translate(px, py); g.rotate(rot + Math.sin(t * 6 + k * 1.7) * .1);
  const v = 1 + Math.sin(t * 11 + k * 2.3) * .13, w = Math.sin(t * 8 + k) * r * .28;
  for (const [c, l, m] of CINE_GOUTTE) { const R = r * l * .62, H = r * 2 * m * v; g.fillStyle = c; g.beginPath(); g.moveTo(w * m, -H); g.bezierCurveTo(w * .3 + R * .35, -H * .62, R * 1.25, -H * .4, R, 0); g.bezierCurveTo(R * .85, R * .95, -R * .85, R * .95, -R, 0); g.bezierCurveTo(-R * 1.2, -H * .35, w * .3 - R * .5, -H * .5, w * m, -H); g.fill(); }
  g.restore();
}
const cineAdd = (g, on) => { g.globalCompositeOperation = on ? "lighter" : "source-over"; g.globalAlpha = 1; };
function cineRenard(x) {
  const { g, t, T, w, h, S } = x, cx = w / 2, cy = x.P(60, 62)[1];
  // l'appel : la fumée de son front devient une flamme ; au stade 3, elle grandit
  if (t < T[1]) { const [fx, fy] = x.P(x.st3 ? 57 : 60, x.st3 ? 24 : 33, x.za), on = cOut(cK(t, .35, .9)), r = S * (x.st3 ? .07 : .058) * x.za * on; cineAdd(g, true); x.glow("255,170,70", fx, fy - r, r * 3.4, .55 * on); cineAdd(g, false); if (!x.react) cineFlamme(x, fx, fy, r, 0, 1); }
  // les mots s'embrasent et filent vers le départ de la ligne
  const b0 = T[1] - .8, bx = x.st3 ? cx : -20;
  x.mots.forEach((m, j) => { const f = cK(t, b0 + j * .1, T[1]); if (f <= 0) return; m.c = "#FF9A3D"; m.a *= 1 - cK(f, .1, .7); m.s = 1 + f * .1;
    for (let i = 0; i < 7; i++) { const l = cInOut(cK(t, b0 + j * .1 + cH(i + j * 20) * .25, T[1] + .15)); if (l >= 1) continue; cineFlamme(x, cLerp(m.x + (i - 3) * 15, bx, l), cLerp(m.y + 10, cy, l) - Math.sin(l * Math.PI) * 26, (7 + cH(i + j) * 5) * Math.min(1, f * 5), (bx < cx ? .9 : 0) * l, i + j * 7); } });
  if (t >= T[3]) { x.reveal = "all"; return; }
  if (t < T[2]) return;
  if (!x.st3) { // stade 2 : une ligne de feu traverse l'écran
    const X = cLerp(-70, w + 90, cInOut(cK(t, T[2], T[3]))), edge = y => X + Math.sin(y * .022 + t * 5) * 9, pts = [x.L(-9, -9)];
    for (let i = 0; i <= 24; i++) { const y = h * i / 24; pts.push(x.L(edge(y), y)); } pts.push(x.L(-9, h)); x.reveal = `polygon(${pts.join(",")})`;
    cineAdd(g, true); for (let i = 0; i < 9; i++) x.glow("255,150,60", edge(h * i / 8), h * i / 8, 95, .34); cineAdd(g, false);
    const n = Math.ceil(h / 19); for (let i = 0; i <= n + 2; i++) { const y = i * 19, r = 17 + cH(i) * 15; cineFlamme(x, edge(y) - 3 + (cH(i + 60) - .5) * 12, y, r, -.5 + (cH(i + 30) - .5) * .7, i); }
    cineAdd(g, true); for (let i = 0; i < 30; i++) { const l = (t * .8 + cH(i + 70)) % 1; x.glow("255,190,90", X - l * 150 - cH(i) * 20, h * cH(i + 40) - l * 80, 4, 1 - l); } cineAdd(g, false);
    return;
  }
  // stade 3 : neuf flammes, une par une, puis elles se rejoignent et s'ouvrent
  const j1 = T[3] - 1, conv = cInOut(cK(t, j1 - .05, j1 + .3)), R = cLerp(Math.min(S * .52, w * .4), 0, conv);
  for (let i = 0; i < 9; i++) { const a = Math.PI * (1.04 + .92 * i / 8), on = cOut(cK(t, T[2] + i * .2, T[2] + i * .2 + .28)); if (on <= 0 || conv >= 1) continue; const fx = cx + Math.cos(a) * R, fy = cy + Math.sin(a) * R; cineAdd(g, true); x.glow("255,160,60", fx, fy - 12, S * .16 * on, .4); cineAdd(g, false); cineFlamme(x, fx, fy, S * .078 * on, Math.cos(a) * .5 * (1 - conv), i); }
  const o = cK(t, j1 + .25, T[3]); if (o > 0) { const r = cInOut(o) * Math.hypot(w, h) * .74; x.reveal = `circle(${(r / x.zn).toFixed(1)}px at ${x.L(cx, cy)})`;
    const n = Math.max(12, Math.min(64, Math.round(r * 2 * Math.PI / 22))); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, u = 15 + cH(i) * 24 + r * .03, fx = cx + Math.cos(a) * r, fy = cy + Math.sin(a) * r; if (fx > -60 && fx < w + 60 && fy > -60 && fy < h + 90) cineFlamme(x, fx, fy, u, a + Math.PI / 2 + (cH(i + 9) - .5) * .9, i); } }
}

/* ---------- le koala : il dort, son rêve avale les souvenirs, et le feuillage se referme sur lui ; au stade 3, il fleurit et ouvre les yeux ---------- */
function cineFeuille(g, px, py, r, rot, k, a, fleur) {
  if (a <= 0 || r <= 0) return; g.save(); g.globalAlpha = Math.min(1, a); g.translate(px, py); g.rotate(rot);
  if (fleur) { g.fillStyle = ["#FFF7F0", "#FFD9E2", "#FFEFC2"][k % 3]; for (let i = 0; i < 5; i++) { g.rotate(Math.PI * .4); g.beginPath(); g.ellipse(0, -r * .5, r * .33, r * .5, 0, 0, 7); g.fill(); } g.fillStyle = "#F2B33E"; g.beginPath(); g.arc(0, 0, r * .24, 0, 7); g.fill(); }
  else { g.fillStyle = ["#4E9A55", "#6BB35C", "#3B8050", "#8CC866", "#2F6B4A"][k % 5]; g.beginPath(); g.moveTo(0, -r); g.bezierCurveTo(r * .75, -r * .45, r * .62, r * .55, 0, r); g.bezierCurveTo(-r * .62, r * .55, -r * .75, -r * .45, 0, -r); g.fill(); g.strokeStyle = "rgba(255,255,255,.28)"; g.lineWidth = Math.max(1, r * .035); g.beginPath(); g.moveTo(0, -r * .82); g.lineTo(0, r * .82); g.stroke(); }
  g.restore();
}
function cineKoala(x) {
  const { g, t, T, w, h, S } = x, bulle = x.st3 ? [88, 23] : [92, 34], pousse = x.st3 ? [49, 10] : [53, 22], [bx, by] = x.P(...bulle, x.za), [px, py] = x.P(...pousse, x.za), b0 = T[1] - 1;
  x.mots.forEach((m, j) => { const f = cInOut(cK(t, b0 + j * .16, b0 + .7 + j * .16)); m.y += Math.sin(t * 2 + j * 2) * 4; m.x = cLerp(m.x, bx, f); m.y = cLerp(m.y, by, f); m.s = 1 - f * .85; m.a *= 1 - cK(f, .8, 1); });
  const lum = cK(t, b0 + .5, T[1]); if (lum > 0 && t < T[2] + .9) { g.globalCompositeOperation = "lighter"; x.glow("255,226,140", bx, by, S * .2 * lum, .55 * lum); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; }
  x.tait = t > T[2] + .45; if (t < T[1] - .1) return;
  // la ligne d'or part de sa pousse et monte ; elle verdit et se couvre de feuilles
  const L = T[3] - T[2], mid = T[2] + L * .58, tige = cOut(cK(t, T[1] - .1, T[2] + .7)), ouvre = t > mid ? cK(t, mid + .12, T[3] + .35) : 0;
  if (t < mid) { g.lineCap = "round"; g.lineWidth = Math.max(5, S * .02); g.strokeStyle = "#FFC24A"; g.beginPath(); const n = 40; for (let i = 0; i <= n * tige; i++) { const l = i / n; g.lineTo(px + Math.sin(l * 7) * S * .1 * l, py - l * (py + 30)); } g.stroke(); }
  const cols = 7, rows = Math.ceil(h / (w / cols) * .9) + 2, r = w / cols * 1.35;
  for (let i = 0; i < cols * rows; i++) { const c = i % cols, l = Math.floor(i / cols), gx = (c + .5 + (cH(i) - .5) * .6) * w / cols, gy = h - (l + .1 + cH(i + 90) * .5) * h / (rows - 1.4);
    const d = (l / rows) * .55 + cH(i + 5) * .15, on = cOut(cK(t, T[2] + .1 + d * (mid - T[2]), T[2] + .3 + d * (mid - T[2]))); if (on <= 0) continue;
    const side = gx < w / 2 ? -1 : 1, o = cInOut(Math.min(1, ouvre * 1.15 * (1 + cH(i + 33) * .15))); if (o >= 1) continue;
    cineFeuille(g, gx + side * o * w * .85, gy + o * h * .1, r * on * (1.05 + cH(i + 12) * .4), (cH(i + 2) - .5) * 2.4 + Math.sin(t * 2.4 + gy * .02) * .13 + side * o * 1.6, i, 1, x.st3 && i % 4 === 0); }
  if (t >= mid) x.reveal = "all";
}

/* ---------- la luciole : le noir, sa lumière qui bat, un souvenir par lueur ; au stade 3, d'autres lumières répondent ---------- */
function cineLuciole(x) {
  const { g, t, T, w, h, S } = x, bat = u => Math.exp(-Math.pow((u - .32) / .3, 2) * 1.6), P0 = x.st3 ? x.P(42, 86, x.za) : x.P(41, 88, x.za), P1 = x.st3 ? x.P(56, 48, x.zn) : x.P(46, 78, x.zn), noir = "#07051A";
  // une lueur pour l'appel, puis une par souvenir
  const n = Math.max(1, x.mots.length); let lum = t < T[0] ? bat(cK(t, .1, T[0]) * 1.1) : 0;
  x.mots.forEach((m, j) => { const u = (t - T[0]) / .85 - j, l = bat(u); if (u > -.4 && t < T[1]) lum = Math.max(lum, l); m.a = Math.max(l, u > .3 ? .5 : 0) * (1 - cK(t, T[1] - .3, T[1] + .15)); m.c = l > .4 ? "#FFF3C0" : ""; m.s = .94 + l * .1; });
  if (x.calm && t < T[1]) lum = 1;
  if (t >= T[3]) { x.reveal = "all"; return; }
  const G0 = T[3] - (x.st3 ? 1.5 : 1.3), monte = cK(t, G0, T[3]), apres = t > T[1] + .3;
  if (apres) x.reveal = "all";
  // entre deux lueurs, on la devine : la nouvelle forme, très peu
  const devine = apres && !x.st3 ? .55 * bat((t - T[1] - .35) / .8) : 0, L = apres ? Math.max(devine, cK(monte, 0, .15)) : lum, [lx, ly] = apres ? P1 : P0;
  const R = apres ? S * (.16 + devine * .3) + cInOut(monte) * Math.hypot(w, h) * 1.25 : S * (.25 + .6 * lum);
  g.fillStyle = noir; g.globalAlpha = 1; g.fillRect(0, 0, w, h);
  if (L > 0) { g.globalCompositeOperation = "destination-out"; const k = g.createRadialGradient(lx, ly, 0, lx, ly, R); k.addColorStop(0, `rgba(0,0,0,${L})`); k.addColorStop(.55, `rgba(0,0,0,${L * .85})`); k.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = k; g.fillRect(0, 0, w, h); }
  g.globalCompositeOperation = "lighter"; x.glow("255,220,110", lx, ly, S * (.1 + .22 * L), L * .5 * (1 - monte));
  if (x.st3 && t > T[1]) for (let i = 0; i < 17; i++) { // le chemin : une réponse, puis une autre, de plus en plus près
    const l = i / 16, s = T[1] + .25 + i * .13, on = cK(t, s, s + .3) * (1 - cK(t, T[3] - .6, T[3])), qx = cLerp(w * .9, lx, l) + Math.sin(l * 6) * w * .17 * (1 - l), qy = cLerp(h * .1, ly, l * l); x.glow("255,232,150", qx, qy, 6 + l * 12, on * (.6 + .4 * Math.sin(t * 5 - i * .6))); }
}

/* ---------- page d'essai : ?essai=evolution ---------- */
const cineEssai = () => /^(evolution|rencontre)$/.test(window.ESSAI || "") || /[?&]essai=(evolution|rencontre)/.test(location.search);
function vCineEssai() {
  if (window.ESSAI === "rencontre" || /essai=rencontre/.test(location.search)) return vRencEssai();
  return `<div class="onb cineessai"><div class="ohead"><h1 class="display">Pilote : l’évolution</h1><p class="qsub">Trois familiers, deux évolutions chacun. Touche l’écran pour avancer.</p></div>
    ${Object.keys(CINE).map(k => { const S = SPECIES[k]; return `<section><h2>${esc(S.names.join(" › "))}</h2><div class="cinech">${[2, 3].map(n => `<button data-act="cineplay" data-v="${k}:${n}"><span>${petSVG({ species: k, stage: String(n), shiny: "normal", bg: "type" }, { plain: true, noFX: true })}</span><b>${esc(S.names[n - 1])}</b><small>${n === 2 ? "8" : "11"} secondes</small></button>`).join("")}</div></section>`; }).join("")}
    <p class="note">Les trois souvenirs sont des exemples. Dans l’appli, ce seront les tiens.</p></div>`;
}
