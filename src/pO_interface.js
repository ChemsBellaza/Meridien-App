/* =================== L'INTERFACE COMMUNE (v174) : fenêtres, en-tête de groupe, réglages, historique, palmarès ===================
   Une seule règle de navigation : la flèche (ou le retour du téléphone, ou Échap) remonte d'UN pas ; la croix ferme tout ; il n'y a plus de gros bouton « Fermer ».
   Aucune donnée ni règle ici : dayResults(), standings(), SRV.hist, SRV.hall et SRV.boost sont lus tels quels. Uniquement des fonctions déclarées (chargé avant p5_ui). */

/* ---------- les fenêtres : une pile. Ouvrir une fenêtre depuis une autre garde la première dessous ---------- */
const SHP = { pile: [], cur: false, y: 0 };
function shSuivi() { // au début de chaque affichage : la fenêtre a-t-elle changé ?
  const e = $app.querySelector(".sheet"), y = e ? e.scrollTop : 0, n = ui.sheet;
  if (!n) { SHP.pile = []; SHP.cur = false; SHP.y = 0; return; }
  if (n === SHP.cur) SHP.y = y; // simple réaffichage : on garde sa place
  else if (SHP.cur) { const i = SHP.pile.findIndex(x => x.s === n); if (i >= 0) { SHP.y = SHP.pile[i].y; SHP.pile.length = i; } else { SHP.pile.push({ s: SHP.cur, y }); SHP.y = 0; } }
  else SHP.y = 0;
  SHP.cur = n;
}
function shPlace() { const e = SHP.cur && $app.querySelector(".sheet"); if (e && SHP.y) e.scrollTop = SHP.y; }
function shRetour() { const a = SHP.pile[SHP.pile.length - 1]; ui.sheet = a ? a.s : false; } // un pas en arrière (la pile se met à jour dans shSuivi)
// l'en-tête de toutes les fenêtres : flèche s'il y a une fenêtre dessous, titre, croix. Reste visible quand on fait défiler.
function shTop(titre, sous = "", devant = "") {
  return `<header class="shtop">${SHP.pile.length ? `<button class="shb" data-act="shback" aria-label="Retour">${I.back}</button>` : ""}${devant}<div class="shtt"><h3>${titre}</h3>${sous ? `<small>${sous}</small>` : ""}</div><button class="shb" data-act="closesheet" aria-label="Fermer">${I.croix}</button></header>`;
}
const fen = (nom, corps, cls = "") => `<div class="scrim" data-act="closesheet"><div class="sheet ${cls}" role="dialog" aria-label="${esc(nom)}" data-stop>${corps}</div></div>`;
// l'en-tête des pages plein écran
const pgTop = (titre, sous = "") => `<header class="pgtop">${backBtn()}<div><h1>${titre}</h1>${sous ? `<small>${sous}</small>` : ""}</div></header>`;
// une liste de lignes ; ligne : { t, s, v, act, dv, ok, ic, cls }
const lst = (L, nom = "") => (L = L.filter(Boolean)).length ? `<div class="lst"${nom ? ` role="group" aria-label="${esc(nom)}"` : ""}>${L.map(r => { const b = r.act ? "button" : "div"; return `<${b} class="lsr ${r.cls || ""}"${r.act ? ` data-act="${r.act}"${r.dv !== undefined ? ` data-v="${esc(r.dv)}"` : ""}` : ""}>${r.ic ? `<span class="lic" aria-hidden="true">${r.ic}</span>` : ""}<span class="ltx"><b>${r.t}</b>${r.s ? `<small>${r.s}</small>` : ""}</span>${r.v ? `<span class="lva">${r.v}</span>` : ""}${r.act && !r.sec ? `<i class="lch" aria-hidden="true">${I.chev}</i>` : ""}</${b}>`; }).join("")}</div>` : "";

