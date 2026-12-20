/* ============ FIN DE SAISON (v31) : cérémonie, titres, trophées, palmarès, carte à partager, bandeaux de saison ============
   Les données viennent du serveur (season_recap, season_hall, my_trophies) ; les titres, forts / faibles et le rival se calculent ici,
   à partir des mêmes données pour tout le monde. Uniquement des fonctions déclarées (hoisting) : fichier chargé avant pB_logic. */
SRV.trophies = []; SRV.hall = {}; SRV.cerBusy = false;
const CER_STEPS = ["intro", "podium", "bilan", "forts", "rival", "titres", "prix"];

/* ---------- chargement ---------- */
async function srvLoadTrophies() {
  const r = await srvRpc("my_trophies");
  if (Array.isArray(r)) SRV.trophies = r;
}
async function srvLoadHall(gid) {
  const r = await srvRpc("season_hall", { p_group: gid });
  if (Array.isArray(r)) SRV.hall[gid] = r;
  if (ui.sheet === "hall" && !game) render();
}
const cerSeen = () => (store.profile && store.profile.seasonSeen) || {};
function cerMarkSeen(gid, n) { if (!store.profile) return; store.profile.seasonSeen = { ...cerSeen(), [gid]: n }; save(); }
// au lancement : une cérémonie à voir pour chaque groupe dont une saison est terminée depuis ma dernière visite
async function srvCheckCeremony() {
  if (!srvOn() || srvLost() || SRV.cerBusy || game || ui.sheet || ui.confirm) return;
  SRV.cerBusy = true;
  try {
    for (const g of SRV.groups) {
      const cur = seasonOfIn(sAnchorOf(g), today()).n; if (cur < 2) continue; // chaque groupe a sa propre saison (v85)
      const last = cur - 1; if ((cerSeen()[g.id] || 0) >= last) continue;
      const r = await srvRpc("season_recap", { p_group: g.id, p_season: last });
      if (!r || r.error === "not_final" || r.error === "offline") continue; // on réessaiera
      if (!r.ok || game || ui.sheet) continue; // refus ou erreur passagère : jamais marquée comme vue, on réessaiera (avant : une simple erreur la faisait disparaître)
      const me = (r.players || []).find(p => p.id === myUid());
      if (!me || (r.players || []).length < 2) { cerMarkSeen(g.id, last); continue; } // pas joué cette saison, ou joué seul : pas de cérémonie
      cerMarkSeen(g.id, last); cerShow(r); await srvLoadTrophies(); break;
    }
  } catch (e) {} finally { SRV.cerBusy = false; }
}
async function cerOpen(gid, season) {
  ui.toast = ""; const r = await srvRpc("season_recap", { p_group: gid, p_season: +season });
  if (!r || !r.ok) {
    ui.hallMsg = r && r.error === "not_final" ? "La cérémonie arrive : on attend le score d'une partie lancée juste avant 14 h 30. Au plus tard à 15 h 30, heure de Barcelone." : r && r.error === "offline" ? "Pas de connexion. Réessaie dans un instant." : "Cette cérémonie n'est pas disponible pour le moment.";
    if (ui.sheet !== "hall") { ui.sheet = "hall"; if (gid) srvLoadHall(gid); } // sans fenêtre ouverte, le message restait invisible
    render(); return;
  }
  cerShow(r);
}
function cerShow(r) { ui.cer = { step: 0, d: r, a: cerAnalyse(r, myUid()) }; ui.sheet = "cer"; render(); }

/* ---------- analyse : titres, forts, faibles, rival ---------- */
const cerFmtName = f => (FORMATS[f] && FORMATS[f].name) || f || "un jeu";
const cerRel = r => (r.n > 1 ? (r.p - 1) / (r.n - 1) : null); // 0 = 1er, 1 = dernier
const CER_TITLES = [
  { id: "regulier", ico: "📅", name: "Le Régulier", min: p => p.days >= 10, score: p => p.days * 1e6 + p.total, why: p => `${p.days} jours joués sur ${CONFIG.seasonDays}` },
  { id: "sprinteur", ico: "⚡", name: "Le Sprinteur", min: p => p.days >= 8 && p.secs > 0, score: p => -p.secs, why: p => `${p.secs} s de réflexion par partie en moyenne` },
  { id: "erudit", ico: "🎓", name: "L'Érudit", min: p => p.days >= 8, score: p => p.avg, why: p => `${fmtNum(p.avg)} points de moyenne` },
  { id: "revenant", ico: "🔥", name: "Le Revenant", min: p => p.early != null && p.late != null && p.early - p.late >= 0.15, score: p => p.early - p.late, why: p => "il a remonté le classement du jour au fil de la saison" },
  { id: "poison", ico: "🧗", name: "Le Grimpeur", min: p => p.beaten >= 5, score: p => p.beaten, why: p => `${p.beaten} places devancées sur la saison` }
];
function cerTitles(P) {
  const out = {}; // id joueur -> { ico, name, why }
  P.filter(p => p.rank === 1).forEach(p => { out[p.id] = { ico: "👑", name: p.rank === 1 && P.filter(x => x.rank === 1).length > 1 ? "Co-champion" : "Le Champion", why: "1re place de la saison" }; });
  CER_TITLES.forEach(t => {
    const pool = P.filter(p => !out[p.id] && t.min(p)).sort((a, b) => t.score(b) - t.score(a));
    if (pool[0]) out[pool[0].id] = { ico: t.ico, name: t.name, why: t.why(pool[0]) };
  });
  P.forEach(p => { if (!out[p.id]) out[p.id] = p.wins > 0 ? { ico: "⚔️", name: "Le Chasseur de victoires", why: `${p.wins} victoire${p.wins > 1 ? "s" : ""} du jour` } : p.days >= 10 ? { ico: "💙", name: "Le Fidèle", why: `${p.days} jours joués` } : { ico: "🌱", name: "L'Explorateur", why: "la saison prochaine sera la bonne" }; });
  return out;
}
function cerAnalyse(d, meId) {
  const P = d.players, R = d.rows, me = P.find(p => p.id === meId) || null, mine = R.filter(r => r.u === meId).sort((a, b) => (a.d < b.d ? -1 : 1));
  const A = { P, me, titles: cerTitles(P), mine, highs: [], lows: [], rival: null };
  const multi = mine.filter(r => r.n > 1);
  if (me) {
    const bestRow = mine.reduce((m, r) => (!m || r.b > m.b ? r : m), null), win = multi.filter(r => r.p === 1);
    if (bestRow) A.highs.push(["⭐", `Meilleur score : <b>${fmtNum(bestRow.b)} pts</b> (${esc(cerFmtName(bestRow.f))}, ${shortDate(bestRow.d)})`]);
    if (win.length) A.highs.push(["🏆", `<b>${win.length} victoire${win.length > 1 ? "s" : ""}</b> du jour${win.length === 1 ? ` : ${esc(cerFmtName(win[0].f))}, ${shortDate(win[0].d)}` : ""}`]);
    let run = 1, best = mine.length ? 1 : 0; for (let i = 1; i < mine.length; i++) { run = mine[i].d === addDays(mine[i - 1].d, 1) ? run + 1 : 1; best = Math.max(best, run); }
    if (best >= 2) A.highs.push(["🔥", `Plus longue série : <b>${best} jours</b> de suite`]);
    if (me.beaten > 0) A.highs.push(["⚔️", `<b>${me.beaten}</b> place${me.beaten > 1 ? "s" : ""} devancée${me.beaten > 1 ? "s" : ""} en tout`]);
    const gain = mine.reduce((m, r) => (!m || r.g > m.g ? r : m), null);
    if (gain && gain.g > 0) A.highs.push(["🧭", `Plus gros gain : <b>+${fmtNum(gain.g)} boussoles</b> le ${shortDate(gain.d)}`]);
    A.best = best;
    const worst = multi.reduce((m, r) => (!m || cerRel(r) > cerRel(m) || (cerRel(r) === cerRel(m) && r.b < m.b) ? r : m), null);
    if (worst && cerRel(worst) >= 0.5) A.lows.push(["🌧️", `Ton jour sans : <b>${esc(cerFmtName(worst.f))}</b>, ${shortDate(worst.d)} (n°${worst.p} sur ${worst.n})`]);
    const byF = {}; multi.forEach(r => { (byF[r.f] = byF[r.f] || []).push(cerRel(r)); });
    const fl = Object.entries(byF).map(([f, a]) => [f, a.reduce((s, x) => s + x, 0) / a.length, a.length]).sort((a, b) => b[1] - a[1] || b[2] - a[2])[0];
    if (fl && fl[1] >= 0.4) A.lows.push(["💀", `Ta bête noire : <b>${esc(cerFmtName(fl[0]))}</b> (rang moyen dans le bas du classement)`]);
    const miss = CONFIG.seasonDays - mine.length;
    if (miss > 0) A.lows.push(["📭", `<b>${miss} jour${miss > 1 ? "s" : ""}</b> sans jouer : il y a de la place pour la saison suivante`]);
    if (!A.lows.length) A.lows.push(["✨", "Rien à signaler : une saison sans faute !"]);
    // rival : le joueur le plus proche de ton total (à égalité, celui qui est devant)
    const others = P.filter(p => p.id !== meId).sort((a, b) => Math.abs(a.total - me.total) - Math.abs(b.total - me.total) || a.rank - b.rank), rv = others[0];
    if (rv) {
      const theirs = new Map(R.filter(r => r.u === rv.id).map(r => [r.d, r])); let ahead = 0, behind = 0, tie = 0, together = 0;
      mine.forEach(r => { const o = theirs.get(r.d); if (!o) return; together++; if (r.b > o.b) ahead++; else if (r.b < o.b) behind++; else tie++; });
      A.rival = { p: rv, ahead, behind, tie, together, gap: rv.total - me.total };
    }
  }
  const top = R.reduce((m, r) => (!m || r.b > m.b ? r : m), null);
  A.groupTop = top ? { r: top, p: P.find(p => p.id === top.u) } : null;
  A.games = R.length;
  return A;
}

