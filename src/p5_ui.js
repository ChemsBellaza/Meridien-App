/* ---------- état de l'interface ---------- */
const ui = { view: store.profile ? (store.profile.srv ? "hub" : "group") : "onboard", tab: "today", seg: "chat", rsub: "season", sheet: false, onbTab: "create", onbStep: "welcome", petTab: "species", dayKey: null, confirm: null, toast: "", draftPet: "renard", draftName: "", draftGroup: "Les Cartographes", draftCode: "", draftPhoto: null, prevView: "group" };
let game = null;
// lien d'invitation (…/?code=ABC123) : le code est prérempli (inscription) ou proposé dans « Rejoindre un groupe » (profil existant)
try { const c = (new URLSearchParams(location.search).get("code") || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); if (c.length >= 4) { ui.draftCode = c; ui.onbTab = "join"; ui.joinLink = c; history.replaceState(null, "", location.pathname); } } catch (e) {}

function go(view, extra = {}) { Object.assign(ui, { view, ...extra }); window.scrollTo(0, 0); render(); }
function captureDrafts() {
  const v = id => { const el = document.getElementById(id); return el ? el.value : null; };
  const a = v("pseudo"), b = v("gname"), c = v("gcode"), m = v("obmail");
  if (a !== null) ui.draftName = a; if (b !== null) ui.draftGroup = b; if (c !== null) ui.draftCode = c; if (m !== null) ui.draftMail = m;
}
const meP = () => players()[0];

/* ============ RENDUS ============ */
function render() {
  if (game) { renderGame(); return; }
  if (cineEssai()) { setAppHTML(vCineEssai() + (ui.evo ? vEvo() : "")); return; } // pilote de la cinématique d'évolution
  if (typeof vGalerie === "function" && /[?&]galerie/.test(location.search)) { setAppHTML(vGalerie()); return; } // page de présentation des familiers (propositions)
  if (typeof vBestiaire === "function" && /[?&]bestiaire/.test(location.search)) { setAppHTML(vBestiaire()); return; } // bestiaire : familiers, évolutions, histoires
  if (typeof vRecap === "function" && /[?&]recap/.test(location.search)) { setAppHTML(vRecap()); return; } // récap de saison (aperçu)
  clearLater();
  if (store.profile && store.profile.pet && !srvOn()) keepUnlocks();
  petBookSeed(); // v77 : expérience par familier (sans effet une fois initialisée)
  rencSeed();
  if (store.profile && store.profile.pet && !store.profile.pet.stage) { // anciens familiers : on garde l'espèce, on calcule l'évolution
    const pp = progress(); Object.assign(store.profile.pet, { stage: String(Math.max(stageMax(store.profile.pet.species), ITEMS.stage.list.filter(it => isUnlocked(it, pp)).length)), shiny: "normal", bg: "type" }); save();
  }
  // v99 : « hub » est l'accueil (mes groupes) ; « season » est devenu l'onglet Classement
  if (ui.view === "season") Object.assign(ui, { view: "group", tab: "scores", rsub: "season" });
  if (ui.view === "hub" && store.profile && (!srvOn() || !tutoState().done)) ui.view = "group";
  if (ui.view === "group" && navReady() && srvOn() && SRV.syncedAt && !SRV.groups.length && !srvLost()) ui.view = "hub";
  if (ui.joinLink && navReady() && srvOn() && !ui.sheet && ["group", "hub"].includes(ui.view)) { ui.sheet = "groups"; ui.gadd = { mode: "join", msg: "", value: ui.joinLink }; ui.joinLink = null; } // lien d'invitation ouvert : on propose de rejoindre
  revealCheck();
  let html = "";
  if (ui.view === "recover") html = vRecover();
  else if (ui.view === "emailcode" && store.profile) html = vEmailCode();
  else if (!store.profile) html = vOnboard();
  else if (!store.profile.pet || ui.nvPick) html = vPickPet();
  else if (ui.retro && ui.retro.etape !== "scene") html = vRetro(); // les retrouvailles (pV_retro.js, pV_depart.js)
  else if (ui.view === "online") html = vOnline();
  else if (ui.view === "welcome" || (ui.view === "group" && !tutoState().done)) html = vWelcome();
  else if (ui.view === "hub") html = vHub();
  else if (ui.view === "history") html = vHistory();
  else if (ui.view === "me") html = vMe();
  else if (ui.view === "day") html = vDay(ui.dayKey);
  else if (ui.view === "profile") html = vProfile();
  else if (ui.view === "pet") html = vPet();
  else if (ui.view === "memo") html = vMemo();
  else if (ui.view === "carnet") html = vCarnet();
  else if (ui.view === "trophees") html = vTrophees();
  else html = vGroup();
  html += vTabbar();
  if (ui.sheet && store.profile && store.profile.pet) html += vSheet();
  if (ui.confirm) html += vConfirm();
  if (ui.evo) html += vEvo();
  setAppHTML(html);
  // v127 : fondu d'entrée quand on change d'écran (vue, onglet, jour), pas à chaque réaffichage ni quand on bascule Chat / Scores ; pas au tout premier affichage
  const ek = [ui.view, ui.tab, ui.rsub, ui.dayKey, store.profile ? 1 : 0].join("|"), enter = ui.enterKey !== undefined && ek !== ui.enterKey;
  ui.enterKey = ek;
  $app.className = "app" + (/<nav class="tabbar[ "]/.test(html) ? " hastabs" : "") + (chatShown() ? " chatview" : "") + (ui.view === "group" && ui.tab === "scores" && ui.rsub !== "day" && store.profile ? " dotted" : "") + (enter ? " enter" : "");
  bindAfterRender();
  watchChat();
  syncBack();
}

const backBtn = (act = "back", label = "Retour") => `<button class="roundbtn" data-act="${act}" aria-label="${label}">${I.back}</button>`;
const photoBtn = (label) => `<label class="smallbtn">${I.camera}<span>${label}</span><input type="file" id="photoInput" accept="image/*" hidden></label>`;
const pill = (icon, val, act, aria, lab = "") => !act ? `<span class="spill" role="img" aria-label="${esc(aria)}"><span class="v num">${val}</span>${icon}</span>` : `<button class="spill ${lab ? "go" : ""}" data-act="${act}" aria-label="${esc(aria)}"><span class="v num">${val}</span>${icon}${lab ? `<span class="pl">${lab}</span><span class="nchev" aria-hidden="true">›</span>` : ""}</button>`;
const labels = (small, big) => `<span class="labels">${small ? `<span class="lab sm">${small}</span>` : ""}<span class="lab">${big}</span></span>`;
const toi = `<span class="toi">TOI</span>`;

// Logo : même dessin que public/logo.svg (globe, ombre « lèvre », étincelle). Décoratif : le nom est écrit à côté.
const logoMark = (px = 44) => `<svg class="logomark" width="${px}" height="${px}" viewBox="0 0 512 512" aria-hidden="true" focusable="false"><rect width="512" height="512" rx="112" fill="#6B5BE2"/><circle cx="256" cy="274" r="144" fill="#4C3EBE"/><circle cx="256" cy="256" r="144" fill="#FFF6EC" stroke="#2A2333" stroke-width="16"/><g fill="none" stroke="#2A2333" stroke-width="12" stroke-linecap="round"><ellipse cx="256" cy="256" rx="64" ry="144"/><path d="M256 112V400M112 256H400"/></g><path d="M370 100l10 36 36 10-36 10-10 36-10-36-36-10 36-10z" fill="#FFC24A" stroke="#2A2333" stroke-width="10" stroke-linejoin="round"/></svg>`;

