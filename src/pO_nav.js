/* =================== NAVIGATION (v95) : Aujourd'hui · Classement · Discussion · Moi ===================
   v99 : en ligne, un 5e onglet en tête, « Accueil » : l'écran des groupes à cartes (vHub, pS_server.js).
   Une seule barre en bas, partout sauf pendant une partie et dans les pages plein écran (historique).
   Les trois premiers onglets sont l'écran « group » du groupe affiché (ui.tab = "today" | "scores" | "chat") : le groupe choisi
   en haut reste le même d'un onglet à l'autre. « Moi » (ui.view = "me") réunit familier, profil, historique, groupes et réglages.
   Uniquement des fonctions déclarées (chargé avant p5_ui). */
const navReady = () => !!(store.profile && store.profile.pet && tutoState().done);
function navIco(id) {
  const paths = {
    hub: `<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-5h4v5"/>`,
    today: `<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>`,
    scores: `<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4.5c0 3 1.5 4.5 3.9 4.8M16 6h3.5c0 3-1.5 4.5-3.9 4.8"/><path d="M12 13v4M8 20h8M9.5 20l.5-3h4l.5 3"/>`,
    people: `<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.4-3.2 2.6-5 5.5-5s5.1 1.8 5.5 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16.5 14.2c2.4-.2 4 1.3 4.4 4.2"/>`,
    chat: `<path d="M20 12a7.5 7.5 0 0 1-10.9 6.7L4 20l1.4-4.6A7.5 7.5 0 1 1 20 12z"/>`
  };
  return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[id]}</svg>`;
}

/* ---------- messages non lus du groupe affiché ---------- */
function chatLatest() {
  const uid = srvOn() ? myUid() : "";
  return srvOn() ? (SRV.msgs || []).reduce((m, x) => (x.user_id !== uid && !(SRV.blocks && SRV.blocks.has(x.user_id)) && String(x.created_at) > m ? String(x.created_at) : m), "") : "";
}
function chatUnread() {
  if (!srvOn() || !SRV.gid) return false;
  const last = chatLatest(); return !!last && last > ((store.profile.chatSeen || {})[SRV.gid] || "");
}
function chatMarkSeen() {
  const last = chatLatest(); if (!last || !SRV.gid || last <= ((store.profile.chatSeen || {})[SRV.gid] || "")) return;
  store.profile.chatSeen = { ...(store.profile.chatSeen || {}), [SRV.gid]: last }; save();
}

function vTabbar() {
  if (!navReady() || !["group", "me", "hub", "pet", "profile", "carnet", "trophees"].includes(ui.view)) return "";
  const cur = ui.view === "group" ? ui.tab : ui.view === "hub" ? "hub" : "me", unread = cur !== "chat" && chatUnread();
  const tab = (id, ic, label) => `<button class="tab ${cur === id ? "on" : ""}" data-act="nav" data-v="${id}" ${cur === id ? 'aria-current="page"' : ""}><span class="tic">${ic}${id === "chat" && unread ? `<i class="tdot"></i>` : ""}</span><span>${label}</span>${id === "chat" && unread ? `<span class="sr">, nouveaux messages</span>` : ""}</button>`;
  return `<nav class="tabbar ${srvOn() ? "five" : ""}" aria-label="Navigation principale">${srvOn() ? tab("hub", navIco("hub"), "Accueil") : ""}${tab("today", navIco("today"), "Aujourd'hui")}${tab("scores", navIco("scores"), "Classement")}${tab("chat", navIco("chat"), "Discussion")}${tab("me", `<span class="tabpet">${petSVG(store.profile.pet, { head: true, plain: true })}</span>`, "Moi")}</nav>`;
}

/* ---------- en-tête commun et choix du groupe ---------- */
function vNavHead(title, sub) {
  return `<header class="navhead">${logoMark(38)}<span class="nhtx"><h1>${title}</h1>${sub ? `<small>${sub}</small>` : ""}</span>${ui.view === "group" && srvOn() && SRV.group ? `<button class="nhbtn" data-act="ginfo" aria-label="Membres et invitation du groupe">${navIco("people")}</button>` : ""}</header>`;
}
function groupToPlay(g) { // point « à jouer » sur le nom d'un groupe
  if (g.id === SRV.gid) return !myToday().used;
  const r = SRV.hub && SRV.hub.rows[g.id]; return !!r && !r.played_today;
}
function vGroupBar() {
  if (!srvOn()) return `<div class="gname"><b>${esc(store.profile.group)}</b></div>`;
  const groups = SRV.groups || [];
  if (groups.length < 2) return SRV.group ? `<div class="gname"><b>${esc(SRV.group.name)}</b></div>` : "";
  return `<div class="chips gbar" role="group" aria-label="Groupe affiché">${groups.map(g => { const on = g.id === SRV.gid, due = groupToPlay(g);
    return `<button data-act="gchip" data-v="${esc(g.id)}" aria-pressed="${on}">${esc(g.name)}${due ? `<i class="gdot" aria-hidden="true"></i><span class="sr">, à jouer</span>` : ""}</button>`; }).join("")}</div>`;
}

/* ---------- Aujourd'hui ---------- */
function vPlayedToday(k) {
  const res = dayResults(k);
  if (!res.played.length) return `<button class="whoplayed" data-act="nav" data-v="chat"><span class="kicker">Aujourd'hui dans le groupe</span><span class="note">Personne n'a encore joué.</span></button>`;
  const row = r => `<span class="wrow"><b class="num">${r.pos}</b>${avatar(r, "sm")}<span class="nm">${esc(r.name)}${r.me ? toi : ""}</span><b class="num">${fmtNum(r.best)} pts</b></span>`;
  const top = res.played.slice(0, 3), mine = res.played.find(r => r.me);
  if (mine && !top.includes(mine)) top.push(mine);
  const w = res.waiting.length;
  return `<button class="whoplayed" data-act="dayrank" aria-label="Voir le classement du jour"><span class="kicker">Ils ont joué</span>${top.map(row).join("")}<span class="note">${w ? `${w} joueur${w > 1 ? "s n'ont" : " n'a"} pas encore joué.` : "Tout le groupe a joué."} Voir le classement ›</span></button>`;
}
function vToday() {
  const k = today(), fmt = fmtOf(k), F = FORMATS[fmt], mans = manchesOf(k, fmt);
  const st = standings(k), me = st.list.find(r => r.me), mt = myToday(), left = triesOf(k) - mt.used, pet = store.profile.pet;
  let btn;
  if (ui.busyPlay) btn = `<button class="btn" disabled><span class="stack">Connexion…<small>Vérification de ton jeu du jour</small></span></button>`;
  else if (left === triesOf(k)) btn = `<button class="btn ${firstRun() ? "pulse" : ""}" data-act="play"><span class="stack">Jouer<small>${triesOf(k) > 1 ? triesOf(k) + " essais · le meilleur compte" : "1 seul essai · jeu spécial du dimanche"}</small></span></button>`;
  else if (left > 0) btn = `<button class="btn" data-act="play"><span class="stack">Rejouer<small>Dernier essai · nouvelles questions · meilleur : ${fmtNum(mt.best)} pts</small></span></button>`;
  else btn = `<button class="btn" disabled><span class="stack">Jeu terminé<small>Ton meilleur score : ${fmtNum(mt.best)} pts</small></span></button>`;
  const hello = mt.used ? (left > 0 ? petLine(pet.species, "mid", k) : petLine(pet.species, mt.best >= 400 ? "good" : "mid", k + "d")) : petLine(pet.species, "hello", k);
  const notice = groupNotice(), news = notice.includes('data-act="news"') ? "" : vNewsCard();
  return `${vNavHead("Aujourd'hui", `Jeu n°${issueNo(k)} · ${longDate(k)}`)}
  ${vGroupBar()}
  ${firstRun() && left === triesOf(k) ? coach("Voici ton jeu du jour. Touche « Jouer » 👇") : ""}
  <section class="today" aria-label="Jeu du jour">
    ${left > 0 && !ui.busyPlay ? `<button class="cover coverbtn" data-act="play" aria-label="Jouer au jeu du jour : ${esc(F.name)}">${art(fmt, k)}${labels(`Jeu du jour · 3 manches`, F.name)}</button>` : `<div class="cover">${art(fmt, k)}${labels(`Jeu du jour · 3 manches`, F.name)}</div>`}
    <div class="tbody">
      ${btn}
      ${vBoost()}
      ${ui.homeMsg ? `<p class="err" role="alert">${esc(ui.homeMsg)}</p>` : ""}
      <p class="sub">${fr(F.sub)}</p>
      <div class="rounds">${mans.map((m, i) => roundChip(m, i)).join("")}</div>
      <div class="countdown">Prochain jeu dans <b id="cd" class="num">--:--:--</b>${srvOn() ? ` <small>(à ${String(Math.floor(CONFIG.dayStartMin / 60)).padStart(2, "0")} h ${String(CONFIG.dayStartMin % 60).padStart(2, "0")}, heure de Barcelone)</small>` : ""}</div>
    </div>
  </section>
  ${vCatchup()}
  ${notice}
  <div class="pills">
    ${pill(I.compass(26), fmtNum(me.total), "season", `${fmtNum(me.total)} boussoles`)}
    ${pill(I.trophy(26), "#" + me.rank, "season", `Classement de saison : rang ${me.rank} sur ${st.list.length}`, "Classement")}
  </div>
  ${vPlayedToday(k)}
  ${streakStrip()}
  <button class="petline" data-act="pet" aria-label="Mon familier. ${esc(petDesc(pet))}">${petAv(pet, "md", petName(pet))}<span><b>${esc(petName(pet))}</b> ${fr(hello)}</span></button>
  ${vMust()}${news}`;
}

/* ---------- Classement : la saison ou le jour ---------- */
function vRankTab() {
  const k = today(), season = ui.rsub !== "day";
  return `${vNavHead("Classement", season ? `Saison ${seasonOf(k).n}` : longDate(k))}
  ${vGroupBar()}
  <div class="seg light" role="group" aria-label="Période du classement"><button data-act="rsub" data-v="season" aria-pressed="${season}">Saison</button><button data-act="rsub" data-v="day" aria-pressed="${!season}">Aujourd'hui</button></div>
  ${season ? vSeasonBody() : `${vRanking(k)}${pointsLink()}`}
  <div class="melist">
    ${meRow(I.history, "Jeux précédents", "history")}
    ${srvOn() && SRV.group ? meRow(`<span aria-hidden="true">🏆</span>`, "Palmarès du groupe", "hall") : ""}
  </div>`;
}

/* ---------- Discussion ---------- */
function vChatTab() {
  const k = today();
  chatMarkSeen();
  return `${vNavHead("Discussion", "Les messages et les scores du jour")}
  ${vGroupBar()}
  ${vFeed(k)}
  <div class="composer">${ui.chatMsg ? `<p class="chatmsg" id="chatmsg" role="status">${esc(ui.chatMsg)}</p>` : ""}${ui.stickers ? stickerPanel() : ""}<form id="msgForm"><button type="button" class="stkopen" data-act="stkopen" aria-label="Autocollants" aria-expanded="${!!ui.stickers && ui.stkMode !== "gif"}">😀</button>${gifOn() ? `<button type="button" class="stkopen gifopen" data-act="gifopen" aria-label="GIF" aria-expanded="${!!ui.stickers && ui.stkMode === "gif"}">GIF</button>` : ""}<input id="msg" maxlength="200" placeholder="Écrire un message…" autocomplete="off" aria-label="Message au groupe"><button type="submit" class="sendbtn" aria-label="Envoyer"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button></form></div>`;
}

// l'écran du groupe affiché : selon l'onglet
function vGroup() {
  // en ligne, tant que le groupe n'est pas chargé, on n'affiche aucun jeu : il dépend du groupe
  if (srvOn() && !SRV.group) return `${vNavHead("Aujourd'hui", "")}${onlineNotice()}<p class="note center">Chargement de ton groupe… Il faut une connexion.</p>`;
  return ui.tab === "chat" ? vChatTab() : ui.tab === "scores" ? vRankTab() : vToday();
}

/* ---------- Moi ---------- */
function meRow(icon, label, act, extra = "") {
  return `<button class="hrow merow" data-act="${act}"><span class="mic" aria-hidden="true">${icon}</span><span class="grow"><b>${label}</b></span>${extra}<span class="nchev" aria-hidden="true">›</span></button>`;
}
function vMe() {
  const pet = store.profile.pet, S = SPECIES[pet.species], me = meP(), prog = progress(), online = srvOn();
  const people = navIco("people");
  const emo = e => `<span class="emo">${e}</span>`;
  return `${vNavHead("Moi", esc(store.profile.name))}
  ${onlineNotice()}
  <button class="mepet" data-act="gopet" style="--c:${TYPES[S.type].color}" aria-label="Mon familier. ${esc(petDesc(pet))}">${petAv(pet, "xl", petName(pet))}<span class="grow"><small>Mon familier</small><b>${esc(petName(pet))}</b><small>Stade ${stageOf(pet)} sur 3 · sa fiche et son histoire</small></span><span class="nchev" aria-hidden="true">›</span></button>
  <section class="melist" aria-label="Mon parcours">
    ${meRow(avatar(me, "sm"), "Mon profil", "goprofile", `<b class="num">${fmtNum(prog.gems)} ${I.compass(14)}</b>`)}
    ${meRow(I.history, "Mes jeux joués", "history")}
    ${meRow(I.medal(24), "Succès", "trophees", `<b class="num">${Object.keys(store.ach).length}<small>/${ACH.length}</small></b>`)}
    ${meRow(I.book(24), "Carnet", "carnet", `<b class="num">${prog.carnet}</b>`)}
    ${meRow(emo("🗓️"), "Récap de la semaine", "recap")}
  </section>
  <section class="melist" aria-label="Groupes et réglages">
    ${online ? meRow(people, "Mes groupes", "groups") : ""}
    ${online && SRV.group ? meRow(emo("✉️"), "Membres et invitation", "ginfo") : ""}
    ${meRow(emo("⚙️"), "Réglages et compte", "menu")}
    ${meRow(emo("🧭"), "Comment sont comptés les points ?", "points")}
  </section>
  ${vMust()}${vNewsCard()}`;
}

/* ---------- changement d'onglet ---------- */
function chatToEnd() { if (ui.view === "group" && ui.tab === "chat" && !game && !ui.sheet) window.scrollTo(0, document.body.scrollHeight); }
function navTo(v) {
  ui.sheet = false; ui.stickers = false;
  if (v === "me") go("me");
  else if (v === "hub") { go("hub"); srvLoadHub(); }
  else { ui.tab = v; go("group"); }
  if (v === "chat") chatToEnd();
  if (srvOn()) Promise.resolve(srvSync()).then(() => { if (v === "chat" && document.activeElement?.id !== "msg") chatToEnd(); });
}
