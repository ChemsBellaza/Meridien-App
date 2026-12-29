/* =================== LA PAGE DU GROUPE (v165) ===================
   Une seule page qui se fait défiler : le jeu, la compétition (Jour | Saison), puis le chat, où l'on arrive naturellement.
   Un seul défileur, .gp-fl ; il épouse l'écran visible (clavier compris). En bas, le raccourci vers le chat laisse sa place à la barre d'écriture.
   Aucun calcul ici : dayResults(), standings() et les mêmes règles de rang que partout. Uniquement des fonctions déclarées (chargé avant p5_ui).
   ui.gpF : "day" | "season", la compétition affichée (null = le jour, ou la saison tant que personne n'a joué) · ui.gpTout : tout le fil du jour. */
const gpLa = () => ui.view === "group" && ui.tab === "today" && !(srvOn() && !SRV.group);
const gpCls = () => !gpLa() ? "" : " gpage" + (ui.stickers ? " gp-p" : "");
function gpNeuf(go) { raceStop(); ui.raceDay = null; ui.gpF = null; ui.gpTout = false; ui.stickers = false; ui.reactOpen = null; GPF.cle = ""; GPF.go = go || ""; } // on arrive sur la page ; go : la partie à montrer
const gpRang = n => n + (n === 1 ? "er" : "e"), gpNom = p => (p.me ? "Toi" : esc(p.name));
const gpEt = L => (L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " et " + L[L.length - 1]);

/* ---------- familier détouré (mimiques, chat) ---------- */
function gpFam(pet, opt = {}) {
  const o = { ...opt, noFX: true, noacc: true }, n = typeof illusName === "function" ? illusName(pet, o) : null, c = creatureSVG(pet, o), b = n && ILLUS[n];
  return `<svg viewBox="${b ? [b[0] - 1, b[1] - 1, b[2] + 2, b[3] + 2].join(" ") : "6 0 108 114"}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${c.svg.replace(/<ellipse[^>]*fill="#000"[^>]*\/>/, "")}</svg>`;
}