function vOnboard() {
  if (ui.onbStep === "install") return vInstallPage();
  if (ui.onbStep === "welcome") return `<div class="onb welcome">
    <div class="whero"><span class="brand">${logoMark(88)}</span><h1 class="display">Méridien</h1><p class="wtag">Une énigme par jour, la même pour tous tes amis.</p></div>
    <ol class="wsteps">
      <li><span class="wic" aria-hidden="true">🌍</span><div><b>Un jeu par jour</b><span>Un seul jeu de culture générale, une nouvelle surprise chaque jour à 14&nbsp;h&nbsp;30, heure de Barcelone. 3 manches, 2 essais.</span></div></li>
      <li><span class="wic" aria-hidden="true">👥</span><div><b>Un groupe d'amis</b><span>Crée ton groupe ou rejoins celui d'un ami avec son code. Même jeu, même classement.</span></div></li>
      <li><span class="wic" aria-hidden="true">🧭</span><div><b>Des boussoles à gagner</b><span>Ta place et ton score t'en rapportent, et plus la saison avance, plus elles valent.</span></div></li>
      <li><span class="wic" aria-hidden="true">🦊</span><div><b>Un familier à faire grandir</b><span>Il évolue à chaque partie, réagit à tes scores et se débloque en jouant.</span></div></li>
    </ol>
    <div class="onbfoot"><button class="btn" data-act="onbstart">C'est parti</button>
    <button class="linkbtn plainlink" data-act="recover">J'ai déjà un compte</button></div>
  </div>`;
  if (ui.onbStep === "pet") return `<div class="onb">
    <div class="rowtop">${backBtn("onbwelcome")}<span class="kicker">Étape 1 sur 2</span><span></span></div>
    <div class="ohead"><span class="brand">${logoMark(52)}<span class="kicker">Méridien</span></span><h1 class="display">Choisis ton familier</h1><p class="qsub">Il t'accompagne, réagit à tes parties et se personnalise au fil des jours.</p></div>
    ${petPicker()}
    <p class="note center">Les familiers verrouillés se gagnent en jouant : séries, parties, victoires et boussoles.</p>
    <div class="onbfoot"><button class="btn" data-act="onbnext">Partir avec ${esc(SPECIES[ui.draftPet].names[0])}</button>
    <button class="linkbtn plainlink" data-act="recover">J'ai déjà un compte</button></div>
  </div>`;
  const t = ui.onbTab, S = SPECIES[ui.draftPet];
  const preview = { name: ui.draftName || "Toi", photo: ui.draftPhoto, pet: defaultPet(ui.draftPet) };
  return `<div class="onb">
    <div class="rowtop">${backBtn("onbback")}<span class="kicker">Étape 2 sur 2</span><span></span></div>
    <div class="ohead"><h1 class="display">Méridien</h1><p class="qsub">Un jeu de culture générale par jour, à jouer entre amis.</p></div>
    <form class="form" id="onbForm" novalidate>
      <div class="chosen">${avatar(preview, "xl")}<div class="grow"><b>${esc(S.names[0])}</b> ${typeBadge(S.type, 12)}<p class="note">${ui.draftPhoto ? `Ta photo, avec ${esc(S.names[0])} en médaillon.` : `Ajoute une photo si tu veux : ${esc(S.names[0])} se posera dessus.`}</p>
        <div class="btnline">${photoBtn(ui.draftPhoto ? "Changer" : "Ajouter ma photo")}${ui.draftPhoto ? `<button type="button" class="smallbtn ghost" data-act="photo-rm">Retirer</button>` : ""}</div></div></div>
      <div class="field"><label for="pseudo">Ton pseudo</label><input id="pseudo" maxlength="16" autocomplete="nickname" placeholder="Ex. : Guerrier astral" value="${esc(ui.draftName)}"><button type="button" class="ideabtn" data-act="pseudoidea">🎲 Une idée de pseudo</button></div>
      <div class="field"><label for="obmail">E-mail <small>(facultatif)</small></label><input id="obmail" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="Pour retrouver ton compte si tu changes de téléphone" value="${esc(ui.draftMail || "")}"></div>
      <div class="seg light" role="group" aria-label="Groupe">
        <button type="button" data-act="onbtab" data-v="create" aria-pressed="${t === "create"}">Créer un groupe</button>
        <button type="button" data-act="onbtab" data-v="join" aria-pressed="${t === "join"}">Rejoindre</button>
      </div>
      ${t === "create"
        ? `<div class="field"><label for="gname">Nom du groupe</label><input id="gname" maxlength="24" value="${esc(ui.draftGroup)}"></div>`
        : `<div class="field"><label for="gcode">Code du groupe</label><input id="gcode" maxlength="8" placeholder="Ex. : K7Q4ZP" autocapitalize="characters" autocomplete="off" style="text-transform:uppercase" value="${esc(ui.draftCode)}"></div>`}
      <p class="err" id="onbErr" role="alert" hidden></p>
    </form>
    <p class="note center">Une connexion est nécessaire pour créer ton profil. Les autres membres de ton groupe sont de vrais joueurs.</p>
    <div class="onbfoot"><button class="btn" type="submit" form="onbForm">${t === "create" ? "Créer le groupe" : "Rejoindre"}</button></div>
  </div>`;
}

function choisirPet() {
  if (ui.nvPick) { // départ normal du nouveau chapitre (pV_depart.js) : le serveur enregistre d'abord
    const fin = () => { ui.nvPick = 0; ui.famErr = ""; go("hub"); }, sp = ui.draftPet; if (nvOn() && store.profile.nv.comp === sp) return fin();
    famDepart(sp, null).then(r => { if (r && r.ok) return fin(); ui.famErr = "Ton choix n’est pas parti. Vérifie ta connexion, puis réessaie."; render(); }); return;
  }
  store.profile.pet = defaultPet(ui.draftPet); store.profile.seen = unlockedIds(progress()); store.profile.rencV = 1; save(); if (srvOn()) { srvPushPet(); go("hub"); srvLoadHub(); } else go("group"); }
function vPickPet() {
  if (!ui.draftPet || !(ui.draftPet in SPECIES)) ui.draftPet = "renard";
  return `<div class="onb">
    <div class="ohead"><span class="kicker">Nouveau</span><h1 class="display">Choisis ton familier</h1><p class="qsub">${ui.nvPick ? "Un des cinq part avec toi. Les autres te rejoindront en jouant." : "Les familiers ont été redessinés. Chacun a son caractère et réagit à tes parties."}</p></div>
    ${petPicker()}
    ${ui.nvPick && ui.famErr ? `<p class="err" role="alert">${esc(ui.famErr)}</p>` : ""}<div class="onbfoot"><button class="btn" data-act="pickpet-ok">Partir avec ${esc(SPECIES[ui.draftPet].names[0])}</button></div>
  </div>`;
}

function myToday() {
  const k = today(), mine = playsOf(k);
  return { used: mine.length, best: mine.length ? Math.max(...mine.map(p => p.score)) : null };
}

function vFeed(k) {
  const ev = feed(k), lead = dayResults(k).played[0];
  if (!ev.length) return `<div class="feed"><p class="note center">${srvOn() ? "Personne n'a encore joué ni écrit aujourd'hui. Lance le jeu, ou dis bonjour à ton groupe !" : "Personne n'a encore joué aujourd'hui. Lance le jeu !"}</p></div>`;
  return `<div class="feed">${ev.map(e => {
    if (e.type === "launch") return `<div class="fpill">${avatar(e.p, "sm")}<span><b>Jeu lancé</b><small>${esc(e.p.name)} ${hm(e.at)}</small></span></div>`;
    if (e.type === "score") return `<div class="fitem"><button class="fpill ${e.best && lead && e.p.id === lead.id ? "best" : ""}" data-act="reactopen" data-v="${e.id}" aria-label="Réagir au score de ${esc(e.p.name)}">${avatar(e.p, "sm")}<span><b>Score : ${fmtNum(e.score)} pts</b><small>${esc(e.p.name)} ${hm(e.at)}</small></span></button>${reactRow(k, e)}</div>`;
    return `<div class="msg ${e.mine ? "me" : ""}" data-mid="${esc(e.mid || "")}">${e.mine ? "" : avatar(e.p, "md")}<div class="mcol"><button class="bubble" data-act="reactopen" data-v="${e.id}">${e.mine ? "" : `<span class="who" style="--wc:${e.p.color}">${esc(e.p.name)}</span>`}<span class="tx ${msgKind(e.text)}">${msgBody(e)}</span><span class="at num">${hm(e.at)}</span></button>${reactRow(k, e)}</div></div>`;
  }).join("")}</div>`;
}

