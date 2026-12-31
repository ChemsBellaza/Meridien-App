/* =================== LES RETROUVAILLES : le nouveau chapitre des anciens joueurs ===================
   Décidé par Chems le 27 déc. 2026 : la progression des familiers repart, un compagnon parmi les cinq du départ, puis deux familiers offerts.
   ui.retro = { etape, sp, stade, shiny, parties, connus, comp, dons }     étapes : "choix", "dons", "recap", "fin"
   La scène d'ouverture est la même pour tous (RETOUR) : le familier porté, à son stade, redevient petit ; les étoiles gagnées, elles, restent au ciel.
   Rien n'est enregistré avant retroFin() : c'est le serveur qui enregistre ce choix, une seule fois (pV_depart.js). R.tard : les cadeaux choisis plus tard, seuls. */
const RETRO_DEPART = ["renard", "loutre", "lapin", "ours", "tortue"];
const retroNeed = k => { const v = NEED_V2[k], n = v ? { k: v[0], v: v[1] } : SPECIES[k].need; return n ? { champ: "Gagner une saison", podium: "Un podium de saison" }[needK(n)] || (needK(n) === "gems" ? `${fmtNum(n.v)} boussoles` : reqText(n)) : "Un des cinq du départ"; }; // les seuils du nouveau chapitre
function retroOuvre(o) { ui.retro = { etape: "scene", comp: RETRO_DEPART.includes(o.sp) ? o.sp : "", dons: [], connus: [], ...o }; openEveil({ species: o.sp, stage: String(o.stade), shiny: o.shiny }); ui.evo.comp = ui.retro.comp; render(); }
function vRetourFin() {
  return `<h2>Un nouveau chapitre</h2><p>Tes familiers repartent du stade 1. Tes points, tes succès et ton historique restent.</p>
        <div class="cbtn"><button class="btn ghost" data-act="cinereplay">Revoir</button><button class="btn" data-act="retro" data-v="choix">Choisir mon compagnon</button></div>`;
}