/* ---------- le podium : de vraies marches, 2 · 1 · 3 ---------- */
const GP_COUR = `<svg class="gp-cw" viewBox="0 0 48 30" aria-hidden="true"><path d="M5 27L2 7l12 8L24 2l10 13 12-8-3 20z" fill="#FFC24A" stroke="#29212F" stroke-width="3" stroke-linejoin="round"/></svg>`;
const gpGain = p => (p.gems ? `<small class="gp-gn num">+${fmtNum(p.gems)}${I.compass(14)}</small>` : ""); // boussoles du jour, telles que dayResults() les donne
const gpTop = L => L.slice(0, 3);
const gpJour = k => dayResults(k).played.map(p => ({ p, v: p.best, r: p.pos })), gpSaison = st => (st.list.some(r => r.total > 0) ? st.list.map(p => ({ p, v: p.total, r: p.rank })) : []);
function gpPod(L, o = {}) { // o.det : jour, chaque marche ouvre le détail des points ; o.rid : marches suivies une à une (page de résultats) ; o.t : animation d'arrivée commencée il y a t ms
  return `<span class="gp-sn${o.t === undefined ? "" : " arr"}"${o.t ? ` style="--t:${-Math.round(o.t)}ms"` : ""}>${[1, 0, 2].map(i => {
    const x = L[i]; if (!x) return `<span class="gp-k k${i + 1} vide"><span class="gp-ma"></span></span>`;
    const h = `<span class="gp-ro">${x.r === 1 ? GP_COUR : ""}${avatar(x.p)}<i class="gp-rk num">${x.r}</i></span><span class="gp-ma"><b class="num">${fmtNum(x.v)}${o.sea ? I.compass(15) : ""}</b><u>${gpNom(x.p)}</u>${o.sea ? "" : gpGain(x.p)}</span>`, c = `gp-k k${i + 1}${x.p.me ? " moi" : ""}`;
    return o.det ? `<button class="${c}"${o.rid ? ` data-rid="${esc(x.p.id)}"` : ""} data-act="detail" data-v="${esc(x.p.id)}|${o.det}" aria-label="Détail des points de ${esc(x.p.name)}, ${fmtNum(x.v)} points, ${gpRang(x.r)}${x.p.gems ? `, ${fmtNum(x.p.gems)} boussoles` : ""}">${h}</button>` : `<span class="${c}">${h}</span>`;
  }).join("")}</span>`;
}
// l'arrivée ne se joue que si le classement a changé depuis la dernière fois sur ce téléphone
const GPA = { t0: 0, cle: "" };
function gpArrive(cle, L) {
  if (!L.length || reduceMotion()) return undefined;
  const sig = gpTop(L).map(x => x.p.id + x.v).join(), now = performance.now(); let M = {}; try { M = JSON.parse(localStorage.getItem("meridien.podium") || "{}") || {}; } catch (e) {}
  if (M[cle] !== sig) { M[cle] = sig; try { localStorage.setItem("meridien.podium", JSON.stringify(M)); } catch (e) {} GPA.cle = cle; GPA.t0 = now; }
  return GPA.cle === cle && now - GPA.t0 < 1300 ? now - GPA.t0 : undefined;
}
function gpEcart(L, unite, vide) { // « 116 derrière Léa » : le plus proche devant ; en tête, l'avance
  const me = L.find(x => x.p.me); if (!me) return vide || "";
  const ex = L.find(x => !x.p.me && x.v === me.v), av = L.filter(x => x.v > me.v).pop(), ap = L.find(x => x.v < me.v);
  return ex ? `à égalité avec ${esc(ex.p.name)}` : av ? `${fmtNum(av.v - me.v)}${unite} derrière ${esc(av.p.name)}` : ap ? `${fmtNum(me.v - ap.v)}${unite} devant ${esc(ap.p.name)}` : "";
}
/* ---------- la compétition : Jour | Saison, même scène, même place ---------- */
const gpMode = J => ui.gpF || (J.length ? "day" : "season");
function gpCompet(k) {
  const st = standings(k), J = gpJour(k), S = gpSaison(st), sea = gpMode(J) === "season", L = sea ? S : J, me = L.find(x => x.p.me), n = J.length, reste = diffDays(k, st.S.end), ec = L.length > 1 ? gpEcart(L, "") : "";
  const fin = reste ? `encore ${reste} jour${reste > 1 ? "s" : ""}` : "dernier jour", place = me ? `<span>${gpRang(me.r)}<span class="gp-lg"> sur ${L.length}</span>${ec ? ", " + ec : ""}</span>` : "";
  const T = sea ? (me ? `<span class="gp-lg">Ta saison : </span><span class="gp-nb">${fmtNum(me.v)}${I.compass(20)}</span>` : "La saison commence") : !n ? "À qui l’or ?" : me ? `<span class="gp-lg">Ton score : </span><span class="gp-nb">${fmtNum(me.v)} pts</span>` : `Le podium<span class="gp-lg"> du jour</span>`;
  const D = sea ? `${place || "<span>Aucune boussole pour l’instant</span>"}<span class="gp-lg">${fin}</span>` : !n ? "<span>Personne n’a encore joué</span>" : me ? place + (gpTop(L).includes(me) ? `<span class="gp-lg">${gpGain(me.p)}</span>` : gpGain(me.p)) : `<span>${n === 1 ? `${gpNom(J[0].p)} a déjà joué` : `${n} joueurs ont déjà joué`}</span>`;
  const b = (v, t) => `<button data-act="gpface" data-v="${v}" aria-pressed="${(v === "season") === sea}" aria-label="Score ${v === "day" ? "du jour" : "de la saison"}">${t}</button>`;
  return `<section class="gp-se gp-cp ${sea ? "sai" : ""}" id="gp-cp" aria-label="La compétition"><div class="gp-in"><div class="gp-tg" role="group" aria-label="Score du jour ou de la saison">${b("day", "Jour")}${b("season", "Saison")}</div></div>
    <div class="gp-cx"><div class="gp-in"><h2 class="gp-t">${T}</h2><p class="gp-u">${D}</p>${gpPod(L, { det: sea || !n ? 0 : k, sea, t: sea ? undefined : gpArrive((SRV.gid || "local") + "day", L) })}</div>${sea ? gpCourse(st, fin) : gpSuite(k, J)}</div></section>`;
}
const gpLigne = (x, k, rid) => `<button class="gp-rg ${x.p.me ? "me" : ""}"${rid ? ` data-rid="${esc(x.p.id)}"` : ""} data-act="detail" data-v="${esc(x.p.id)}|${k}" aria-label="Détail des points de ${esc(x.p.name)}, ${fmtNum(x.v)} points, ${gpRang(x.r)}${x.p.gems ? `, ${fmtNum(x.p.gems)} boussoles` : ""}"><i class="num">${x.r}</i>${avatar(x.p)}<span>${gpNom(x.p)}</span>${gpGain(x.p)}<b class="num">${fmtNum(x.v)}</b></button>`; // une place hors du podium
function gpSuite(k, J) { // sous le podium du jour : la 4e et la 5e place, et toi si tu es plus loin
  const li = J.slice(3).filter((x, i) => i < 2 || x.p.me).map(x => gpLigne(x, k)).join("");
  return `<div class="gp-sol"><div class="gp-in">${li}${J.length ? `<button class="linkbtn" data-act="peekday">Tout le classement du jour ›</button>` : `<p class="note center">Le premier score ouvre le classement.</p>`}</div></div>`;
}
function gpCourse(st, fin) { return `<div class="gp-sol gp-ra"><div class="gp-in">${seasonChart(st)}<button class="linkbtn" data-act="season"><span class="gp-ct2">${fin[0].toUpperCase() + fin.slice(1)} · </span>Tout le classement ›</button></div></div>`; }
function gpBascule(v) { // seule la compétition change : ni requête, ni réaffichage du jeu ou du chat
  const e = document.getElementById("gp-cp"); if (gpMode(gpJour(today())) === v) return; raceStop(); ui.gpF = v; ui.raceDay = null;
  if (!e) return render(); const t = document.createElement("div"); t.innerHTML = gpCompet(today()); e.replaceWith(t.firstElementChild);
  GPA.t0 = -1e9; const n = document.getElementById("gp-cp"); n.classList.add("neuf"); n.querySelectorAll(".arr").forEach(x => x.classList.remove("arr")); n.querySelector(`[data-v="${v}"]`).focus({ preventScroll: true }); announce(v === "day" ? "Score du jour" : "Score de la saison"); gpEtat();
}

