/* ============ LE MONDE S'OUVRE : l'entrée dans un groupe ============
   Direction validée par Chems le 29 déc. 2026 (remplace le ciel étoilé, les rideaux et les confettis de v33). Dans le style des couvertures : aplats, encre, or.
   Le nom du groupe en grand, le globe du logo qui tourne, les familiers du groupe derrière l'horizon ; le méridien tombe, le monde s'ouvre sur la couleur
   du jeu, son dessin prend vie, puis la couverture se replie à sa vraie place dans la page du groupe, déjà affichée dessous.
   - Une fois par groupe et par jeu (profile.revealSeen). Un toucher ou une touche passe la scène. Les entrées suivantes : revCourt(), 0,4 s, sans rien bloquer.
   - Elle part au toucher du groupe (revEntre), avant la réponse du serveur : le globe tourne en attendant, 4 s au plus.
   - Elle ramène toujours à la page du groupe : le jeu ne s'ouvre que par « Jouer » (choix de Chems, 28 déc. 2026). Aucun essai consommé, aucune règle de jeu ici.
   Un seul temps t (secondes) commande tout : revDraw(t) dessine l'image exacte de cet instant. Le calque vit hors de #app : un réaffichage de la page ne le coupe pas.
   Outils communs (enSeg, enMix, entArt, ENT_GESTE, entCouleur, entTitre…) : pY_entree.js, chargé juste après. */
const REV_T = { trait: .94, ouvre: 1.42, range: 2.68, fond: 3.08, fin: 3.22 }, REV_ATTENTE = 4, REV_COURT = .4;
const REV_LON = [12, 100, -62, 24, 134, -96, 78]; // chaque groupe garde son coin du monde, choisi par son identifiant
const REV_ENCRE = "#29212F", REV_OR = "#FFC24A", REV_CREME = "#FFF6E9", REV_VIOLET = "#6B5BE2";
let REV = null, revTard = "", revC = 0, revGeoL = null; // scène en cours ; groupe dont la scène a été abandonnée (réseau) ; début de l'entrée courte ; contours simplifiés

const revKey = () => (srvOn() ? SRV.gid || "" : "local");
const revLon = id => REV_LON[[...String(id)].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7) % REV_LON.length];
const revVu = id => (store.profile.revealSeen || {})[id] === today();
function revNote(id) { store.profile.revealSeen = { ...(store.profile.revealSeen || {}), [id]: today() }; save(); }
const revLibre = () => !!store.profile && !!store.profile.pet && tutoState().done && !game && !ui.confirm && !ui.evo && !ui.retro && !(nvAttend() && !store.profile.nvVu); // le nouveau chapitre d'abord (pV_depart.js)
const revIci = () => ui.view === "group" && ui.tab === "today" && !game && !ui.sheet && !ui.confirm && !ui.evo && !ui.retro;

/* ---------- quand la lancer ---------- */
function revealDue() {
  if (!revLibre() || !revIci() || document.hidden) return false;
  if (srvOn() && (!SRV.group || !SRV.syncedAt)) return false; // en ligne : on attend le groupe et l'horloge du serveur
  const f = document.activeElement; if (f && f.id === "msg" && f.value) return false; // un message en cours d'écriture passe avant
  return !!revKey() && !revVu(revKey());
}
function revealCheck() { // au début de render() : la page ouverte directement sur le groupe, ou le jeu qui change pendant qu'on la regarde
  if (REV) { if (!revIci()) revFin(); return; }
  if (!revealDue()) return;
  if (revTard === revKey() + today()) return; // déjà dans le groupe, scène interrompue ou réseau trop lent : elle attendra la prochaine entrée
  if (!FORMATS[fmtOf(today())] || myToday().used > 0) { revNote(revKey()); return; } // déjà joué (autre appareil, ou jour déjà entamé)
  revOuvre(revKey());
}
function revEntre(id) { // un groupe vient d'être touché : à appeler AVANT srvSwitchGroup
  revTard = ""; revC = 0; if (!srvOn() || !revLibre() || document.hidden) return;
  if (!revVu(id) && SRV.syncedAt) { const r = SRV.hub && SRV.hub.rows[id]; if (!r || !r.played_today) { revOuvre(id); return; } } // horloge du serveur déjà connue
  if (!reduceMotion()) revC = performance.now();
}
const revPret = A => !srvOn() || (SRV.gid === A.id && !!SRV.group && !!SRV.syncedAt);