Object.assign(RETOUR, { ground: "#3B3A6A", im: "0 0-joie 1 1-joie", choc: 9, fixe: 4.6, nom: 12.6, pas: [3.2, 6, 8], dit: [[.5, "Te revoilà."], [1.9, "Tu me connais déjà."], [3.3, e => e.parties > 1 ? "On a fait tout ce chemin." : "Notre route commence à peine."], [6, "Ces étoiles sont à toi. Elles restent."], [8, "Moi, je repars du premier jour."], [10.4, "Avec toi, si tu veux."]],
  draw: s => { const { g, C, t, w, S, foot, U, px, k, y, calm, e } = s, L = k(8.2, 11.4), M = (a, b) => dMix(a, b, L), n = e.parties || 0, N = Math.max(12, Math.min(90, n)), ou = k(7.6, 9.4);
    s.cadre(1.02 + .06 * k(1, 3) - .06 * k(7.4, 9), w * .5, foot * .6);
    s.ciel(M("#0F1036", "#3C58A8"), M("#28235E", "#9C9ED2"), M("#5A4384", "#FFD2A8"));
    // ce qui reste : une étoile par partie jouée, puis le méridien les relie
    const et = i => { const X = .06 + .88 * cH(i + 11), Y = .05 + .5 * Math.pow(cH(i + 47), 1.2); return [w * X, foot * (Math.abs(X - .5) < .32 && Y < .27 ? Y + .26 : Y)]; }, nb = calm && t > 4 ? N : N * s.l(3.3, 5.6); s.etoiles(50, .35 * (1 - L), .6);
    for (let i = 0; i < nb; i++) { const [X, Y] = et(i), a = Math.min(1, nb - i), r = U * (.006 + .007 * cH(i + 3)) * (1 + (nb - i < 2 ? 1.2 : 0)); g.globalAlpha = a; g.fillStyle = i % 4 ? "#FFF3CF" : "#FFD98A"; g.beginPath(); for (let q = 0; q < 8; q++) { const A = q * .7854, R = q % 2 ? r * .7 : r * 2.3; g.lineTo(X + Math.sin(A) * R, Y - Math.cos(A) * R); } g.fill(); } g.globalAlpha = 1;
    const mer = u => [px(-.62 + 1.24 * u), y(.5 + .34 * Math.sin(u * Math.PI))]; s.ruban(mer, U * .014, "#FFC24A", .22, 50, g, 0, k(5.8, 7.4)); s.ruban(mer, U * .005, "#FFDF93", 1, 50, g, 0, k(5.8, 7.4));
    const an = [.13, .5, .87]; for (let j = 0; j < s.nm; j++) { const [X, Y] = mer(an[j]), a = s.k(5.9 + j * .3, 6.4 + j * .3); s.point(X, Y, U * .012 * a, a); s.mot(j, X, Y + U * .052, U * .05, "#FFF3CF", a * (1 - s.k(8.2, 8.8)), 0, g, "rgba(30,24,70,.55)"); }
    // le pays de l'ancien voyage, puis la carte neuve qui se déplie par-dessus
    s.colline(.3, .04, 4, 1, M("#2C2960", "#8C84C0"), M("#211E4C", "#6C66A8")); s.colline(.2, .025, 6, 3, M("#26235A", "#7A72B4"), M("#1A183E", "#575290"));
    const so = s.colline(.12, .01, 5, 0, M("#2F2C66", "#5E5A9C"), M("#1C1A42", "#3B3A6A"), 0);
    if (ou > 0) { const X1 = w / 2 - w * .62 * ou, X2 = w / 2 + w * .62 * ou, yh = y(.15), P = (u, v) => [cLerp(cLerp(X1, X2, .12 + .76 * u), cLerp(X1, X2, u), v), cLerp(yh, foot + 12, v)]; const pap = g.createLinearGradient(0, yh, 0, foot + 10); pap.addColorStop(0, "#EAD9B4"); pap.addColorStop(1, "#FFF3D6"); g.fillStyle = pap; g.beginPath(); for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) g.lineTo(...P(u, v)); g.fill(); g.lineWidth = 1.6; g.strokeStyle = "#9DB4CC"; g.globalAlpha = .8; g.beginPath(); for (let i = 1; i < 9; i++) { g.moveTo(...P(i / 9, 0)); g.lineTo(...P(i / 9, 1)); } for (const v of [.2, .46, .76]) { g.moveTo(...P(0, v)); g.lineTo(...P(1, v)); } g.stroke(); g.globalAlpha = 1; s.ruban(u => P(.5 + .1 * Math.sin(u * 5), u), U * .009, "#E9A93A", 1, 20, g, 0, k(9, 10.4)); g.fillStyle = "#D8BF8E"; for (const X of [X1, X2]) if (ou < 1 || w > U * 1.2) { g.beginPath(); g.roundRect(X - U * .02, yh - 4, U * .04, foot + 14 - yh, U * .02); g.fill(); } }
    // lui : il arrive, il reconnaît le joueur, puis redevient celui du premier jour
    const pet = U * .22; if (t < 2) { const u = s.l(.2, 2), f = cInOut(u), [X, Y, H] = s.place(e.from, "joie"), x0 = px(.34), y0 = y(.2); s.A(t < 1.6 ? "" : "joie", cLerp(x0, X, f), cLerp(y0, Y, f) - (calm ? 0 : Math.abs(Math.sin(u * 14)) * S * .035), cLerp(pet, H, f)); }
    else if (t < 3.3) s.grand(e.from, "joie", 2); else if (t < 8.4) s.grand(e.from, "", 3.3);
    const carte = (kk, x, y0, l, H) => { kk.fillStyle = "#FFF1CF"; kk.fillRect(x, y0, l, H); kk.strokeStyle = "#8FA9CC"; kk.lineWidth = Math.max(1.4, S * .005); kk.beginPath(); const d = calm ? 0 : (t * .25) % (1 / 7); for (let i = -1; i < 9; i++) { const X = x + l * (i / 7 + d); kk.moveTo(X, y0); kk.quadraticCurveTo(X + l * .07, y0 + H / 2, X, y0 + H); } for (let i = 1; i < 8; i++) { kk.moveTo(x, y0 + H * i / 8); kk.lineTo(x + l, y0 + H * i / 8); } kk.stroke(); kk.strokeStyle = "#E9A93A"; kk.lineWidth *= 2; kk.beginPath(); kk.moveTo(x + l * .5, y0); kk.quadraticCurveTo(x + l * .57, y0 + H / 2, x + l * .5, y0 + H); kk.stroke(); };
    if (t >= 8.2 && t < 9.9) { if (t < 8.7) s.grand(e.from, "", 9e9, { a: 1 - s.l(8.3, 8.7) }); s.mue(s.l(8.6, 9.3), "", "", carte, s.k(8.2, 8.6) * (1 - s.k(9.4, 9.9))); }
    if (t >= 9.4) t < 10.4 ? s.fin("", 9.9, { a: s.k(9.4, 9.9) }) : t < 11.6 ? s.fin("joie", 9e9, { saut: 10.4 }) : s.fin("", 11.6);
    if (n > 1) { s.libre(); const a = s.k(3.3, 3.7) * (1 - s.k(5.7, 6.1)), q = Math.min(54, foot * .15), Y = Math.max(q * .7, foot * .1); s.ecrit(String(Math.round(n * (calm ? 1 : s.o(3.3, 5.3)))), w / 2, Y, q, "#FFE2A0", a, 0, C); s.ecrit("parties ensemble", w / 2, Y + q * .78, q * .36, "#F4EEFF", a, 0, C); }
    s.eclats(w / 2, foot - S * .3, 18, 9.2, 2, S * .8, -S * .2, (X, Y, i, u) => s.point(X, Y, S * .008 * (1.4 - u), 1 - u, C)); } });

