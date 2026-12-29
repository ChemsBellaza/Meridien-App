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
  if (!navReady() || ui.nvPick || (ui.retro && ui.retro.etape !== "scene") || !["group", "me", "hub", "pet", "profile", "carnet", "trophees", "memo"].includes(ui.view)) return "";
  const cur = ui.view === "group" ? ui.tab : ui.view === "hub" ? "hub" : "me", unread = cur !== "today" && chatUnread(); // point jaune : messages non lus du groupe affiché
  const tab = (id, ic, label) => `<button class="tab ${cur === id ? "on" : ""}" data-act="nav" data-v="${id}" ${cur === id ? 'aria-current="page"' : ""}><span class="tic">${ic}${id === "today" && unread ? `<i class="tdot"></i>` : ""}</span><span>${label}</span>${id === "today" && unread ? `<span class="sr">, nouveaux messages</span>` : ""}</button>`;
  return `<nav class="tabbar ${srvOn() ? "" : "three"}" aria-label="Navigation principale">${srvOn() ? tab("hub", navIco("hub"), "Accueil") : ""}${tab("today", navIco("today"), "Aujourd'hui")}${tab("scores", navIco("scores"), "Classement")}${tab("me", `<span class="tabpet">${petSVG(store.profile.pet, { head: true, plain: true })}</span>`, "Moi")}</nav>`;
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

/* ---------- PILOTE navigation : en-tête de groupe unique (le nom du groupe est le titre, les autres groupes à côté) ---------- */
function vGroupHead(screen, sub) {
  const on = srvOn(), groups = SRV.groups && SRV.groups.length ? SRV.groups : null;
  const cur = groups ? (groups.find(g => g.id === SRV.gid) || groups[0]) : { id: "local", name: store.profile.group || "Mon groupe" };
  const pl = players(), faces = pl.slice(0, 4).map(p => avatar(p, "sm")).join("") + (pl.length > 4 ? `<span class="ghmore num">+${pl.length - 4}</span>` : "");
  const others = groups ? groups.filter(g => g.id !== cur.id) : [];
  const tabs = others.map(g => `<button class="ghtab" data-act="gchip" data-v="${esc(g.id)}" aria-label="Afficher le groupe ${esc(g.name)}${groupToPlay(g) ? ", à jouer" : ""}">${esc(g.name)}${groupToPlay(g) ? `<i class="gdot" aria-hidden="true"></i>` : ""}</button>`).join("");
  const facesEl = on && SRV.group ? `<button class="ghfaces" data-act="ginfo" aria-label="Membres et invitation du groupe ${esc(cur.name)}, ${pl.length} joueurs">${faces}</button>` : `<span class="ghfaces" aria-hidden="true">${faces}</span>`;
  return `<header class="ghead"><div class="ghline" role="group" aria-label="Groupe affiché"><h1 class="ghname">${esc(cur.name)}</h1>${tabs}</div>
    <div class="ghsub"><small>${screen}${sub ? ` · ${sub}` : ""}</small>${facesEl}</div></header>`;
}
// glisser sur le classement du jour : jour précédent / suivant (en plus des boutons ‹ ›)
(() => { let x0 = null, y0 = 0;
  document.addEventListener("touchstart", e => { const z = e.target.closest && e.target.closest("[data-swipe=rday]"); x0 = z ? e.touches[0].clientX : null; y0 = z ? e.touches[0].clientY : 0; }, { passive: true });
  document.addEventListener("touchend", e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { const b = document.querySelector(`[data-act=rday][data-v="${dx > 0 ? -1 : 1}"]`); if (b && !b.disabled) b.click(); } }, { passive: true });
})();
/* ---------- Aujourd'hui : la page du groupe est dans pO_groupe.js ---------- */
const chatShown = () => ui.view === "group" && ui.tab === "today" && ui.seg !== "scores";