function vRanking(k, res0, o = {}) { // res0 : classement fourni (montée du score, pY_ligne.js) ; o.prov : boussoles pas encore connues
  const res = res0 || dayResults(k), gm = r => o.prov || r.gems == null ? `<span class="gmv">${I.compass(12)}</span>` : `${r.boost ? "⚡ " : ""}+${r.gems} ${I.compass(12)}`;
  if (!res.played.length) return `<p class="note center">Aucun score pour l'instant.</p>`;
  // podium : 3 premiers (2, 1, 3 comme sur un vrai podium), puis des lignes simples
  const P = res.played, top = P.slice(0, 3), rest = P.slice(3);
  const crown = `<svg class="crown" viewBox="0 0 32 22" width="30" height="21" aria-hidden="true"><path d="M2 20 0 4l9 8 7-11 7 11 9-8-2 16z" fill="#FFC24A" stroke="#B8860B" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
  const pcol = r => `<button data-rid="${esc(r.id)}" class="pdc ${r.pos === 1 ? "first" : ""} ${r.me ? "me" : ""}" data-act="detail" data-v="${esc(r.id)}|${k}" aria-label="Détail des points de ${esc(r.name)}, ${fmtNum(r.best)} points, rang ${r.pos}" style="--c:${r.color}">${r.pos === 1 ? crown : ""}${avatar(r, r.pos === 1 ? "xl" : "lg")}<b class="num">${fmtNum(r.best)}<small> pts</small></b><span class="nm">${esc(r.name)}${r.me ? toi : ""}</span><small class="num gm">${gm(r)}</small></button>`;
  const order = top.length === 3 ? [top[1], top[0], top[2]] : top;
  const many = rest.length > 3, cut = many && !ui.rankAll, shown = cut ? rest.filter((r, i) => i < 2 || r.me) : rest; // classement long : top 5 + ta ligne
  let out = "", prev = -1;
  shown.forEach(r => {
    const idx = rest.indexOf(r); if (cut && prev >= 0 && idx - prev > 1) out += `<div class="rkgap" aria-hidden="true">⋯</div>`; prev = idx;
    out += `<button data-rid="${esc(r.id)}" class="rk2 ${r.me ? "me" : ""}" data-act="detail" data-v="${esc(r.id)}|${k}" aria-label="Détail des points de ${esc(r.name)}, ${fmtNum(r.best)} points, rang ${r.pos}" style="--c:${r.color}">
      <span class="pos num">${r.pos}</span>${avatar(r, "md")}<span class="nm">${esc(r.name)}${r.me ? toi : ""}</span>
      <span class="pts"><b class="num">${fmtNum(r.best)} pts</b><small class="num">${gm(r)}</small></span>
    </button>`;
  });
  return `<div class="rank"><div class="pdm">${order.map(pcol).join("")}</div>${out ? `<div class="rk2list">${out}</div>` : ""}
  ${lgEcart(res)}
  ${many ? `<button class="smallbtn ghost rkall" data-act="rankall">${ui.rankAll ? "Voir le top 5" : `Voir les ${rest.length - shown.length} autres`}</button>` : ""}
  ${res.waiting.length ? `<div class="waiting">${res.waiting.map(w => `<span class="w">${avatar(w, "sm")}${esc(w.name)} · pas encore joué</span>`).join("")}</div>` : ""}</div>`;
}

// historique en ligne : tous mes jeux joués (tous groupes), sur le mois glissant (30 jours) ou depuis le début
function vHistoryOnline() {
  const k = today(), all = ui.hmode === "all", h = SRV.hist, groups = SRV.groups || [];
  // un groupe à la fois (par défaut le groupe actif) pour ne pas mélanger les classements ; « Tous » les réunit
  const gsel = ui.hgrp === "all" || groups.some(g => g.id === ui.hgrp) ? ui.hgrp : (SRV.gid || "all");
  const rows = (h || []).filter(r => (gsel === "all" || r.group_id === gsel) && (all || diffDays(r.play_day, k) < 30)), S = seasonOf(k);
  const grpPick = groups.length > 1 ? `<div class="chips" role="group" aria-label="Groupe">${groups.map(g => `<button data-act="hgrp" data-v="${g.id}" aria-pressed="${gsel === g.id}">${esc(g.name)}</button>`).join("")}<button data-act="hgrp" data-v="all" aria-pressed="${gsel === "all"}">Tous</button></div>` : "";
  const wins = rows.filter(r => r.pos === 1 && r.n >= 2).length;
  const card = r => {
    const f = r.fmt, F = FORMATS[f]; if (!F) return "";
    const open = r.group_id === SRV.gid && r.play_day >= S.start;
    const top = r.n >= 2 ? `<span class="htop num">#${r.pos}/${r.n}</span>` : "";
    const lab = labels(`${r.play_day === k ? "aujourd'hui" : shortDate(r.play_day)} · ${fmtNum(r.best)} pts`, F.name);
    const aria = `${F.name}, ${longDate(r.play_day)}, groupe ${r.group_name}, ton score : ${fmtNum(r.best)} points${r.n >= 2 ? ", rang " + r.pos + " sur " + r.n : ""}`;
    return `<${open ? `button data-act="day" data-v="${r.play_day}"` : "div"} class="hcard sq" aria-label="${esc(aria)}">${art(f, r.play_day)}${top}<span class="hgrp">${esc(r.group_name)}</span>${lab}</${open ? "button" : "div"}>`;
  };
  return `<div class="sheetpage">
    <button class="closepill" data-act="back">${I.down}<span>Fermer</span></button>
    <div class="sheetbody">
      <h1 class="bigtitle">Mes jeux joués</h1>
      <div class="hstats"><div class="hs"><b class="num">${rows.length}</b><span>Joués</span></div><div class="hs"><b class="num">${wins}</b><span>Gagnés</span></div><div class="hs"><b class="num">${SRV.groups.length}</b><span>Groupe${SRV.groups.length > 1 ? "s" : ""}</span></div></div>
      ${grpPick}
      <div class="seg light" role="group" aria-label="Période"><button data-act="hmode" data-v="month" aria-pressed="${!all}">30 derniers jours</button><button data-act="hmode" data-v="all" aria-pressed="${all}">Depuis le début</button></div>
      <button class="row" data-act="season">${I.trophy(26)}<span class="grow">Stats de la saison</span>${I.chev}</button>
      <p class="note center">Un seul jeu par jour et par groupe, et c'est la surprise : les jeux passés se consultent, mais ne se rejouent pas.</p>
      ${h === null || h === undefined ? `<p class="note center">Chargement…</p>` : rows.length ? (() => {
        const ok = rows.filter(r => FORMATS[r.fmt]), rk = r => r.play_day + "|" + r.group_id, cur = ok.find(r => rk(r) === ui.histSel) || ok[0];
        if (!cur) return "";
        const open = cur.group_id === SRV.gid && cur.play_day >= S.start;
        const strip = histStrip(ok.map(r => ({ key: rk(r), d: r.play_day, f: r.fmt, rank: r.n >= 2 ? r.pos : 0, label: `${longDate(r.play_day)}, ${r.group_name}` })), rk(cur));
        if (open) return strip + dayBody(cur.play_day);
        const F = FORMATS[cur.fmt];
        return `${strip}<div class="hcard static">${art(cur.fmt, cur.play_day)}${labels(`${longDate(cur.play_day)} · ${cur.group_name}`, F.name)}</div>
      <div class="hsum"><span><small>Joueurs</small><b class="num">${cur.n}</b></span><span><small>Classement</small><b class="num">${cur.n >= 2 ? "#" + cur.pos : "–"}</b></span><span><small>Score</small><b class="num">${fmtNum(cur.best)}</b></span></div>`;
      })() : `<p class="note center">Aucun jeu joué sur cette période. Lance le jeu du jour !</p>`}
    </div></div>`;
}

function vHistory() {
  if (srvOn()) return vHistoryOnline();
  const k = today(), S = seasonOf(k), days = [];
  for (let d = k; d >= S.start; d = addDays(d, -1)) days.push(d);
  // jeux déjà joués par le groupe ; le jeu du jour n'apparaît qu'une fois joué (la surprise reste entière)
  const past = days.map(d => { const res = dayResults(d); return { d, res, f: fmtOf(d), me: res.played.find(r => r.me) }; }).filter(x => x.res.N > 0 && (x.d !== k || x.me));
  return `<div class="sheetpage">
    <button class="closepill" data-act="back">${I.down}<span>Fermer</span></button>
    <div class="sheetbody">
      <h1 class="bigtitle">Jeux précédents</h1><div class="spaced">Saison ${S.n}</div>
      <button class="row" data-act="season">${I.trophy(26)}<span class="grow">Stats de la saison</span>${I.chev}</button>
      <p class="note center">Un seul jeu par jour, et c'est la surprise : les jeux passés se consultent, mais ne se rejouent pas.</p>
      ${past.length ? (() => {
        const sel = past.find(x => x.d === ui.histSel) || past[0];
        return `${histStrip(past.map(x => ({ key: x.d, d: x.d, f: x.f, rank: x.me ? x.me.pos : 0, label: longDate(x.d) })), sel.d)}${dayBody(sel.d)}`;
      })() : `<p class="note center">Aucun jeu précédent pour l'instant. Reviens demain !</p>`}
    </div></div>`;
}

// bandeau des jours : jour, date, ton rang ; le jour choisi est en surbrillance
function histStrip(items, sel) {
  return `<div class="hstrip" role="group" aria-label="Choisir un jour">${items.map(x => {
    const dt = parseKey(x.d), on = x.key === sel, rk = x.rank ? "#" + x.rank : "–";
    return `<button class="hday ${on ? "on" : ""}" data-act="histsel" data-v="${esc(x.key)}" aria-pressed="${on}" aria-label="${esc(x.label)}${x.rank ? ", rang " + x.rank : ", non joué"}"><span class="hart">${art(x.f, x.d)}</span><small>${esc(dt.toLocaleDateString("fr-FR", { weekday: "short" }))}</small><b class="num">${dt.getDate()}</b><i class="num">${rk}</i></button>`;
  }).join("")}</div>`;
}
// détail d'un jour : le jeu, ses 3 manches, le classement
function dayBody(d) {
  const f = fmtOf(d), res = dayResults(d), me = res.played.find(r => r.me);
  return `<div class="hcard static">${art(f, d)}${labels(`Jeu du jour n°${issueNo(d)} · ${longDate(d)}`, FORMATS[f].name)}</div>
      <div class="hsum"><span><small>Joueurs</small><b class="num">${res.N}</b></span><span><small>Classement</small><b class="num">${me ? "#" + me.pos : "–"}</b></span><span><small>Score</small><b class="num">${me ? fmtNum(me.best) : "–"}</b></span></div>
      <div class="rounds center">${manchesAffichees(d, f).map((m, i) => roundChip(m, i)).join("")}</div>
      ${vRanking(d)}
      <p class="note center">Ce jeu ne se rejoue pas : un nouveau jeu t'attend chaque jour.</p>`;
}
function vDay(d) {
  return `<div class="sheetpage">
    <button class="closepill" data-act="history">${I.back}<span>Jeux précédents</span></button>
    <div class="sheetbody">${dayBody(d)}</div></div>`;
}