/* ---------- les familiers du groupe : au plus cinq, toi au milieu ---------- */
function revAmis(id) {
  const moi = store.profile.pet, uid = srvOn() ? myUid() : "", h = SRV.hub && SRV.hub.members[id];
  const L = !srvOn() ? players().filter(p => !p.me).map(p => p.pet) : (SRV.gid === id && SRV.members ? SRV.members : h || []).filter(m => m.user_id !== uid).map(m => (m.profiles && m.profiles.pet) || defaultPet("renard"));
  const P = L.slice(0, 4); P.splice(P.length >> 1, 0, moi); return P;
}
function revImage(pet) { // l'illustration officielle ; introuvable, le dessin de secours
  const o = { im: null }, n = illusName(pet, {}), i = new Image(), pose = () => { if (i.naturalWidth || i.width) o.im = i; };
  const secours = () => { try { const s = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 120 112">${illusVect(pet, { noFX: true }).svg}</svg>`, j = new Image(); j.onload = () => { o.im = j; }; j.src = "data:image/svg+xml," + encodeURIComponent(s); } catch (e) {} };
  if (!n) { secours(); return o; }
  i.onload = pose; i.onerror = () => { if (/^chroma/.test(i.getAttribute("src"))) i.src = illusURL(n); else secours(); }; i.src = illusURL(n, chOn(pet)); return o;
}

/* ---------- le globe : les vrais contours de la carte de l'appli, allégés une fois pour toutes ---------- */
function revGeo() {
  if (revGeoL || !MAP.ready) return revGeoL || [];
  const G = [], r = Math.PI / 180;
  for (const id in MAP.shapes) for (const s of MAP.shapes[id].d.split("M").slice(1)) {
    const n = (s.match(/-?\d+(?:\.\d+)?/g) || []).map(Number), P = []; let x0 = -999, y0 = -999, a = 999, b = -999, c = 999, d = -999;
    for (let i = 0; i + 1 < n.length; i += 2) { const x = n[i], y = n[i + 1]; a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); if (Math.hypot((x - x0) * Math.cos(y * r), y - y0) > .75) { P.push([x, y]); x0 = x; y0 = y; } }
    if (P.length < 5 || (b - a) * (d - c) < 2.2) continue; // îlots invisibles à cette taille
    const t = []; let X = 0, Y = 0, Z = 0, e = 1; for (const [x, y] of P) { const q = Math.cos(y * r), u = q * Math.sin(x * r), v = -Math.sin(y * r), w = q * Math.cos(x * r); t.push(u, v, w); X += u; Y += v; Z += w; }
    const m = Math.hypot(X, Y, Z) || 1; X /= m; Y /= m; Z /= m; for (let i = 0; i < t.length; i += 3) e = Math.min(e, t[i] * X + t[i + 1] * Y + t[i + 2] * Z);
    G.push({ t, X, Y, Z, e, m: Math.sin(Math.acos(Math.max(-1, e))) + .02 });
  }
  return revGeoL = G;
}
function revGlobe(c, cx, cy, R, lon, ombre) {
  const st = Math.sin(-.3), ct = Math.cos(-.3), l0 = lon * Math.PI / 180, sl = Math.sin(l0), kl = Math.cos(l0), rond = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); };
  c.save(); c.lineJoin = c.lineCap = "round"; c.fillStyle = ombre; rond(cx + R * .025, cy + R * .04, R + 3); c.fill(); c.fillStyle = REV_VIOLET; rond(cx, cy, R); c.fill(); c.save(); rond(cx, cy, R); c.clip();
  c.strokeStyle = "#4A3CC0"; c.lineWidth = Math.max(1.6, R * .009); // les méridiens
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 - l0; if (Math.cos(a) < -.35) continue; c.beginPath(); for (let j = -90; j <= 90; j += 6) { const p = j * Math.PI / 180, q = Math.cos(p); if (-st * Math.sin(p) + ct * q * Math.cos(a) > -.02) c.lineTo(cx + R * q * Math.sin(a), cy - R * (ct * Math.sin(p) + st * q * Math.cos(a))); } c.stroke(); }
  const P = new Path2D(); // un seul tracé par image : ombre, fond et contour
  for (const g of revGeo()) {
    if (g.e > 0 && -st * g.Y + ct * (g.Z * kl + g.X * sl) < -g.m) continue; const t = g.t, Q = []; let vis = 0; // face cachée
    for (let i = 0; i < t.length; i += 3) { const z0 = t[i + 2] * kl + t[i] * sl; let x = t[i] * kl - t[i + 2] * sl, y = ct * t[i + 1] + st * z0; if (-st * t[i + 1] + ct * z0 > 0) vis++; else { const h = Math.hypot(x, y) || 1; x = x / h * 1.02; y = y / h * 1.02; } Q.push(cx + R * x, cy - R * y); }
    if (vis < 2) continue; P.moveTo(Q[0], Q[1]); for (let i = 2; i < Q.length; i += 2) P.lineTo(Q[i], Q[i + 1]); P.closePath();
  }
  c.save(); c.translate(R * .012, R * .018); c.fillStyle = REV_ENCRE; c.fill(P); c.restore(); c.fillStyle = REV_CREME; c.fill(P); c.lineWidth = Math.max(1, R * .0075); c.strokeStyle = REV_ENCRE; c.stroke(P);
  c.fillStyle = "rgba(41,33,47,.17)"; c.beginPath(); c.rect(cx - R * 2, cy - R * 2, R * 4, R * 4); c.moveTo(cx - R * .17 + R * 1.02, cy - R * .13); c.arc(cx - R * .17, cy - R * .13, R * 1.02, 0, Math.PI * 2, true); c.fill("evenodd"); c.restore(); // ombre franche
  c.strokeStyle = REV_ENCRE; c.lineWidth = Math.max(3, R * .028); rond(cx, cy, R); c.stroke(); c.restore();
}
function revQuoi(c, cx, cy, R, e = 1) { // le « ? » d'or, cerné d'encre
  c.save(); c.translate(cx, cy + R * .06); c.scale(e, e); c.font = `800 ${R * 1.02}px Unbounded,"Arial Black",sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = R * .075; c.strokeStyle = c.fillStyle = REV_ENCRE;
  c.strokeText("?", R * .02, R * .035); c.fillText("?", R * .02, R * .035); c.strokeText("?", 0, 0); c.fillStyle = REV_OR; c.fillText("?", 0, 0); c.restore();
}
const revVig = {};
function revVignette(id) { // l'accueil : le même globe, au même endroit du monde
  const l = revLon(id); if (revVig[l]) return revVig[l]; if (!MAP.ready || !document.fonts || !document.fonts.check('800 40px Unbounded')) return "";
  try { const v = document.createElement("canvas"), c = v.getContext("2d"); v.width = 400; v.height = 400; c.fillStyle = REV_CREME; c.fillRect(0, 0, 400, 400); revGlobe(c, 200, 226, 176, l, "#E3DAC9"); revQuoi(c, 200, 172, 150); return revVig[l] = v.toDataURL("image/webp", .9); } catch (e) { return ""; }
}

/* ---------- ouverture ---------- */
function revOuvre(id) {
  revFin();
  try {
    const g = srvOn() ? (SRV.groups || []).find(x => x.id === id) || SRV.group : null, nom = (g ? g.name : store.profile.group) || "Mon groupe", el = document.createElement("div");
    el.className = "mde"; el.innerHTML = `<div class="mdpan" aria-hidden="true"></div><canvas aria-hidden="true"></canvas><div class="mdn a" aria-hidden="true"></div><div class="mdn b" aria-hidden="true"></div><button class="mdpas" aria-label="Passer l'animation"></button>`;
    document.body.append(el); $app.inert = true; document.documentElement.classList.add("mdon"); window.scrollTo(0, 0);
    const A = REV = { id, nom, el, t0: performance.now(), pret: 0, reste: 0, calme: reduceMotion(), im: [], amis: revAmis(id).map(revImage), lon: revLon(id), raf: 0, r: Math.min(2, devicePixelRatio || 1), lents: 0, av: 0, foyer: document.activeElement };
    revTaille(A); el.querySelector(".mdpas").focus({ preventScroll: true }); el.addEventListener("click", revPasse); el.addEventListener("keydown", e => { el.classList.add("clavier"); if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); revPasse(); } });
    revPas(); if (REV === A && !A.raf) A.raf = requestAnimationFrame(revPas);
    A.sur = setTimeout(() => { if (REV === A) revCoupe(); }, 9000); // secours : la page est toujours rendue
  } catch (e) { revFin(); logError("entrée du groupe", e.message); }
}
function revTaille(A) {
  const W = A.W = innerWidth, H = A.H = innerHeight, cv = A.cv = A.el.querySelector("canvas"), large = A.large = W > 700; cv.width = W * A.r; cv.height = H * A.r; A.photo = null;
  A.R = large ? H * .4 : Math.min(W * .7, H * .35); A.cx = W / 2; A.cy = large ? H * .72 : H * .655; A.marge = large ? Math.max(24, (W - 1040) / 2) : 22;
  A.tn = entTitre(A.nom, Math.min(W - 44, large ? 620 : W), H * (large ? .17 : .15), large ? 74 : 62); A.n = [...A.el.querySelectorAll(".mdn")];
  A.n.forEach(e => { e.style.fontSize = A.tn.px + "px"; e.innerHTML = A.tn.L.map(x => `<span>${esc(x)}</span>`).join(""); }); A.xn = revLargeurs(A.tn);
}
function revLargeurs(T) { entCvs.font = `800 ${T.px}px Unbounded,"Arial Black",sans-serif`; let x = 0; return T.L.map(l => { const a = x; x += entCvs.measureText(l + " ").width * .99; return a; }); }
const revLigne = (el, X, p) => [...el.children].forEach((q, j) => { q.style.transform = `translate(${(X[j] * enIO3(enCl(p * 1.7))).toFixed(1)}px,${(-j * q.offsetHeight * enIO3(enCl((p - .4) / .6))).toFixed(1)}px)`; }); // plusieurs lignes se rangent en une
const enIO3 = p => p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
function revJeu(A) { // le jeu est connu : la couverture se prépare derrière le monde
  const k = today(), f = fmtOf(k), F = FORMATS[f]; revNote(A.id); if (!F || myToday().used > 0) return false;
  const C = A.C = entCouleur(F.color), P = A.el.querySelector(".mdpan"), L = A.large, W = A.W, H = A.H; A.f = f;
  const ray = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6 + .12, b = a + Math.PI / 12, q = x => `L${(Math.cos(x) * 1800).toFixed(0)} ${(Math.sin(x) * 1800).toFixed(0)}`; return `M0 0${q(a)}${q(b)}Z`; }).join("");
  P.style.background = C.bg; A.plein = F.color; P.style.color = A.n[1].style.color = C.ink; P.innerHTML = `<svg class="mdray"><path d="${ray}" fill="#fff" fill-opacity="${C.ink === "#FFFFFF" ? .09 : .24}"/></svg><svg class="mdob" overflow="visible"><g>${entArt(f, k)}</g></svg><div class="mdj"></div>`;
  A.pan = P; A.ob = P.querySelector(".mdob"); A.ray = P.querySelector(".mdray"); A.j = P.querySelector(".mdj"); A.pie = [...A.ob.querySelectorAll("[data-p]")];
  const b = A.ob.firstElementChild.getBBox(), m = (Math.max(b.width, b.height) || 200) * 1.06; A.bo = [b.x + b.width / 2 - m / 2, b.y + b.height / 2 - m / 2, m]; A.ob.setAttribute("viewBox", [A.bo[0], A.bo[1], m, m].join(" "));
  A.tj = entTitre(F.name, L ? W * .42 : W - 48, H * .24, L ? 110 : 78); A.j.style.fontSize = A.tj.px + "px"; A.j.innerHTML = A.tj.L.map(x => `<span><i>${esc(x)}</i></span>`).join(""); A.xj = revLargeurs(A.tj); A.lis = [...A.j.querySelectorAll("i")];
  announce(`${A.nom}. ${isSunday(k) ? "Jeu spécial du dimanche" : "Nouveau jeu du jour"} : ${F.name}. ${F.sub}`); return true;
}
function revPas() {
  const A = REV; if (!A) return; A.raf = 0;
  try {
    const m = performance.now(), q = A.q = (m - A.t0) / 1000;
    if (!A.pret && revPret(A)) { if (!revJeu(A)) { revFin(); return; } A.pret = q || .001; A.reste = q > .1 ? (289 * q) % 360 : 0; if (A.reste > 60) A.reste -= 360; }
    if (!A.pret && q > REV_ATTENTE) { revCoupe(1); return; } // pas de réponse : la page du groupe, qui dit elle-même où en est la connexion
    const t = A.pret ? q - (A.pret > .1 ? A.pret : 0) : 0;
    if (A.calme) { if (t > .9) { revFin(1); return; } revDraw(.9); }
    else { if (t >= REV_T.fin) { revFin(); return; } if (t >= REV_T.ouvre && !A.vib) { A.vib = 1; buzz(18); } revDraw(t); }
    if (A.av && m - A.av > 26 && ++A.lents === 5 && A.r > 1 && t < REV_T.trait) { A.r = 1; A.cv.width = A.W; A.cv.height = A.H; } A.av = m; // téléphone lent : moins de netteté pendant la rotation
    A.raf = requestAnimationFrame(revPas);
  } catch (e) { revFin(); logError("entrée du groupe", e.message); }
}

