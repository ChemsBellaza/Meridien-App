/* =================== MOI ET MON FAMILIER (v168) ===================
   « Moi » : la page du joueur (familier, chiffres, carte des pays, succès, podiums, puis les liens). « Mon familier » : une scène, trois onglets
   (ui.ft : "ens" Ensemble, "che" Son chemin, "col" Collection), et deux fenêtres : « style » (décor, apparence, accessoires) et « cartes » (cartes terminées).
   Présentation seulement : conditions, évolutions, couleurs et souvenirs viennent de pA_core.js, pH7_lien.js, pV_rdv.js, pV_scenes.js et pV_depart.js.
   Placé après pO_nav.js. Uniquement des fonctions déclarées et des constantes. */

/* ---------- 1) petits outils ---------- */
const nbDe = (n, m) => `${fmtNum(n)} ${m}${n > 1 ? "s" : ""}`;
const famStyle = pet => { const c = onColor(BGS[pet.bg] || TYPES[SPECIES[pet.species].type].color); return `--c:${c.bg};--k:${c.ink};--n:${Math.max(5.6, petName(pet).length * .93).toFixed(2)}`; };
// le familier détouré, avec son accessoire ; ou son ombre
function famImg(pet, opt = {}) {
  const o = { ...opt, noFX: true, noacc: !!opt.sil }, n = illusName(pet, o), b = n && ILLUS[n], s = creatureSVG(pet, o).svg.replace(/<ellipse[^>]*fill="#000"[^>]*\/>/, "");
  return `<svg class="${opt.sil ? "fombre" : ""}" viewBox="${b ? [b[0] - 1, b[1] - 1, b[2] + 2, b[3] + 2].join(" ") : "6 0 108 114"}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${s}</svg>`;
}
const famGlobe = `<svg class="fgl" viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="100" cy="100" r="98"/><ellipse cx="100" cy="100" rx="34" ry="98"/><ellipse cx="100" cy="100" rx="70" ry="98"/><path d="M100 2v196M2 100h196M14 54h172M14 146h172"/></svg>`;
const icoPinceau = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 4L9.500 14.500M8 14c-3 0-3.500 3-5 5 3 1 7 .500 7-3a2 2 0 0 0-2-2z"/></svg>`;
const icoReglages = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.600"/><circle cx="8" cy="17" r="2.600"/></svg>`;
// où il en est : parties, stade atteint, seuil suivant
function famSuite(pet) {
  const g = petProg(pet.species).games || 0, m = stageMax(pet.species), n = m < 3 ? EVO_NEED[m].v : 0, from = m > 1 ? EVO_NEED[1].v : 0;
  return { g, m, left: Math.max(1, n - g), pct: m < 3 ? Math.round(100 * Math.max(0, Math.min(1, (g - from) / Math.max(1, n - from)))) : 100 };
}
const moRow = (label, act, extra = "", v = "") => `<li><button data-act="${act}" ${v ? `data-v="${v}"` : ""}>${label}<span>${extra} ›</span></button></li>`;