/* ---------- affichage ---------- */
function cerPerson(p, cls = "md") { return avatar({ id: p.id, name: p.name, color: colorOf(p.id), pet: p.pet || defaultPet("renard"), photo: p.id === myUid() ? store.profile.photo : (SRV.photos[p.id] || {}).d }, cls); }
const CER_MEDAL = ["🥇", "🥈", "🥉"];
function cerStep(c) {
  const d = c.d, A = c.a, me = A.me, st = CER_STEPS[c.step], P = A.P, toiTag = p => (p.id === myUid() ? toi : "");
  if (st === "intro") {
    const n = P.length;
    return `<div class="cerhero"><span class="kicker">${esc(d.group)}</span><h2 class="cerbig">Saison ${d.season} terminée</h2><p class="muted">${shortDate(d.d1)} – ${shortDate(d.d2)}</p>
      <div class="certrophy" aria-hidden="true">🏆</div>
      <p>${n} joueurs, ${fmtNum(A.games)} parties jouées${A.groupTop ? `.<br>Meilleur score de la saison : <b>${fmtNum(A.groupTop.r.b)} pts</b> par <b>${esc(A.groupTop.p ? A.groupTop.p.name : "?")}</b> (${esc(cerFmtName(A.groupTop.r.f))}).` : "."}</p>
      <p class="note">Prêt à découvrir le podium ?</p></div>`;
  }
  if (st === "podium") {
    const top = P.filter(p => p.rank <= 3), col = i => top.filter(p => p.rank === i + 1);
    const slot = i => col(i).map(p => `<div class="pod pod${i + 1}" style="--d:${(2 - i) * 0.9 + 0.2}s"><span class="medal" aria-hidden="true">${CER_MEDAL[i]}</span>${cerPerson(p, "lg")}<b>${esc(p.name)}${toiTag(p)}</b><span class="num">${fmtNum(p.total)} ${I.compass(14)}</span><i class="bar"></i></div>`).join("");
    const order = [1, 0, 2].map(i => slot(i)).join("");
    const meLine = me && me.rank > 3 ? `<p class="note center">Toi : n°${me.rank} sur ${P.length}, ${fmtNum(me.total)} boussoles.</p>` : "";
    return `<div class="cerhero"><span class="kicker">Le podium</span><h2 class="cerbig">${P[0] ? esc(P[0].name) : ""} remporte la saison !</h2></div><div class="podium3">${order}</div>${meLine}`;
  }
  if (st === "bilan") {
    if (!me) return `<p class="note">Tu n'as pas joué cette saison.</p>`;
    const tile = (ic, v, l) => `<div class="ctile"><span aria-hidden="true">${ic}</span><b class="num">${v}</b><small>${l}</small></div>`;
    return `<div class="cerhero"><span class="kicker">Ton bilan</span><h2 class="cerbig">n°${me.rank} sur ${P.length}</h2></div>
      <div class="ctiles">${tile("🧭", fmtNum(me.total), "boussoles")}${tile("📅", me.days + "/" + CONFIG.seasonDays, "jours joués")}${tile("🏆", me.wins, me.wins > 1 ? "victoires" : "victoire")}${tile("🔥", A.best || 0, "jours de série max")}${tile("⭐", fmtNum(me.top), "meilleur score")}${tile("🎯", fmtNum(me.avg), "moyenne")}</div>`;
  }
  if (st === "forts") {
    const li = a => a.map(([ic, t]) => `<li><span aria-hidden="true">${ic}</span><span>${t}</span></li>`).join("");
    return `<div class="cerhero"><span class="kicker">Ta saison en détail</span></div><div class="cerbox good"><b>Temps forts</b><ul class="hl">${li(A.highs)}</ul></div><div class="cerbox bad"><b>Temps faibles</b><ul class="hl">${li(A.lows)}</ul></div>`;
  }
  if (st === "rival") {
    const rv = A.rival; if (!rv) return `<p class="note">Pas de rival cette saison.</p>`;
    const verdict = rv.together === 0 ? "Vous ne vous êtes jamais croisés sur un même jeu." : rv.ahead > rv.behind ? "Dans le face-à-face, tu l'emportes." : rv.ahead < rv.behind ? "Dans le face-à-face, c'est lui qui l'emporte." : "Duel parfaitement équilibré.";
    return `<div class="cerhero"><span class="kicker">Ton meilleur rival</span><h2 class="cerbig">Le duel de la saison</h2></div>
      <div class="duel"><div class="side">${cerPerson(me && P.find(p => p.id === myUid()) || rv.p, "lg")}<b>Toi</b><span class="num">${rv.ahead}</span></div><span class="vs">VS</span><div class="side">${cerPerson(rv.p, "lg")}<b>${esc(rv.p.name)}</b><span class="num">${rv.behind}</span></div></div>
      <p class="center">${rv.together ? `Sur <b>${rv.together}</b> jeu${rv.together > 1 ? "x" : ""} joué${rv.together > 1 ? "s" : ""} tous les deux${rv.tie ? ` (dont ${rv.tie} égalité${rv.tie > 1 ? "s" : ""})` : ""}.` : ""} ${verdict}</p>
      <p class="note center">${rv.gap > 0 ? `Il termine ${fmtNum(rv.gap)} boussoles devant toi (n°${rv.p.rank}).` : rv.gap < 0 ? `Tu termines ${fmtNum(-rv.gap)} boussoles devant lui (n°${rv.p.rank}).` : `Vous finissez à égalité (n°${rv.p.rank}).`}</p>`;
  }
  if (st === "titres") {
    const mt = A.titles[myUid()];
    const rows = P.slice().sort((a, b) => a.rank - b.rank).map(p => { const t = A.titles[p.id]; return `<li class="${p.id === myUid() ? "me" : ""}">${cerPerson(p, "sm")}<span class="tt"><b>${esc(p.name)}${toiTag(p)}</b><small>${t.ico} ${esc(t.name)} · ${esc(t.why)}</small></span></li>`; }).join("");
    return `<div class="cerhero"><span class="kicker">Les titres de la saison</span>${mt ? `<div class="mytitle"><span aria-hidden="true">${mt.ico}</span><h2 class="cerbig">${esc(mt.name)}</h2><p class="muted">${esc(mt.why)}</p></div>` : ""}</div><ul class="ttlist">${rows}</ul>`;
  }
  // prix
  const aw = me ? me.award : 0, rk = me ? me.rank : 0;
  const pr = rk === 1 ? `Fond de familier <b>« Or de champion »</b> débloqué.` : rk > 1 && rk <= 3 ? `Fond de familier <b>« Podium »</b> débloqué.` : "";
  return `<div class="cerhero"><span class="kicker">Ta récompense</span><div class="certrophy" aria-hidden="true">${rk && rk <= 3 ? CER_MEDAL[rk - 1] : "🧭"}</div>
    ${aw ? `<h2 class="cerbig">+${fmtNum(aw)} boussoles</h2><p class="muted">${rk && rk <= 3 ? `Podium : ${[150, 100, 60][rk - 1]}` : ""}${me && me.days >= 14 ? `${rk && rk <= 3 ? " + " : ""}20 d'assiduité (14 jours joués ou plus)` : ""}. Elles sont déjà dans ton portefeuille.</p>` : `<h2 class="cerbig">Merci d'avoir joué !</h2><p class="muted">Joue au moins 14 jours sur 21 pour gagner un bonus d'assiduité la prochaine fois.</p>`}
    ${pr ? `<p>${pr}</p>` : ""}</div>
    <div class="btnline cerend"><button class="btn" data-act="cershare">Partager ma saison</button></div>
    <p class="note center">La saison ${d.season + 1} commence avec un bonus à +0 %. Bonne chance !</p>`;
}
function vCeremonyOld() { // ancienne cérémonie en fenêtre (remplacée par le récap plein cadre, pX_recap.js)
  const c = ui.cer; if (!c) return "";
  const last = c.step === CER_STEPS.length - 1, first = c.step === 0;
  const dots = CER_STEPS.map((s, i) => `<i class="${i === c.step ? "on" : i < c.step ? "past" : ""}"></i>`).join("");
  return `<div class="scrim cer" role="presentation"><div class="sheet cersheet" role="dialog" aria-modal="true" aria-label="Fin de la saison ${c.d.season}" data-stop>
    <div class="cerdots" role="img" aria-label="Étape ${c.step + 1} sur ${CER_STEPS.length}">${dots}</div>
    <div class="cerbody" aria-live="polite" key="${c.step}">${cerStep(c)}</div>
    <div class="btnline cernav">${first ? `<button class="smallbtn ghost" data-act="cerclose">Passer</button>` : `<button class="smallbtn ghost" data-act="cerprev">Retour</button>`}${last ? `<button class="smallbtn" data-act="cerclose">Terminer</button>` : `<button class="smallbtn" data-act="cernext">${first ? "Révéler le podium" : "Suivant"}</button>`}</div>
  </div></div>`;
}

