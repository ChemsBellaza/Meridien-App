/* =================== LA PAGE DU GROUPE (v165) ===================
   Le jeu du jour en grand, le podium dessous, puis « Chat | Scores ». La page tient dans l'écran : seul le fil (ou les scores) défile.
   Sur téléphone, un seul des deux est en grand : le jeu tant qu'on n'a pas joué, le podium ensuite. La place gagnée va au chat.
   Repliée (on écrit, on remonte le fil, petit écran) : une bande pour jouer et un petit podium, l'un sous l'autre.
   Aucun calcul ici : dayResults(), standings() et les mêmes règles de rang que partout. Uniquement des fonctions déclarées (chargé avant p5_ui).
   ui.seg : "chat" | "scores" · ui.gpS : "day" | "season" · ui.gpF : face choisie du podium · ui.gpR : repliée (null = selon l'écran) · ui.gpX : "jeu" | "pod" en grand (null = selon la partie). */
const gpLa = () => ui.view === "group" && ui.tab === "today" && !(srvOn() && !SRV.group);
const gpGrand = () => innerWidth >= 900 && innerHeight >= 640; // ordinateur : tout est visible, rien ne se replie
function gpRepli() { return gpGrand() ? false : ui.gpR === undefined || ui.gpR === null ? innerHeight < 740 : ui.gpR; }
const gpX = () => gpGrand() || (innerHeight >= 980 && innerWidth < 900) ? "" : ui.gpX || (myToday().used ? "pod" : "jeu"); // "" : la place ne manque pas, tout en grand
const gpCls = () => !gpLa() ? "" : " gpage" + (gpRepli() ? " gp-r" : "") + (gpX() ? " gp-x" + gpX() : "") + (ui.seg === "scores" ? " gp-s" : "") + (ui.stickers ? " gp-p" : "");
function gpNeuf() { ui.gpR = null; ui.gpX = null; ui.gpF = null; ui.seg = "chat"; ui.gpS = "day"; ui.stickers = false; ui.reactOpen = null; GPF.cle = ""; } // on arrive sur la page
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
const gpDit = (L, mot) => gpTop(L).map(x => `${gpRang(x.r)} ${gpNom(x.p)}, ${fmtNum(x.v)} ${mot}${mot === "points" && x.p.gems ? `, ${fmtNum(x.p.gems)} boussoles` : ""}`).join(" ; ");
function gpPod(L, o = {}) { // o.det : jour, chaque marche ouvre le détail des points ; o.t : animation d'arrivée commencée il y a t ms
  return `<span class="gp-sn${o.t === undefined ? "" : " arr"}"${o.t ? ` style="--t:${-Math.round(o.t)}ms"` : ""}>${[1, 0, 2].map(i => {
    const x = L[i]; if (!x) return `<span class="gp-k k${i + 1} vide"><span class="gp-ma"></span></span>`;
    const h = `<span class="gp-ro">${x.r === 1 ? GP_COUR : ""}${avatar(x.p)}<i class="gp-rk num">${x.r}</i></span><span class="gp-ma"><b class="num">${fmtNum(x.v)}${o.sea ? I.compass(15) : ""}</b><u>${gpNom(x.p)}</u>${o.sea ? "" : gpGain(x.p)}</span>`, c = `gp-k k${i + 1}${x.p.me ? " moi" : ""}`;
    return o.det ? `<button class="${c}" data-act="detail" data-v="${esc(x.p.id)}|${o.det}" aria-label="Détail des points de ${esc(x.p.name)}, ${fmtNum(x.v)} points, ${gpRang(x.r)}${x.p.gems ? `, ${fmtNum(x.p.gems)} boussoles` : ""}">${h}</button>` : `<span class="${c}">${h}</span>`;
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
function gpPodium(k, st) {
  const J = gpJour(k), S = gpSaison(st), f = ui.gpF || (J.length ? "day" : "season"), L = f === "day" ? J : S, me = L.find(x => x.p.me), n = J.length;
  const e = gpEcart(L, ""), T = f === "season" ? (me ? [`${gpRang(me.r)} de la saison`, me.v > 0 || e ? e.replace(/^(\d[\d\s\u202f\u00a0]*)/, "$1 boussoles ").replace("  ", " ") : ""] : ["La saison commence", "Aucune boussole pour l’instant"])
    : !n ? ["À qui l’or ?", "Personne n’a encore joué"] : !me ? ["Le podium", n === 1 ? `${gpNom(J[0].p)} a déjà joué` : `${n} joueurs ont déjà joué`] : [`${fmtNum(me.v)} pts${gpTop(L).includes(me) ? "" : " " + gpGain(me.p)}`, n === 1 ? "Tu ouvres le classement" : `${gpRang(me.r)}, ${e}`];
  const mot = f === "day" ? "points" : "boussoles", tg = (v, t) => `<button data-act="gpface" data-v="${v}" aria-pressed="${f === v}">${t}</button>`;
  return { L, mot, html: `<section class="gp-po" aria-label="Podium"><div class="gp-ti"><span><b>${T[0]}</b><small>${T[1]}</small></span><span class="gp-tg" role="group" aria-label="Podium du jour ou de la saison">${tg("day", "Jour")}${tg("season", "Saison")}</span></div>
    <button class="gp-pb" data-act="gpvoir" data-v="${f}" aria-label="${L.length ? gpDit(L, mot) + ". " : ""}${f === "day" ? "Voir les scores du jour" : "Voir les courbes de la saison"}">${gpPod(L, { sea: f === "season", t: gpRepli() || gpX() === "jeu" ? undefined : gpArrive((SRV.gid || "local") + f, L) })}</button></section>` };
}

/* ---------- le jeu du jour ---------- */
function gpJeuEtat(k) {
  const mt = myToday(), n = triesOf(k), left = Math.max(0, n - mt.used), s = typeof srvSecondsLeft === "function" ? srvSecondsLeft() : null, d = new Date(), r = s !== null ? s : 86400 - (d.getHours() * 3600 + d.getMinutes() * 60);
  const puce = !left ? `Nouveau jeu dans ${r >= 3600 ? Math.floor(r / 3600) + " h" : Math.max(1, Math.ceil(r / 60)) + " min"} ›` : mt.used ? "1 essai restant ›" : n > 1 ? "3 manches ›" : "1 seul essai ›";
  return { left, n, puce, mot: mt.used ? "Rejouer" : "Jouer", mt };
}
function gpJeu(k, replie) {
  const fmt = fmtOf(k), F = FORMATS[fmt], E = gpJeuEtat(k), nom = esc(F.name), go = c => !E.left ? "" : ui.busyPlay ? `<button class="${c}" disabled>Connexion…</button>` : `<button class="${c}" data-act="play" aria-label="${E.mot} : ${nom}">${E.mot}</button>`;
  const plus = [srvOn() && SRV.boost && SRV.boost.active_today ? "Boost actif" : srvOn() && SRV.boost && SRV.boost.can_use && !E.mt.used ? "Boost ×1,5" : "", srvOn() && (SRV.catchup || []).length ? `${SRV.catchup.length} à rattraper` : "", srvLost() ? "" : gpInfo()].filter(Boolean).slice(0, 2);
  const grand = `<section class="today gp-j" aria-label="Jeu du jour"><button class="cover coverbtn" data-act="jeudet" aria-haspopup="dialog" aria-label="${nom}. ${E.puce.replace(" ›", "")}${plus.length ? ". " + plus.join(", ") : ""}. Voir le détail du jeu">${art(fmt, k)}${labels(E.puce, nom)}${plus.length ? `<span class="gp-pl">${plus.map(x => `<i>${x}</i>`).join("")}</span>` : ""}</button>${go(`btn${firstRun() ? " pulse" : ""}`)}</section>`;
  const bande = `<section class="today gp-b" aria-label="Jeu du jour" style="--g:${F.color}"><button class="${replie ? "cover" : ""} gp-bc" data-act="jeudet" aria-haspopup="dialog" aria-label="${nom}. ${E.puce.replace(" ›", "")}. Voir le détail du jeu"><span class="labels"><span class="lab">${nom}</span></span>${E.left ? "" : `<span class="gp-de">${E.puce.replace("Nouveau jeu dans", "Prochain :")}</span>`}</button>${go("gp-go")}</section>`;
  return replie ? bande + grand : grand + bande; // « .today .cover » en tête : c'est là que se pose l'entrée dans le groupe (pY_reveal.js)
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
  const k = today(), R = gpRepli(), P = gpPodium(k, standings(k)), sc = ui.seg === "scores"; if (!sc) chatMarkSeen();
  const mini = `<button class="gp-mp" data-act="gpouvre" aria-label="${P.L.length ? gpDit(P.L, P.mot) : "À qui l’or ? Personne n’a encore joué"}. Agrandir le podium">${P.L.length ? gpPod(P.L, { sea: P.mot === "boussoles" }) : `<span class="gp-vi">À qui l’or ?</span>`}<svg class="gp-ch" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button>`;
  const tab = (v, t) => `<button role="tab" data-act="seg" data-v="${v}" aria-selected="${(v === "scores") === sc}">${t}</button>`;
  return `${gpHead()}<div class="gp-g">${gpAvis(k)}${gpJeu(k, R || gpX() === "pod")}${mini}${P.html}</div>
  <div class="gp-d"><div class="gp-cs" role="tablist" aria-label="Chat ou scores">${tab("chat", "Chat")}${tab("scores", "Scores")}</div>${sc ? vScores(k) : vFeed(k) + vComposer()}</div>`;
}
function vScores(k) {
  const sea = ui.gpS === "season", res = dayResults(k), b = (v, t) => `<button data-act="gps" data-v="${v}" aria-pressed="${(v === "season") === sea}">${t}</button>`;
  return `<div class="gp-sc" id="gpsc" tabindex="0" role="region" aria-label="Scores"><div class="gp-jr" role="group" aria-label="Période">${b("day", "Aujourd’hui")}${b("season", `Saison ${seasonOf(k).n}`)}</div>
    ${sea ? vSeasonBody(true) : `${res.played.length ? vRanking(k, null, { pod: 1 }) : `<div class="gp-po seul"><div class="gp-ti"><span><b>À qui l’or ?</b><small>Personne n’a encore joué</small></span></div>${gpPod([])}</div>`}<button class="linkbtn plainlink" data-act="peekday">Voir les jours précédents</button>${pointsLink()}`}</div>`;
}

/* ---------- le chat : les messages d'un même joueur se suivent, les parties jouées sont dites en une ligne ---------- */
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
  }).join("");
  return `<div class="feed gp-fe" tabindex="0" role="region" aria-label="Le chat du groupe">${li || `<p class="note center">${srvOn() ? "Personne n’a encore joué ni écrit aujourd’hui. Lance le jeu, ou dis bonjour à ton groupe." : "Personne n’a encore joué aujourd’hui. Lance le jeu."}</p>`}</div>`;
}
function vComposer() {
  const o = !!ui.stickers, gif = ui.stkMode === "gif";
  return `${o ? `<button class="gp-vo" data-act="stkclose" aria-label="Fermer le panneau" tabindex="-1"></button>` : ""}<div class="composer gp-co">${ui.chatMsg ? `<p class="chatmsg" id="chatmsg" role="status">${esc(ui.chatMsg)}</p>` : ""}${o ? stickerPanel() : ""}<form id="msgForm"><button type="button" class="gp-fa" data-act="stkopen" aria-label="Mimiques" aria-expanded="${o && !gif}">${gpFam(store.profile.pet, { fine: "malin", mood: "joy" })}</button>${gifOn() ? `<button type="button" class="gp-gi" data-act="gifopen" aria-expanded="${o && gif}">GIF</button>` : ""}<input id="msg" maxlength="200" placeholder="Écrire un message…" autocomplete="off" aria-label="Message au groupe"><button type="submit" class="sendbtn" aria-label="Envoyer"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button></form></div>`;
}

/* ---------- le fil : ancré sur les derniers messages, gardé en place quand la page se réaffiche ---------- */
const GPF = { cle: "", bas: true, y: 0, geste: 0, el: null, sy: 0 }; let gpRO = null;
const gpFil = () => document.querySelector(".gp-fe"), gpBas = f => f.scrollHeight - f.scrollTop - f.clientHeight;
function gpAvant() { const f = gpFil(), s = document.getElementById("gpsc"); if (f) { GPF.y = f.scrollTop; GPF.bas = gpBas(f) < 24; } GPF.sy = s ? s.scrollTop : 0; } // avant un réaffichage
function gpApres() {
  const s = document.getElementById("gpsc"); if (s && GPF.sy) s.scrollTop = GPF.sy;
  const f = gpFil(); if (!f) { GPF.cle = ""; return; } const cle = (SRV.gid || "local") + today(), neuf = cle !== GPF.cle; GPF.cle = cle; GPF.el = f; if (neuf) GPF.bas = true;
  f.scrollTop = GPF.bas ? f.scrollHeight : GPF.y;
  const o = ui.reactOpen && f.querySelector(".rxpick"); if (o) (o.closest(".gp-ev,.gp-m") || o).scrollIntoView({ block: "nearest" });
  if (gpRO) gpRO.disconnect(); if (window.ResizeObserver) { gpRO = new ResizeObserver(() => { if (f.isConnected) gpColle(f); }); gpRO.observe(f); }
  f.addEventListener("load", () => gpColle(f), true); // GIF arrivé après coup
  f.addEventListener("scroll", () => { const d = gpBas(f), monte = f.scrollTop < GPF.y; GPF.y = f.scrollTop; GPF.bas = d < 24; if (monte && d > 60 && performance.now() - GPF.geste < 700) gpPlie(true); }, { passive: true });
}
["wheel", "touchmove", "keydown"].forEach(t => document.addEventListener(t, e => { if (e.target.closest && e.target.closest(".gp-fe")) GPF.geste = performance.now(); }, { passive: true }));
function gpPlie(r) { // sans réafficher la page : le champ garde le clavier, le fil garde sa place
  if (!gpLa() || gpRepli() === r || gpGrand()) return; const f = gpFil(), d = f ? gpBas(f) : 0; ui.gpR = r; $app.classList.toggle("gp-r", r);
  if (f) { f.scrollTop = GPF.bas ? f.scrollHeight : f.scrollHeight - f.clientHeight - d; GPF.y = f.scrollTop; }
}
function gpColle(f) { if (GPF.bas && performance.now() - GPF.geste > 500) f.scrollTop = f.scrollHeight; } // jamais pendant un geste du joueur
function chatToEnd() { const f = gpFil(); if (!f || game || ui.sheet) return; f.scrollTop = f.scrollHeight; GPF.bas = true; GPF.y = f.scrollTop; }
document.addEventListener("focusin", e => {
  if (e.target.id !== "msg" || !gpLa()) return;
  if (ui.stickers) { ui.stickers = false; $app.classList.remove("gp-p"); $app.querySelectorAll(".gp-vo,.stkpanel").forEach(x => x.remove()); $app.querySelectorAll(".gp-co [aria-expanded=true]").forEach(x => x.setAttribute("aria-expanded", "false")); }
  gpPlie(true); chatToEnd();
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && ui.stickers && gpLa() && !ui.sheet && !ui.confirm) { e.preventDefault(); gpFerme(); } });
function gpFerme() { const g = ui.stkMode === "gif"; ui.stickers = false; render(); const b = $app.querySelector(g ? ".gp-gi" : ".gp-fa"); if (b) b.focus({ preventScroll: true }); }
let gpW = 0; addEventListener("resize", () => { const v = [gpGrand(), innerWidth >= 640].join(); if (gpW && v !== gpW && gpLa() && !game && document.activeElement.id !== "msg") render(); gpW = v; });
function gpAct(a, v) { // actions de la page (appelé par p5_ui)
  if (a === "gpface") { ui.gpF = v; render(); announce(v === "day" ? "Podium du jour" : "Podium de la saison"); }
  else if (a === "gpvoir") { ui.seg = "scores"; ui.gpS = v; if (v === "season") ui.chartMode = "lines"; GPF.sy = 0; render(); gpFocus("scores"); }
  else if (a === "gpouvre") { if (innerHeight < 740 || innerWidth >= 640) { ui.seg = "scores"; ui.gpS = "day"; render(); gpFocus("scores"); } else { ui.gpR = false; ui.gpX = "pod"; render(); const b = $app.querySelector("[data-act=gpface]"); if (b) b.focus({ preventScroll: true }); } }
  else if (a === "gps") { ui.gpS = v; ui.rankAll = false; const s = document.getElementById("gpsc"); if (s) s.scrollTop = 0; render(); }
  else if (a === "jeudet") { ui.sheet = "jeu"; ui.stickers = false; render(); updateCountdown(); }
}
function gpFocus(v) { const b = $app.querySelector(`.gp-cs [data-v="${v}"]`); if (b) b.focus({ preventScroll: true }); }
