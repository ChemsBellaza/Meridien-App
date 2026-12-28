/* =================== CINÉMATIQUE DE RENCONTRE ===================
   Un familier débloqué n'est pas « ouvert » : c'est lui qui vient. La place est vide, un indice, il apparaît, il montre son caractère,
   le joueur lui tend la main, il prend sa place dans la collection. Le contraire de l'évolution, qui part du familier déjà là.
   Même moteur que pV_cine.js (temps unique e.t, images prêtes avant de partir, passer, revoir, animations réduites) : CINE_T[1] et rencDraw().
   Seuls les dessins officiels du stade 1 apparaissent. Les récits : pV_scenes1.js, pV_scenes2.js, pV_scenes3.js et pV_ouki.js ; un familier absent
   de RENC garderait l'animation de pV_evo.js. Rien n'est écrit dans la sauvegarde, sauf « Jouer avec… » qui change de familier. Placé après pV_cine.js. Essai : ?essai=rencontre */
const RENC = {}; // une scène par familier : pV_scenes1 à 3.js, Ouki dans pV_ouki.js
// étapes, en secondes : fin de la place vide, fin de l'indice, en place, tends la main, il vient de lui-même, son nom, fin
const RT = { vide: 2, ind: 7.7, app: 9.7, car: 12, main: 15, nom: 16, fin: 16.8, pas: [5.1] };
CINE_T[1] = [RT.vide, RT.ind, RT.ind, RT.app, RT.nom, RT.fin];
const rencT = e => RENC[e.species].rt || RT; // une scène peut avoir son propre rythme
const cineT = e => { if (!rencOn(e)) return evolT(e); if (!RENC[e.species].rt) return CINE_T[e.to]; const r = rencT(e); return [r.vide, r.ind, r.ind, r.app, r.nom, r.fin]; };
const rencOn = e => !!e && e.kind === "species" && e.species in RENC;
document.addEventListener("pointerdown", ev => { if (rencOn(ui.evo)) ui.evo.pt = [ev.clientX, ev.clientY]; }, true); // là où le joueur tend la main