/* ---------- le jeu du jour ---------- */
function gpJeuEtat(k) {
  const mt = myToday(), n = triesOf(k), left = Math.max(0, n - mt.used), s = typeof srvSecondsLeft === "function" ? srvSecondsLeft() : null, d = new Date(), r = s !== null ? s : 86400 - (d.getHours() * 3600 + d.getMinutes() * 60);
  const puce = !left ? `Nouveau jeu dans ${r >= 3600 ? Math.floor(r / 3600) + " h" : Math.max(1, Math.ceil(r / 60)) + " min"} ›` : n > 1 ? "3 manches ›" : "1 seul essai ›";
  return { left, n, puce, mot: mt.used ? "Rejouer" : "Jouer", mt };
}
function gpJeu(k) {
  const fmt = fmtOf(k), F = FORMATS[fmt], E = gpJeuEtat(k), nom = esc(F.name), sous = E.mt.used ? `Dernier essai · meilleur : ${fmtNum(E.mt.best)} pts` : E.n > 1 ? `${E.n} essais · le meilleur compte` : "1 seul essai · jeu du dimanche";
  const plus = [srvOn() && SRV.boost && SRV.boost.active_today ? "Boost actif" : srvOn() && SRV.boost && SRV.boost.can_use && !E.mt.used ? "Boost ×1,5" : "", srvOn() && (SRV.catchup || []).length ? `${SRV.catchup.length} à rattraper` : "", srvLost() ? "" : gpInfo()].filter(Boolean).slice(0, 2);
  const go = !E.left ? `<p class="gp-fi">Tes essais sont faits</p>` : ui.busyPlay ? `<button class="btn" disabled>Connexion…</button>` : `<button class="btn${firstRun() ? " pulse" : ""}" data-act="play" aria-label="${E.mot} : ${nom}. ${sous}">${E.mot}<small>${sous}</small></button>`;
  return `<section class="gp-se gp-in" id="gp-jeu" aria-label="Jeu du jour">${gpAvis(k)}<div class="today gp-j"><button class="cover coverbtn" data-act="jeudet" aria-haspopup="dialog" aria-label="${nom}. ${E.puce.replace(" ›", "")}${plus.length ? ". " + plus.join(", ") : ""}. Voir le détail du jeu">${art(fmt, k)}${labels(E.puce, nom)}${plus.length ? `<span class="gp-pl">${plus.map(x => `<i>${x}</i>`).join("")}</span>` : ""}</button>${go}<p>${fr(F.sub)}</p></div></section>`;
}
// « 3 manches › » : tout ce qui entoure le jeu, sans prendre de place sur la page
function vJeuSheet() {
  const k = today(), fmt = fmtOf(k), F = FORMATS[fmt], E = gpJeuEtat(k), pet = store.profile.pet, st = standings(k), me = st.list.find(r => r.me), notice = groupNotice();
  const essais = !E.left ? `Tes essais sont faits. Meilleur : ${fmtNum(E.mt.best)} pts.` : E.mt.used ? `Dernier essai, nouvelles questions. Meilleur : ${fmtNum(E.mt.best)} pts.` : E.n > 1 ? `${E.n} essais, le meilleur compte.` : "1 seul essai, jeu spécial du dimanche.";
  return `<div class="scrim" data-act="closesheet"><div class="sheet gp-sh" role="dialog" aria-label="Le jeu du jour" data-stop>
    <div class="sheethead"><div><h3>${esc(F.name)}</h3><div class="muted">Jeu n°${issueNo(k)} · ${longDate(k)}</div></div><button class="stkclose" data-act="closesheet" aria-label="Fermer">✕</button></div>
    <p>${fr(F.sub)}</p><div class="rounds">${manchesAffichees(k, fmt).map((m, i) => roundChip(m, i)).join("")}</div><p class="note">${essais}</p>
    <div class="countdown">Prochain jeu dans <b id="cd" class="num">--:--:--</b>${srvOn() ? ` <small>(à ${String(Math.floor(CONFIG.dayStartMin / 60)).padStart(2, "0")} h ${String(CONFIG.dayStartMin % 60).padStart(2, "0")}, heure de Barcelone)</small>` : ""}</div>
    ${filThread(1 - ((typeof srvSecondsLeft === "function" && srvSecondsLeft() !== null) ? srvSecondsLeft() : 86400 - (new Date().getHours() * 3600 + new Date().getMinutes() * 60)) / 86400, "Le jour avance vers le prochain Appel")}
    ${vBoost()}${vCatchup()}${notice}${streakStrip()}
    <div class="pills">${pill(I.compass(26), fmtNum(me.total), "season", `${fmtNum(me.total)} boussoles`)}${pill(I.trophy(26), "#" + me.rank, "season", `Classement de saison : rang ${me.rank} sur ${st.list.length}`, "Classement")}</div>
    <button class="petline" data-act="gopet" aria-label="Mon familier. ${esc(petDesc(pet))}">${petAv(pet, "md", petName(pet))}<span><b>${esc(petName(pet))}</b> ${fr(petToday(pet, k, E.mt.used, E.left, E.mt.best))}</span></button>${lienInvite(pet)}
    ${srvOn() ? "" : `${vMust()}${notice.includes('data-act="news"') ? "" : vNewsCard()}`}</div></div>`;
}
const gpInfo = () => ([[seasonBanner, seasonLeft(today()) > 2 ? "Nouvelle saison" : "Fin de saison"], [tutoNotice, "Nouveau"], [recapCard, "Récap"], [installNotice, "À installer"], [pushNotice, "Notifications"], [onlineNotice, "En ligne"]].find(([f]) => f()) || [])[1] || ""; // un mot sur la couverture ; le bandeau entier est dans le détail
function gpAvis(k) { // une seule ligne, et seulement quand on ne peut pas s'en passer
  if (ui.homeMsg) return `<p class="err gp-av tj" role="alert">${esc(ui.homeMsg)}</p>`;
  if (firstRun() && !myToday().used) return `<div class="gp-av">${coach("Voici ton jeu du jour. Touche « Jouer » 👇")}</div>`;
  return srvLost() ? `<button class="gp-av gp-li tj" data-act="jeudet" aria-haspopup="dialog"><span>Connexion perdue</span><i aria-hidden="true">›</i></button>` : "";
}