function vCeremony() { return vRecapReal(); } // récap de saison plein cadre : carnet de voyage

/* ---------- « Comment sont comptés les points ? » (v86) : la règle complète, dans le jeu ---------- */
const pointsLink = (cls = "smallbtn ghost rkall") => `<button type="button" class="${cls}" data-act="points">Comment sont comptés les points ?</button>`;
function vPointsSheet() {
  const k = today(), now = multAt(k), half = CONFIG.gemsMax / 2;
  const coef = m => `Facile ${fmtMult(m[0])}, Moyen ${fmtMult(m[1])}, Difficile ${fmtMult(m[2])}`;
  const sec = (t, items) => `<section class="ptsec"><h4>${t}</h4><ul>${items.map(x => `<li>${x}</li>`).join("")}</ul></section>`;
  return `<div class="scrim" data-act="closesheet"><div class="sheet points" role="dialog" aria-label="Comment sont comptés les points" data-stop>
    <div class="sheethead"><div><h3>Comment sont comptés les points ?</h3><div class="muted">Des points à chaque jeu, puis des boussoles pour le classement.</div></div></div>
    ${sec("1. Ton score du jour", [
      "Un jeu compte 3 manches. Tu choisis la difficulté avant chacune.",
      `Chaque manche est multipliée selon la difficulté : <b>${coef(now)}</b>.${k < MULT_FROM ? ` À partir du ${shortDate(MULT_FROM)} : ${coef(MULT_NEW)}.` : ""}`,
      "Tu as 2 essais : le meilleur compte. (Méga-quiz du dimanche : 1 essai.)",
      "Boost (une fois par saison dans chaque groupe, à activer avant de jouer) : ton score du jour compte ×1,5."
    ])}
    ${sec(`2. Les boussoles du jeu (jusqu'à ${CONFIG.gemsMax})`, [
      `<b>Ta place, jusqu'à ${half}</b> : le 1er a tout, le dernier 0, quel que soit le nombre de joueurs. Ex æquo : même place.`,
      `<b>Ton score, jusqu'à ${half}</b> : ton score comparé au maximum possible du jeu (3 manches réussies à 100 % en Difficile).`,
      "<b>Bonus de saison</b> : +5 % par jour (jour 1 : +0 %, jour 21 : +100 %).",
      "<b>Dimanche</b> : les boussoles sont doublées.",
      "Il faut au moins 2 joueurs pour gagner des boussoles."
    ])}
    <div class="ptex"><b>Exemple</b><span>En semaine, au jour 11 de la saison : tu finis 2e sur 10, avec 700 points sur 1 350 possibles.</span>
      <span>Place : 89. Score : 52. Base : <b>141</b>. Bonus +50 % : 71. Total : <b>212 boussoles</b>.</span></div>
    ${sec("3. Les rattrapages", [
      "Un jeu rattrapé entre dans <b>le même classement</b> que les autres : si tu fais mieux, ils reculent. Leurs boussoles et la victoire du jour peuvent donc changer.",
      "Un seul essai. Tu touches les boussoles et le bonus du jour rattrapé. Un rattrapage ne compte pas dans la série."
    ])}
    ${sec("4. Le classement de la saison", [
      "C'est <b>l'addition de tes boussoles</b> sur les 21 jours. Une victoire ne rapporte rien de plus que ses boussoles : la régularité compte autant.",
      "Le classement reste visible jusqu'au dernier jour.",
      "En fin de saison : +150, +100 et +60 boussoles pour le podium, et +20 à partir de 14 jours joués (pour ton portefeuille).",
      "Pour les succès et les familiers, une victoire ne compte qu'une fois le jour terminé."
    ])}
    <button class="btn ghost" data-act="closesheet">Fermer</button>
  </div></div>`;
}
/* ---------- palmarès du groupe ---------- */
function vHall() {
  const g = SRV.group, hall = g && SRV.hall[g.id], uid = myUid();
  const items = !hall ? `<p class="note">Chargement du palmarès…</p>` : !hall.length ? `<p class="note">Pas encore de saison terminée dans ce groupe : le premier podium arrive à la fin de la saison ${seasonOf(today()).n}.</p>`
    : hall.map(h => `<li class="hallrow"><div class="hh"><b>Saison ${h.season}</b><button class="smallbtn ghost" data-act="ceropen" data-v="${esc(g.id)}|${h.season}">Revoir la cérémonie</button></div><ol class="hpod">${h.top.map(p => `<li class="${p.id === uid ? "me" : ""}"><span aria-hidden="true">${CER_MEDAL[p.rank - 1] || ""}</span>${cerPerson(p, "sm")}<b>${esc(p.name)}${p.id === uid ? toi : ""}</b><span class="num">${fmtNum(p.total)}</span></li>`).join("")}</ol></li>`).join("");
  return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Palmarès" data-stop>
    <div class="sheethead"><div><h3>Palmarès</h3><div class="muted">${esc(g ? g.name : "")} · les champions de chaque saison</div></div></div>
    ${ui.hallMsg ? `<p class="err" role="alert">${esc(ui.hallMsg)}</p>` : ""}
    <ul class="halllist">${items}</ul>
    <button class="btn ghost" data-act="closesheet">Fermer</button></div></div>`;
}
// trophées du profil : mes places sur un podium, tous groupes confondus
function trophyBlock() {
  const t = SRV.trophies || []; if (!srvOn()) return "";
  const body = t.length ? `<ul class="trlist">${t.map(x => `<li><button class="hrow" data-act="ceropen" data-v="${esc(x.group_id)}|${x.season}"><span class="medal" aria-hidden="true">${CER_MEDAL[x.rank - 1]}</span><span class="grow"><b>Saison ${x.season}</b><small>${esc(x.group)}</small></span><b class="num">${fmtNum(x.total)}<small> 🧭</small></b></button></li>`).join("")}</ul>` : `<p class="note">Termine sur le podium d'une saison pour décrocher ton premier trophée. Chaque saison dure ${CONFIG.seasonDays} jours.</p>`;
  return `<section class="trophies" aria-label="Trophées de saison"><div class="kicker">Trophées de saison</div>${body}</section>`;
}

