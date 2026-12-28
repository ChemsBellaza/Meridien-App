/* =================== CINÉMATIQUES : le lecteur commun ===================
   Déroulé, étapes, passer, revoir, animations réduites et souvenirs du joueur, pour les évolutions (pV_evolution.js, scènes pV_evo1.js à pV_evo6.js)
   et les rencontres (pV_rencontre.js). Un seul temps `e.t` (secondes) commande tout : cineDraw(e) dessine l'image exacte de cet instant.
   On peut donc avancer d'une étape, passer, revoir, et reprendre après un réaffichage de la page.
   Animations réduites : trois images fixes, sans mouvement. Aucun son. Rien n'est écrit dans la sauvegarde.
   Un familier chromatique joue la même scène, dans ses couleurs (dCh, pV_decor.js). Placé après pH7_lien.js, avant le premier rendu. Essai : ?essai=evolution */
const CINE_T = {}; // étapes des rencontres, en secondes (CINE_T[1], posé par pV_rencontre.js) ; celles des évolutions : evolT(e)
const cineOn = e => !!e && (evOn(e) ? !!ILLUS : e.kind === "species" ? rencOn(e) : cineStade(e));
const cineStade = e => e.kind === "shiny" ? !!CHROS[e.species] : e.kind === "retour" || (e.kind || "stage") === "stage" && e.to === e.from + 1 && !!(EVOS[e.species] || {})[e.to];

/* trois souvenirs courts, d'abord ceux des jours joués avec ce familier ; moins de deux : on montre le nombre de parties */
function cineMots(sp) {
  const L = store.learned || [], X = ((store.profile && store.profile.petBook) || {})[sp] || {}, days = new Set(X.days || []), out = [];
  const mot = l => { const m = /^(.+) \((\d{3,4})\)$/.exec(l.t || ""); return [/^Capitale d/.test(l.t || "") ? l.f : "", l.a, l.t, m && m[2]].map(x => String(x || "").trim()).find(x => x.length > 1 && x.length <= 16 && !/^(vrai|faux|oui|non)$/i.test(x)) || ""; };
  for (const l of [...L.filter(l => days.has(l.d)), ...L.filter(l => !days.has(l.d))]) { const w = mot(l); if (w && !out.includes(w)) out.push(w); if (out.length === 3) return out; }
  if (out.length === 2) return out; const n = X.games || 0; return n > 1 ? [`${n} parties ensemble`] : [];
}