/* ---------- l'emblème d'un groupe : l'emoji de son nom s'il en a un, sinon ses initiales ; une couleur à lui ---------- */
const EMB = ["#1F6F5C", "#7A3560", "#24608A", "#A8471F", "#4A4FA3", "#5F6B1E"];
function embCoul(id) { // tirée de l'identifiant, puis décalée si un autre de mes groupes l'a déjà
  const G = (typeof SRV !== "undefined" && SRV.groups) || [], pris = {}, tire = x => { let h = 0; for (const c of String(x)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % EMB.length; };
  for (const g of G) { let i = tire(g.id); while (Object.values(pris).includes(i) && Object.keys(pris).length < EMB.length) i = (i + 1) % EMB.length; pris[g.id] = i; }
  return EMB[pris[id] === undefined ? tire(id) : pris[id]];
}
function embSigne(nom) {
  const e = /\p{Extended_Pictographic}(\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*/u.exec(nom); if (e) return { t: e[0], e: 1 };
  const W = String(nom).split(/[\s'’_.-]+/).filter(w => /[\p{L}\p{N}]/u.test(w)), L = W.length > 1 ? [...W[0]][0] + [...W[1]][0] : [...(W[0] || nom || "?")].slice(0, 2).join(""); return { t: L.toUpperCase() };
}
const embleme = (g, cls = "") => { const s = embSigne(g.name || "?"); return `<span class="emb ${cls}${s.e ? " emo" : ""}" style="--c:${embCoul(g.id)}" aria-hidden="true"><i>${esc(s.t)}</i></span>`; };
const nbJoueurs = n => `${n} joueur${n > 1 ? "s" : ""}`;

/* ---------- l'en-tête du groupe : le même sur la page du groupe et dans Classement ---------- */
function gHead(sous = "") {
  const G = SRV.groups && SRV.groups.length ? SRV.groups : null, cur = G ? (G.find(g => g.id === SRV.gid) || G[0]) : { id: "local", name: store.profile.group || "Mon groupe" }, on = srvOn() && SRV.group;
  const mb = on ? (SRV.members || (SRV.hub && SRV.hub.members[cur.id]) || []).length : players().length, s = [sous, mb ? nbJoueurs(mb) : ""].filter(Boolean).join(" · ");
  const qui = `${embleme(cur)}<span class="ghx"><h1 class="ghname">${esc(cur.name)}</h1><small>${s}</small></span>`;
  // deux places au plus, jamais un emblème coupé ; au-delà, un groupe (à jouer d'abord) et « +N » qui ouvre la liste
  const X = (G || []).filter(g => g.id !== cur.id), tete = X.length > 2 ? X.find(groupToPlay) || X[0] : null, reste = X.filter(g => tete && g !== tete);
  const autres = (tete ? [tete] : X).map(g => { const du = groupToPlay(g); return `<button class="ghtab" data-act="gchip" data-v="${esc(g.id)}" aria-label="Afficher le groupe ${esc(g.name)}${du ? ", à jouer" : ""}">${embleme(g)}<b>${esc(g.name)}</b>${du ? `<i class="gdot" aria-hidden="true"></i>` : ""}</button>`; }).join("") + (reste.length ? `<button class="ghtab ghplus" data-act="groups" aria-label="Mes ${reste.length} autres groupes${reste.some(groupToPlay) ? ", à jouer" : ""}"><span class="emb"><i>+${reste.length}</i></span>${reste.some(groupToPlay) ? `<i class="gdot" aria-hidden="true"></i>` : ""}</button>` : "");
  return `<header class="ghead"><div class="ghcur">${qui}${on ? `<button class="ghgo" data-act="ginfo" aria-label="${esc(cur.name)} : membres, invitation, palmarès et historique"></button>` : ""}</div>${autres ? `<div class="ghaut" role="group" aria-label="Mes autres groupes">${autres}</div>` : ""}<button class="ghhis" data-act="ghist" aria-label="Historique du groupe ${esc(cur.name)}">${I.history}</button></header>`;
}

/* ---------- le boost : un billet posé sur le bouton « Jouer ». Mêmes règles qu'avant, rien n'est décidé ici ---------- */
function vBoost() {
  const b = srvOn() && SRV.boost; if (!b) return "";
  const t = (cls, h, s, fin = "") => `<span class="bow" aria-hidden="true">×1,5</span><span class="bot"><b>${h}</b><small>${s}</small></span>${fin}`;
  if (b.active_today) return `<p class="boo on" role="status">${t("", "Boost activé", "Il compte aujourd’hui")}<i class="bok" aria-hidden="true">✓</i></p>`;
  if (b.can_use) return `<button class="boo" data-act="boostask" aria-label="Activer mon boost : ton score du jour comptera ×1,5, une fois par saison">${t("", "Boost disponible", "Une fois par saison")}<i class="boa" aria-hidden="true">Activer</i></button>`;
  if (!b.used && (!b.season_end || b.season_end > today())) return `<p class="boo off">${t("", "Boost pas encore utilisé", "À activer un autre jour, avant ton 1er essai")}</p>`;
  return "";
}

/* ---------- la fenêtre du groupe ---------- */
function vGroupInfo() {
  const g = SRV.group || { id: "local", name: store.profile.group, code: store.profile.code }, uid = myUid(), M = SRV.members;
  const li = (M || []).map(m => { const p = m.profiles || {}, moi = m.user_id === uid; return `<li>${avatar({ id: m.user_id, name: p.pseudo || "Joueur", color: colorOf(m.user_id), pet: p.pet || defaultPet("renard"), photo: moi ? store.profile.photo : (SRV.photos[m.user_id] || {}).d }, "sm")}<b>${esc(p.pseudo || "Joueur")}</b>${moi ? toi : ""}${m.role === "owner" ? `<small>propriétaire</small>` : ""}</li>`; }).join("");
  return fen("Membres et invitation", `${shTop(esc(g.name), M ? nbJoueurs(M.length) : "", embleme(g))}
    <div class="invit"><div><small>Code d'invitation</small><code id="gcodeTxt">${esc(fmtCode(g.code || store.profile.code))}</code></div><button class="mbtn soft" data-act="copy">${ui.toast === "copied" ? "Copié ✓" : "Copier"}</button><button class="mbtn" data-act="gshare">Inviter</button></div>
    ${vHallCarte()}
    ${lst([{ t: "Historique du groupe", s: "Les jeux et les scores, jour par jour", act: "ghist", ic: I.history }, { t: "Classement de la saison", s: `Saison ${seasonOf(today()).n}`, act: "season", ic: navIco("scores") }])}
    <section><h4 class="sht">Membres</h4>${M ? `<ul class="mbr">${li}</ul>` : `<p class="note">Chargement des membres…</p>`}</section>
    ${SRV.group && srvOn() ? `<button class="quitte" data-act="gleave" data-v="${esc(g.id)}">Quitter ce groupe</button>` : ""}`);
}

/* ---------- le palmarès ---------- */
const halDe = () => (SRV.group && SRV.hall[SRV.group.id]) || null;
const halP = p => ({ id: p.id, name: p.name, me: p.id === myUid(), color: colorOf(p.id), pet: p.pet || defaultPet("renard"), photo: p.id === myUid() ? store.profile.photo : (SRV.photos[p.id] || {}).d });
const halPod = h => h.top.slice(0, 3).map(p => ({ p: halP(p), v: p.total, r: p.rank }));
const halCharge = () => { if (srvOn() && SRV.gid && !SRV.hall[SRV.gid]) srvLoadHall(SRV.gid); }; // une lecture, une seule fois par groupe
function vHallCarte() { // l'entrée du palmarès : les vrais derniers champions du groupe
  if (!srvOn() || !SRV.group) return ""; const H = halDe(), h = H && H[0], n = seasonOf(today()).n;
  const tit = h && h.top.filter(p => p.rank === 1), qui = h ? tit.map(p => (p.id === myUid() ? "Toi" : esc(p.name))).join(" et ") : "";
  return `<button class="hac" data-act="hall" aria-label="Palmarès du groupe${h ? ` : ${qui.replace(/<[^>]+>/g, "")}, saison ${h.season}` : ""}"><span class="hatx"><small>Palmarès</small><b>${h ? qui : H ? "À toi d’ouvrir la liste" : "Les champions"}</b><u>${h ? `en tête de la saison ${h.season}` : H ? `Premier podium à la fin de la saison ${n}` : "Les podiums de chaque saison"}</u></span>${h ? `<span class="hapo">${[1, 0, 2].map(i => { const p = h.top[i]; return p ? `<span class="ha${i + 1}">${i ? "" : GP_COUR}${avatar(halP(p), "sm")}<i class="num">${p.rank}</i></span>` : ""; }).join("")}</span>` : `<span class="hatr">${I.trophy(58)}</span>`}<i class="lch" aria-hidden="true">${I.chev}</i></button>`;
}
function vHall() {
  const g = SRV.group || {}, H = halDe(), rev = h => `<button class="mbtn soft" data-act="ceropen" data-v="${esc(g.id)}|${h.season}">Revoir la cérémonie</button>`, top = shTop("Palmarès", esc(g.name || ""));
  const msg = ui.hallMsg ? `<p class="err" role="alert">${esc(ui.hallMsg)}</p>` : "";
  if (!H || !H.length) return fen("Palmarès", `${top}${msg}<div class="havide">${I.trophy(74)}<p>${H ? `Pas encore de saison terminée. Le premier podium arrive à la fin de la saison ${seasonOf(today()).n}.` : "Chargement du palmarès…"}</p></div>`);
  const T = {}; H.forEach(h => h.top.filter(p => p.rank === 1).forEach(p => { (T[p.id] = T[p.id] || { p, n: [] }).n.push(h.season); }));
  const tit = Object.values(T).sort((a, b) => b.n.length - a.n.length || Math.max(...b.n) - Math.max(...a.n)), h = H[0];
  const ligne = x => `<li class="${x.p.me ? "me" : ""}"><i class="num">${x.r}</i>${avatar(x.p, "sm")}<b>${esc(x.p.name)}${x.p.me ? toi : ""}</b><span class="num">${fmtNum(x.v)}${I.compass(14)}</span></li>`;
  return fen("Palmarès", `${top}${msg}
    <section class="hahe"><small>Saison ${h.season}, la dernière terminée</small><div class="gp-cp sai">${gpPod(halPod(h), { sea: true })}</div>${rev(h)}</section>
    <section><h4 class="sht">Victoires de saison</h4><ul class="hati">${tit.map(x => `<li>${avatar(halP(x.p), "sm")}<b>${esc(x.p.name)}${x.p.id === myUid() ? toi : ""}</b><span aria-label="${x.n.length} saison${x.n.length > 1 ? "s" : ""} gagnée${x.n.length > 1 ? "s" : ""}">${x.n.length <= 5 ? I.trophy(22).repeat(x.n.length) : `${I.trophy(22)} ×${x.n.length}`}</span></li>`).join("")}</ul></section>
    ${H.length > 1 ? `<section><h4 class="sht">Les saisons d’avant</h4><ul class="hasa">${H.slice(1).map(s => `<li><div><b>Saison ${s.season}</b>${rev(s)}</div><ol>${s.top.map(p => ligne({ p: halP(p), v: p.total, r: p.rank })).join("")}</ol></li>`).join("")}</ul></section>` : ""}`);
}

/* ---------- les réglages : une liste, et une page par sujet ---------- */
const SET = { "set:rappel": ["Rappel quotidien", () => reminderBlock()], "set:push": ["Notifications", () => pushBlock()], "set:app": ["Application", () => mobileSheetBlocks() || `<p class="note">Rien à régler pour l'instant.</p>`], "set:compte": ["Compte", () => accountSheetBlock()] };
function vReglages() {
  if (SET[ui.sheet]) return fen(SET[ui.sheet][0], `${shTop(SET[ui.sheet][0])}<div class="setpg${ui.sheet === "set:push" ? " seul" : ""}">${SET[ui.sheet][1]()}</div>`, "settings");
  const on = srvOn();
  return fen("Réglages", `${shTop("Réglages")}
    <button class="setme" data-act="goprofile">${avatar(meP(), "lg")}<span class="ltx"><b>${esc(store.profile.name)}</b><small>Pseudo et photo</small></span><i class="lch" aria-hidden="true">${I.chev}</i></button>
    ${lst([...vEtat(), { t: "Rappel quotidien", s: "Dans le calendrier du téléphone", act: "setpg", dv: "set:rappel", ic: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`, cls: "neu" }, { t: "Revoir le tutoriel", act: "tuto", ic: "?", cls: "neu" }], "Compte, notifications et application")}
    ${lst([{ t: "Tes boussoles", v: `<b class="num">${fmtNum(wallet())}</b>${I.compass(20)}` }, { t: "Comment sont comptés les points ?", act: "points" }])}
    ${on ? "" : `<div class="invit"><div><small>Code d'invitation</small><code id="gcodeTxt">${esc(fmtCode(store.profile.code))}</code></div><button class="mbtn soft" data-act="copy">${ui.toast === "copied" ? "Copié ✓" : "Copier"}</button></div>`}
    ${/[?&]reset\b/.test(location.search) ? `<button class="quitte" data-act="askreset">Réinitialiser le prototype</button>` : ""}
    <p class="setcr">Dictionnaire du petit bac enrichi grâce au Wiktionnaire (licence CC BY-SA). Drapeaux : Twemoji, © Twitter, Inc. et contributeurs (licence CC BY 4.0).</p>`, "settings");
}

/* ---------- se déplacer dans le temps : à gauche le passé, à droite le présent ---------- */
function dNav(act, titre, sous, prem, der, fin = "Jour le plus récent") {
  return `<div class="dnav" role="group" aria-label="Choisir le jour"><button class="dnb" data-act="${act}" data-v="-1" ${prem ? "disabled" : ""} aria-label="Jour précédent">${I.back}</button>
    <span class="dnl" aria-live="polite"><b>${titre}</b><small>${sous}</small></span>
    <button class="dnb" data-act="${act}" data-v="1" ${der ? "disabled" : ""} aria-label="Jour suivant">${I.chev}</button></div>
  <div class="dnfin">${der ? `<span>${fin}</span>` : `<button class="linkbtn plainlink" data-act="${act}" data-v="today">Aller au plus récent ›</button>`}</div>`;
}
const HI = { cles: [], sel: "" };
const hiJour = d => (d === today() ? "Aujourd’hui" : d === addDays(today(), -1) ? "Hier" : longDate(d));
function hiPage(X, o) { // X : [{ key, d, f, rank, label, sous, corps }] du plus ancien au plus récent
  HI.cles = X.map(x => x.key); const i = Math.max(0, HI.cles.indexOf(ui.histSel) >= 0 ? HI.cles.indexOf(ui.histSel) : X.length - 1), x = X[i]; HI.sel = x ? x.key : "";
  return `<div class="hipage">${pgTop(o.titre, o.sous)}${o.tete || ""}${x ? `${dNav("hstep", hiJour(x.d), x.sous, !i, i === X.length - 1)}${histStrip(X, x.key)}<div class="hico" data-swipe="hstep">${x.corps()}</div>` : `<p class="note center">${o.vide}</p>`}${o.pied || ""}</div>`;
}
function histStrip(items, sel) { // le plus ancien à gauche, le plus récent à droite, comme les flèches
  return `<div class="hstrip" role="group" aria-label="Choisir un jour, du plus ancien au plus récent">${items.map(x => {
    const dt = parseKey(x.d), on = x.key === sel;
    return `<button class="hday ${on ? "on" : ""}" data-act="histsel" data-v="${esc(x.key)}" aria-pressed="${on}" aria-label="${esc(x.label)}${x.rank ? ", rang " + x.rank : x.abs ? ", non joué" : ""}"><span class="hart">${art(x.f, x.d)}</span><small>${esc(dt.toLocaleDateString("fr-FR", { weekday: "short" }))}</small><b class="num">${dt.getDate()}</b><i class="num">${x.rank ? "#" + x.rank : "–"}</i></button>`;
  }).join("")}</div>`;
}
function hiVa(v) { // flèche, bandeau, glissement ou clavier
  const i = HI.cles.indexOf(HI.sel), n = v === "today" ? HI.cles.length - 1 : Math.max(0, Math.min(HI.cles.length - 1, i + +v)); if (n === i || n < 0) return;
  ui.histSel = HI.cles[n]; ui.rankAll = false; render(); const t = $app.querySelector(".dnl b"); if (t) announce(t.textContent + (n === HI.cles.length - 1 ? ", jour le plus récent" : n ? "" : ", jour le plus ancien"));
}
function hiApres() { const s = $app.querySelector(".hstrip"), e = s && s.querySelector(".on"); if (e) s.scrollLeft = e.offsetLeft - s.offsetLeft - s.clientWidth / 2 + e.offsetWidth / 2; }
document.addEventListener("keydown", e => {
  if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || !e.target.closest || !e.target.closest(".dnav,.hstrip")) return;
  const b = $app.querySelector(`.dnav .dnb[data-v="${e.key === "ArrowLeft" ? -1 : 1}"]`); if (b && !b.disabled) { e.preventDefault(); b.click(); }
});
// les jours du groupe affiché, saison en cours : tous ceux où quelqu'un a joué ; le jeu du jour seulement une fois joué (la surprise reste entière)
function hiGroupe() {
  const k = today(), S = seasonOf(k), L = [];
  for (let d = S.start; d <= k; d = addDays(d, 1)) { const R = dayResults(d), me = R.played.find(r => r.me); if (!R.N || (d === k && !me)) continue;
    L.push({ key: d + "|" + (SRV.gid || "local"), d, f: fmtOf(d), rank: me ? me.pos : 0, abs: !me, label: longDate(d), sous: `Saison ${S.n} · jeu n°${issueNo(d)}`, corps: () => dayBody(d) }); }
  return L;
}
function vHistory() {
  const k = today(), on = srvOn(), S = seasonOf(k), pied = `${lst([{ t: "Classement de la saison", act: "season", ic: navIco("scores") }])}<p class="note center">Les jeux passés se consultent, mais ne se rejouent pas.</p>`, vide = "Aucun jeu précédent pour l'instant. Reviens demain !";
  if (!on) return hiPage(hiGroupe(), { titre: "Historique", sous: `${esc(store.profile.group || "")} · saison ${S.n}`, vide, pied });
  const h = SRV.hist, G = SRV.groups || [], dans = ui.histIn && SRV.group, all = ui.hmode === "all", gsel = dans ? SRV.gid : ui.hgrp === "all" || G.some(g => g.id === ui.hgrp) ? ui.hgrp : (SRV.gid || "all"); // un groupe à la fois, pour ne pas mélanger les classements ; « Tous » les réunit
  const R = (h || []).filter(r => (gsel === "all" || r.group_id === gsel) && FORMATS[r.fmt] && (all || diffDays(r.play_day, k) < 30)), gag = R.filter(r => r.pos === 1 && r.n >= 2).length;
  const ici = r => r.group_id === SRV.gid && r.play_day >= S.start, jours = gsel === SRV.gid ? hiGroupe() : [];
  const X = [...R.filter(r => !jours.length || !ici(r)).map(r => ({ key: r.play_day + "|" + r.group_id, d: r.play_day, f: r.fmt, rank: r.n >= 2 ? r.pos : 0, label: `${longDate(r.play_day)}, ${r.group_name}`, sous: gsel === "all" ? esc(r.group_name) : "Ton résultat ce jour-là", corps: () => ici(r) ? dayBody(r.play_day) : hiMien(r) })), ...jours].sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
  const seg = `<div class="seg light" role="group" aria-label="Période"><button data-act="hmode" data-v="month" aria-pressed="${!all}">30 derniers jours</button><button data-act="hmode" data-v="all" aria-pressed="${all}">Depuis le début</button></div>`;
  const chips = !dans && G.length > 1 ? `<div class="chips" role="group" aria-label="Groupe">${G.map(g => `<button data-act="hgrp" data-v="${esc(g.id)}" aria-pressed="${gsel === g.id}">${esc(g.name)}</button>`).join("")}<button data-act="hgrp" data-v="all" aria-pressed="${gsel === "all"}">Tous</button></div>` : "";
  const att = h === null || h === undefined;
  return hiPage(X, { titre: "Historique", sous: dans ? esc(SRV.group.name) : "Mes jeux joués", tete: `${chips}${seg}<p class="hist-n">${att ? "Chargement de tes jeux…" : `<b class="num">${R.length}</b> ${R.length > 1 ? "joués" : "joué"} · <b class="num">${gag}</b> ${gag > 1 ? "gagnés" : "gagné"}${dans ? "" : ` · <b class="num">${G.length}</b> groupe${G.length > 1 ? "s" : ""}`}`}</p>`, vide: att ? "Chargement…" : "Aucun jeu joué sur cette période. Lance le jeu du jour !", pied });
}
const hiMien = r => `<div class="hcard static">${art(r.fmt, r.play_day)}${labels(esc(r.group_name), FORMATS[r.fmt].name)}</div>
  <div class="hsum"><span><small>Joueurs</small><b class="num">${r.n}</b></span><span><small>Classement</small><b class="num">${r.n >= 2 ? "#" + r.pos : "–"}</b></span><span><small>Score</small><b class="num">${fmtNum(r.best)}</b></span></div>`;