/* ---------- la page ---------- */
function gpHead() {
  const G = SRV.groups && SRV.groups.length ? SRV.groups : null, cur = G ? (G.find(g => g.id === SRV.gid) || G[0]) : { id: "local", name: store.profile.group || "Mon groupe" };
  const tabs = (G || []).filter(g => g.id !== cur.id).map(g => `<button class="ghtab" data-act="gchip" data-v="${esc(g.id)}" aria-label="Afficher le groupe ${esc(g.name)}${groupToPlay(g) ? ", à jouer" : ""}">${esc(g.name)}${groupToPlay(g) ? `<i class="gdot" aria-hidden="true"></i>` : ""}</button>`).join("");
  return `<header class="ghead gp-h"><div class="ghline" role="group" aria-label="Groupe affiché"><h1 class="ghname">${esc(cur.name)}</h1>${tabs}</div>${srvOn() && SRV.group ? `<button class="nhbtn" data-act="ginfo" aria-label="Membres et invitation du groupe ${esc(cur.name)}">${navIco("people")}</button>` : ""}</header>`;
}
function vToday() {
  const k = today(), E = gpJeuEtat(k), nav = (v, t) => `<button data-act="gpgo" data-v="${v}">${t}</button>`;
  return `${gpHead()}<div class="gp-wr"><nav class="gp-na" aria-label="Aller à"><div>${E.left && !E.mt.used ? `<button class="jo" data-act="play" ${ui.busyPlay ? "disabled" : ""}>Jouer</button>` : nav("jeu", "Jeu")}${nav("cp", "Scores")}${nav("ct", "Chat")}</div></nav>
  <div class="gp-fl" id="gpfl" tabindex="0" role="region" aria-label="Page du groupe">${gpJeu(k)}${gpCompet(k)}<section class="gp-se gp-ct" id="gp-ct" aria-label="Le chat"><div class="gp-in"><h2 class="gp-t">Le chat</h2>${vFeed(k)}</div></section></div>
  <div class="gp-dk${GPF.la ? " la" : ""}"><button class="gp-vc" data-act="gpgo" data-v="ct">${gpVers()}</button>${vComposer()}</div></div>`;
}
function gpVers() { // le raccourci vers le chat dit qui a écrit en dernier
  const l = feed(today()).filter(e => e.type !== "launch" && e.type !== "score").pop(), p = l && !l.mine ? l.p : null;
  return `${p ? (p.photo ? avatar(p) : gpFam(p.pet)) : gpFam(store.profile.pet)}<span>${p ? `<b>${esc(p.name)}</b> a écrit` : "Le chat"}</span><svg class="fl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v15M5 12l7 7 7-7"/></svg>`;
}