/* ---------- les trois choix ---------- */
const retroImg = k => `<svg viewBox="0 0 120 120" aria-hidden="true">${creatureSVG(defaultPet(k), { noFX: true }).svg}</svg>`;
function vRetro() {
  const R = ui.retro, nom = k => SPECIES[k].names[0], tete = (n, t, p) => `<div class="ohead"><span class="kicker">Étape ${n} sur 3</span><h1 class="display">${t}</h1><p class="qsub">${p}</p></div>`;
  if (R.etape === "choix") { const L = [...RETRO_DEPART].sort((a, b) => (b === R.sp) - (a === R.sp));
    return `<div class="onb retro">${tete(1, "Qui part avec toi ?", "Un seul des cinq. Les autres te rejoindront en jouant.")}
      <div class="rtl" role="group" aria-label="Ton compagnon">${L.map(k => `<button class="rtc" data-act="retro" data-v="comp:${k}" aria-pressed="${R.comp === k}"><span class="rti">${retroImg(k)}</span><span class="rtx"><b>${esc(nom(k))}</b><small>${k === R.sp ? "Ton compagnon d’avant" : R.connus.includes(k) ? "Vous vous connaissez" : esc(SPECIES[k].traits.slice(0, 2).join(", "))}</small></span></button>`).join("")}</div>
      ${RETRO_DEPART.includes(R.sp) ? "" : `<p class="note center">${esc(nom(R.sp))} t’attend à l’étape suivante, avec tes cadeaux.</p>`}
      <div class="onbfoot"><button class="btn" data-act="retro" data-v="dons" ${R.comp ? "" : "disabled"}>${R.comp ? `Partir avec ${esc(nom(R.comp))}` : "Choisis un compagnon"}</button></div></div>`; }
  if (R.etape === "dons") { const reste = 2 - R.dons.length, L = Object.keys(SPECIES).filter(k => k !== R.comp && !(R.pris || []).includes(k)), vus = L.filter(k => k === R.sp || R.connus.includes(k)).sort((a, b) => (b === R.sp) - (a === R.sp)), neufs = L.filter(k => !vus.includes(k)).sort((a, b) => RETRO_DEPART.includes(a) - RETRO_DEPART.includes(b));
    const carte = k => `<button class="rtg" data-act="retro" data-v="don:${k}" aria-pressed="${R.dons.includes(k)}" ${!reste && !R.dons.includes(k) ? "disabled" : ""}><span class="rti">${retroImg(k)}</span><b>${esc(nom(k))}</b><small>${esc(retroNeed(k))}</small></button>`;
    return `<div class="onb retro">${(R.tard ? (n, t, p) => tete(n, t, p).replace(/<span class="kicker">.*?<\/span>/, "") : tete)(2, "Tes deux cadeaux", "Pour tout le chemin déjà fait. Sous chaque nom, ce qu’il faut normalement pour le rencontrer.")}
      ${vus.length ? `<h2 class="rth">Vous vous connaissez</h2><div class="rtgr">${vus.map(carte).join("")}</div>` : ""}
      <h2 class="rth">${vus.length ? "À découvrir" : "Tous les familiers"}</h2><div class="rtgr">${neufs.map(carte).join("")}</div>
      <div class="onbfoot"><div class="rtsl" aria-live="polite">${[0, 1].map(i => { const k = R.dons[i]; return k ? `<button data-act="retro" data-v="don:${k}" aria-label="Retirer ${esc(nom(k))}">${retroImg(k)}<b>${esc(nom(k))}</b></button>` : `<span>${i + 1}</span>`; }).join("")}</div>
        <button class="btn" data-act="retro" data-v="recap" ${reste ? "disabled" : ""}>${reste === 2 ? "Choisis deux familiers" : reste ? "Encore un familier" : "Voir mon équipe"}</button>
        ${R.tard ? `<button class="linkbtn plainlink" data-act="retro" data-v="sortir">Plus tard</button>` : `<div class="rtli"><button class="linkbtn plainlink" data-act="retro" data-v="choix">Retour</button><button class="linkbtn plainlink" data-act="retro" data-v="tard">Choisir plus tard</button></div>`}</div></div>`; }
  const T = [R.comp, ...R.dons];
  return `<div class="onb retro">${R.tard ? `<div class="ohead"><h1 class="display">Tes deux cadeaux</h1><p class="qsub">Ils viendront te trouver après ton prochain score.</p></div>` : tete(3, "Ton équipe du nouveau chapitre", "Tous au stade 1. À vous d’écrire la suite.")}
    <div class="rteq">${[0, 1, 2].map(i => { const k = T[i]; return k ? `<div><span class="rti">${retroImg(k)}</span><b>${esc(nom(k))}</b><small>${i ? "Offert" : "Ton compagnon"}</small></div>` : `<div class="vide"><span class="rti">?</span><b>Cadeau</b><small>À choisir</small></div>`; }).join("")}</div>
    <p class="note center">${T.length < 3 ? "Tes cadeaux t’attendent dans Moi. Ils n’expirent pas." : "Ce choix est définitif. Les autres familiers se rencontrent en jouant."}</p>
    ${R.tard ? "" : `<div class="rtga"><div><b>Ce qui reste</b><span>Tes points et boussoles, tes séries, tes succès, tes trophées, ton carnet, tes souvenirs.</span></div><div><b>Ce qui repart</b><span>Les familiers, leurs stades, leurs couleurs chromatiques et leurs chapitres.</span></div></div>`}
    ${R.err ? `<p class="err" role="alert">${esc(R.err)}</p>` : ""}
    <div class="onbfoot"><button class="btn" data-act="retro" data-v="fin" ${R.envoi ? "disabled" : ""}>${R.envoi ? "Enregistrement…" : R.tard ? "Valider mes cadeaux" : `Commencer avec ${esc(nom(R.comp))}`}</button><button class="linkbtn plainlink" data-act="retro" data-v="dons">Modifier mes choix</button>${R.err && !R.tard ? `<button class="linkbtn plainlink" data-act="retro" data-v="sortir">Jouer d’abord, choisir plus tard</button>` : ""}</div></div>`;
}
// les choix en cours survivent à une fermeture de l'appli ; rien n'est définitif avant retroFin()
function retroNote() { const R = ui.retro; if (R && !R.tard && store.profile && !nvOn()) { store.profile.nvBr = { comp: R.comp, dons: R.dons, etape: ["dons", "recap"].includes(R.etape) ? R.etape : "" }; save(); } }
function retroVa(v) {
  const R = ui.retro, [a, k] = v.split(":"); if (!R) return; let haut = true;
  if (a === "comp") { R.comp = k; R.dons = R.dons.filter(x => x !== k); haut = false; }
  else if (a === "don") { R.dons = R.dons.includes(k) ? R.dons.filter(x => x !== k) : R.dons.length < 2 ? [...R.dons, k] : R.dons; haut = false; }
  else if (a === "sortir") { if (!R.tard) ui.nvPause = today(); ui.retro = null; ui.evo = null; ui.evoQueue = []; window.scrollTo(0, 0); render(); return; }
  else if (a === "tard") { R.dons = []; R.etape = "recap"; }
  else if (a === "fin") { retroFin(); return; }
  else { ui.evo = null; ui.evoQueue = []; R.etape = a; if (a === "dons" && !R.dons.length && !RETRO_DEPART.includes(R.sp)) R.dons = [R.sp]; }
  retroNote(); const y = scrollY; render(); window.scrollTo(0, haut ? 0 : y);
  if (!haut) { const b = document.querySelector(`.retro [data-v="${v}"]`); if (b) b.focus({ preventScroll: true }); }
}
// le serveur enregistre, puis la scène du compagnon part tout de suite ; celles des cadeaux, toutes seules après le prochain score. Sans compte (page d'essai) : sur l'appareil
async function retroFin() {
  const R = ui.retro; if (!R || R.envoi) return; const dons = R.dons.length === 2 ? R.dons : null; R.err = "";
  if (srvOn()) {
    R.envoi = true; render(); let e; try { e = R.tard ? await srvRpc("familiers_dons", { p_dons: dons }) : await famDepart(R.comp, dons); } catch (x) { e = null; }
    R.envoi = false; if (!e || !e.ok) { if (ui.retro !== R) return; R.err = e && e.error === "ferme" ? "Le nouveau chapitre n’est pas encore ouvert." : "Ton choix n’est pas parti. Vérifie ta connexion, puis réessaie."; render(); return; }
    if (R.tard) { SRV.fam = e; if (e.dons) nvDons(e.dons); srvPushPet(); }
  } else if (R.tard) nvDons(dons);
  else { delete store.profile.nv; nvDebut({ compagnon: R.comp, dons, droit: true, depart: today(), stats: {} }, null); }
  ui.retro = null; ui.evo = null; ui.view = R.tard ? "me" : R.vue || (srvOn() ? "hub" : "group"); window.scrollTo(0, 0);
  if (!R.tard && (R.comp !== R.sp || (R.stade || 1) < 1)) openRenc(store.profile.pet.species, { suite: "retro" }); render(); // il garde le même : ils viennent de se retrouver, une seule scène suffit
}