/* ---------- 2) Moi ---------- */
function vMe() {
  const P = store.profile, pet = P.pet, prog = progress(), online = srvOn(), s = famSuite(pet), nw = s.g ? chapNew(pet) : -1, ms = memoState();
  const got = ACH.filter(a => store.ach[a.id]).sort((a, b) => (store.ach[a.id] < store.ach[b.id] ? 1 : -1)), nxA = ACH.find(a => !store.ach[a.id]), tr = online ? SRV.trophies || [] : [];
  const depuis = P.created ? new Date(P.created + "T12:00:00Z").toLocaleDateString("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }) : "";
  return `<div class="mopage">
  <header class="motop"><button class="mome" data-act="goprofile" aria-label="Mon profil : pseudo et photo">${avatar(meP(), "")}<span><h1>${esc(P.name)}</h1>${depuis ? `<small>Joue depuis ${depuis}</small>` : ""}</span></button><button class="frb" data-act="menu" aria-label="Réglages et compte">${icoReglages}</button></header>
  ${onlineNotice()}
  <button class="mofam" data-act="gopet" style="${famStyle(pet)}" aria-label="Mon familier. ${esc(petDesc(pet))}">${famGlobe}<span class="mofa">${famImg(pet, nw >= 0 ? { mood: "joy" } : {})}</span><b>${esc(petName(pet))}</b><span class="mofs">${s.m < 3 ? `Encore ${nbDe(s.left, "partie")} avant son évolution` : `${nbDe(s.g, "partie")} ensemble`}</span>${s.m < 3 ? `<u><i style="width:${s.pct}%"></i></u>` : ""}<em>${nw >= 0 ? "Nouveau chapitre" : ms === "pret" || ms === "suite" ? "Vos souvenirs" : "Aller le voir"}</em></button>
  ${nvCarte("moi")}
  <div class="moch"><div><b class="num">${fmtNum(prog.gems)}</b><span>boussoles</span></div><div><b class="num">${prog.wins}</b><span>victoire${prog.wins > 1 ? "s" : ""}</span></div><div><b class="num">${prog.streak}</b><span>jour${prog.streak > 1 ? "s" : ""} de suite</span></div><div><b class="num">${prog.games}</b><span>partie${prog.games > 1 ? "s" : ""}</span></div></div>
  <button class="mobl" data-act="carnet"><span class="mohd"><h2>Ton monde</h2><small>${Math.min(prog.carnet, COUNTRIES.length)} pays sur ${COUNTRIES.length} ›</small></span>${MAP.ready ? `<span class="mowm">${countriesSVG([-170, 180, -56, 78], "", null, id => (CBY[id] && store.carnet[id] ? "ok" : ""), "Carte de tes pays")}</span>` : ""}</button>
  <button class="mobl" data-act="trophees"><span class="mohd"><h2>Tes succès</h2><small>${got.length} sur ${ACH.length} ›</small></span>${got.length ? `<span class="mods">${got.slice(0, 6).map(a => achIcon(a, 48)).join("")}</span>` : ""}<span class="momut">${got.length ? `Dernier : ${esc(got[0].label)}. ` : ""}${nxA ? `À venir : ${esc(nxA.label)}` : "Tu les as tous."}</span></button>
  ${tr.length ? `<section><h2>Tes podiums</h2><ul class="mols">${tr.map(t => moRow(`<b>${CER_MEDAL[t.rank - 1]} Saison ${t.season}, ${esc(t.group)}</b>`, "ceropen", fmtNum(t.total), `${esc(t.group_id)}|${t.season}`)).join("")}</ul></section>` : ""}
  <section><h2>Ton histoire de joueur</h2><ul class="mols">${moRow("Mes jeux joués", "history")}${moRow("Ce que j’ai appris", "appris", String((store.learned || []).length))}${moRow("Récap de la semaine", "recap")}</ul></section>
  <section><h2>${online ? "Groupes et aide" : "Aide"}</h2><ul class="mols">${online ? moRow("Mes groupes", "groups", String((SRV.groups || []).length)) : ""}${online && SRV.group ? moRow("Membres et invitation", "ginfo") : ""}${moRow("Comment sont comptés les points", "points")}</ul></section></div>
  ${vMust()}${vNewsCard()}`;
}

/* ---------- 3) la page du familier ---------- */
function famScene(pet, mini) {
  const S = SPECIES[pet.species], tuto = (tutoState().seen || {}).caresse;
  return `<div class="fsc ${mini ? "mini" : ""}" style="${famStyle(pet)}">${famGlobe}<div class="ftop">${backBtn().replace("roundbtn", "frb")}<button class="frb fpin" data-act="style" aria-label="Changer son style">${icoPinceau}</button></div>
    <span class="ftype">${esc(TYPES[S.type].label)}, stade ${stageOf(pet)}${chOn(pet) ? ", chromatique" : ""}</span><h1>${esc(petName(pet))}</h1>
    <button class="fwho" data-act="caresse" aria-label="${esc(petDesc(pet))}. Toucher pour le faire réagir">${famImg(pet)}</button>
    <p class="fsay" id="petsay" aria-live="polite">${fr(S.quote)}${tuto ? "" : `<small>Touche-le, il réagit.</small>`}</p></div>`;
}
function vPet() {
  const pet = store.profile.pet, t = ["che", "col"].includes(ui.ft) ? ui.ft : "ens", neu = petProg(pet.species).games > 0 && chapNew(pet) >= 0, anim = ui.ftAnim; ui.ftAnim = false;
  return `<div class="mopage fpage">${famScene(pet, t !== "ens")}
  <div class="ftabs" role="group" aria-label="Ton familier">${[["ens", "Ensemble"], ["che", "Son chemin"], ["col", "Collection"]].map(([v, l]) => `<button data-act="ftab" data-v="${v}" aria-pressed="${t === v}">${l}${v === "che" && neu && t !== "che" ? `<i role="img" aria-label=", nouveau chapitre"></i>` : ""}</button>`).join("")}</div>
  <div class="fcorps ${anim ? "entre" : ""}">${t === "che" ? famChemin(pet) : t === "col" ? famCollection(pet) : famEnsemble(pet)}</div></div>`;
}
// changer d'onglet : la scène se replie ou se déplie, le contenu suit
function famOnglet(v) {
  const a = document.querySelector(".fsc"), h = a ? a.offsetHeight : 0; ui.ft = v; ui.ftAnim = true; window.scrollTo(0, 0); render();
  const n = document.querySelector(".fsc"); if (!n || !h || n.offsetHeight === h || reduceMotion() || !n.animate) return;
  n.animate([{ height: h + "px" }, { height: n.offsetHeight + "px" }], { duration: 320, easing: "cubic-bezier(.3,.9,.3,1)" });
}

/* ---------- 4) Ensemble ---------- */
function famEnsemble(pet) {
  const S = SPECIES[pet.species], s = famSuite(pet), L = petChapters(pet), nw = s.g ? chapNew(pet) : -1, of = nvOffert(pet.species);
  const tete = n => { const o = n <= s.m; return `<span class="${stageOf(pet) === n ? "now" : ""}">${petAv({ ...pet, stage: String(n) }, "", "", { sil: !o })}</span>`; };
  const trait = n => `<u><b style="width:${s.m > n ? 100 : s.m === n ? s.pct : 0}%"></b></u>`;
  return `<section class="fnx"><h2>${s.m < 3 ? `Encore ${nbDe(s.left, "partie")} avant son évolution` : "Dernier stade atteint"}</h2>
    <button class="fevo" data-act="ftab" data-v="che" aria-label="Voir son chemin. Stade ${s.m} sur 3">${tete(1)}${trait(1)}${tete(2)}${trait(2)}${tete(3)}</button><p class="momut">${nbDe(s.g, "partie")} ensemble.</p></section>
  ${nw >= 0 ? `<button class="finv" data-act="chap" data-v="${nw}" style="${famStyle(pet)}"><span class="fim">${famImg({ ...pet, stage: String(Math.min(3, nw + 1)) }, { mood: "joy" })}</span><span><em>Nouveau chapitre</em><b>${esc(L[nw].title)}</b><small>Lis la suite de son histoire</small></span></button>` : ""}
  ${famSouvenirs(pet)}
  <section class="fqui"><h2>Qui est ${esc(petName(pet))} ?</h2><p class="dextext">${fr(chDit(pet, S.dex[stageOf(pet) - 1]))}</p><p class="momut">${S.traits.map(esc).join(", ")}.</p>${of}</section>
  ${famCouleurs(pet)}`;
}
/* ses couleurs : d'origine et chromatiques, à choisir d'un toucher ; pas encore gagnées, son ombre et la série avec lui */
function famJours(sp) { const n = ITEMS.shiny.list.find(i => i.id === "shiny").need.v; return { n, h: Math.min(n, petProg(sp).streak || 0) }; }
function famCouleurs(pet) {
  const sp = pet.species, a = chromaDe(sp), j = famJours(sp), c = CHROMA[sp], on = pet.shiny === "shiny";
  return `<section aria-label="Ses couleurs"><h2>Ses couleurs</h2><div class="fcoul" style="${famStyle(pet)}"><button data-act="equip" data-v="shiny|normal" aria-pressed="${!on}"><span class="ftt"><b>D’origine</b></span>${famImg({ ...pet, shiny: "normal" })}</button>${a
    ? `<button data-act="equip" data-v="shiny|shiny" aria-pressed="${on}"><span class="ftt"><b>${esc(c[0])}</b><small>Chromatique</small></span>${famImg({ ...pet, shiny: "shiny" })}</button></div><p class="chro">${fr(c[1])}</p>`
    : `<div><span class="ftt"><b>Chromatique</b><small>À découvrir</small></span>${famImg(pet, { sil: true })}</div></div><div class="fjr"><span aria-hidden="true">${Array.from({ length: j.n }, (_, i) => `<i class="${i < j.h ? "on" : ""}"></i>`).join("")}</span>${j.h ? `${j.h} jour${j.h > 1 ? "s" : ""} de suite sur ${j.n}` : `Joue ${j.n} jours de suite avec lui`}</div>`}</section>`;
}

/* ---------- 5) vos souvenirs (les règles sont dans pH7_lien.js) ---------- */
const memoLu = q => (store.learned || []).find(x => (x.t || "") + "|" + (x.f || "") === q.key);
function memoQuand(q) { const l = memoLu(q), n = l && l.d ? diffDays(l.d, today()) : -1; return n < 0 ? "" : `<span class="fle">Appris ${n === 0 ? "aujourd’hui" : n === 1 ? "hier" : "le " + esc(shortDate(l.d))}</span>`; }
const memoReste = C => (C.full ? "Carte terminée. Le prochain souvenir en commence une nouvelle." : `Encore ${nbDe(CARTE_N - C.at, "souvenir")} pour finir la carte et découvrir son récit.`);
// la carte, avec le familier posé sur le dernier point ; { saut } : il part du point précédent, memoSaut() le fait avancer
function famCarte(pet, C, o = {}) {
  const P = cartePts(pet.species, C.no), but = P[Math.max(0, C.at - 1)], de = o.saut ? P[Math.max(0, C.at - 2)] : but, pos = p => [(p[0] / 3).toFixed(1), (p[1] / 1.76).toFixed(1)];
  return `<div class="fmp" role="img" aria-label="Votre carte : ${C.at} points sur ${CARTE_N}">${carteSVG(pet.species, C.no, C.at)}<span class="fjt ${o.saut ? "saut" : ""}" ${o.saut ? `data-but="${pos(but)}"` : ""} style="left:${pos(de)[0]}%;top:${pos(de)[1]}%">${famImg(pet, o.m || {})}</span></div>`;
}
function memoSaut() { const j = document.querySelector(".fjt[data-but]"); if (!j) return; void j.offsetWidth; const [x, y] = j.dataset.but.split(","); j.style.left = x + "%"; j.style.top = y + "%"; }
const memoQuestion = q => `${memoQuand(q)}${q.big ? `<p class="fgr ${q.big.length > 14 ? "long" : ""}">${fr(q.big)}</p>` : ""}<h3 class="qtitle">${fr(q.q)}</h3>`;
// v : réponse donnée ; ensuite seules restent la bonne réponse et, si elle est fausse, celle du joueur
const memoChoix = (q, v) => `<div class="frp">${q.order.filter(o => v === undefined || o === 0 || o === v).map(o => { const c = v === undefined ? "" : o === 0 ? "ok" : "ko";
  return `<button class="${c}" data-act="memorep" data-v="${o}" ${c ? "disabled" : ""}><span>${fr(o === 0 ? q.ok : q.bad[o - 1])}</span>${c ? `<span aria-hidden="true">${c === "ok" ? "✓" : "✗"}</span><span class="sr">${c === "ok" ? "Bonne réponse" : "Ta réponse, fausse"}</span>` : ""}</button>`; }).join("")}</div>`;
const memoDit = (pet, o, t) => `<div class="fdi">${famImg(pet, o)}<p role="status">${t}</p></div>`;
const memoVieilles = C => (C.done ? `<button class="flk" data-act="cartes">Revoir ${C.done > 1 ? `vos ${C.done} cartes terminées et leurs récits` : "votre carte terminée et son récit"} ›</button>` : "");
function famSouvenirs(pet) {
  const C = carteState(pet.species), s = memoState(), q = s === "pret" ? memoPick(today(), pet.species)[0] : s === "suite" ? store.memo.qs[store.memo.a.length] : null;
  const txt = { fait: "C’est fait pour aujourd’hui. La suite demain, après ton jeu.", ailleurs: "Tu as déjà partagé tes souvenirs du jour avec un autre familier.", jouer: "Joue ton jeu du jour avec lui : vous vous souviendrez ensemble de ce que tu as appris.", peu: "Il vous faut encore quelques souvenirs. Ils viennent des jeux où l’on apprend une réponse." }[s];
  return `<section class="fqs" aria-label="Vos souvenirs"><div class="mohd"><h2>Vos souvenirs</h2><small>${C.at} sur ${CARTE_N}</small></div>${famCarte(pet, C)}<p class="momut">${memoReste(C)}</p>${q ? `${memoDit(pet, { fine: "malin" }, s === "suite" ? "On continue ?" : "Tu te souviens de ça ?")}${memoQuestion(q)}${memoChoix(q)}` : `<p>${txt}</p>`}${memoVieilles(C)}</section>`;
}
function vMemo() {
  const M = store.memo, pet = store.profile.pet; if (!M || M.d !== today() || M.sp !== pet.species) return vPet();
  const vu = ui.memoShow, i = vu ? M.a.length - 1 : M.a.length, end = !vu && M.a.length >= M.qs.length, C = carteState(M.sp), good = M.a.filter(v => v === 0).length;
  const top = `<div class="fmh">${backBtn().replace("roundbtn", "frb")}<h1>Vos souvenirs</h1><span class="fp3" role="img" aria-label="${end ? `${good} sur 3 retrouvés` : `Souvenir ${i + 1} sur ${M.qs.length}`}">${M.qs.map((_, k) => `<i class="${M.a[k] === 0 ? "ok" : M.a[k] !== undefined ? "ko" : ""}"></i>`).join("")}</span></div>`;
  if (end) {
    const full = C.full && filOf(M.sp) > M.n0;
    return `<div class="mopage">${top}${famCarte(pet, C, { m: good ? { mood: "joy" } : { fine: "malin" } })}<section class="fqs"><h2 class="mres">${full ? "Votre carte est terminée" : good ? `${nbDe(good, "souvenir")} retrouvé${good > 1 ? "s" : ""}` : "On y repassera ensemble"}</h2>
      ${full ? `<p class="frec">${fr(LATE_FRAGMENTS[(C.done - 1) % LATE_FRAGMENTS.length])}</p>` : `<p class="momut">${memoReste(C)}</p>`}
      <ul class="fsv">${M.qs.map((q, k) => `<li class="${M.a[k] === 0 ? "ok" : ""}"><i aria-hidden="true"></i><div><b>${fr(q.ok)}</b><span>${fr(q.big && q.big.length < 60 ? q.big : q.q)}${M.a[k] === 0 ? "" : " À revoir un autre jour."}</span></div></li>`).join("")}</ul>
      <button class="btn" data-act="back">${ui.memoFrom === "group" ? "Terminer" : `Retrouver ${esc(petName(pet))}`}</button><p class="momut">D’autres souvenirs demain, après ton jeu.</p></section></div>`;
  }
  const q = M.qs[i], v = M.a[i], ok = v === 0;
  return `<div class="mopage">${top}${famCarte(pet, C, vu ? (ok ? { saut: C.at > 1, m: { mood: "joy" } } : { m: { fine: "surprise" } }) : {})}<section class="fqs">
    ${vu ? memoDit(pet, ok ? { mood: "joy" } : { fine: "surprise" }, ok ? "<b>Oui !</b> Regarde, un morceau de la carte est revenu." : "Je l’avais oublié aussi. Maintenant, on le sait tous les deux.") : ""}
    ${memoQuestion(q)}${memoChoix(q, vu ? v : undefined)}
    ${vu ? `${q.f && q.f !== q.ok && q.f !== q.big ? `<p>${fr(q.f)}</p>` : ""}<button class="btn" data-act="memonext">${M.a.length >= M.qs.length ? "Voir votre carte" : "Souvenir suivant"}</button>` : `<p class="momut">Sans chrono et sans points.</p>`}</section></div>`;
}
// les cartes terminées, avec le récit reçu ce jour-là
function vCartesSheet() {
  const sp = store.profile.pet.species, n = carteState(sp).done;
  return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Vos cartes terminées" data-stop><div class="sheethead"><button class="sheetback" data-act="closesheet" aria-label="Retour"><span aria-hidden="true">‹</span> Retour</button></div>
    <h3 class="nttl">Vos cartes</h3><div class="fvc">${Array.from({ length: n }, (_, i) => n - 1 - i).map(i => `<article><h4>Carte ${i + 1}</h4><div>${carteSVG(sp, i, CARTE_N)}</div><p>${fr(LATE_FRAGMENTS[i % LATE_FRAGMENTS.length])}</p></article>`).join("")}</div></div></div>`;
}

/* ---------- 6) Son chemin : rencontre, évolutions, chapitres et cinématiques sur une seule ligne ---------- */
function famChemin(pet) {
  const sp = pet.species, S = SPECIES[sp], L = petChapters(pet), SC = sceneListe(sp), s = famSuite(pet), lu = chapsRead(pet), out = [];
  const scene = v => { const x = SC.find(k => k.v === v); return !x || !x.ok ? "" : x.due ? `<em>Sa scène t’attend après ta prochaine partie</em>` : `<button data-act="scene" data-v="${sp}|${v}">Revoir la scène</button>`; };
  const carte = (p, t, sub, b) => `<div class="fg" style="${famStyle(pet)};--n:${Math.max(5.6, t.length * .93).toFixed(2)}"><span class="ftt"><b>${esc(t)}</b><small>${sub}</small></span>${famImg(p)}${b}</div>`;
  const chap = (c, i) => `<button class="fcp" data-act="chap" data-v="${i}"><b>${lu.includes(i) ? "" : `<span class="fnw">Nouveau</span> `}Chapitre ${i + 1}${i > 2 ? ` : ${esc(c.title)}` : ""}</b><span>${fr(chDit(pet, c.txt))}</span><em>${lu.includes(i) ? "Relire" : "Lire"}</em></button>`;
  const li = (cls, html) => out.push(`<li class="${cls}"><i class="fd" aria-hidden="true"></i>${html}</li>`);
  for (let n = 1; n <= s.m; n++) li("", carte({ ...pet, acc: "none", stage: String(n) }, S.names[n - 1], n === 1 ? (SC[0].ok ? "Le jour de votre rencontre" : "Le premier jour") : n === 2 ? "Sa première évolution" : "Sa dernière évolution", scene(n === 1 ? "r" : String(n))) + (L[n - 1] ? chap(L[n - 1], n - 1) : ""));
  if (chromaDe(sp)) li("", carte({ ...pet, acc: "none", shiny: "shiny" }, CHROMA[sp][0], "Ses couleurs chromatiques", scene("c")));
  L.forEach((c, i) => { if (i > 2 && c.open) li("", chap(c, i)); });
  li("ici", `<p>Vous en êtes là : ${nbDe(s.g, "partie")} ensemble</p>`);
  if (s.m < 3) li("next", `<div class="fg"><span class="ftt"><b>Encore ${nbDe(s.left, "partie")}</b><small>Son évolution, et le chapitre ${s.m + 1}</small></span>${famImg({ ...pet, stage: String(s.m + 1) }, { sil: true })}</div>`);
  const plus = (a, b) => li("fut", `<p><b>${esc(a)}</b>${esc(b)}</p>`);
  L.forEach((c, i) => { if (c.open || i < s.m || (s.m < 3 && i === s.m)) return; plus(i < 3 ? `Sa dernière évolution, et le chapitre ${i + 1}` : `Chapitre ${i + 1}`, c.title === SEASON_TITLE ? "À la fin d’une saison, une fois au stade 3" : `${c.need} parties ensemble${i > 2 && s.m < 3 ? ", au stade 3" : ""}`); });
  if (!chromaDe(sp)) plus("Ses couleurs chromatiques", `${famJours(sp).n} jours de suite avec lui`);
  return `<ol class="fch">${out.join("")}</ol>${s.m >= 3 ? `<section class="fqui"><h2>Le sens de son histoire</h2><p>${fr(STORY[sp].s.charAt(0).toUpperCase() + STORY[sp].s.slice(1))}</p></section>` : ""}`;
}

/* ---------- 7) Collection : les familiers, puis leurs couleurs chromatiques ---------- */
function famCollection(pet) {
  const prog = progress(), K = Object.keys(SPECIES).sort((a, b) => SPECIES[a].num - SPECIES[b].num), att = K.filter(k => rencAttend(k, prog)), mine = K.filter(k => speciesOpen(k, prog) && !att.includes(k)).sort((a, b) => (b === pet.species) - (a === pet.species));
  const reste = K.filter(k => !mine.includes(k) && !att.includes(k)), choix = `<div class="fck" role="group" aria-label="Collection"><button data-act="fcoll" data-v="" aria-pressed="${!ui.fchro}">Familiers</button><button data-act="fcoll" data-v="1" aria-pressed="${!!ui.fchro}">Chromatiques</button></div>`;
  const ombres = (L, txt) => `<ul class="fom">${L.map(k => `<li>${famImg(defaultPet(k), { sil: true })}${txt(k)}</li>`).join("")}</ul>`;
  if (ui.fchro) {
    const L = [...mine].sort((a, b) => chromaDe(b) - chromaDe(a)), nb = L.filter(chromaDe).length;
    return `${choix}<section><div class="mohd"><h2>Tes chromatiques</h2><small>${nb} sur ${K.length}</small></div><div class="fco pareil">${L.map(k => { const q = { ...petStateOf(k), shiny: "shiny" }, j = famJours(k);
      return chromaDe(k) ? `<button data-act="chroma" data-v="${k}" aria-pressed="${pet.species === k && pet.shiny === "shiny"}" style="${famStyle(q)}"><span class="ftt"><b>${esc(CHROMA[k][0])}</b><small>${esc(petName(q))}</small></span>${famImg(q)}</button>`
        : `<div><span class="ftt"><b>${esc(petName(q))}</b><small>${j.h ? `${j.h} jour${j.h > 1 ? "s" : ""} de suite sur ${j.n}` : `Joue ${j.n} jours de suite`}</small></span>${famImg(q, { sil: true })}</div>`; }).join("")}</div></section>
    <section><div class="mohd"><h2>Les autres</h2><small>${att.length + reste.length}</small></div><p class="momut">Rencontre d’abord le familier, puis joue ${famJours(pet.species).n} jours de suite avec lui.</p>${ombres([...att, ...reste], () => "")}</section>`;
  }
  const bientot = nvOn() ? nvFile().filter(k => reste.includes(k)) : [], loin = reste.filter(k => !bientot.includes(k));
  const P = store.profile, jeu = petXPOf(pet.species).games || 0, perdu = nvOn() ? [] : Object.entries(P.petBook || {}).filter(([sp, x]) => sp !== pet.species && sp in SPECIES && (x.games || 0) > jeu); // sécurité : expérience rattachée à un autre familier que celui qu'on joue
  return `${choix}<section><div class="mohd"><h2>Tes familiers</h2><small>${mine.length} sur ${K.length}</small></div><div class="fco">${mine.map(k => { const q = k === pet.species ? pet : petStateOf(k), on = k === pet.species;
      return `<button data-act="equip" data-v="species|${k}" aria-pressed="${on}" style="${famStyle(q)}"><span class="ftt"><b>${esc(petName(q))}</b><small>${on ? "Avec toi" : `Stade ${stageOf(q)}`}, ${nbDe(petXPOf(k).games || 0, "partie")}</small></span>${famImg(q)}</button>`; }).join("")}${att.map(k => `<button class="neuf" data-act="equip" data-v="species|${k}"><span class="ftt"><b>Nouveau</b><small>Touche pour le rencontrer</small></span>${famImg(defaultPet(k), { sil: true })}</button>`).join("")}</div>${nvChange() ? `<button class="smallbtn ghost" data-act="nv" data-v="change">Changer de compagnon</button>` : ""}</section>
  ${nvRencontrer()}
  ${loin.length ? `<section><div class="mohd"><h2>À découvrir</h2><small>${loin.length}</small></div>${ombres(loin, k => esc(reqText(SPECIES[k].need)))}</section>` : ""}
  ${nvVoyage()}
  <ul class="mols">${moRow("Toutes mes cinématiques", "scenes")}</ul>
  ${perdu.length ? `<details class="fold"><summary>Expérience au mauvais endroit ?</summary><div class="foldbody"><p class="note">Si l'expérience gagnée avec ${esc(petName(pet))} s'est retrouvée sur un autre familier, déplace-la ici. L'autre repart de zéro.</p>${perdu.map(([sp, x]) => `<button class="smallbtn" data-act="petmove" data-v="${sp}">Reprendre l'expérience de ${esc(SPECIES[sp].names[0])} (${x.games} parties)</button>`).join("")}</div></details>` : ""}`;
}

/* ---------- 8) Son style : une fenêtre basse, la scène reste visible au-dessus ---------- */
function vStyleSheet() {
  const pet = store.profile.pet, S = SPECIES[pet.species], pp = petProg(pet.species), prog = progress(), max = stageMax(pet.species), tete = (p, o) => petSVG(p, { head: true, plain: true, ...o });
  const rond = (cat, it, on, open, vis, lab, fond) => { const c = `<span class="fo" ${fond ? `style="--b:${fond}"` : ""}>${vis}</span>${esc(open ? lab : reqText(it.need))}${it.rar ? `<small>${RAR_LABEL[it.rar]}</small>` : ""}`;
    return open ? `<button data-act="equip" data-v="${cat}|${it.id}" aria-pressed="${on}">${c}</button>` : `<span class="fno">${c}</span>`; };
  const ligne = (titre, html) => `<div role="group" aria-label="${titre}"><h4>${titre}</h4><div class="fsw">${html}</div></div>`;
  return `<div class="scrim fclair" data-act="closesheet"><div class="sheet fstyl" role="dialog" aria-label="Son style" data-stop><div class="mohd"><h3>Son style</h3><button class="fx" data-act="closesheet" aria-label="Fermer">✕</button></div>
    ${ligne("Son décor", ITEMS.bg.list.map(it => rond("bg", it, pet.bg === it.id, isOpen("bg", it, pp), "", it.id === "type" ? "Le sien" : it.label, BGS[it.id] || TYPES[S.type].color)).join(""))}
    ${ligne("Son apparence", ITEMS.stage.list.map((it, i) => rond("stage", it, stageOf(pet) === i + 1, i < max, tete({ ...pet, stage: it.id }, { sil: i >= max }), S.names[i])).join("") + ITEMS.shiny.list.map(it => { const o = isOpen("shiny", it, pp); return rond("shiny", it, pet.shiny === it.id, o, tete({ ...pet, shiny: it.id }, { sil: !o }), it.id === "normal" ? "D’origine" : "Chromatique"); }).join(""))}
    ${ligne("Ses accessoires", ITEMS.acc.list.map(it => rond("acc", it, (pet.acc || "none") === it.id, isOpen("acc", it, prog), tete({ ...pet, acc: it.id }, {}), it.label)).join(""))}</div></div>`;
}
// choisir dans une fenêtre la rafraîchit : les rangées restent où elles étaient
function rendreSurPlace() {
  const L = [...document.querySelectorAll(".fsw")].map(e => e.scrollLeft), s = document.querySelector(".fstyl"), y = s ? s.scrollTop : 0; render();
  document.querySelectorAll(".fsw").forEach((e, i) => { e.scrollLeft = L[i] || 0; }); const n = document.querySelector(".fstyl"); if (n) n.scrollTop = y;
}

/* ---------- 9) mon profil et ce que j'ai appris ---------- */
function vProfile() {
  const pet = store.profile.pet, S = SPECIES[pet.species], nx = nextUnlock(progress()), me = meP();
  return `<div class="rowtop">${backBtn()}<span class="kicker">Mon profil</span><span></span></div>
  <div class="avprev">${avatar(me, "xl")}<div class="grow"><b>${esc(store.profile.name)}</b><p class="note">${me.photo ? `Ta photo, avec ${esc(petName(pet))} en médaillon.` : `Ajoute ta photo : ${esc(petName(pet))} se posera en médaillon.`}</p><div class="btnline"><button class="smallbtn" data-act="rename">Changer de pseudo</button>${photoBtn(me.photo ? "Changer" : "Ajouter ma photo")}${me.photo ? `<button class="smallbtn ghost" data-act="photo-rm">Retirer</button>` : ""}</div></div></div>
  ${nx ? `<div class="nextup"><span class="kicker">Prochain déblocage</span><b>${esc(nx.cat === "species" ? "Quelqu’un approche" : nx.cat === "stage" ? `Évolution en ${S.names[+nx.it.id - 1]}` : `${nx.it.label} · ${ITEMS[nx.cat].label.toLowerCase()}`)}</b><span class="note">${reqText(nx.it.need)} : encore ${fmtNum(nx.left)}.</span><div class="bar" aria-hidden="true"><i style="width:${Math.min(100, Math.round(100 * nx.have / nx.it.need.v))}%"></i></div></div>` : `<div class="nextup"><b>Tout est débloqué. Bravo !</b></div>`}`;
}
// les « Le saviez-vous ? » des jeux terminés, les plus récents d'abord (gardés sur l'appareil, 120 au plus)
function vLearned() {
  const all = store.learned || [], shown = ui.learnAll ? all : all.slice(0, 20);
  const body = all.length ? `<ul class="learnlist">${shown.map(l => `<li><b>${fr(l.t)}</b>${l.f ? `<span>${fr(l.f)}</span>` : ""}<small>${l.d ? esc(shortDate(l.d)) : ""}</small></li>`).join("")}</ul>${all.length > 20 ? `<button class="smallbtn ghost rkall" data-act="learnall">${ui.learnAll ? "Voir moins" : `Voir tout (${all.length})`}</button>` : ""}`
    : `<p class="note">Joue un jeu : ce que tu apprends s'affichera ici.</p>`;
  return `<div class="rowtop">${backBtn()}<span class="kicker">Ce que j’ai appris</span><span></span></div><section class="learnsec" aria-label="Ce que tu as appris">${body}</section>`;
}