/* l'exploit qui l'a fait venir : [nombre, texte]. Condition plus remplie au moment de la scène : pas de chiffre qui serait faux */
function rencExploit(e) {
  if (nvOn() && !e.suite && (store.profile.nv.dons || []).includes(e.species)) return [0, "Tu l’as choisi."]; // un cadeau du nouveau départ
  if (RENC[e.species].seul && !(nvOn() && !e.suite && SPECIES[e.species].need)) return [0, "Ton voyage commence."]; // le tout premier familier
  const n = e.demo && NEED_V2[e.species] ? { k: NEED_V2[e.species][0], v: NEED_V2[e.species][1] } : SPECIES[e.species].need || { k: "", v: 0 };
  if (!n.k || (!e.demo && (progress()[n.k] || 0) < n.v)) return [0, "Tu as fait tout ce chemin."];
  const v = fmtNum(n.v), s = n.v > 1 ? "s" : "";
  return [n.v, { plays: `${v} jours joués.`, streak: `${v} jours de suite.`, games: `${v} parties terminées.`, gems: `${v} boussoles.`, wins: `${v} victoire${s}.`, fmts: `${v} jeux différents.`, carnet: `${v} pays tamponnés.`, podium: "Un podium de saison.", champ: "Une saison gagnée." }[needK(n)] || ""];
}
function vRenc() {
  const e = ui.evo, S = SPECIES[e.species], D = RENC[e.species], nm = S.names[0], q = (ui.evoQueue || []).length;
  if (!e.exp) e.exp = rencExploit(e);
  const mien = e.demo || !store.profile || !store.profile.pet ? defaultPet("renard") : store.profile.pet, mnom = petName(mien);
  const svg = (p, m) => `<svg viewBox="0 0 120 120" aria-hidden="true">${creatureSVG(p, { noFX: true, ...(m === "joie" ? { mood: "joy" } : m ? { fine: m } : {}) }).svg}</svg>`, lui = m => svg({ species: e.species, stage: "1", shiny: "normal", bg: "type" }, m);
  const hills = `<svg class="chill" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90Q70 30 150 74T300 50T400 84V200H0Z" fill="${D.sky[2]}" opacity=".45"/><path d="M0 130Q90 84 190 116T400 104V200H0Z" fill="${D.sky[2]}" opacity=".8"/></svg>`;
  const globe = `<svg class="cglobe" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="#B4AAFF" stroke-width=".8"><circle cx="100" cy="100" r="96"/>${[24, 58, 84].map(a => `<ellipse cx="100" cy="100" rx="${a}" ry="96"/>`).join("")}<path d="M100 4V196M4 100H196M17 52H183M17 148H183"/></g></svg>`;
  // sa place dans la collection : ses voisins, connus ou en ombre, et sa case qui passe de l'ombre à la couleur
  const ids = Object.keys(SPECIES), i0 = Math.max(0, Math.min(ids.length - 5, ids.indexOf(e.species) - 2)), pr = e.demo || !store.profile ? null : progress(), seul = D.seul || e.revoir;
  const cases = ids.slice(i0, i0 + 5).map(k => { const un = e.species === k, v = sil => petSVG(defaultPet(k), { plain: true, noFX: true, sil }); return un ? `<span class="rcase lui">${v(true)}<i>${v(false)}</i></span>` : `<span class="rcase">${v(!pr || !store.profile.pet ? !!SPECIES[k].need : !speciesOpen(k, pr) || !rencVu(k))}</span>`; }).join("");
  setTimeout(() => cineStart(e), 0);
  return `<div class="confirm cine" data-act="cinenext"><div class="cinebox renc" role="dialog" aria-label="${esc(`Nouveau familier : ${nm}`)}" style="--g:${D.ground}">
    <div class="clay" data-c="A">${globe}</div>
    <div class="clay" data-c="N"><div class="csky" style="background:radial-gradient(circle at 50% 46%,${D.sky[0]},${D.sky[1]} 48%,${D.sky[2]})">${hills}</div>${D.fond ? `<canvas data-c="B" aria-hidden="true"></canvas>` : ""}<div class="cpet" data-c="mien">${svg(mien, "joie")}</div><div class="cpet lui" data-c="n0">${lui(D.pose[0])}</div><div class="cpet lui" data-c="n1">${lui(D.pose[1])}</div><div class="cpet lui" data-c="n2">${lui(D.joie || "joie")}</div></div>
    <svg class="cground" data-c="G" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 9Q200 -7 400 9V100H0Z"/></svg>
    <canvas data-c="C" aria-hidden="true"></canvas><span class="cmot rnum" data-c="X" aria-hidden="true"></span>
    <div class="ctxt" data-c="T"><p class="csay" data-c="S" aria-hidden="true"></p>
      <div class="cend" data-c="E" hidden><h2>${esc(nm)} te rejoint</h2><div class="rcases" role="img" aria-label="${esc(nm)} prend sa place dans ta collection">${cases}</div>
        <div class="cbtn">${seul ? "" : `<button class="btn ghost" data-act="evoclose">Garder ${esc(mnom)}</button>`}<button class="btn" data-act="${e.demo || e.revoir ? "evoclose" : e.suite ? "rencpart" : "rencjouer"}" data-v="${e.species}">${e.revoir ? "Fermer" : `${D.seul ? "Partir" : "Jouer"} avec ${esc(nm)}`}</button></div>${e.demo || e.revoir ? `<button class="linkbtn rrevoir" data-act="cinereplay">Revoir la rencontre</button>` : ""}</div></div>
    <div class="evoskips" data-c="K"><button class="linkbtn evoskip" data-act="cineskip">Passer</button>${q ? `<button class="linkbtn evoskip" data-act="evoskipall">Tout passer (${q + 1})</button>` : ""}</div>
  </div></div>`;
}
function rencNext(e) { // un toucher avance d'une étape ; au moment du lien, c'est le geste
  if (!e.ready) return; const RT = rencT(e);
  if (reduceMotion()) { e.k = Math.min(2, (e.k || 0) + 1); e.hold = 0; if (e.t < RT.fin) cineStart(e); return; }
  const n = [RT.vide, ...(RT.pas || []), RT.ind, RT.app, RT.car].find(x => x > e.t + .05); if (n) { e.t = n; return; }
  if (e.t < RT.main) { e.main = e.pt || null; e.t = RT.main; buzz([12]); } else if (e.t < RT.fin) e.t = RT.fin;
}