/* ---------- le chat : les messages d'un même joueur se suivent, les parties jouées sont dites en une ligne ---------- */
const GP_FIL = 12;
function vFeed(k) {
  const ev = feed(k).filter(e => e.type !== "launch"); let prev = null, lance = false;
  const li = ev.map(e => {
    const ouv = ui.reactOpen === e.id, h = ouv ? `<small class="gp-hm num">${hm(e.at)}</small>` : "";
    if (e.type === "score") {
      prev = null; const un = !lance; lance = true, w = e.p.me;
      return `<div class="gp-ev"><button data-act="reactopen" data-v="${e.id}" aria-expanded="${ouv}" aria-label="${w ? "Ton score" : "Score de " + esc(e.p.name)}, ${fmtNum(e.score)} points, à ${hm(e.at)}. Réagir"><b>${w ? "Tu" : esc(e.p.name)}</b> ${un ? (w ? "lances le jeu" : "lance le jeu") : (w ? "joues" : "joue")} : ${fmtNum(e.score)} pts</button>${h}${reactRow(k, e)}</div>`;
    }
    const moi = !!e.mine, x = prev !== e.p.id; prev = e.p.id; const nu = msgKind(e.text) === "sticker";
    return `<div class="msg gp-m ${moi ? "me" : ""} ${x ? "x" : ""}" data-mid="${esc(e.mid || "")}">${moi || !x ? "" : `<span class="gp-qui" aria-hidden="true">${e.p.photo ? avatar(e.p) : gpFam(e.p.pet)}</span>`}<div class="mcol"><button class="bubble ${nu ? "nu" : ""}" data-act="reactopen" data-v="${e.id}" aria-expanded="${ouv}">${moi ? `<span class="sr">Toi : </span>` : `<span class="${x ? "who" : "sr"}">${esc(e.p.name)}</span>`}<span class="tx ${msgKind(e.text)}">${msgBody(e, ouv || ui.gpGo === e.mid)}</span></button>${h}${reactRow(k, e)}</div></div>`;
  }), de = ui.gpTout || li.length <= GP_FIL + 3 ? 0 : li.length - GP_FIL; // les derniers d'abord ; le reste du jour à la demande
  return `<div class="feed gp-fe">${de ? `<button class="gp-pr" data-act="gptout">Voir les ${de} précédents</button>` : ""}${li.slice(de).join("") || `<p class="note center">${srvOn() ? "Personne n’a encore joué ni écrit aujourd’hui. Lance le jeu, ou dis bonjour à ton groupe." : "Personne n’a encore joué aujourd’hui. Lance le jeu."}</p>`}</div>`;
}
function vComposer() {
  const o = !!ui.stickers, gif = ui.stkMode === "gif";
  return `${o ? `<button class="gp-vo" data-act="stkclose" aria-label="Fermer le panneau" tabindex="-1"></button>` : ""}<div class="composer gp-co">${ui.chatMsg ? `<p class="chatmsg" id="chatmsg" role="status">${esc(ui.chatMsg)}</p>` : ""}${o ? stickerPanel() : ""}<form id="msgForm"><button type="button" class="gp-fa" data-act="stkopen" aria-label="Mimiques" aria-expanded="${o && !gif}">${gpFam(store.profile.pet, { fine: "malin", mood: "joy" })}</button>${gifOn() ? `<button type="button" class="gp-gi" data-act="gifopen" aria-expanded="${o && gif}">GIF</button>` : ""}<input id="msg" maxlength="200" placeholder="Écrire un message…" autocomplete="off" aria-label="Message au groupe"><button type="submit" class="sendbtn" aria-label="Envoyer"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button></form></div>`;
}