/* ---------- bandeaux de saison (dernier jour, nouvelle saison) ---------- */
function seasonLeft(k) { return CONFIG.seasonDays - dayInSeason(k); }
// v91 : le classement reste visible jusqu'au bout (le masquage des 3 derniers jours a été retiré à la demande du propriétaire)
// v115 : fil doré fin (indice visuel du lore « Le Fil ») : progression du jour avant l'Appel de 14 h 30, ou tension de la saison
function filThread(pct, label) {
  const p = Math.max(0, Math.min(1, pct || 0)), w = Math.round(p * 100);
  return `<div class="fil" role="img" aria-label="${esc(label)} : ${w} %"><i style="--w:${w}%"></i></div>`;
}
function seasonBanner() {
  const k = today(), left = seasonLeft(k), n = seasonOf(k).n; if (!store.profile || !store.profile.pet) return "";
  const thread = filThread(dayInSeason(k) / CONFIG.seasonDays, "Tension de la saison");
  if (left === 0) return `<div class="sbanner gold" role="note"><b>🏁 Dernier jour de la saison ${n}</b><span>Bonus à +100 % : chaque place compte double. Le classement final et la cérémonie arrivent demain à 14 h 30.</span>${thread}</div>`;
  if (left <= 2) return `<div class="sbanner" role="note"><b>⏳ Plus que ${left + 1} jours</b><span>Les derniers jours rapportent le plus de boussoles : tout peut encore bouger.</span>${thread}</div>`;
  if (dayInSeason(k) === 1 && n > 1) {
    const g = srvOn() && SRV.group, has = g && (SRV.hall[g.id] || []).some(h => h.season === n - 1);
    return `<div class="sbanner" role="note"><b>🌱 Nouvelle saison : la saison ${n}</b><span>Les compteurs repartent à zéro, le bonus aussi. Revanche pour tout le monde !${has ? "" : ""}</span>${g ? `<button class="smallbtn ghost" data-act="ceropen" data-v="${esc(g.id)}|${n - 1}">Revoir la cérémonie de la saison ${n - 1}</button>` : ""}</div>`;
  }
  return "";
}

/* ---------- carte à partager (image) ---------- */
async function cerShareCard(c) { // v147 : même esprit que le visa d'arrivée (page de carnet, rang tamponné, ton Veilleur)
  const A = c.a, me = A.me, d = c.d, W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const x = cv.getContext("2d"), uid = myUid(), t = me && A.titles[uid], rk = me ? me.rank : 0;
  try { await Promise.all(["800 40px Unbounded", "700 40px Nunito"].map(f => document.fonts.load(f))); } catch (e) {}
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#3A2C8C"); g.addColorStop(1, "#15102E"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
  x.save(); x.translate(W / 2, 700); x.rotate(-0.028); x.shadowColor = "rgba(0,0,0,.3)"; x.shadowOffsetY = 18; x.fillStyle = "#FFF6EC"; rr(-420, -560, 840, 1120, 44); x.fill(); x.shadowColor = "transparent";
  x.textAlign = "center"; x.fillStyle = "#6B5BE2"; x.font = "800 34px Unbounded, Nunito, sans-serif"; x.fillText("MÉRIDIEN · VISA D'ARRIVÉE", 0, -480);
  x.fillStyle = "#2A2333"; x.font = "700 40px Nunito, sans-serif"; x.fillText("Saison " + d.season + " · " + d.group, 0, -420);
  x.strokeStyle = "rgba(42,35,51,.25)"; x.lineWidth = 3; x.setLineDash([2, 12]); x.lineCap = "round"; x.beginPath(); x.moveTo(-340, -385); x.lineTo(340, -385); x.stroke(); x.setLineDash([]);
  const col = rk === 1 ? "#B97A06" : rk === 2 ? "#5C6E99" : rk === 3 ? "#A85A26" : "#4C3EBE", big = rk ? rk + (rk === 1 ? "er" : "e") : "";
  x.save(); x.translate(0, -170); x.rotate(-0.16); x.strokeStyle = col; x.fillStyle = col;
  x.lineWidth = 12; x.beginPath(); x.arc(0, 0, 190, 0, 7); x.stroke(); x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 170, 0, 7); x.stroke();
  x.lineWidth = 4; x.setLineDash([6, 12]); x.beginPath(); x.arc(0, 0, 104, 0, 7); x.stroke(); x.setLineDash([]);
  const ring = ("CLASSEMENT FINAL · SAISON " + d.season + " · MÉRIDIEN · ").toUpperCase(), n = ring.length; x.font = "800 25px Unbounded, Nunito, sans-serif";
  for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + (k + .5) / n * Math.PI * 2; x.save(); x.rotate(a + Math.PI / 2); x.fillText(ring[k], 0, -138); x.restore(); }
  x.font = (big.length > 2 ? "800 84px" : "800 120px") + " Unbounded, Nunito, sans-serif"; x.fillText(big, 0, 40); x.restore();
  x.fillStyle = "#2A2333"; x.font = "800 62px Nunito, sans-serif"; x.fillText(me ? me.name : "", 0, 110);
  if (t) { x.fillStyle = "#6B5BE2"; x.font = "700 44px Nunito, sans-serif"; x.fillText(t.ico + "  " + t.name, 0, 176); }
  const stats = me ? [[fmtNum(me.total), "boussoles"], [me.days + "/" + CONFIG.seasonDays, "jours tenus"], [String(me.wins), me.wins > 1 ? "victoires" : "victoire"]] : [];
  stats.forEach(([v, l], i) => { const cx = -250 + i * 250; x.fillStyle = "#2A2333"; x.font = "800 66px Nunito, sans-serif"; x.fillText(v, cx, 330); x.fillStyle = "rgba(42,35,51,.7)"; x.font = "700 32px Nunito, sans-serif"; x.fillText(l, cx, 380); });
  x.fillStyle = "rgba(42,35,51,.55)"; x.font = "800 20px Unbounded, Nunito, sans-serif"; x.fillText("SAISON<" + d.season + "<<RANG<" + String(rk).padStart(2, "0") + "<<<", -90, 480);
  x.restore();
  try { // ton Veilleur, qui dépasse du coin
    const pet = (store.profile && store.profile.pet) || (me && me.pet), svg = pet && petSVG(pet, { mood: "joy" });
    if (svg) { const str = /xmlns=/.test(svg) ? svg : svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'); const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(str);
      await new Promise((ok, ko) => { img.onload = ok; img.onerror = ko; }); x.save(); x.beginPath(); x.arc(905, 1205, 105, 0, 7); x.clip(); x.drawImage(img, 800, 1100, 210, 210); x.restore(); x.strokeStyle = "#FFF6EC"; x.lineWidth = 10; x.beginPath(); x.arc(905, 1205, 105, 0, 7); x.stroke(); }
  } catch (e) {}
  x.textAlign = "center"; x.fillStyle = "rgba(255,255,255,.6)"; x.font = "600 32px Nunito, sans-serif"; x.fillText("Un jeu par jour, entre amis", W / 2 - 90, H - 40);
  return new Promise(res => cv.toBlob(b => res(b), "image/png"));
}
async function cerShare() {
  const c = ui.cer; if (!c) return;
  const blob = await cerShareCard(c); if (!blob) return;
  const file = new File([blob], `meridien-saison-${c.d.season}.png`, { type: "image/png" });
  const text = `Ma saison ${c.d.season} sur Méridien : n°${c.a.me ? c.a.me.rank : "?"} dans « ${c.d.group} » !`;
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  ui.toast = "saved"; render();
}

/* ---------- graphique de la saison (v41, épuré) : part de la gauche, 3 repères horizontaux, toi + le top 3 en couleur ;
   « Voir tous les joueurs » ajoute les autres en traits discrets ---------- */
/* STYLE DU GRAPHIQUE : "voyage" (v52 : ciel étoilé, méridiens, familiers au bout des lignes) ou "classique" (v41). Pour revenir en arrière : mettre "classique". */
const CHART_STYLE = "modes"; // "modes" (v54 : Course + Courbes) | "voyage" (v52) | "classique" (v41)
function seasonChart(st) {
  if (CHART_STYLE === "classique") return seasonChartClassic(st);
  if (CHART_STYLE === "voyage") return seasonChartVoyage(st);
  const mode = chartMode(), all = !!ui.chartAll, list = st.list;
  RACE_ST = st;
  const sw = `<div class="seg chartmode" role="group" aria-label="Type de graphique"><button data-act="chartmode" data-v="race" aria-pressed="${mode === "race"}">Course</button><button data-act="chartmode" data-v="lines" aria-pressed="${mode === "lines"}">Trajectoire</button></div>`;
  const toggle = list.length > 4 ? `<button type="button" class="smallbtn ghost chartall" data-act="chartall" aria-pressed="${all}">${all ? "Voir le top 3 et moi" : "Voir tous les joueurs"}</button>` : "";
  if (mode !== "race") return `${sw}${seasonTraj(st)}<p class="note center light chartnote">Touche un joueur dans la liste pour te comparer à lui.</p>`;
  return `${sw}${seasonRace(st)}<p class="note center light chartnote">Touche un joueur dans la liste pour l’afficher ou le masquer.</p>${toggle}`;
}
let RACE_ST = null;
const chartMode = () => { if (ui.chartMode) return ui.chartMode; let m = ""; try { m = localStorage.getItem("meridien.chartmode") || ""; } catch (e) {} return ui.chartMode = m === "lines" ? "lines" : "race"; };
// qui est visible : par défaut toi + le top 3 ; « Voir tous » = tout le monde ; sinon la sélection faite en touchant les joueurs
const chartOn = (r, list) => ui.chartSel ? ui.chartSel.includes(r.id) : !!(ui.chartAll || r.me || list.slice(0, 3).some(x => x.id === r.id));