/* ---------- une image de la scène, à l'instant e.t ---------- */
function rencDraw(e) {
  const box = document.querySelector(".cinebox"); if (!box) return; dCh = null; // on se rencontre aux couleurs normales
  const q = n => box.querySelector(`[data-c="${n}"]`), w = box.clientWidth, h = box.clientHeight, t = e.t || 0, D = RENC[e.species], RT = rencT(e), calm = reduceMotion();
  const bas = h < 420 ? .42 : h < 600 ? .5 : .6, S = Math.min(w * .96, h * .5, h * bas, 460), fin = cInOut(cK(t, RT.nom - .5, RT.nom + .1)), foot = h * cLerp(Math.min(.7, bas + .1), bas, fin), left = (w - S) / 2, top = foot - S * 113 / 120;
  const cv = q("C"), dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, w, h);
  box.querySelectorAll(".cpet").forEach(n => { n.style.width = n.style.height = S + "px"; n.style.left = left + "px"; n.style.top = top + "px"; });
  const G = q("G"), A = q("A"), N = q("N"), org = `${w / 2}px ${foot}px`; G.style.top = foot + "px"; G.style.height = h - foot + 2 + "px"; q("T").style.top = foot + Math.min(46, h * .045) + "px"; box.style.setProperty("--f", h - foot + "px"); A.style.transformOrigin = org; N.style.transformOrigin = org;
  const x = { e, t, RT, w, h, S, g, calm, foot, st3: false, T: [0, 0, 0, RT.app - .3, RT.app + .6], za: 1, zn: cLerp(1.5, 1, cOut(cK(t, RT.app - .7, RT.app))), reveal: "none", px: 0, py: 0, rot: 0, sx: 1, sy: 1, ech: 1,
    glow: (c, px, py, r, a) => { if (a <= 0 || r <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(cineGlow(c), px - r, py - r, r * 2, r * 2); },
    P: (px, py, z = 1) => [w / 2 + (left + px / 120 * S - w / 2) * z, foot + (top + py / 120 * S - foot) * z], q };
  x.L = (px, py) => `${(w / 2 + (px - w / 2) / x.zn).toFixed(1)}px ${(foot + (py - foot) / x.zn).toFixed(1)}px`;
  // respiration, puis le saut de joie
  if (!calm) { x.sy = 1 + Math.sin(t * 2.6) * .008; const j = cK(t, RT.main + .25 + (D.ret || 0), RT.main + .85 + (D.ret || 0)); if (j > 0 && j < 1) { x.py = -Math.sin(j * Math.PI) * S * .13; x.sy = 1 + Math.sin(j * Math.PI * 2) * .06; x.sx = 2 - x.sy; } }
  if (t < RT.app) rencVide(x);
  D.draw(x);
  if (x.reveal === "all") { if (D.amb === "vent") rencVent(x, .5); else if (typeof D.amb === "function" || D.amb === "feuille") rencFeuilles(x, D.amb, D.monte); else if (D.amb) cineAmb(x, D.amb); }
  g.globalCompositeOperation = "source-over"; if (t >= RT.car && !calm) rencLien(x);
  // les deux familiers côte à côte, à la fin
  const pose = t < D.gene ? 0 : t < RT.main + .25 + (D.ret || 0) && !calm ? 1 : D.apres !== undefined && t >= RT.main + .7 ? D.apres : 2, zf = 1 - .18 * fin, xf = D.seul || e.revoir ? 0 : -w * .02 - Math.min(w * .22, S * .21) * fin;
  [0, 1, 2].forEach(i => { const n = q("n" + i), on = i === pose; n.style.opacity = on ? 1 : 0; if (D.org) n.style.transformOrigin = D.org; n.style.clipPath = x.vol ? "inset(-20% -20% 17.5% -20%)" : "none"; n.style.transform = `translate(${x.px + xf * fin}px,${x.py}px) rotate(${x.rot}deg) scale(${x.sx * zf * x.ech},${x.sy * zf * x.ech})`; });
  const M = q("mien"), a = cOut(cK(t, RT.nom - .35, RT.nom + .15)), hop = calm ? 0 : Math.abs(Math.sin(cK(t, RT.nom - .35, RT.nom + .55) * Math.PI * 2)) * S * .05; M.style.opacity = D.seul || e.revoir ? 0 : a; M.style.transform = `translate(${Math.min(w * .25, S * .3) + (1 - a) * w * .4}px,${-hop}px) scale(.62)`;
  A.style.transform = `scale(${x.za})`; N.style.transform = `scale(${x.zn})`;
  N.style.visibility = x.reveal === "none" ? "hidden" : "visible"; N.style.clipPath = x.reveal === "none" || x.reveal === "all" ? "none" : x.reveal; G.style.color = x.sol || (x.reveal === "all" ? D.ground : "#130D29");
  const s = x.mot !== undefined ? x.mot : t < RT.vide ? e.exp[1] : t < RT.ind ? x.dit !== undefined ? x.dit : D.say[0] : t < D.gene + .1 ? "" : t < RT.car + .25 ? D.say[1] : t < RT.main ? "Touche l’écran pour lui tendre la main." : "", se = q("S");
  if (se.textContent !== s) { se.textContent = s; se.classList.remove("in"); void se.offsetWidth; se.classList.add("in"); }
  const E = q("E"); if (t >= RT.nom - .1 && E.hidden) { E.hidden = false; q("K").hidden = true; const b = E.querySelector(".btn"); if (b) b.focus({ preventScroll: true }); if (!e.dit) { e.dit = true; announce(`Nouveau familier : ${SPECIES[e.species].names[0]} te rejoint.`); } }
  if (t >= RT.app - .4 && !e.buzz) { e.buzz = true; if (!calm) buzz([20, 60, 90]); }
}
// la place vide : l'exploit allume les méridiens, un par jour pour un petit nombre, tous à la suite pour un grand total
function rencVide(x) {
  const { g, t, w, h, foot, e, calm, RT } = x, W = Math.min(w, h * .52, 470), R = W * .48, cx = w / 2, cy = foot - Math.min(w * .94, h * .48, 440) + W / 2, v = e.exp[0], tot = 1 - cK(t, 1.8, 2.5), un = v > 0 && v <= 7, n = un ? v : 7, pas = un ? Math.min(.42, 1.3 / n) : .13;
  const out = tot * (1 - cK(t, RT.ind - .1, RT.ind + .5)), bas = cK(t, RT.vide, RT.vide + .5); let lit = 0;
  g.lineCap = "round";
  for (let i = 0; i < n; i++) { const s = .2 + i * pas, on = calm ? 1 : cInOut(cK(t, s, s + (un ? .4 : .55))); if (on <= 0) continue; if (t > s + .15) lit = i + 1;
    const k = Math.sin(Math.PI * ((i + 1) / (n + 1) - .5)), a = out * cLerp(1, i === n - 1 ? .55 : .22, bas), m = 28;
    for (const [lw, al] of [[7, .16], [2.6, 1]]) { g.globalAlpha = a * al; g.strokeStyle = "#FFC24A"; g.lineWidth = lw; g.beginPath(); for (let j = 0; j <= m * on; j++) { const f = -Math.PI / 2 + Math.PI * j / m; g.lineTo(cx + R * k * Math.cos(f), cy + R * Math.sin(f)); } g.stroke(); }
    if (on < 1) { const f = -Math.PI / 2 + Math.PI * on; g.globalCompositeOperation = "lighter"; x.glow("255,214,120", cx + R * k * Math.cos(f), cy + R * Math.sin(f), 20, .9); g.globalCompositeOperation = "source-over"; } }
  g.save(); g.translate(cx, foot + 3); g.scale(1, .16); g.globalCompositeOperation = "lighter"; x.glow("255,205,120", 0, 0, x.S * .5, .34 * out * (.8 + .2 * Math.sin(t * 2.4))); g.restore(); // personne ici, pour l'instant
  const X = x.q("X"), c = cK(t, .2, 1.5), val = un ? lit : Math.round(v * cOut(c)), tx = v > 1 && t < RT.vide + .4 ? fmtNum(calm ? v : val) : ""; if (X.textContent !== tx) X.textContent = tx;
  X.style.opacity = t < .3 ? cK(t, .1, .3) : 1 - cK(t, RT.vide - .1, RT.vide + .3); X.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%) scale(${1 + (un ? .12 * Math.max(0, 1 - Math.abs(((t - .2) % pas) / pas - .4) * 4) * (c < 1 ? 1 : 0) : 0)})`;
}
// le lien : un cercle attend la main ; le point d'or se pose là où le joueur a touché
function rencLien(x) {
  const { g, t, e, S, RT } = x, [ax, ay] = x.P(60, 106), [cx, cy] = e.main || [ax, ay - S * .1];
  if (t < RT.main) { const a = cK(t, RT.car, RT.car + .3), k = (t - RT.car) % 1.1 / 1.1; g.strokeStyle = "#FFE2A0"; for (const z of [k, (k + .5) % 1]) { g.globalAlpha = a * (1 - z) * .95; g.lineWidth = 3.5; g.beginPath(); g.ellipse(ax, ay, S * (.1 + z * .3), S * (.03 + z * .085), 0, 0, 7); g.stroke(); } g.globalAlpha = 1; return; }
  const u = cK(t, RT.main, RT.main + .55), a = 1 - cK(t, RT.main + .6, RT.nom); g.globalCompositeOperation = "lighter"; x.glow("255,220,130", cx, cy, 34 + 26 * u, a); g.globalCompositeOperation = "source-over"; g.strokeStyle = "#FFE2A0"; g.lineWidth = 3; g.globalAlpha = 1 - u; g.beginPath(); g.arc(cx, cy, 14 + u * 60, 0, 7); g.stroke();
  const D = RENC[e.species]; if (!D.don) return; const f = cInOut(cK(t, RT.main + .15, RT.main + .7)), [dx, dy] = D.surplace ? [cx, cy] : D.de ? x.P(...D.de) : [cx + 40, -30]; g.globalAlpha = 1; // ce qu'il offre va de lui à la main du joueur
  if (f > 0 && a > 0) D.don(g, cLerp(dx, cx, f), cLerp(dy, cy, f) - (D.surplace ? 0 : Math.sin(f * Math.PI) * S * .16), S * .15, f, a, x);
}

/* ---------- le panda : un bambou dépasse du bord, et quelqu'un le mange ---------- */
function rencFeuilles(x, f, monte) { // quelques feuilles, jamais devant lui
  if (x.calm) return; const { g, t, w, foot, S } = x, a = cK(t, RT.app - .2, RT.app + .6);
  for (let i = 0; i < 10; i++) { const l = (t * (.07 + cH(i) * .05) + cH(i + 20)) % 1, cote = i % 2 ? 1 : -1, X = w / 2 + cote * (w * (.2 + .3 * cH(i + 7)) + l * S * .16) + Math.sin(t * 1.3 + i) * 12; const vis = a * Math.min(1, l * 6) * (1 - cK(l, .5, .78)), Y = foot * .92 * (monte ? .8 - l : l) - 20; typeof f === "function" ? f(g, X, Y, 10 + cH(i) * 7, t * .8 + i, vis) : cineFeuille(g, X, Y, 10 + cH(i) * 7, t * .8 + i, i, vis, false); }
  g.globalAlpha = 1;
}
function rencBambou(g, px, py, len, r, rot, feuilles, a = 1, deb = 0, ton = 0) { // une tige couchée, du bout (px, py) vers la droite
  if (len <= 0 || a <= 0) return; const seg = Math.max(r * 3.4, 26); g.save(); g.globalAlpha = a; g.translate(px, py); g.rotate(rot); g.lineJoin = "round";
  for (let i = 0; i * seg - deb < len; i++) { const l = Math.min(seg, len - i * seg + deb), X = i * seg - deb; g.fillStyle = ["#7FBF5A", "#5FA050", "#94CB66"][ton]; g.strokeStyle = "#2C5230"; g.lineWidth = Math.max(1.5, r * .13); g.beginPath(); g.roundRect(X, -r / 2, l, r, r * .22); g.fill(); g.fillStyle = ["#B4DD84", "#86C268", "#C6E794"][ton]; g.fillRect(X + r * .2, -r * .3, Math.max(0, l - r * .4), r * .18); g.fillStyle = ["#5A9A48", "#437F40", "#6BAA50"][ton]; g.fillRect(X + r * .1, r * .16, Math.max(0, l - r * .2), r * .22); g.beginPath(); g.roundRect(X, -r / 2, l, r, r * .22); g.stroke();
    if (feuilles && i % 2 === 0) for (const s of [-1, 1]) { g.save(); g.translate(X + r * .2, s * r * .4); g.rotate(s * (2.2 + (i % 4) * .12)); g.scale(.42, 1); g.fillStyle = s > 0 ? "#5FA64E" : "#79BC58"; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * 1.1, -r * .8, r * .8, -r * 2, 0, -r * 2.7); g.bezierCurveTo(-r * .8, -r * 2, -r * 1.1, -r * .8, 0, 0); g.fill(); g.lineWidth = Math.max(1.2, r * .1); g.stroke(); g.restore(); } }
  g.restore();
}
/* ---------- le courrier et le vent de l'aigle des vents ---------- */
function rencLettre(g, px, py, l, rot, a = 1, fx = 1) {
  if (a <= 0) return; const H = l * .66; g.save(); g.globalAlpha = a; g.translate(px, py); g.rotate(rot); g.scale(fx, 1); g.lineJoin = "round"; g.lineWidth = Math.max(1.4, l * .04); g.strokeStyle = "#6A5135"; g.fillStyle = "#FBF1DC"; g.beginPath(); g.roundRect(-l / 2, -H / 2, l, H, l * .05); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-l / 2, -H / 2); g.lineTo(0, H * .1); g.lineTo(l / 2, -H / 2); g.stroke(); g.fillStyle = "#C4553F"; g.beginPath(); g.arc(0, H * .1, l * .085, 0, 7); g.fill(); g.restore();
}
function rencVent(x, a) { const { g, t, w, foot } = x; if (x.calm) return; g.strokeStyle = "#fff"; g.lineCap = "round"; for (let i = 0; i < 6; i++) { const l = (t * (.22 + cH(i) * .16) + cH(i + 11)) % 1, X = cLerp(-w * .5, w * 1.2, l), y = foot * (.1 + .75 * cH(i + 3)); g.globalAlpha = a * Math.sin(l * Math.PI) * .8; g.lineWidth = 2 + cH(i) * 2; g.beginPath(); g.moveTo(X, y); g.bezierCurveTo(X + w * .12, y - 14, X + w * .2, y + 12, X + w * .34, y - 4); g.stroke(); } g.globalAlpha = 1; }

/* ---------- page d'essai : ?essai=rencontre ---------- */
function vRencEssai() {
  return `<div class="onb cineessai"><div class="ohead"><h1 class="display">Les rencontres</h1><p class="qsub">Les cinq familiers du départ, puis les 19 à débloquer, et leur façon de venir te trouver. Touche l’écran pour avancer, et pour leur tendre la main.</p></div>
    <div class="cinech renc3">${Object.keys(SPECIES).filter(k => k in RENC).sort((a, b) => !RENC[a].seul - !RENC[b].seul).map(k => `<button data-act="rencplay" data-v="${k}"><span>${petSVG(defaultPet(k), { plain: true, noFX: true, sil: !(ui.rencVus || {})[k] })}</span><b>${(ui.rencVus || {})[k] ? esc(SPECIES[k].names[0]) : "À découvrir"}</b><small>${RENC[k].seul ? "Au départ" : esc(rencExploit({ demo: true, species: k })[1].replace(/\.$/, ""))}</small></button>`).join("")}</div>
    <p class="note">Environ 17 secondes, moins si tu touches. Dans l’appli, celle du départ viendra quand tu choisis ton premier familier, les autres après ton score. Ici, le familier déjà avec toi est Braisille.</p></div>`;
}