/* ---------- le défilement : on garde sa place quand la page se réaffiche ; au bout, on reste sur le dernier message ---------- */
const GPF = { cle: "", bas: false, y: 0, geste: 0, go: "", la: false }; let gpRO = null;
const gpFil = () => document.getElementById("gpfl"), gpBas = f => f.scrollHeight - f.scrollTop - f.clientHeight;
function gpAvant() { const f = gpFil(); if (f) { GPF.y = f.scrollTop; GPF.bas = gpBas(f) < 24; } } // avant un réaffichage
function gpApres() {
  if (RACE_PLAY) { raceStop(); if (document.getElementById("racebody")) racePlay(); else ui.raceDay = null; } // réaffichage pendant la course : elle reprend où elle en était ; page quittée : elle s'arrête
  const f = gpFil(); if (gpRO) { gpRO.disconnect(); gpRO = null; } if (!f) { GPF.cle = ""; return; }
  const cle = (SRV.gid || "local") + today(), neuf = cle !== GPF.cle; GPF.cle = cle; if (neuf) GPF.bas = false;
  if (GPF.go) { gpVa(GPF.go); GPF.go = ""; } else f.scrollTop = neuf ? 0 : GPF.bas ? f.scrollHeight : GPF.y;
  const o = ui.reactOpen && f.querySelector(".rxpick"); if (o) (o.closest(".gp-ev,.gp-m") || o).scrollIntoView({ block: "nearest" });
  if (window.ResizeObserver) { gpRO = new ResizeObserver(() => { if (f.isConnected) gpColle(f); }); gpRO.observe(f); }
  if (!f.dataset.ok) { f.dataset.ok = 1; f.addEventListener("load", () => gpColle(f), true); f.addEventListener("scroll", () => { GPF.y = f.scrollTop; GPF.bas = gpBas(f) < 24; gpEtat(); }, { passive: true }); } // load : un GIF arrivé après coup
  const v = $app.querySelector(".gp-vc"); if (v) v.innerHTML = gpVers();
  gpEtat();
}
["wheel", "touchmove", "keydown"].forEach(t => document.addEventListener(t, e => { if (e.target.closest && e.target.closest(".gp-fl")) GPF.geste = performance.now(); }, { passive: true }));
function gpColle(f) { if (GPF.bas && performance.now() - GPF.geste > 500) f.scrollTop = f.scrollHeight; } // jamais pendant un geste du joueur
function chatToEnd() { const f = gpFil(); if (!f || game || ui.sheet) return; f.scrollTop = f.scrollHeight; GPF.bas = true; GPF.y = f.scrollTop; gpEtat(); }
function gpVa(id, doux) { // jeu, compétition (cp) ou chat (ct)
  const f = gpFil(), e = document.getElementById("gp-" + id); if (!e) return;
  f.scrollTo({ top: id === "ct" ? f.scrollHeight : id === "jeu" ? 0 : f.scrollTop + e.getBoundingClientRect().top - f.getBoundingClientRect().top - 58, behavior: doux && !reduceMotion() ? "smooth" : "instant" });
}
function gpEtat() { // où en est-on : le chat est-il à l'écran, le jeu est-il passé ?
  const f = gpFil(); if (!f) return; const c = f.getBoundingClientRect(), R = i => document.getElementById(i).getBoundingClientRect(), t = R("gp-ct").top, la = t < c.bottom - 210, dk = $app.querySelector(".gp-dk"), na = $app.querySelector(".gp-na");
  GPF.la = la; dk.classList.toggle("la", la); na.classList.toggle("la", R("gp-jeu").bottom - c.top < 40); if (la && !document.hidden) chatMarkSeen();
  na.querySelectorAll("[data-act=gpgo]").forEach(b => b.setAttribute("aria-current", (b.dataset.v === "ct") === (t - c.top < 200) && b.dataset.v !== "jeu" ? "true" : "false"));
}
document.addEventListener("focusin", e => {
  if (e.target.id !== "msg" || !gpLa()) return;
  if (ui.stickers) { ui.stickers = false; $app.classList.remove("gp-p"); $app.querySelectorAll(".gp-vo,.stkpanel").forEach(x => x.remove()); $app.querySelectorAll(".gp-co [aria-expanded=true]").forEach(x => x.setAttribute("aria-expanded", "false")); }
  chatToEnd();
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && ui.stickers && gpLa() && !ui.sheet && !ui.confirm) { e.preventDefault(); gpFerme(); } });
function gpFerme() { const g = ui.stkMode === "gif"; ui.stickers = false; render(); const b = $app.querySelector(g ? ".gp-gi" : ".gp-fa"); if (b) b.focus({ preventScroll: true }); }
function gpAct(a, v) { // actions de la page (appelé par p5_ui)
  if (a === "gpface") gpBascule(v);
  else if (a === "gpgo") gpVa(v, true);
  else if (a === "gptout") { const f = gpFil(), d = gpBas(f); ui.gpTout = true; render(); const g = gpFil(); g.scrollTop = g.scrollHeight - g.clientHeight - d; }
  else if (a === "jeudet") { ui.sheet = "jeu"; ui.stickers = false; render(); updateCountdown(); }
}