function vSeasonBody() {
  const k = today(), st = standings(k), prev = diffDays(st.S.start, k) > 0 ? standings(addDays(k, -1)) : null;
  const leftDays = diffDays(k, st.S.end);
  const chart = seasonChart(st);
  return `
  <div class="stitle">${I.laurel()}<div><h2>Saison ${st.S.n}</h2><p>${leftDays === 0 ? "dernier jour" : `encore ${leftDays} jour${leftDays > 1 ? "s" : ""}`}</p></div>${I.laurel(true)}</div>
  <div class="datepill">${shortDate(st.S.start)} – ${shortDate(st.S.end)}</div>
  <div class="chartbox">${chart}</div>
  <div class="spanel">${(ui.seasonAll || st.list.length <= 6 ? st.list : st.list.filter((r, i) => i < 5 || r.me)).map(r => {
    const pr = prev && prev.list.find(x => x.id === r.id);
    const mv = pr ? (pr.rank > r.rank ? `<span class="up" title="depuis hier"><span aria-hidden="true">↑</span><small> depuis hier</small></span>` : pr.rank < r.rank ? `<span class="down" title="depuis hier"><span aria-hidden="true">↓</span><small> depuis hier</small></span>` : "") : "";
    const on = CHART_STYLE === "modes" ? chartOn(r, st.list) : true;
    return `<${CHART_STYLE === "modes" ? `button type="button" data-act="chartpick" data-v="${esc(r.id)}" aria-pressed="${on}" aria-label="${esc(r.name)} : ${on ? "masquer du" : "afficher sur le"} graphique"` : "div"} class="srow ${on ? "" : "off"}" style="--c:${r.color}">${avatar(r, "lg")}<div class="info"><div class="rk num">#${r.rank} ${mv}${r.me ? toi : ""}</div><b>${esc(r.name)}</b><span>${r.wins} jeu${r.wins > 1 ? "x" : ""} gagné${r.wins > 1 ? "s" : ""} (sur ${r.played})</span>${lgVoisin(st, r)}</div><div class="tot">${I.compass(34)}<b class="num">${fmtNum(r.total)}</b></div></${CHART_STYLE === "modes" ? "button" : "div"}>`;
  }).join("")}
  ${st.list.length > 6 ? `<button class="smallbtn ghost rkall" data-act="seasonall">${ui.seasonAll ? "Voir le top 5" : `Voir les ${st.list.length - st.list.filter((r, i) => i < 5 || r.me).length} autres`}</button>` : ""}
  <p class="note center light">Le total additionne tes boussoles de chaque jour : la moitié vient de ta place, l'autre de ton score, avec +5 % par jour de saison${srvOn() ? ". Les boussoles du jour sont provisoires jusqu'à la fin de la journée." : ". Les jours précédant ton arrivée sont simulés pour la démo."}</p>
  ${pointsLink()}</div>`;
}

// change de familier : chaque familier garde son évolution, ses couleurs et son fond
function equipSpecies(id) {
  const P = store.profile;
  const cur = P.pet, X = petXPOf(cur.species); Object.assign(X, { stage: cur.stage, shiny: cur.shiny, bg: cur.bg });
  P.pet = { ...petStateOf(id), species: id }; if (cur.acc) P.pet.acc = cur.acc; // le souvenir porté suit le joueur
  P.seen = [...new Set([...(P.seen || []), `species:${id}`, ...unlockedIds(progress()).filter(x => x.includes("@"))])]; // pas de faux « nouveau déblocage » au changement ; un nouveau familier, lui, reste à annoncer (v153)
}
function vPet() {
  const pet = store.profile.pet, S = SPECIES[pet.species], prog = progress(), pp = petProg(pet.species), cat = ["species", "shiny", "bg", "acc"].includes(ui.petTab) ? ui.petTab : "species";
  const me = meP(), st = stageOf(pet), T = TYPES[S.type];
  const evo = [1, 2, 3].map(n => {
    const it = ITEMS.stage.list[n - 1], open = n <= stageMax(pet.species), on = st === n, p2 = { ...pet, stage: String(n) };
    return `${n > 1 ? `<span class="evoarr" aria-hidden="true">›</span>` : ""}<${open ? "button" : "div"} class="evo ${on ? "on" : ""} ${open ? "" : "locked"}" ${open ? `data-act="equip" data-v="stage|${n}" aria-pressed="${on}"` : ""}>
      ${petAv(p2, "lg", S.names[n - 1], { sil: !open })}<b>${open ? esc(S.names[n - 1]) : "???"}</b><span>${open ? `Stade ${n}` : reqText(it.need)}</span></${open ? "button" : "div"}>`;
  }).join("");
  return `
  <div class="rowtop">${backBtn()}<span class="kicker">Fiche n°${String(S.num).padStart(3, "0")}</span><span></span></div>
  ${petSwitch("pet")}
  <div class="dexcard" style="--c:${T.color}">
    <button class="stage" data-act="caresse" aria-label="${esc(petDesc(pet))}. Toucher pour le faire réagir">${petSVG(pet)}</button>
    <p class="petsay" id="petsay" aria-live="polite"><span>« ${fr(S.quote)} »${(tutoState().seen || {}).caresse ? "" : `<small>Touche-le, il réagit.</small>`}</span></p>
    <div class="dexhead"><h1 class="display">${esc(petName(pet))}</h1><div class="dexmeta">${typeBadge(S.type)}<span class="tchip">Stade ${st}</span>${pet.shiny === "shiny" ? `<span class="tchip shiny">✦ Chromatique</span>` : ""}${nvOffert(pet.species)}</div></div>
    <p class="dextext">${fr(chDit(pet, S.dex[st - 1]))}</p>
    ${chFiche(pet)}
    <div class="traits">${S.traits.map(t => `<span>${t}</span>`).join("")}</div>
    ${lienNext(pet)}
  </div>
  ${petStory(pet)}
  ${vCarteCard(pet)}
  <section class="lien" aria-label="Ses évolutions"><div class="lhead"><h2>Ses évolutions</h2><small>stade ${st} sur 3</small></div><div class="evos">${evo}</div></section>
  ${vSceneFiche(pet.species)}
  ${nvRencontrer()}
  ${nvChange() ? `<button class="smallbtn ghost" data-act="nv" data-v="change">Changer de compagnon</button>` : ""}
  <div class="fold plus"><button type="button" class="foldhead" data-act="perso" aria-expanded="${!!ui.perso}" aria-controls="persobody"><span>Changer de familier ou de style</span><span class="fchev" aria-hidden="true">›</span></button><div id="persobody" class="foldbody" ${ui.perso ? "" : "hidden"}>
  <div class="chips" role="group" aria-label="Catégorie">${["species", "shiny", "bg", "acc"].map(c => `<button data-act="pettab" data-v="${c}" aria-pressed="${cat === c}">${ITEMS[c].label}</button>`).join("")}</div>
  ${(() => {
    const all = cat === "species" ? SPECIES_ORDER().map(id => ITEMS.species.list.find(i => i.id === id)) : ITEMS[cat].list;
    const card = it => {
      const acct = cat === "species" || cat === "acc", open = isOpen(cat, it, acct ? prog : pp), on = cat === "species" ? pet.species === it.id : cat === "acc" ? (pet.acc || "none") === it.id : pet[cat] === it.id, att = cat === "species" && open && rencAttend(it.id, prog), sil = cat === "species" && (!open || att);
      const shown = cat === "species" ? petStateOf(it.id) : { ...pet, [cat]: it.id }; // chaque familier s'affiche avec SON évolution et SES couleurs
      const lbl = cat === "species" ? SPECIES[it.id].names[stageOf(shown) - 1] : it.label;
      return `<${open ? "button" : "div"} class="item ${open ? "" : "locked"}" ${open ? `data-act="equip" data-v="${cat}|${it.id}" aria-pressed="${on}"` : ""}>
      ${petAv(shown, "", lbl, { sil })}<span class="lbl">${esc(att ? "Nouveau" : sil ? "???" : lbl)}</span>${it.rar ? `<span class="rar ${it.rar}">${RAR_LABEL[it.rar]}</span>` : ""}${cat === "species" && !sil ? `<span class="req">${esc(TYPES[SPECIES[it.id].type].label)}</span>` : ""}${open ? (on ? `<span class="req on">Choisi</span>` : "") : `<span class="req">${reqText(it.need)}</span><span class="lock">${I.lock}</span>`}</${open ? "button" : "div"}>`;
    };
    const pr = cat === "species" || cat === "acc" ? prog : pp, opened = all.filter(it => isOpen(cat, it, pr)), locked = all.filter(it => !isOpen(cat, it, pr));
    // les familiers et options à débloquer sont repliés : la fiche reste courte
    return `<div class="items">${opened.map(card).join("")}</div>${locked.length ? `<details class="fold"><summary>À débloquer (${locked.length})</summary><div class="foldbody"><div class="items">${locked.map(card).join("")}</div></div></details>` : ""}`;
  })()}
  </div></div>
  ${(() => { // sécurité : expérience rattachée à un autre familier que celui qu'on joue
    const mine = petXPOf(pet.species).games || 0, d = Object.entries(store.profile.petBook || {}).filter(([sp, x]) => sp !== pet.species && sp in SPECIES && (x.games || 0) > mine);
    return d.length && !nvOn() ? `<details class="fold"><summary>Expérience au mauvais endroit ?</summary><div class="foldbody"><p class="note">Si l'expérience gagnée avec ${esc(petName(pet))} s'est retrouvée sur un autre familier, déplace-la ici. L'autre repart de zéro.</p>${d.map(([sp, x]) => `<button class="smallbtn" data-act="petmove" data-v="${sp}">Reprendre l'expérience de ${esc(SPECIES[sp].names[0])} (${x.games} parties)</button>`).join("")}</div></details>` : "";
  })()}