/* ---------- mode « Course » (pilote motion) : une barre par joueur, le familier au bout.
   Les lignes restent dans la page d'un jour à l'autre (repérées par data-rid) : seules leur position (translateY),
   la longueur des barres et les chiffres sont animés. L'échelle suit le leader du jour affiché.
   Lecture : ~450 ms par jour, ralentie sur les 3 derniers jours. État de base = état final (réduire les animations). ---------- */
const RACE_H = 66;
let RACE_PLAY = null; // minuterie de lecture en cours
function raceState(st, d) {
  const val = r => r.series[Math.min(d, r.series.length - 1)] || 0, list = st.list;
  const rows = list.filter(r => chartOn(r, list)).sort((a, b) => val(b) - val(a) || a.rank - b.rank), mx = Math.max(1, ...rows.map(val));
  return rows.map((r, i) => ({ r, i, v: val(r), w: val(r) / mx, rk: 1 + list.filter(x => val(x) > val(r)).length }));
}
function raceRows(st, d) {
  const S = raceState(st, d);
  if (!S.length) return `<p class="note center light">Aucun joueur affiché. Touche un joueur dans la liste.</p>`;
  return `<div class="rcwrap" style="height:${S.length * RACE_H}px">${S.map(o => `<div class="rc ${o.r.me ? "me" : ""}" data-rid="${esc(o.r.id)}" data-i="${o.i}" style="--c:${o.r.color};transform:translateY(${o.i * RACE_H}px)"><span class="rn num">${o.rk}</span><div class="rmain"><span class="rnm">${esc(o.r.name)}${o.r.me ? toi : ""}</span><div class="rtrack"><span class="rbar" style="width:${(o.w * 100).toFixed(1)}%"><span class="rtip">${avatar(o.r, "md")}<i class="rup" aria-hidden="true">↑</i></span></span></div></div><span class="rv num"><span class="rvn" data-v="${o.v}">${fmtNum(o.v)}</span>${I.compass(16)}</span></div>`).join("")}</div>`;
}
const RACE_ICO = { play: `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>`, pause: `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z" fill="currentColor"/></svg>` };
function seasonRace(st) {
  const nd = st.days.length;
  // lecture automatique une seule fois par jour, à la première visite (jamais avec « réduire les animations »)
  let auto = ""; try { auto = localStorage.getItem("meridien.raceauto") || ""; } catch (e) {}
  if (!RACE_PLAY && auto !== today() && !reduceMotion() && nd > 1) { try { localStorage.setItem("meridien.raceauto", today()); } catch (e) {} ui.raceDay = 0; later(racePlay, 500); }
  const dd = Math.max(0, Math.min(nd, ui.raceDay === undefined || ui.raceDay === null ? nd : ui.raceDay));
  return `<div class="race">
    <div id="racedate" class="rdate big" aria-live="polite">${raceDateLabel(st, dd)}</div>
    <div class="rday"><button class="plain rplay" data-act="raceplay" aria-label="${RACE_PLAY ? "Mettre en pause" : "Rejouer la saison"}">${RACE_PLAY ? RACE_ICO.pause : RACE_ICO.play}</button><button class="plain" data-act="raceday" data-v="-1" aria-label="Jour précédent">‹</button><input id="raceDay" type="range" min="0" max="${nd}" step="1" value="${dd}" aria-label="Jour de la saison"><button class="plain" data-act="raceday" data-v="1" aria-label="Jour suivant">›</button></div>
    <div id="racebody" class="racebody">${raceRows(st, dd)}</div></div>`;
}
const raceDateLabel = (st, d) => d === 0 ? "Début de la saison" : (d === st.days.length ? "Aujourd’hui" : `Jour ${d} · ${shortDate(st.days[d - 1])}`);
function raceCount(el, to) { // le chiffre défile jusqu'à sa valeur
  const from = +el.dataset.v || 0; el.dataset.v = to; if (from === to || reduceMotion()) { el.textContent = fmtNum(to); return; }
  const t0 = performance.now(), dur = 520, tick = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = fmtNum(Math.round(from + (to - from) * e)); if (p < 1 && el.dataset.v == to) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
function raceDraw() {
  if (!RACE_ST) return; const st = RACE_ST, nd = st.days.length, d = Math.max(0, Math.min(nd, ui.raceDay === undefined || ui.raceDay === null ? nd : ui.raceDay));
  const b = document.getElementById("racebody"), t = document.getElementById("racedate"), s = document.getElementById("raceDay");
  if (t) t.textContent = raceDateLabel(st, d); if (s && +s.value !== d) s.value = d;
  if (!b) return; const S = raceState(st, d), wrap = b.querySelector(".rcwrap");
  const els = wrap ? [...wrap.children] : [];
  if (!wrap || els.length !== S.length || S.some(o => !wrap.querySelector(`[data-rid="${CSS.escape(o.r.id)}"]`))) { b.innerHTML = raceRows(st, d); return; }
  S.forEach(o => {
    const el = wrap.querySelector(`[data-rid="${CSS.escape(o.r.id)}"]`), was = +el.dataset.i;
    el.dataset.i = o.i; el.style.transform = `translateY(${o.i * RACE_H}px)`; el.style.zIndex = o.i < was ? 3 : o.i > was ? 1 : 2;
    el.querySelector(".rbar").style.width = (o.w * 100).toFixed(1) + "%"; el.querySelector(".rn").textContent = o.rk;
    raceCount(el.querySelector(".rvn"), o.v);
    if (o.i < was) { el.classList.remove("pass"); void el.offsetWidth; el.classList.add("pass"); } // dépassement : petit élan du familier
  });
}
function raceStop() { if (RACE_PLAY) clearTimeout(RACE_PLAY); RACE_PLAY = null; raceBtn(); }
function raceBtn() { const b = document.querySelector("[data-act=raceplay]"); if (b) { b.innerHTML = RACE_PLAY ? RACE_ICO.pause : RACE_ICO.play; b.setAttribute("aria-label", RACE_PLAY ? "Mettre en pause" : "Rejouer la saison"); } }
function racePlay() { // lecture / pause ; repart du début si on était à la fin
  if (!RACE_ST) return; if (RACE_PLAY) { raceStop(); return; }
  const nd = RACE_ST.days.length; let d = ui.raceDay === undefined || ui.raceDay === null || ui.raceDay >= nd ? 0 : ui.raceDay;
  const step = () => {
    if (!document.getElementById("racebody")) { RACE_PLAY = null; return; }
    ui.raceDay = d; raceDraw();
    if (d < nd) { const slow = nd - d <= 3; d++; RACE_PLAY = later(step, d === 1 ? 700 : slow ? 950 : 450); }
    else { RACE_PLAY = null; ui.raceDay = null; raceBtn(); const me = document.querySelector(".rcwrap .rc.me"); if (me) { me.classList.remove("fin"); void me.offsetWidth; me.classList.add("fin"); } }
  };
  RACE_PLAY = -1; raceBtn(); step();
}
document.addEventListener("input", e => { if (e.target && e.target.id === "raceDay") { raceStop(); ui.raceDay = +e.target.value; raceDraw(); } });

/* ---------- pilote « Trajectoire » (remplace Courbes) : ton rang jour après jour, centré sur toi ;
   toucher un joueur de la liste ouvre un duel (sa ligne en couleur, jours devant / derrière). ---------- */
function trajRanks(st) {
  const list = st.list, n = st.days.length;
  let first = 1; while (first < n && !list.some(r => (r.series[first] || 0) > 0)) first++;
  const idx = []; for (let i = first; i <= n; i++) idx.push(i);
  const rk = {}; list.forEach(r => { rk[r.id] = idx.map(i => 1 + list.filter(x => (x.series[i] || 0) > (r.series[i] || 0)).length); });
  return { idx, rk };
}
function seasonTraj(st) {
  const list = st.list, N = list.length; if (N < 2) return `<p class="note center light">Il faut au moins deux joueurs.</p>`;
  const { idx, rk } = trajRanks(st), m = Math.max(1, idx.length - 1), me = list.find(r => r.me) || list[0];
  const duel = ui.duel && ui.duel !== me.id ? list.find(r => r.id === ui.duel) : null;
  const W = 360, H = Math.max(200, Math.min(300, 40 + N * 26)), L = 30, R = 44, T = 16, B = 26, f = v => (+v).toFixed(1);
  const X = i => L + (W - L - R) * (i / m), Y = r => T + (H - T - B) * ((r - 1) / Math.max(1, N - 1));
  const path = id => rk[id].map((r, i) => `${i ? "L" : "M"}${f(X(i))} ${f(Y(r))}`).join(" ");
  let g = "";
  [1, Math.ceil(N / 2), N].filter((v, i, a) => a.indexOf(v) === i).forEach(r => { g += `<line x1="${L}" x2="${W - R}" y1="${f(Y(r))}" y2="${f(Y(r))}" stroke="var(--grid)" stroke-dasharray="2 6" opacity=".7"/><text x="${L - 8}" y="${f(Y(r) + 4)}" text-anchor="end" font-size="11" font-weight="800" font-family="Nunito, sans-serif" fill="var(--ink-2)">${r === 1 ? "1er" : r + "e"}</text>`; });
  [[0, "start"], [m, "end"]].forEach(([i, a]) => { const d = st.days[idx[i] - 1]; if (d) g += `<text x="${f(X(i))}" y="${H - 6}" text-anchor="${a}" font-size="11" font-weight="800" font-family="Nunito, sans-serif" fill="var(--ink-2)">${shortDate(d)}</text>`; });
  let lines = list.filter(r => r.id !== me.id && (!duel || r.id !== duel.id)).map(r => `<path d="${path(r.id)}" fill="none" stroke="var(--ink-2)" stroke-width="1.6" opacity=".22" stroke-linejoin="round"/>`).join("");
  const hl = (r, c, w) => `<path class="cline" pathLength="1" d="${path(r.id)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` + rk[r.id].map((v, i) => i === m ? "" : `<circle cx="${f(X(i))}" cy="${f(Y(v))}" r="${w > 3 ? 2.8 : 2.2}" fill="${c}"/>`).join("");
  if (duel) lines += hl(duel, duel.color, 3);
  lines += hl(me, "#FFC24A", 4.5);
  // ta plus belle remontée
  const mr = rk[me.id]; let up = { v: 0, i: 0 }; for (let i = 1; i < mr.length; i++) if (mr[i - 1] - mr[i] > up.v) up = { v: mr[i - 1] - mr[i], i };
  const ann = up.v >= 2 ? (() => { const x = X(up.i), y = Y(mr[up.i]), lab = `+${up.v} places`, w = lab.length * 6.6 + 14, lx = Math.min(W - R - w, Math.max(L, x - w / 2)), ly = y > T + 30 ? y - 30 : y + 12;
    return `<g class="tann"><rect x="${f(lx)}" y="${f(ly)}" width="${f(w)}" height="20" rx="10" fill="#FFC24A"/><text x="${f(lx + w / 2)}" y="${f(ly + 14)}" text-anchor="middle" font-size="11.5" font-weight="900" font-family="Nunito, sans-serif" fill="#2A2333">${lab}</text></g>`; })() : "";
  const face = (r, y, ring) => { const R2 = 15, mx = W - R + 24, p = r, inner = p.photo ? `<image href="${esc(p.photo)}" x="${mx - R2}" y="${f(y - R2)}" width="${R2 * 2}" height="${R2 * 2}" preserveAspectRatio="xMidYMid slice"/>` : petSVG(p.pet, { head: true, plain: true }).replace("<svg ", `<svg x="${mx - R2}" y="${f(y - R2)}" width="${R2 * 2}" height="${R2 * 2}" `);
    return `<clipPath id="tf${esc(r.id)}"><circle cx="${mx}" cy="${f(y)}" r="${R2}"/></clipPath><g clip-path="url(#tf${esc(r.id)})">${inner}</g><circle cx="${mx}" cy="${f(y)}" r="${R2}" fill="none" stroke="${ring}" stroke-width="3"/>`; };
  let ends = [{ r: me, y: Y(mr[m]), c: "#FFC24A" }]; if (duel) ends.push({ r: duel, y: Y(rk[duel.id][m]), c: duel.color });
  if (ends.length === 2 && Math.abs(ends[0].y - ends[1].y) < 32) { const s0 = ends[0].y <= ends[1].y ? 0 : 1; ends[s0].y -= 16; ends[1 - s0].y += 16; }
  const faces = ends.map(e => face(e.r, Math.max(T + 4, Math.min(H - B - 4, e.y)), e.c)).join("");
  // phrase-résumé
  const ord = n => n === 1 ? "1re" : n + "e", startR = mr[0], nowR = mr[m];
  let txt = nowR < startR ? `De la ${ord(startR)} à la ${ord(nowR)} place : belle remontée.` : nowR > startR ? `De la ${ord(startR)} à la ${ord(nowR)} place : la remontée commence demain.` : `Tu tiens la ${ord(nowR)} place depuis le début.`;
  if (!list.some(r => r.me)) txt = "";
  let duo = "";
  if (duel) { const dr = rk[duel.id]; let a = 0, b = 0; mr.forEach((v, i) => { if (v < dr[i]) a++; else if (v > dr[i]) b++; }); const gap = Math.abs(me.total - duel.total);
    duo = `<div class="tduo"><b>Toi face à ${esc(duel.name)}</b><span>${a} jour${a > 1 ? "s" : ""} devant · ${b} jour${b > 1 ? "s" : ""} derrière · ${me.total >= duel.total ? "tu mènes" : "il te manque"} ${fmtNum(gap)} ${I.compass(13)}</span><button class="linkbtn plainlink" data-act="duel" data-v="">Fin du duel</button></div>`; }
  const aria = `Trajectoire : ton rang jour après jour. ${txt}${duel ? ` Comparé à ${duel.name}.` : ""}`;
  return `<div class="traj">${txt ? `<p class="ttxt">${txt}</p>` : ""}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}">${g}${lines}${ann}${faces}</svg>${duo}</div>`;
}
/* ---------- mode « Courbes » : classique et lisible. Lignes droites, pas d'aire, pas de décor ; le familier au bout ---------- */
function seasonLines(st) {
  const W = 360, H = 260, L = 34, Rr = 42, T = 14, B = 28, list = st.list;
  let first = Infinity; list.forEach(r => { const j = r.series.findIndex(v => v > 0); if (j >= 0) first = Math.min(first, j); });
  const start = isFinite(first) ? Math.max(0, first - 1) : 0;
  const ser = r => { const s = r.series.slice(start); return s.length < 2 ? [0, ...s] : s; };
  const m = Math.max(1, ...list.map(r => ser(r).length - 1));
  const maxV = Math.max(100, ...list.map(r => r.total)), step = maxV > 1000 ? 500 : maxV > 400 ? 200 : maxV > 200 ? 100 : 50;
  let top = Math.ceil(maxV / step) * step; if (top / step > 4) top = Math.ceil(maxV / (step * 2)) * step * 2;
  const X = i => L + (W - L - Rr) * (i / m), Y = v => T + (H - T - B) * (1 - v / top), yb = H - B, xr = W - Rr, cx = (L + xr) / 2;
  const f = (n, d = 1) => (+n).toFixed(d);
  let bg = ""; // seul clin d'œil au thème : de fins méridiens en fond
  for (let i = 0; i <= 6; i++) { const x = L + (xr - L) * (i / 6), bow = (x - cx) * 0.22; bg += `<path d="M${f(x)} ${T} Q${f(x + bow)} ${f((T + yb) / 2)} ${f(x)} ${yb}" fill="none" stroke="var(--grid)" stroke-width="1" opacity=".16"/>`; }
  let grid = ""; const gstep = top / Math.min(4, Math.round(top / step));
  for (let v = 0; v <= top + 0.1; v += gstep) grid += `<line x1="${L}" x2="${xr}" y1="${f(Y(v))}" y2="${f(Y(v))}" stroke="var(--grid)" stroke-width="1" opacity="${v === 0 ? .9 : .45}"/><text x="${L - 6}" y="${f(Y(v) + 4)}" text-anchor="end" font-size="11" font-weight="800" font-family="Nunito, sans-serif" fill="var(--ink-2)">${fmtNum(v)}</text>`;
  [[1, "start"], ...(m >= 8 ? [[Math.round((m + 1) / 2), "middle"]] : []), [m, "end"]].forEach(([i, anc]) => { const d = st.days[start + i - 1]; if (d && (i === m || m > 2)) grid += `<text x="${f(X(i))}" y="${H - 8}" text-anchor="${anc}" font-size="11" font-weight="800" font-family="Nunito, sans-serif" fill="var(--ink-2)">${shortDate(d)}</text>`; });
  const draw = list.filter(r => chartOn(r, list)).sort((a, b) => (a.me ? 1 : 0) - (b.me ? 1 : 0) || a.total - b.total); // ta ligne au-dessus
  if (!draw.length) return `<p class="note center light">Aucun joueur affiché. Touche un joueur dans la liste.</p>`;
  let lines = "", ends = [];
  draw.forEach(r => {
    const pts = ser(r).map((v, i) => [X(i), Y(v)]), last = pts[pts.length - 1];
    lines += `<polyline class="cline" pathLength="1" points="${pts.map(p => f(p[0]) + "," + f(p[1])).join(" ")}" fill="none" stroke="${r.color}" stroke-width="${r.me ? 4 : 3}" stroke-linecap="round" stroke-linejoin="round"/>`;
    ends.push({ r, x: last[0], y: last[1], ly: last[1] });
  });
  ends.sort((a, b) => a.y - b.y); for (let i = 1; i < ends.length; i++) if (ends[i].ly - ends[i - 1].ly < 32) ends[i].ly = ends[i - 1].ly + 32;
  const over = ends.length ? ends[ends.length - 1].ly - (yb - 14) : 0; if (over > 0) ends.forEach(e => { e.ly -= over; });
  const marks = ends.map((e, n) => { const mx = W - Rr + 22, c = e.r.color, id = "cl" + n, R = 15, p = e.r;
    const face = p.photo ? `<image href="${esc(p.photo)}" x="${mx - R}" y="${f(e.ly - R)}" width="${R * 2}" height="${R * 2}" preserveAspectRatio="xMidYMid slice"/>`
      : p.pet ? petSVG(p.pet, { head: true, plain: true }).replace("<svg ", `<svg x="${mx - R}" y="${f(e.ly - R)}" width="${R * 2}" height="${R * 2}" `) : "";
    return `<clipPath id="${id}"><circle cx="${mx}" cy="${f(e.ly)}" r="${R}"/></clipPath><circle cx="${f(e.x)}" cy="${f(e.y)}" r="4.5" fill="${c}" stroke="var(--paper)" stroke-width="2"/><line x1="${f(e.x + 5)}" y1="${f(e.y)}" x2="${mx - R}" y2="${f(e.ly)}" stroke="${c}" stroke-width="1.4" opacity=".6"/><circle cx="${mx}" cy="${f(e.ly)}" r="${R + 2}" fill="${c}"/><g clip-path="url(#${id})">${face}</g><circle cx="${mx}" cy="${f(e.ly)}" r="${R + 2}" fill="none" stroke="${p.me ? "#FFC24A" : "var(--paper)"}" stroke-width="${p.me ? 3 : 1.6}"/>`; }).join("");
  const lead = list[0], aria = `Évolution des boussoles cumulées. ${lead ? `${lead.name} est premier avec ${fmtNum(lead.total)} boussoles.` : ""}`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}">${bg}${grid}${lines}${marks}</svg>`;
}