/* ---------- Classement : la saison ou le jour ---------- */
function vRankTab() {
  const k = today(), season = ui.rsub !== "day", S = seasonOf(k);
  return `${vGroupHead("Classement", season ? `saison ${S.n}` : "jour par jour")}
  <div class="seg light" role="group" aria-label="Période du classement"><button data-act="rsub" data-v="season" aria-pressed="${season}">Saison</button><button data-act="rsub" data-v="day" aria-pressed="${!season}">Jour</button></div>
  ${season ? vSeasonBody() : vDayRank()}
  ${srvOn() && SRV.group ? `<div class="melist">${meRow(`<span aria-hidden="true">🏆</span>`, "Palmarès du groupe", "hall")}</div>` : ""}`;
}
// pilote : le classement d'un jour, avec ‹ date › pour remonter la saison (remplace « Jeux précédents » pour le groupe)
function rdayOf() { const k = today(), S = seasonOf(k); return ui.rday && ui.rday >= S.start && ui.rday <= k ? ui.rday : k; }
function vDayRank() {
  const k = today(), S = seasonOf(k), d = rdayOf(), f = fmtOf(d), F = FORMATS[f], first = d <= S.start, last = d >= k;
  const hidden = d === k && !myToday().used; // le jeu du jour reste une surprise tant que tu n'as pas joué
  const lab = d === k ? "Aujourd'hui" : d === addDays(k, -1) ? "Hier" : longDate(d);
  return `<div class="dnav" role="group" aria-label="Choisir le jour"><button class="dnb" data-act="rday" data-v="-1" ${first ? "disabled" : ""} aria-label="Jour précédent">‹</button>
    <span class="dnl" aria-live="polite"><b>${lab}</b><small>${d === k || d === addDays(k, -1) ? longDate(d) + " · " : ""}jeu n°${issueNo(d)}</small></span>
    <button class="dnb" data-act="rday" data-v="1" ${last ? "disabled" : ""} aria-label="Jour suivant">›</button></div>
  ${!last ? `<button class="linkbtn plainlink dntoday" data-act="rday" data-v="today">Revenir à aujourd'hui</button>` : ""}
  <div class="dgame">${hidden ? `<span class="dgart mystery">${artMystery(revKey())}</span><span><b>Jeu surprise</b><small>Joue pour le découvrir</small></span>` : `<span class="dgart">${art(f, d)}</span><span><b>${esc(F.name)}</b><small>${manchesAffichees(d, f).map(m => esc(m.name || m.label || "")).filter(Boolean).join(" · ")}</small></span>`}</div>
  <div class="dswipe" data-swipe="rday">${vRanking(d, null, { pod: 1 })}</div>${pointsLink()}`;
}

// l'écran du groupe affiché : selon l'onglet
function vGroup() {
  // en ligne, tant que le groupe n'est pas chargé, on n'affiche aucun jeu : il dépend du groupe
  if (srvOn() && !SRV.group) return `${vNavHead("Aujourd'hui", "")}${onlineNotice()}<p class="note center">Chargement de ton groupe… Il faut une connexion.</p>`;
  return ui.tab === "scores" ? vRankTab() : vToday();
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
  <button class="mepet" data-act="gopet" style="--c:${TYPES[S.type].color}" aria-label="Mon familier. ${esc(petDesc(pet))}">${petAv(pet, "xl", petName(pet))}<span class="grow"><small>Mon familier</small><b>${esc(petName(pet))}</b><small>Stade ${stageOf(pet)} sur 3 ${chapNew(pet) >= 0 ? "</small><small class=\"newtag\">Nouveau chapitre" : " · sa fiche et son histoire"}</small></span><span class="nchev" aria-hidden="true">›</span></button>
  ${nvCarte("moi")}${nvVoyage()}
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
function navTo(v) {
  ui.sheet = false; gpNeuf();
  if (v === "me") go("me");
  else if (v === "hub") { go("hub"); srvLoadHub(); }
  else { ui.tab = v; go("group"); }
  if (srvOn()) srvSync();
}