`;
}

// « Ce que tu as appris » : les « Le saviez-vous ? » des jeux terminés, les plus récents d'abord (gardés sur l'appareil, 120 au plus)
function vLearned() {
  const all = store.learned || [], shown = ui.learnAll ? all : all.slice(0, 8);
  const body = all.length ? `<ul class="learnlist">${shown.map(l => `<li><b>${fr(l.t)}</b>${l.f ? `<span>${fr(l.f)}</span>` : ""}<small>${l.d ? esc(shortDate(l.d)) : ""}</small></li>`).join("")}</ul>${all.length > 8 ? `<button class="smallbtn ghost rkall" data-act="learnall">${ui.learnAll ? "Voir moins" : `Voir tout (${all.length})`}</button>` : ""}`
    : `<p class="note">Joue un jeu : ce que tu apprends s'affichera ici.</p>`;
  return `<section class="learnsec" aria-label="Ce que tu as appris"><div class="kicker">Ce que tu as appris</div>${body}</section>`;
}
const petSwitch = v => `<div class="seg light petswitch" role="group" aria-label="Familier ou profil"><button data-act="gopet" aria-pressed="${v === "pet"}">Mon familier</button><button data-act="goprofile" aria-pressed="${v === "profile"}">Mon profil</button></div>`;
function vProfile() {
  const pet = store.profile.pet, S = SPECIES[pet.species], prog = progress(), nx = nextUnlock(prog), me = meP();
  return `
  <div class="rowtop">${backBtn()}<span class="kicker">Mon profil</span><span></span></div>
  ${petSwitch("profile")}
  <div class="avprev">${avatar(me, "xl")}<div class="grow"><b>${esc(store.profile.name)}</b><p class="note">${me.photo ? `Ta photo, avec ${esc(petName(pet))} en médaillon.` : `Ajoute ta photo : ${esc(petName(pet))} se posera en médaillon.`}</p><div class="btnline"><button class="smallbtn" data-act="rename">Changer de pseudo</button>${photoBtn(me.photo ? "Changer" : "Ajouter ma photo")}${me.photo ? `<button class="smallbtn ghost" data-act="photo-rm">Retirer</button>` : ""}</div></div></div>
  <div class="pills four">
    ${pill(I.compass(22), fmtNum(prog.gems), "", `${fmtNum(prog.gems)} boussoles gagnées`)}
    ${pill(I.fire(22), prog.streak, "", `Série de ${prog.streak} jours`)}
    ${pill(I.trophy(22), prog.wins, "", `${prog.wins} victoires`)}
    ${pill(`<span class="pl">partie${prog.games > 1 ? "s" : ""}</span>`, prog.games, "", `${prog.games} parties terminées`)}
  </div>
  ${trophyBlock()}
  <div class="homerow"><button class="hrow" data-act="trophees">${I.medal(24)}<span class="grow"><b>Succès</b></span><b class="num">${Object.keys(store.ach).length}<small>/${ACH.length}</small></b></button><button class="hrow" data-act="carnet">${I.book(24)}<span class="grow"><b>Carnet</b></span><b class="num">${prog.carnet}</b></button></div>
  <div class="homerow one"><button class="hrow" data-act="planches">${I.book(24)}<span class="grow"><b>Planches</b><small>Les Veilleurs du Méridien</small></span><span class="nchev" aria-hidden="true">›</span></button></div>
  ${vLearned()}
  ${nx ? `<div class="nextup"><span class="kicker">Prochain déblocage</span><b>${esc(nx.cat === "species" ? "Quelqu’un approche" : nx.cat === "stage" ? `Évolution en ${S.names[+nx.it.id - 1]}` : `${nx.it.label} · ${ITEMS[nx.cat].label.toLowerCase()}`)}</b><span class="note">${reqText(nx.it.need)} : encore ${fmtNum(nx.left)}.</span><div class="bar" aria-hidden="true"><i style="width:${Math.min(100, Math.round(100 * nx.have / nx.it.need.v))}%"></i></div></div>` : `<div class="nextup"><b>Tout est débloqué. Bravo !</b></div>`}
`;
}