/* ---------- graphique « Voyage » : un trajet autour du globe, les familiers avancent d'étape en étape ---------- */
function seasonChartVoyage(st) {
  const W = 360, H = 270, L = 34, Rr = 40, T = 16, B = 28, list = st.list, all = !!ui.chartAll;
  let first = Infinity; list.forEach(r => { const j = r.series.findIndex(v => v > 0); if (j >= 0) first = Math.min(first, j); });
  const start = isFinite(first) ? Math.max(0, first - 1) : 0;
  const ser = r => { const s = r.series.slice(start); return s.length < 2 ? [0, ...s] : s; };
  const m = Math.max(1, ...list.map(r => ser(r).length - 1));
  const maxV = Math.max(100, ...list.map(r => r.total)), step = maxV > 1000 ? 500 : maxV > 400 ? 200 : maxV > 200 ? 100 : 50;
  let top = Math.ceil(maxV / step) * step; if (top / step > 4) top = Math.ceil(maxV / (step * 2)) * step * 2;
  const X = i => L + (W - L - Rr) * (i / m), Y = v => T + (H - T - B) * (1 - v / top), yb = H - B, xr = W - Rr, cx = (L + xr) / 2;
  const f = (n, d = 1) => (+n).toFixed(d);
  // fond : méridiens (courbes qui se rejoignent aux pôles) et étoiles fixes
  let bg = "";
  for (let i = 0; i <= 6; i++) { const x = L + (xr - L) * (i / 6), bow = (x - cx) * 0.22; bg += `<path d="M${f(x)} ${T} Q${f(x + bow)} ${f((T + yb) / 2)} ${f(x)} ${yb}" fill="none" stroke="var(--grid)" stroke-width="1" opacity=".28"/>`; }
  for (let i = 0; i < 16; i++) { const sx = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1), sy = Math.abs((Math.sin(i * 78.233) * 12543.123) % 1); bg += `<circle class="cstar" cx="${f(L + 6 + sx * (xr - L - 12))}" cy="${f(T + 4 + sy * (yb - T - 8))}" r="${f(.8 + (i % 3) * .45)}" fill="#FFC24A" style="--d:${f((i % 5) * .6)}s"/>`; }
  // paliers : un repère horizontal avec une petite boussole
  let grid = ""; const gstep = top / Math.min(4, Math.round(top / step));
  for (let v = 0; v <= top + 0.1; v += gstep) grid += `<line x1="${L}" x2="${xr}" y1="${f(Y(v))}" y2="${f(Y(v))}" stroke="var(--grid)" stroke-width="1" stroke-dasharray="${v === 0 ? "0" : "3 5"}" opacity="${v === 0 ? .9 : .5}"/><text x="${L - 6}" y="${f(Y(v) + 4)}" text-anchor="end" font-size="11" font-weight="800" font-family="Nunito, sans-serif" fill="var(--ink-2)">${fmtNum(v)}</text>`;
  [[1, "start"], ...(m >= 8 ? [[Math.round((m + 1) / 2), "middle"]] : []), [m, "end"]].forEach(([i, anc]) => { const d = st.days[start + i - 1]; if (d && (i === m || m > 2)) grid += `<text x="${f(X(i))}" y="${H - 8}" text-anchor="${anc}" font-size="11" font-weight="800" font-family="Nunito, sans-serif" fill="var(--ink-2)">${shortDate(d)}</text>`; });
  const smooth = pts => pts.reduce((s, p, i) => (i === 0 ? `M${f(p[0])} ${f(p[1])}` : `${s} C${f((pts[i - 1][0] + p[0]) / 2)} ${f(pts[i - 1][1])} ${f((pts[i - 1][0] + p[0]) / 2)} ${f(p[1])} ${f(p[0])} ${f(p[1])}`), "");
  const podium = new Set(list.slice(0, 3).map(r => r.id)), shown = r => r.me || podium.has(r.id);
  // gagnant de chaque jour : celui qui gagne le plus de boussoles ce jour-là
  const dayWin = []; for (let i = 1; i <= m; i++) { let best = -1, id = null; list.forEach(r => { const s = ser(r), g = (s[i] ?? s[s.length - 1]) - (s[i - 1] ?? 0); if (g > best) { best = g; id = r.id; } }); dayWin[i] = best > 0 ? id : null; }
  const draw = list.filter(r => all || shown(r)).sort((a, b) => (shown(a) ? 1 : 0) - (shown(b) ? 1 : 0) || (a.me ? 1 : 0) - (b.me ? 1 : 0) || a.total - b.total);
  const spark = (x, y, c) => `<path class="cmark" d="M${f(x)} ${f(y - 7)}l1.6 4.6 4.6 1.6-4.6 1.6-1.6 4.6-1.6-4.6-4.6-1.6 4.6-1.6z" fill="#FFC24A" stroke="${c}" stroke-width=".8"/>`;
  let lines = "", defs = "", ends = [], stops = "";
  draw.forEach(r => {
    const s = ser(r), pts = s.map((v, i) => [X(i), Y(v)]), d = smooth(pts), last = pts[pts.length - 1], key = shown(r);
    if (r.me) { defs += `<linearGradient id="gme" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${r.color}" stop-opacity=".3"/><stop offset="1" stop-color="${r.color}" stop-opacity="0"/></linearGradient>`; lines += `<path class="carea" d="${d} L${f(last[0])} ${yb} L${f(pts[0][0])} ${yb} Z" fill="url(#gme)"/><path d="${d}" fill="none" stroke="#FFC24A" stroke-width="10" stroke-linecap="round" opacity=".16"/>`; }
    lines += `<path class="cline" pathLength="1" d="${d}" fill="none" stroke="${key ? r.color : "var(--ink-2)"}" stroke-width="${r.me ? 4 : key ? 2.8 : 1.4}" stroke-linecap="round" stroke-linejoin="round" opacity="${key ? 1 : .35}"/>`;
    if (key) {
      pts.forEach((p, i) => { if (i > 0 && i < pts.length - 1) stops += `<circle class="cmark" cx="${f(p[0])}" cy="${f(p[1])}" r="${r.me ? 2.6 : 2}" fill="var(--paper)" stroke="${r.color}" stroke-width="1.6"/>`; if (i > 0 && dayWin[i] === r.id) stops += spark(p[0], p[1] - 9, r.color); });
      ends.push({ r, x: last[0], y: last[1], ly: last[1] });
    }
  });
  ends.sort((a, b) => a.y - b.y); for (let i = 1; i < ends.length; i++) if (ends[i].ly - ends[i - 1].ly < 30) ends[i].ly = ends[i - 1].ly + 30;
  const over = ends.length ? ends[ends.length - 1].ly - (yb - 14) : 0; if (over > 0) ends.forEach(e => { e.ly -= over; });
  const marks = ends.map((e, n) => { const mx = W - Rr + 20, c = e.r.color, id = "cm" + n, R = 15, p = e.r;
    const face = p.photo ? `<image href="${esc(p.photo)}" x="${mx - R}" y="${f(e.ly - R)}" width="${R * 2}" height="${R * 2}" preserveAspectRatio="xMidYMid slice"/>`
      : p.pet ? petSVG(p.pet, { head: true, plain: true }).replace("<svg ", `<svg x="${mx - R}" y="${f(e.ly - R)}" width="${R * 2}" height="${R * 2}" `) : "";
    return `<clipPath id="${id}"><circle cx="${mx}" cy="${f(e.ly)}" r="${R}"/></clipPath><circle cx="${f(e.x)}" cy="${f(e.y)}" r="${p.me ? 5 : 4}" fill="${c}" stroke="var(--paper)" stroke-width="2"/><line x1="${f(e.x + 5)}" y1="${f(e.y)}" x2="${mx - R + 1}" y2="${f(e.ly)}" stroke="${c}" stroke-width="1.4" opacity=".6"/><circle cx="${mx}" cy="${f(e.ly)}" r="${R + 2}" fill="${c}"/><g clip-path="url(#${id})">${face}</g><circle cx="${mx}" cy="${f(e.ly)}" r="${R + 2}" fill="none" stroke="${p.me ? "#FFC24A" : "var(--paper)"}" stroke-width="${p.me ? 3 : 1.6}"/>`; }).join("");
  const lead = list[0], aria = `Évolution des boussoles cumulées. ${lead ? `${lead.name} est premier avec ${fmtNum(lead.total)} boussoles.` : ""}`;
  const toggle = list.length > 4 ? `<button type="button" class="smallbtn ghost chartall" data-act="chartall" aria-pressed="${all}">${all ? "Voir le top 3 et moi" : "Voir tous les joueurs"}</button>` : "";
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}"><defs>${defs}</defs>${bg}${grid}${lines}${stops}${marks}</svg>${toggle}`;
}