function vCine() {
  if (evOn(ui.evo)) return vEveil(); // l'ouverture du nouveau chapitre : pV_eveil.js
  if (rencOn(ui.evo)) return vRenc(); // un nouveau familier : pV_rencontre.js
  const e = ui.evo, S = SPECIES[e.species], D = (e.kind === "shiny" && (e.from = e.to = +e.stage || 1), evolScn(e)), q = (ui.evoQueue || []).length;
  if (!e.mots) e.mots = e.demo ? ["Canberra", "1969", "Le Danube"] : cineMots(e.species);
  const from = S.names[e.from - 1], to = S.names[e.to - 1];
  setTimeout(() => cineStart(e), 0);
  return `<div class="confirm cine" data-act="cinenext"><div class="cinebox evol" role="dialog" aria-label="${esc(e.kind === "shiny" ? `Couleurs chromatiques de ${to}` : e.kind === "retour" ? "Les retrouvailles" : `Évolution : ${from} devient ${to}`)}" style="--g:${D.ground}">
    <div class="clay" data-c="N"><canvas data-c="B" aria-hidden="true"></canvas></div><canvas data-c="C" aria-hidden="true"></canvas>
    <svg class="cground" data-c="G" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 9Q200 -7 400 9V100H0Z"/></svg>
    <div class="ctxt" data-c="T"><p class="csay" data-c="S" aria-hidden="true"></p>
      <div class="cend" data-c="E" hidden>${e.kind === "shiny" ? vChroFin(e) : e.kind === "retour" ? vRetourFin(e) : `<small>${esc(from)} devient</small><h2>${esc(to)}</h2><p>${fr(chDit(e, S.dex[e.to - 1]))}</p>
        <div class="cbtn">${e.demo ? `<button class="btn ghost" data-act="cinereplay">Revoir</button>` : !q && STORY[e.species] && store.profile.pet.species === e.species ? `<button class="btn ghost" data-act="cinechap" data-v="${e.to - 1}">Lire son chapitre ${e.to}</button>` : ""}<button class="btn" data-act="evoclose">Continuer</button></div>`}</div></div>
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
    cineDraw(e); for (const i of [...Object.values(dImgs), ...Object.values(oukiIm)]) if (!i.complete) im.push(new Promise(ok => { i.addEventListener("load", ok); i.addEventListener("error", ok); })); // et les dessins qui jouent dans le décor
    Promise.race([Promise.all(im), new Promise(ok => setTimeout(ok, 2500))]).then(() => { e.ready = true; });
  }
  cineRAF = requestAnimationFrame(loop);
}
// animations réduites : trois images tenues 2,5 s chacune
function cineCalme(e, dt, T) { if (evOn(e)) { const K = evCalme(e); e.k = e.k || 0; e.hold = (e.hold || 0) + dt; if (e.hold > 2.8 && e.k < K.length - 1) { e.k++; e.hold = 0; } return K[e.k]; } const K = [rencOn(e) ? T[1] - 1.1 : T[1], rencOn(e) ? T[4] - .2 : T[4] - .4, T[5]]; e.k = e.k || 0; e.hold = (e.hold || 0) + dt; if (e.hold > 2.5 && e.k < 2) { e.k++; e.hold = 0; } return K[e.k]; }
function cineNext(e) { // un toucher avance d'une étape
  if (evOn(e)) return evNext(e);
  if (rencOn(e)) return rencNext(e);
  if (!e.ready) return; const T = cineT(e);
  if (reduceMotion()) { e.k = Math.min(2, (e.k || 0) + 1); e.hold = 0; if (e.t >= T[5]) return; cineStart(e); return; }
  evolNext(e);
}
function cineSkip(e) { if (evOn(e)) { e.ready = true; e.k = evCalme(e).length - 1; e.hold = 0; e.t = evFin(e); if (reduceMotion()) cineStart(e); return; } const T = cineT(e); e.ready = true; e.k = 2; e.hold = 0; e.t = T[5]; if (reduceMotion()) cineStart(e); }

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
  return evOn(e) ? eveilDraw(e) : rencOn(e) ? rencDraw(e) : evolDraw(e);
}
// le décor vit encore un peu une fois la nouvelle forme en place
function cineAmb(x, kind) {
  if (x.calm) return; const { g, t, w, h, T } = x, a = cK(t, T[3], T[4]);
  if (kind === "braise") { g.globalCompositeOperation = "lighter"; for (let i = 0; i < 26; i++) { const l = (t * (.09 + cH(i) * .1) + cH(i + 50)) % 1; x.glow("255,190,90", w * cH(i + 9) + Math.sin(t + i) * 14, x.foot * 1.02 * (1 - l), 3 + cH(i + 3) * 5, a * Math.sin(l * Math.PI) * .8); } }
  else if (kind === "lueur") { g.globalCompositeOperation = "lighter"; for (let i = 0; i < 24; i++) x.glow("255,226,120", w * cH(i + 4) + Math.sin(t * .5 + i * 2) * 18, x.foot * (.08 + .86 * cH(i + 31)) + Math.cos(t * .4 + i) * 12, 5 + cH(i) * 8, a * (.25 + .6 * Math.pow(Math.max(0, Math.sin(t * 1.6 + cH(i) * 1.2)), 2))); }
  else for (let i = 0; i < 12; i++) { const l = (t * (.07 + cH(i) * .05) + cH(i + 20)) % 1; cineFeuille(g, w * cH(i + 7) + Math.sin(t * 1.3 + i) * 22, h * .66 * l - 20, 13 + cH(i) * 9, t * .8 + i, i, a * (1 - cK(l, .8, 1)), x.st3 && i % 2 === 0); }
}

const CINE_GOUTTE = [["#E2502B", 1, 1], ["#F8923A", .7, .74], ["#FFD66B", .42, .46]], CINE_AURORE = [["#1F7F8E", 1, 1], ["#3CC795", .7, .74], ["#F59AC8", .42, .46]]; // le feu du renard chromatique
function cineFlamme(x, px, py, r, rot, k, a = 1) { // une flamme dessinée, comme celles de ses queues : trois gouttes l'une dans l'autre, la pointe ondule
  const { g, t } = x; if (r <= .5 || a <= 0) return; g.save(); g.globalAlpha = a; g.translate(px, py); g.rotate(rot + Math.sin(t * 6 + k * 1.7) * .1);
  const v = 1 + Math.sin(t * 11 + k * 2.3) * .13, w = Math.sin(t * 8 + k) * r * .28;
  for (const [c, l, m] of dCh === "renard" ? CINE_AURORE : CINE_GOUTTE) { const R = r * l * .62, H = r * 2 * m * v; g.fillStyle = c; g.beginPath(); g.moveTo(w * m, -H); g.bezierCurveTo(w * .3 + R * .35, -H * .62, R * 1.25, -H * .4, R, 0); g.bezierCurveTo(R * .85, R * .95, -R * .85, R * .95, -R, 0); g.bezierCurveTo(-R * 1.2, -H * .35, w * .3 - R * .5, -H * .5, w * m, -H); g.fill(); }
  g.restore();
}
function cineFeuille(g, px, py, r, rot, k, a, fleur) {
  if (a <= 0 || r <= 0) return; g.save(); g.globalAlpha = Math.min(1, a); g.translate(px, py); g.rotate(rot);
  if (fleur) { g.fillStyle = ["#FFF7F0", "#FFD9E2", "#FFEFC2"][k % 3]; for (let i = 0; i < 5; i++) { g.rotate(Math.PI * .4); g.beginPath(); g.ellipse(0, -r * .5, r * .33, r * .5, 0, 0, 7); g.fill(); } g.fillStyle = "#F2B33E"; g.beginPath(); g.arc(0, 0, r * .24, 0, 7); g.fill(); }
  else { g.fillStyle = ["#4E9A55", "#6BB35C", "#3B8050", "#8CC866", "#2F6B4A"][k % 5]; g.beginPath(); g.moveTo(0, -r); g.bezierCurveTo(r * .75, -r * .45, r * .62, r * .55, 0, r); g.bezierCurveTo(-r * .62, r * .55, -r * .75, -r * .45, 0, -r); g.fill(); g.strokeStyle = "rgba(255,255,255,.28)"; g.lineWidth = Math.max(1, r * .035); g.beginPath(); g.moveTo(0, -r * .82); g.lineTo(0, r * .82); g.stroke(); }
  g.restore();
}
/* ---------- page d'essai : ?essai=evolution ---------- */
const cineEssai = () => /^(evolution|rencontre)$/.test(window.ESSAI || "") || /[?&]essai=(evolution|rencontre)/.test(location.search);
function vCineEssai() {
  if (window.ESSAI === "rencontre" || /essai=rencontre/.test(location.search)) return vRencEssai();
  return `<div class="onb cineessai"><div class="ohead"><h1 class="display">Les évolutions</h1><p class="qsub">Les 24 familiers, deux évolutions chacun. Touche l’écran pour avancer.</p><button class="smallbtn" data-act="cinechro" aria-pressed="${!!ui.essaiCh}">Couleurs chromatiques</button></div>
    ${Object.keys(SPECIES).filter(k => EVOS[k]).map(k => { const S = SPECIES[k]; return `<section><h2>${esc(S.names.join(" › "))}</h2><div class="cinech">${[2, 3].filter(n => EVOS[k][n]).map(n => `<button data-act="cineplay" data-v="${k}:${n}"><span>${petSVG({ species: k, stage: String(n), shiny: ui.essaiCh ? "shiny" : "normal", bg: "type" }, { plain: true, noFX: true })}</span><b>${esc(S.names[n - 1])}</b><small>${Math.round(EVOS[k][n].nom + 1)} secondes</small></button>`).join("")}</div></section>`; }).join("")}
    <p class="note">Les trois souvenirs sont des exemples. Dans l’appli, ce seront les tiens.</p></div>`;
}