function vSheet() {
  if (ui.sheet === "reveal") return vReveal();
  if (ui.sheet === "news") return vNewsSheet();
  if (ui.sheet === "histoire") return vHistoireSheet();
  if (ui.sheet === "planches") return vPlanchesSheet();
  if (ui.sheet === "scenes") return vScenesSheet();
  if (ui.sheet === "must") return vMustSheet();
  if (ui.sheet === "acct") return vAcctSheet();
  if (ui.sheet === "pushhelp") return vPushHelp();
  if (ui.sheet === "rxwho") return vRxWho();
  if (ui.sheet === "install") return vInstallSheet();
  if (ui.sheet === "cer") return vCeremony();
  if (ui.sheet === "hall") return vHall();
  if (ui.sheet === "points") return vPointsSheet();
  if (ui.sheet === "groups") return vGroupsSheet();
  if (ui.sheet === "detail") return vDetailSheet();
  if (ui.sheet === "recap") return vRecapSheet();
  if (ui.sheet === "ginfo") return vGroupInfo();
  if (ui.sheet === "rename") return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Changer de pseudo" data-stop>
    <div class="sheethead"><div><h3>Changer de pseudo</h3><div class="muted">Tes amis verront ce nouveau nom (2 à 16 caractères).</div></div></div>
    <form id="renameForm" class="plainform" novalidate><div class="field"><label for="newName">Pseudo</label><input id="newName" maxlength="16" autocomplete="nickname" value="${esc(store.profile.name)}"></div>${ui.renameMsg ? `<p class="err" role="alert">${esc(ui.renameMsg)}</p>` : ""}<div class="btnline"><button class="smallbtn" type="submit">Enregistrer</button><button class="smallbtn ghost" type="button" data-act="closesheet">Annuler</button></div></form>
  </div></div>`;
  const me = meP(), online = srvOn();
  return `<div class="scrim" data-act="closesheet"><div class="sheet settings" role="dialog" aria-label="Réglages" data-stop>
    <div class="sheethead">${avatar(me, "lg")}<div><h3>${esc(store.profile.name)}</h3><div class="muted">Réglages et compte</div></div></div>
    ${vEssentiel()}
    <div class="walletline">${I.compass(18)}<span>Tes boussoles :<b class="num">${fmtNum(wallet())}</b></span></div>
    ${pointsLink("btn ghost")}
    <div class="fold plus"><button type="button" class="foldhead" data-act="plustoggle" aria-expanded="${!!ui.plusOpen}" aria-controls="plusbody"><span>Plus de réglages</span><span class="fchev" aria-hidden="true">›</span></button><div id="plusbody" class="foldbody" ${ui.plusOpen ? "" : "hidden"}>
    <section class="sect">${reminderBlock()}</section>
    <section class="sect"><h4>Application</h4>${mobileSheetBlocks() || `<p class="note">Rien à régler pour l'instant.</p>`}</section>
    <section class="sect"><h4>Compte</h4>${accountSheetBlock()}</section>
    ${online ? "" : `<section class="sect"><h4>Code d'invitation</h4><div class="codebox"><code id="gcodeTxt">${esc(fmtCode(store.profile.code))}</code><button class="smallbtn" data-act="copy">${ui.toast === "copied" ? "Copié" : "Copier"}</button></div></section>`}
    <section class="sect"><h4>Aide</h4><button class="smallbtn" data-act="tuto">Revoir le tutoriel</button></section>
    <section class="sect"><h4>Zone sensible</h4><button class="linkbtn" data-act="askreset">Réinitialiser le prototype</button></section>
    </div></div>
    <button class="btn ghost" data-act="closesheet">Fermer</button>
    <p class="note center">Dictionnaire du petit bac enrichi grâce au Wiktionnaire (licence CC BY-SA).</p>
    <p class="note center">Drapeaux : Twemoji, © Twitter, Inc. et contributeurs (licence CC BY 4.0).</p>
  </div></div>`;
}

const tryList = r => { const l = r.tryScores || (r.plays && r.plays.length > 1 ? r.plays.map(p => p.score) : null); return l && l.length > 1 ? l : null; };
// détail d'un score (clic sur une ligne du classement) : points du jeu, rang et décompte des boussoles
function vDetailSheet() {
  const d = ui.detail || {}, k = d.k || today(), res = dayResults(k), r = res.played.find(x => String(x.id) === String(d.pid));
  if (!r) return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Détail" data-stop><p class="note">Ce score n'est plus disponible.</p><button class="btn ghost" data-act="closesheet">Fermer</button></div></div>`;
  const tot = (standings(k).list.find(x => String(x.id) === String(r.id)) || {}).total;
  const f = fmtOf(k), N = r.n || res.N, rk = gemRankPts(N, r.pos); // moitié des boussoles selon la place (en %), moitié selon le score
  const line = (ic, label, v) => `<li class="dline"><span class="dic" aria-hidden="true">${ic}</span><span>${label}</span><b class="num">${v}</b></li>`;
  return `<div class="scrim" data-act="closesheet"><div class="sheet detail" role="dialog" aria-label="Détail des points de ${esc(r.name)}" data-stop>
    <div class="dhead">${avatar(r, "lg")}<div><h3>${esc(r.name)}${r.me ? toi : ""}</h3><div class="muted">${esc(FORMATS[f].name)} · ${shortDate(k)}</div></div></div>
    <div class="dpills"><span class="dpill">${I.trophy(18)}Classement <b class="num">#${r.pos}</b></span><span class="dpill">${I.compass(18)}Boussoles <b class="num">${fmtNum(tot || 0)}</b></span></div>
    ${r.boost ? `<p class="boostnote on"><span aria-hidden="true">⚡</span> Boost ×1,5 activé : les scores ci-dessous en tiennent compte.</p>` : ""}
    <div class="dscore"><b class="num">${fmtNum(r.best)} pts</b><span>${r.tries > 1 ? `meilleur de ${r.tries} essais` : "1 essai"}</span></div>
    ${tryList(r) ? `<ul class="dtries" aria-label="Score de chaque essai">${tryList(r).map((s, i) => `<li class="${s === r.best ? "top" : ""}"><span>Essai ${i + 1}</span><b class="num">${fmtNum(s)} pts</b>${s === r.best ? `<i>meilleur</i>` : ""}</li>`).join("")}</ul>` : ""}
    ${res.N >= 2 ? `<ul class="dlines">
      ${line(I.trophy(16), `Ta place : ${r.pos}${r.pos === 1 ? "er" : "e"} sur ${N}`, "+" + rk)}
      ${line("✓", `Ton score : ${fmtNum(r.best)} pts`, "+" + Math.max(0, (r.base || 0) - rk))}
      ${r.mult === 2 ? line("☀", "Jeu du dimanche : boussoles ×2", "+" + (r.base || 0)) : ""}
      ${line("↗", `Jour ${dayInSeason(k)} (+${r.pct != null ? r.pct : dayBonusPct(k)} %)`, "+" + (r.bonus || 0))}
      <li class="dline total"><span class="dic" aria-hidden="true">${I.compass(18)}</span><span>Total</span><b class="num">+${r.gems}</b></li>
    </ul>` : `<p class="note">Il faut au moins 2 joueurs ce jour-là pour gagner des boussoles.</p>`}
    <p class="note">Plus la saison avance, plus les boussoles rapportent : les derniers jours comptent le plus.</p>
    ${pointsLink()}
    <button class="btn ghost" data-act="closesheet">Fermer</button>
  </div></div>`;
}

function vConfirm() {
  const c = ui.confirm;
  return `<div class="confirm"><div class="form" role="dialog" aria-label="${esc(c.title)}"><h3 class="display">${esc(c.title)}</h3><p class="muted">${esc(c.text)}</p><div class="btnrow"><button class="btn ghost" data-act="confirm-no">${esc(c.no)}</button><button class="btn danger" data-act="confirm-yes">${esc(c.yes)}</button></div></div></div>`;
}

/* ---------- photo de profil ---------- */
function readPhoto(file, done) {
  const rd = new FileReader();
  rd.onload = () => {
    const img = new Image();
    img.onload = () => {
      const S = 240, c = document.createElement("canvas"), s = Math.min(img.width, img.height);
      c.width = c.height = S;
      c.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, S, S);
      try { done(c.toDataURL("image/jpeg", .82)); } catch (e) { done(null); }
    };
    img.onerror = () => done(null);
    img.src = rd.result;
  };
  rd.onerror = () => done(null);
  rd.readAsDataURL(file);
}
document.addEventListener("change", e => {
  if (e.target.id !== "photoInput" || !e.target.files || !e.target.files[0]) return;
  captureDrafts();
  readPhoto(e.target.files[0], url => {
    if (!url) return;
    if (store.profile) { store.profile.photo = url; save(); srvPushPhoto(); } else ui.draftPhoto = url; // en ligne : la photo est envoyée au serveur pour que les amis la voient
    render();
  });
});