function seasonChartClassic(st) {
  const W = 360, H = 250, L = 34, Rr = 36, T = 14, B = 26, list = st.list, all = !!ui.chartAll;
  let first = Infinity; list.forEach(r => { const j = r.series.findIndex(v => v > 0); if (j >= 0) first = Math.min(first, j); });
  const start = isFinite(first) ? Math.max(0, first - 1) : 0; // on commence la veille du premier jour joué
  const ser = r => { const s = r.series.slice(start); return s.length < 2 ? [0, ...s] : s; };
  const m = Math.max(1, ...list.map(r => ser(r).length - 1));
  const maxV = Math.max(100, ...list.map(r => r.total)), step = maxV > 1000 ? 500 : maxV > 400 ? 200 : maxV > 200 ? 100 : 50;
  let top = Math.ceil(maxV / step) * step; if (top / step > 4) top = Math.ceil(maxV / (step * 2)) * step * 2; // 3 à 4 repères au plus
  const X = i => L + (W - L - Rr) * (i / m), Y = v => T + (H - T - B) * (1 - v / top), yb = H - B;
  const f = (n, d = 1) => (+n).toFixed(d);
  let grid = ""; const gstep = top / Math.min(4, Math.round(top / step));
  for (let v = 0; v <= top + 0.1; v += gstep) grid += `<line x1="${L}" x2="${W - Rr}" y1="${f(Y(v))}" y2="${f(Y(v))}" stroke="var(--grid)" stroke-width="1" opacity="${v === 0 ? .9 : .4}"/><text x="${L - 6}" y="${f(Y(v) + 4)}" text-anchor="end" font-size="11" font-weight="800" font-family="Nunito, sans-serif" fill="var(--ink-2)">${fmtNum(v)}</text>`;
  [[1, "start"], ...(m >= 8 ? [[Math.round((m + 1) / 2), "middle"]] : []), [m, "end"]].forEach(([i, anc]) => { const d = st.days[start + i - 1]; if (d && (i === m || m > 2)) grid += `<text x="${f(X(i))}" y="${H - 7}" text-anchor="${anc}" font-size="11" font-weight="800" font-family="Nunito, sans-serif" fill="var(--ink-2)">${shortDate(d)}</text>`; });
  const smooth = pts => pts.reduce((s, p, i) => (i === 0 ? `M${f(p[0])} ${f(p[1])}` : `${s} C${f((pts[i - 1][0] + p[0]) / 2)} ${f(pts[i - 1][1])} ${f((pts[i - 1][0] + p[0]) / 2)} ${f(p[1])} ${f(p[0])} ${f(p[1])}`), "");
  const podium = new Set(list.slice(0, 3).map(r => r.id)), shown = r => r.me || podium.has(r.id);
  const draw = list.filter(r => all || shown(r)).sort((a, b) => (shown(a) ? 1 : 0) - (shown(b) ? 1 : 0) || (a.me ? 1 : 0) - (b.me ? 1 : 0) || a.total - b.total); // les lignes importantes au-dessus
  let lines = "", defs = "", ends = [];
  draw.forEach(r => {
    const pts = ser(r).map((v, i) => [X(i), Y(v)]), d = smooth(pts), last = pts[pts.length - 1], key = shown(r);
    if (r.me) { defs += `<linearGradient id="gme" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${r.color}" stop-opacity=".26"/><stop offset="1" stop-color="${r.color}" stop-opacity="0"/></linearGradient>`; lines += `<path class="carea" d="${d} L${f(last[0])} ${yb} L${f(pts[0][0])} ${yb} Z" fill="url(#gme)"/>`; }
    lines += `<path class="cline" pathLength="1" d="${d}" fill="none" stroke="${key ? r.color : "var(--ink-2)"}" stroke-width="${r.me ? 4 : key ? 2.8 : 1.4}" stroke-linecap="round" stroke-linejoin="round" opacity="${key ? 1 : .35}"/>`;
    if (key) ends.push({ r, x: last[0], y: last[1], ly: last[1] });
  });
  ends.sort((a, b) => a.y - b.y); for (let i = 1; i < ends.length; i++) if (ends[i].ly - ends[i - 1].ly < 22) ends[i].ly = ends[i - 1].ly + 22;
  const over = ends.length ? ends[ends.length - 1].ly - (yb - 10) : 0; if (over > 0) ends.forEach(e => { e.ly -= over; });
  const marks = ends.map(e => { const cx = W - Rr + 17, c = e.r.color, ini = esc(((e.r.name || "?").trim()[0] || "?").toUpperCase());
    return `<circle cx="${f(e.x)}" cy="${f(e.y)}" r="${e.r.me ? 5 : 4}" fill="${c}" stroke="var(--paper)" stroke-width="2"/><line x1="${f(e.x + 5)}" y1="${f(e.y)}" x2="${cx - 12}" y2="${f(e.ly)}" stroke="${c}" stroke-width="1.4" opacity=".6"/><circle cx="${cx}" cy="${f(e.ly)}" r="12" fill="${c}" stroke="${e.r.me ? "#FFC24A" : "var(--paper)"}" stroke-width="2.4"/><text x="${cx}" y="${f(e.ly + 4.3)}" text-anchor="middle" font-size="12" font-weight="900" font-family="Nunito, sans-serif" fill="#fff" stroke="rgba(0,0,0,.35)" stroke-width=".6" paint-order="stroke">${ini}</text>`; }).join("");
  const lead = list[0], aria = `Évolution des boussoles cumulées. ${lead ? `${lead.name} est premier avec ${fmtNum(lead.total)} boussoles.` : ""}`;
  const toggle = list.length > 4 ? `<button type="button" class="smallbtn ghost chartall" data-act="chartall" aria-pressed="${all}">${all ? "Voir le top 3 et moi" : "Voir tous les joueurs"}</button>` : "";
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}"><defs>${defs}</defs>${grid}${lines}${marks}</svg>${toggle}`;
}