/* ---------- une image ---------- */
function revAffiche(A, c, t, ligne) { // le monde, avant qu'il s'ouvre ; ligne : instant du méridien
  const { cx, cy, R, W, H } = A, nuit = A.nuit; c.fillStyle = A.fond; c.fillRect(0, 0, W, H);
  const n = A.amis.length, ang = [[-12], [-12, 12], [-31, -11, 13], [-29, -10.5, 10.5, 29], [-31, -20, -9, 11, 24.5]][n - 1] || [], base = R * (n > 4 ? .31 : .37);
  A.amis.forEach((a, i) => { const m = a.im; if (!m) return; const d = Math.abs(i - (n - 1) / 2) * .1; if (a.vu === undefined) a.vu = Math.max(0, A.q - .12 - d); // image arrivée en retard : elle se lève quand même
    const p = A.calme ? 1 : enBack(enSeg(A.q, .12 + d + a.vu, .42)), saut = A.calme ? 0 : enCloche(enSeg(ligne, REV_T.trait + .16 + d * .35, .26)) * R * .055, ra = m.width / m.height || 1, h = base / Math.sqrt(ra) * .95, w = h * ra;
    c.save(); c.translate(cx, cy); c.rotate(ang[i] * Math.PI / 180); c.translate(0, -R + h * .06 + (1 - p) * h * 1.12 - saut); c.drawImage(m, -w / 2, -h, w, h); c.restore(); });
  const s = enSeg(t, 0, 1.02), tour = A.lon - 190 * (1 - enOut3(enSeg(t, -.25, 1.27))) + (A.pret ? A.reste * (1 - s * s * (3 - 2 * s)) : 289 * A.q); // en attente : il tourne ; prêt : il freine sur le coin du monde du groupe
  revGlobe(c, cx, cy, R, A.calme ? A.lon : tour, nuit ? "#0B0820" : "#D9D2C3"); revQuoi(c, cx, cy, R, A.calme ? 1 : .86 + .14 * enOut3(enSeg(A.q, 0, .3)));
  const l = A.calme ? 0 : enIO3(enSeg(ligne, REV_T.trait, .34)); if (l > 0) { const b = Math.max(9, R * .04), y = (H + 24) * l; c.fillStyle = REV_ENCRE; c.fillRect(cx - b / 2 - 3, -12, b + 6, y + 3); c.fillStyle = REV_OR; c.fillRect(cx - b / 2, -12, b, y); }
}
function revDraw(t) {
  const A = REV, { W, H, cv, r, large, el } = A, c = cv.getContext("2d"), u = t - REV_T.ouvre, d = enIO3(enSeg(t, REV_T.ouvre, .62)), z = enIO3(enSeg(t, REV_T.range, .5)), e = (W / 2 + 20) * d * 1.03;
  if (!A.fond) { A.fond = getComputedStyle(document.documentElement).getPropertyValue("--paper").trim() || "#F4F2EC"; A.nuit = entLum(A.fond) < .2; A.n[0].style.color = A.nuit ? "#F7F4FF" : "#1C1C1E"; }
  c.setTransform(r, 0, 0, r, 0, 0); cv.style.display = d < 1 ? "block" : "none";
  if (d <= 0) { A.photo = null; revAffiche(A, c, t, t); }
  else if (d < 1) { // le monde s'écarte : deux moitiés d'une même photo
    if (!A.photo) { const p = A.photo = document.createElement("canvas"); p.width = cv.width; p.height = cv.height; const k = p.getContext("2d"); k.scale(r, r); revAffiche(A, k, REV_T.ouvre, REV_T.ouvre); }
    const p = A.photo, m = p.width / 2; c.clearRect(0, 0, W, H); c.drawImage(p, 0, 0, m, p.height, -e, 0, W / 2, H); c.drawImage(p, m, 0, m, p.height, W / 2 + e, 0, W / 2, H);
  }
  // les vraies places dans la page, mesurées à chaque image : elle a pu se réafficher
  const cov = $app.querySelector(".today .cover"), hn = $app.querySelector(".ghname"), lab = cov && cov.querySelector(".labels .lab:last-child"), B = cov ? cov.getBoundingClientRect() : null, ici = B && B.width > 0 && B.bottom > 0 && B.top < H, F = ici ? B : { left: 0, top: 0, width: W, height: H, right: W, bottom: H };
  const N = hn ? hn.getBoundingClientRect() : { left: 16, top: 20 }, kn = (hn ? parseFloat(getComputedStyle(hn).fontSize) : 22) / A.tn.px, ne = enIO3(enSeg(t, REV_T.ouvre + .02, .5)), kk = enMix(1, kn, ne), gx = enMix(A.marge, N.left, ne), gy = enMix(H * .075, N.top + 1, ne), [a, b] = A.n;
  A.n.forEach(q => { revLigne(q, A.xn, ne); q.style.transform = `translate(${gx.toFixed(1)}px,${gy.toFixed(1)}px) scale(${kk.toFixed(4)})`; });
  el.style.opacity = t > REV_T.fond ? 1 - enSeg(t, REV_T.fond, REV_T.fin - REV_T.fond) : ""; el.style.background = d < 1 ? "" : "none";
  if (d <= 0 || !A.pan) { b.style.visibility = "hidden"; a.style.clipPath = "none"; return; }
  // la couverture
  const pt = F.top * z, pan = A.pan; pan.style.visibility = "visible"; pan.style.background = z > 0 ? `color-mix(in srgb, ${A.plein} ${(z * 100).toFixed(0)}%, ${A.C.bg})` : A.C.bg; pan.style.clipPath = `inset(${pt.toFixed(1)}px ${((W - F.right) * z).toFixed(1)}px ${((H - F.bottom) * z).toFixed(1)}px ${(F.left * z).toFixed(1)}px round ${(z * (ici ? 22 : 0)).toFixed(1)}px)`;
  const s0 = large ? Math.min(H * .66, W * .42) : Math.min(W * .92, H * .45), x0 = large ? W * .52 : (W - s0) / 2, y0 = H * (large ? .18 : .16), ech = F.width / 400, s = enMix(s0, A.bo[2] * ech, z), x = enMix(x0, F.left + A.bo[0] * ech, z), y = enMix(y0, F.top + (ici ? Math.min(0, (F.height - 240 * ech) / 2) : 0) + A.bo[1] * ech, z);
  A.ob.style.width = A.ob.style.height = s0 + "px"; A.ob.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(s / s0).toFixed(4)})`; A.ray.style.transform = `translate(${(x + s / 2).toFixed(1)}px,${(y + s / 2).toFixed(1)}px)`;
  entGeste(A.ob, A.f, t > REV_T.range ? null : (u - .12) * 1.15);
  const Q = lab ? lab.getBoundingClientRect() : { left: F.left + 24, top: F.bottom - 50 }, k1 = 21 / A.tj.px; revLigne(A.j, A.xj, z); A.j.style.transform = `translate(${enMix(large ? A.marge : 22, Q.left + 12, z).toFixed(1)}px,${enMix(H * (large ? .38 : .69), Q.top + 5, z).toFixed(1)}px) scale(${enMix(1, k1, z).toFixed(4)})`;
  A.lis.forEach((i, j) => { i.style.transform = `translateY(${enMix(112, 0, enOut(enSeg(u, .3 + j * .08, .42))).toFixed(1)}%)`; });
  // le nom du groupe change de couleur exactement au passage du bord
  if (z >= 1) { b.style.visibility = "hidden"; a.style.clipPath = "none"; return; } b.style.visibility = "visible"; const g0 = (W / 2 - e - gx) / kk, g1 = (W / 2 + e - gx) / kk, ph = (pt - gy) / kk;
  if (z > 0) { b.style.clipPath = `inset(${ph}px -9999px -9999px -9999px)`; a.style.clipPath = `inset(-99px -9999px calc(100% - ${ph}px) -9999px)`; }
  else { b.style.clipPath = `polygon(${g0}px -99px,${g1}px -99px,${g1}px 999px,${g0}px 999px)`; a.style.clipPath = `polygon(-9999px -99px,${g0}px -99px,${g0}px 999px,${g1}px 999px,${g1}px -99px,9999px -99px,9999px 1999px,-9999px 1999px)`; }
}

/* ---------- fin ---------- */
function revPasse() { const A = REV; if (!A) return; if (!A.pret) revNote(A.id); revFin(1); } // un toucher : la page du groupe, tout de suite
function revFin(doux) { // fin, passage ou secours : la page reprend la main, rien ne reste à l'écran
  const A = REV; REV = null; if (!A) return; cancelAnimationFrame(A.raf); clearTimeout(A.sur); $app.inert = false; document.documentElement.classList.remove("mdon"); const el = A.el, fo = el.contains(document.activeElement);
  if (doux && !document.hidden) { el.classList.add("part"); setTimeout(() => el.remove(), 200); } else el.remove();
  if (fo) { const h = $app.querySelector(".ghname"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } } // le clavier et le lecteur d'écran repartent du nom du groupe
}
function revCoupe(doux) { if (REV && !REV.pret) revTard = REV.id + today(); revFin(doux); } // coupée avant de connaître le jeu : elle ne repart pas toute seule
document.addEventListener("visibilitychange", () => { if (document.hidden) revCoupe(); });
addEventListener("resize", () => { if (REV && (innerWidth !== REV.W || Math.abs(innerHeight - REV.H) > 120)) revCoupe(); }); // écran tourné ; la barre d'adresse qui se replie ne coupe rien

/* ---------- les entrées suivantes : la couverture s'ouvre le long du méridien ---------- */
function revApres() { // fin de render() ; reprend là où elle en est si la page se réaffiche
  if (!revC) return; const q = performance.now() - revC; if (q > REV_COURT * 1000 || !revIci()) { revC = 0; return; }
  const e = $app.querySelector(".today .cover"); if (!e || !e.animate) return;
  const a = e.animate([{ clipPath: "inset(0 50% 0 50%)" }, { clipPath: "inset(0 0 0 0)" }], { duration: REV_COURT * 1000, easing: "cubic-bezier(.16,1,.3,1)" }); a.currentTime = q;
}
// lettres et contours prêts avant la première entrée ; l'accueil déjà affiché reçoit ses globes
if (document.fonts && document.fonts.load) document.fonts.load("800 40px Unbounded").then(() => { revGeo(); if (ui.view === "hub" && !game && !ui.sheet && !ui.confirm && !ui.evo && $app.querySelector(".mysart b")) render(); }).catch(() => {});