/* ---------- interactions générales ---------- */
document.addEventListener("click", e => {
  const stopper = e.target.closest("[data-stop]");
  const el = e.target.closest("[data-act]");
  if (!el) return;
  if (stopper && el.dataset.act === "closesheet" && el.classList.contains("scrim")) return;
  const a = el.dataset.act, v = el.dataset.v;
  switch (a) {
    case "onbtab": captureDrafts(); ui.onbTab = v; render(); break;
    case "pickpet": captureDrafts(); if (speciesOpen(v, store.profile ? progress() : null)) { ui.draftPet = v; render(); } break;
    case "onbstart": ui.onbStep = installWanted() && !ui.installSeen ? "install" : "pet"; if (ui.onbStep === "pet") eveilNeuf(); window.scrollTo(0, 0); render(); break;
    case "instnext": ui.installSeen = true; ui.onbStep = "pet"; eveilNeuf(); window.scrollTo(0, 0); render(); break;
    case "installpage": ui.sheet = "install"; render(); break;
    case "installlater": if (store.profile) { store.profile.installLater = addDays(today(), 7); save(); } render(); break;
    case "onbwelcome": ui.onbStep = "welcome"; render(); break;
    case "onbnext": if (rencDepart(ui.draftPet, "onbnext")) { render(); break; } ui.onbStep = "form"; render(); break;
    case "onbback": captureDrafts(); ui.onbStep = "pet"; render(); break;
    case "pickpet-ok": if (rencDepart(ui.draftPet, "pickpet-ok")) { render(); break; } choisirPet(); break;
    case "photo-rm": captureDrafts(); if (store.profile) { delete store.profile.photo; save(); srvPushPhoto(); } else ui.draftPhoto = null; render(); break;
    case "revskip": if (ui.reveal && !ui.reveal.skip) { ui.reveal.skip = true; render(); } break;
    case "revgo": ui.reveal = null; ui.sheet = false; render(); break;
    case "nv": nvVa(v); break;
    case "retro": retroVa(v); break;
    case "eveilcomp": eveilComp(v); break;
    case "eveilgo": eveilGo(); break;
    case "cinenext": if (cineOn(ui.evo)) cineNext(ui.evo); break;
    case "cineskip": if (cineOn(ui.evo)) cineSkip(ui.evo); break;
    case "cinechap": { const i = +v || 0; evoNext(); if (game) exitGame(); ui.prevView = "group"; ui.view = "pet"; openChap(i); window.scrollTo(0, 0); render(); break; }
    case "cinechro": ui.essaiCh = !ui.essaiCh; render(); break;
    case "cineplay": { const [sp, n] = v.split(":"); ui.evo = { ...evoState({ ...defaultPet(sp), stage: n, shiny: ui.essaiCh ? "shiny" : "normal" }, +n - 1, +n), demo: true }; render(); break; }
    case "rencplay": ui.rencVus = { ...ui.rencVus, [v]: 1 }; ui.evo = { ...evoState(defaultPet(v), 1, 1, "species"), demo: true }; render(); break;
    case "rencjouer": equipSpecies(v); save(); if (srvOn()) srvPushPet(); evoNext(); announce(`${petName(store.profile.pet)} joue avec toi.`); game ? renderGame() : render(); break; // le choix reste au joueur : l'expérience va au familier équipé
    case "rencpart": { if (!ui.evo) break; const n = ui.evo.suite; ui.draftPet = ui.evo.species; ui.evo = null; if (n === "pickpet-ok") choisirPet(); else if (n === "retro") { window.scrollTo(0, 0); render(); } else { ui.onbStep = "form"; window.scrollTo(0, 0); render(); } break; }
    case "cinereplay": if (evOn(ui.evo)) { const e = ui.evo; openEveil(e.neuf ? null : { species: e.species, stage: e.stage, shiny: e.shiny }); render(); break; } if (rencOn(ui.evo)) { if (ui.evo.revoir) { const sp = ui.evo.species; ui.evo = null; openRenc(sp, { revoir: true }); render(); break; } ui.evo = { ...evoState(defaultPet(ui.evo.species), 1, 1, "species"), demo: true }; render(); break; } if (ui.evo.kind === "shiny" || ui.evo.kind === "retour") { const { species, stage, shiny, bg, from, to, kind, parties } = ui.evo; ui.evo = { ...evoState({ species, stage, shiny, bg }, from, to, kind), parties, demo: true }; render(); break; } ui.evo = { ...evoState({ ...defaultPet(ui.evo.species), stage: String(ui.evo.to) }, ui.evo.from, ui.evo.to), demo: true }; render(); break;
    case "evoclose": evoNext(); game ? renderGame() : render(); break;
    case "evoskipall": sceneToutPasser(); evoNext(); game ? renderGame() : render(); break; // v125 : ferme toute la file d'animations d'un coup
    case "scene": sceneJoue(v); render(); break;
    case "scenes": ui.sheet = "scenes"; ui.scSp = store.profile.pet.species; render(); break;
    case "scfam": ui.scSp = ui.scSp === v ? null : v; render(); break;
    case "menu": ui.sheet = true; ui.toast = ""; render(); srvRefreshGroup(); pushStatus().then(() => { if (ui.sheet === true && !game) render(); }); break;
    case "pushon": pushEnable(); break;
    case "pushoff": pushDisable(); break;
    case "pushpref": { const [pk, pv] = String(v).split("|"); pushPref(pk, pv === "true"); break; }
    case "pushlater": if (store.profile) { store.profile.pushLater = addDays(today(), 7); save(); } render(); break;
    case "detail": { const [pid, dk] = String(v).split("|"); ui.detail = { pid, k: dk }; ui.sheet = "detail"; render(); break; }
    case "pseudoidea": { captureDrafts(); const A = ["Guerrier", "Capitaine", "Ninja", "Pirate", "Sorcier", "Explorateur", "Chevalier", "Dragon", "Renard", "Astronaute"], B = ["astral", "cosmique", "des étoiles", "électrique", "mystère", "turbo", "lunaire", "sauvage", "zen", "solaire"]; let s = ""; for (let i = 0; i < 20; i++) { s = A[Math.floor(Math.random() * A.length)] + " " + B[Math.floor(Math.random() * B.length)]; if (s.length <= 16) break; } ui.draftName = s.slice(0, 16); render(); break; }
    case "catchup": playCatchup(v); break;
    case "gopet": ui.sheet = false; go("pet"); break;
    case "goprofile": ui.sheet = false; go("profile"); break;
    case "ginfo": ui.sheet = "ginfo"; ui.toast = ""; render(); srvRefreshGroup(); break;
    case "gshare": inviteShare(); break;
    case "boostask": ui.confirm = { title: "Activer ton boost ?", text: `Une seule fois par saison dans ce groupe. Ton score de ce jeu dans « ${(SRV.group && SRV.group.name) || "ce groupe"} » comptera ×1,5 dans le classement. Impossible de l'annuler, et à faire avant ton premier essai.`, yes: "Activer le boost", no: "Plus tard", run: () => srvUseBoost() }; render(); break;
    case "recap": ui.sheet = "recap"; render(); break;
    case "news": openNews(); break;
    case "planches": ui.sheet = "planches"; render(); break;
    case "must": ui.sheet = "must"; render(); break;
    case "acct": ui.sheet = "acct"; render(); break;
    case "plustoggle": { const sh = document.querySelector(".sheet"), top = sh ? sh.scrollTop : 0; ui.plusOpen = !ui.plusOpen; render(); const sh2 = document.querySelector(".sheet"); if (sh2) sh2.scrollTop = top; break; }
    case "rankall": ui.rankAll = !ui.rankAll; render(); break;
    case "seasonall": ui.seasonAll = !ui.seasonAll; render(); break;
    case "rxwho": ui.rxEv = v; ui.sheet = "rxwho"; render(); break;
    case "cernext": if (ui.cer && ui.cer.step < (ui.cer.n || CER_STEPS.length) - 1) { ui.cer.step++; render(); } break;
    case "cerskip": if (ui.cer && ui.cer.pod > ui.cer.step) { ui.cer.step = ui.cer.pod; render(); } break; // v147
    case "cerprev": if (ui.cer && ui.cer.step > 0) { ui.cer.step--; render(); } break;
    case "cerclose": ui.cer = null; ui.sheet = false; render(); setTimeout(srvCheckCeremony, 400); break;
    case "ceropen": { const [cg, cs] = String(v).split("|"); cerOpen(cg, cs); break; }
    case "cershare": cerShare(); break;
    case "cerplay": ui.cer = null; ui.sheet = false; ui.view = "group"; ui.tab = "today"; window.scrollTo(0, 0); srvSwitchGroup(v || SRV.gid); break; // v146 : fin de la cérémonie → jeu du jour
    case "hall": ui.sheet = "hall"; ui.hallMsg = ""; render(); if (SRV.gid) srvLoadHall(SRV.gid); break;
    case "recapclose": if (store.profile) { store.profile.recapSeen = weekKeyOf(today()); save(); } render(); break;
    case "remindics": { const el2 = document.getElementById("remindTime"); remindICS(el2 ? el2.value : "08:00"); ui.remindMsg = "Fichier envoyé : ouvre-le pour l'ajouter à ton calendrier (sur iPhone, touche « Ajouter »)."; render(); break; }
    case "rename": ui.sheet = "rename"; ui.renameMsg = ""; render(); break;
    case "hub": ui.sheet = false; go("hub"); srvLoadHub(); break;
    case "nav": navTo(v); break;
    case "gchip": if (v !== SRV.gid) { ui.homeMsg = ""; ui.stickers = false; ui.rankAll = false; ui.seasonAll = false; ui.chartSel = null; ui.raceDay = null; announce("Groupe affiché : " + ((SRV.groups || []).find(g => g.id === v) || {}).name); srvSwitchGroup(v); } break;
    case "seg": ui.seg = v === "scores" ? "scores" : "chat"; ui.stickers = false; render(); break;
    case "rsub": ui.rsub = v; render(); break;
    case "rday": { const k = today(), S = seasonOf(k), d = rdayOf(); ui.rday = v === "today" ? k : addDays(d, +v); if (ui.rday < S.start) ui.rday = S.start; if (ui.rday > k) ui.rday = k; ui.rankAll = false; render(); announce(ui.rday === k ? "Aujourd'hui" : longDate(ui.rday)); break; } // pilote navigation
    case "peekday": ui.tab = "scores"; ui.rsub = "day"; ui.rday = today(); window.scrollTo(0, 0); render(); break;
    case "gopen": ui.view = "group"; ui.tab = "today"; window.scrollTo(0, 0); srvSwitchGroup(v); break;
    case "hubnew": case "hubjoin": ui.sheet = "groups"; ui.gadd = { mode: a === "hubnew" ? "create" : "join", msg: "" }; render(); break;
    case "groups": ui.sheet = "groups"; ui.gadd = null; render(); srvLoadGroups().then(() => { if (ui.sheet === "groups" && !game) render(); }); break;
    case "gswitch": srvSwitchGroup(v); break;
    case "gaddmode": ui.gadd = { mode: v, msg: "" }; render(); break;
    case "gaddno": ui.gadd = null; render(); break;
    case "gleave": { const gr = SRV.groups.find(x => x.id === v); if (!gr) break; ui.confirm = { title: `Quitter « ${gr.name} » ?`, text: "Tes scores dans ce groupe ne compteront plus pour lui. Tu pourras le rejoindre avec son code.", yes: "Quitter", no: "Annuler", run: () => srvLeaveGroup(gr.id) }; render(); break; }
    case "goonline": ui.sheet = false; go("online"); break;
    case "emailskip": go("welcome"); break;
    case "stkopen": ui.stickers = !(ui.stickers && ui.stkMode !== "gif"); ui.stkMode = "stk"; render(); break;
    case "gifopen": ui.stickers = !(ui.stickers && ui.stkMode === "gif"); ui.stkMode = "gif"; render(); break;
    case "chartall": ui.chartAll = !ui.chartAll; ui.chartSel = null; render(); break;
    case "chartmode": ui.chartMode = v === "lines" ? "lines" : "race"; try { localStorage.setItem("meridien.chartmode", ui.chartMode); } catch (e) {} render(); break;
    case "chartpick": { const sl = standings(today()).list, cur = sl.filter(r => chartOn(r, sl)).map(r => r.id); ui.chartSel = cur.includes(v) ? cur.filter(x => x !== v) : [...cur, v]; render(); break; }
    case "raceday": { const nd = RACE_ST ? RACE_ST.days.length : 0, cur = ui.raceDay === undefined || ui.raceDay === null ? nd : ui.raceDay; raceStop(); ui.raceDay = Math.max(0, Math.min(nd, cur + (+v || 0))); raceDraw(); break; }
    case "raceplay": racePlay(); break;
    case "learnall": ui.learnAll = !ui.learnAll; render(); break;
    case "stkclose": ui.stickers = false; render(); break;
    case "gifq": { GIF.q = v; const gi = document.getElementById("gifq"); if (gi) gi.value = v; document.querySelectorAll(".gifidea").forEach(b => b.classList.toggle("on", b.dataset.v === v)); gifFetch(v); break; }
    case "stkcat": ui.stkCat = v; render(); break;
    case "gifsend": sendGif(v); break;
    case "stksend": sendSticker(v); break;
    case "recover": ui.sheet = false; ui.rec = { step: 0, email: "", msg: "" }; go("recover"); break;
    case "recoverback": ui.rec = null; ui.view = store.profile ? "group" : "onboard"; go(ui.view); break;
    case "recoveragain": ui.rec = { step: 0, email: (ui.rec && ui.rec.email) || "", msg: "" }; render(); break;
    case "acctagain": ui.acct = { step: 0, email: (ui.acct && ui.acct.email) || "", msg: "" }; render(); break;
    case "closesheet": ui.sheet = false; render(); break;
    case "points": ui.sheet = "points"; render(); break;
    case "history": ui.sheet = false; if (!["history", "day"].includes(ui.view)) ui.histFrom = ui.view; go("history"); if (srvOn()) srvLoadHistory(); break;
    case "hmode": ui.hmode = v; render(); break;
    case "season": ui.sheet = false; ui.tab = "scores"; ui.rsub = "season"; go("group"); break;
    case "pet": ui.sheet = false; go("pet"); break;
    case "pettab": ui.petTab = v; render(); break;
    case "carnet": ui.sheet = false; go("carnet"); break;
    case "trophees": ui.sheet = false; go("trophees"); break;
    case "reactopen": ui.reactOpen = ui.reactOpen === v ? null : v; render(); break;
    case "msgreport": srvAskMod("report", v); break;
    case "msgblock": srvAskMod("block", v); break;
    case "msgdel": srvAskMod("del", v); break;
    case "unblock": srvUnblock(v); break;
    case "react": { if (srvOn()) { const [rid, remo] = v.split("|"); srvReact(rid, remo); break; } const [id, emo] = v.split("|"), k = today(), m = store.react[k] = store.react[k] || {}; m[id] = m[id] === emo ? undefined : emo; if (!m[id]) delete m[id]; ui.reactOpen = null; save(); render(); break; }
    case "equip": {
      const [c, id] = v.split("|"), P = store.profile;
      if (c === "species" && rencAttend(id)) { openRenc(id); render(); break; } // il l’attend : la rencontre d’abord
      if (c === "species") equipSpecies(id); else P.pet[c] = id;
      save(); if (srvOn()) srvPushPet(); render(); break;
    }
    case "petmove": if (nvOn()) break; { // l'expérience a été rattachée au mauvais familier : on la déplace sur celui qui est équipé
      const P = store.profile, from = (P.petBook || {})[v], to = petXPOf(P.pet.species); if (!from) break;
      to.games = from.games || 0; to.days = (from.days || []).slice();
      Object.assign(P.pet, { stage: from.stage || "1", shiny: from.shiny || "normal", bg: from.bg || "type" });
      to.sc = [...new Set([...(to.sc || []), ...(from.sc || [])])]; from.sc = (from.sc || []).filter(x => x === "c"); // scènes déjà vues ; ses couleurs lui restent
      Object.assign(from, { games: 0, days: [], stage: "1", shiny: "normal", bg: "type" });
      for (const l of [P.kept, P.seen]) (l || []).filter(x => x.endsWith("@" + v)).forEach(x => { const y = x.replace("@" + v, "@" + P.pet.species); if (!l.includes(y)) l.push(y); }); // les stades gardés suivent
      P.kept = (P.kept || []).filter(x => !x.startsWith("stage:") || !x.endsWith("@" + v)); P.seen = (P.seen || []).filter(x => !x.startsWith("stage:") || !x.endsWith("@" + v));
      P.seen = [...new Set([...(P.seen || []), ...unlockedIds(progress()).filter(x => x.includes("@"))])];
      save(); if (srvOn()) srvPushPet(); announce("Expérience déplacée."); render(); break;
    }
    case "caresse": caresse(); break;
    case "chap": openChap(Math.max(0, +v || 0)); render(); break;
    case "memo": memoStart(); break;
    case "memorep": memoAnswer(+v); break;
    case "memonext": ui.memoShow = false; window.scrollTo(0, 0); render(); break;
    case "perso": ui.perso = !ui.perso; render(); break;
    case "back": { const sub = ["pet", "profile", "carnet", "trophees"];
      if (ui.view === "memo") { ui.memoShow = false; if (ui.memoFrom === "group") go("group"); else go("pet"); }
      else if (sub.includes(ui.view)) go(ui.prevView && ui.prevView !== ui.view && !sub.includes(ui.prevView) ? ui.prevView : "me");
      else go(ui.view === "history" && ["me", "hub"].includes(ui.histFrom) ? ui.histFrom : "group");
      break; }
    case "day": go("day", { dayKey: v }); break;
    case "histsel": ui.histSel = v; render(); break;
    case "rc": ui.rc = Math.max(0, Math.min(rcDemoSlides().length - 1, (ui.rc || 0) + (+v))); render(); break;
    case "hgrp": ui.hgrp = v; ui.histSel = null; render(); break;
    case "hapticpref": store.prefs = Object.assign({ time: 1 }, store.prefs, { haptics: v === "true" }); save(); render(); buzz(30); break;
    case "install": installNow(); break;
    case "tutostart": case "tuto": startTuto(); break;
    case "tutoskip": tutoDone(); ui.tab = "today"; go("group"); break;
    case "tutoseen": { const t = store.profile.tuto; if (t) { t.seen = t.seen || {}; t.seen[v] = true; if (v === "carnet") t.seen.trophees = true; save(); } render(); break; }
    case "play": playToday(); break;
    case "copy": copyCode(); break;
    case "askreset": ui.sheet = false; ui.confirm = { title: "Réinitialiser ?", text: store.profile && store.profile.srv ? "Ton compte en ligne, ta place dans le groupe, ton familier et tes scores seront supprimés, ici et sur le serveur. Cette action est définitive." : "Ton pseudo, ta photo, ton groupe, ton familier, tes scores et tes messages seront effacés de cet appareil.", yes: "Effacer", no: "Annuler", run: () => { srvResetAccount(); store = emptyStore(); save(); ui.view = "onboard"; ui.onbStep = "pet"; ui.draftPet = "renard"; ui.draftName = ""; ui.draftPhoto = null; } }; render(); break;
    case "confirm-no": ui.confirm = null; game ? renderGame() : render(); break;
    case "confirm-yes": { const run = ui.confirm.run; ui.confirm = null; run(); game ? renderGame() : render(); break; }
  }
});
