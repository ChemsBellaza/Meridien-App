/* ============ ÉCRANS DU JEU ============ */
const mancheChip = m => `<span class="chip" style="--c:${m.color}">${mIcon(m, 14)}${esc(m.label)}</span>`;
const pips = d => `<span class="pips" aria-hidden="true">${[0, 1, 2].map(i => `<i class="${i <= d ? "on" : ""}"></i>`).join("")}</span>`;
const howList = F => `<ol class="ghow" aria-label="Comment jouer">${F.how.map((t, i) => `<li><i class="num" aria-hidden="true">${i + 1}</i><span>${fr(t)}</span></li>`).join("")}</ol>`; // mode d'emploi en trois étapes
const diffChip = d => `<span class="chip d" style="--c:${DIFFS[d].color}">${DIFFS[d].label} ${fmtMult(CONFIG.mult[d])}</span>`;

function gameTop() {
  const g = game;
  return `<div class="gtop"><button class="roundbtn" data-g="quit" aria-label="Quitter">${I.close}</button><div class="prog" aria-label="Manche ${g.round + 1} sur 3">${lgSegs(g)}</div><span class="scorepill num">${fmtNum(g.score)}<small>PTS</small></span></div>${lgOn(g) ? lgBar(g) : ""}`;
}
function jokerBtn() {
  return ""; // v122 : les jokers sont retirés du jeu (décision du propriétaire, 6 déc. 2026) ; le code reste pour mémoire
  const g = game, J = E().joker; if (!J || g.tuto || !featureOn("joker") || g.phase !== "q" || (J.can && !J.can(g))) return "";
  if (g.jokers[g.round]) return `<span class="joker used">${I.joker(15)}Joker utilisé</span>`;
  const ok = g.practice || wallet() >= CONFIG.jokerCost;
  return `<button class="joker" data-g="joker" ${ok ? "" : "disabled"} aria-label="Joker ${esc(J.label)}, ${CONFIG.jokerCost} boussoles">${I.joker(15)}${esc(J.label)}<span class="cost num">${g.practice ? "offert" : CONFIG.jokerCost}${g.practice ? "" : I.compass(13)}</span></button>`;
}
function roundTag() {
  const g = game, m = g.manches[g.round], d = g.diffs[g.round], E0 = E();
  const count = E0.board ? "" : `<span class="mono muted">${E0.stepWord || "Question"} ${g.qi + 1}/${g.qs.length}</span>`;
  return `<div class="roundtag">${mancheChip({ ...m, label: g.mlabel[g.round] || m.label })}${diffChip(d)}${count}</div>${jokerBtn() ? `<div class="jokerline">${jokerBtn()}</div>` : ""}`;
}

/* v132 : le dimanche se reconnaît au premier coup d'œil (bandeau doré, halo, frise des trois étapes). Aucune règle de points touchée : ×2 et un seul essai existaient déjà. */
function sunRoute(round) {
  const names = ["Départ", "Traversée", "Sommet"];
  return `<ol class="sunroute" aria-label="Étape ${round + 1} sur 3">${names.map((n, i) => `<li class="${i < round ? "done" : i === round ? "now" : ""}"${i === round ? ' aria-current="step"' : ""}><i aria-hidden="true">${i < round ? "✓" : i + 1}</i><span>${n}</span></li>`).join("")}</ol>`;
}

let GSEQ = 0; // v127 : identifiant de partie, pour le fondu d'entrée
function renderGame() {
  const g = game; if (g.lgRun) lgStop(g);
  // v127 : fondu d'entrée quand l'écran CHANGE (nouvelle phase, manche ou question), jamais pour un simple réaffichage ni pour le résultat
  // (le joueur vient de toucher une réponse : l'écran ne doit pas clignoter). Opacité seule : aucun effet sur les éléments collants ou fixes.
  const gk = (g.gid || (g.gid = ++GSEQ)) + "|" + g.phase + "|" + g.round + "|" + g.qi, enter = gk !== g.ek && g.phase !== "reveal";
  g.ek = gk; ui.enterKey = null; // au retour à l'accueil, l'écran apparaît lui aussi en fondu
  let body = "", lance = "";
  const F = FORMATS[g.fmt], sun = g.fmt === "megaquiz" && !g.tuto; // v132 : habillage du dimanche
  if (g.phase === "intro" && g.tuto) {
    body = tutoIntro(g);
  } else if (g.phase === "intro") {
    lance = vEntree(g); // l'entrée en jeu : pY_entree.js
  } else if (g.phase === "diff") {
    const m = g.manches[g.round], X = g.exp ? FORMATS[g.exp.fmts[g.round]] : F, hint = (ENG[X.eng] || {}).diffHint; // le dimanche, g.fmt reste « megaquiz » jusqu'au choix : règles et aides viennent du mini-jeu
    body = `${gameTop()}${sun ? sunRoute(g.round) : ""}${lgBilan(g)}
      <div class="theme-banner" style="--c:${bgOn(m.color)};--onc:${inkOn(m.color)}"><div><div class="kicker">Manche ${g.round + 1} sur 3</div><h2 class="display"${m.label.split(" ").some(w => w.length > 14) ? ` style="font-size:23px"` : ""}>${esc(m.label)}</h2></div>${g.exp ? entMini(g) : `<span class="bico">${mIcon(m, 58)}</span>`}</div>
      ${tutoCoach(g)}
      ${g.exp && X.how ? howList(X) : g.exp && X !== F ? `<p class="qsub">${fr(X.sub)}</p>` : ""}
      <p class="qsub">Choisis ta difficulté pour cette manche.</p>
      <div class="diffs">${DIFFS.map((d, i) => `<button class="diff ${g.tuto && i === 1 ? "pulse" : ""}" data-g="diff" data-v="${i}"><span class="mult num" style="--c:${bgOn(d.color)};--onc:${inkOn(d.color)}">${fmtMult(CONFIG.mult[i])}</span><span><span class="lbl">${d.label}</span><br><span class="s"><b>Jusqu'à ${fmtNum(Math.ceil(F.max * CONFIG.mult[i]))} pts</b>${g.exp && X.how ? "" : `<br>${esc((hint && hint[i]) || d.sub)}`}</span></span>${pips(i)}</button>`).join("")}</div>`;
  } else if (g.phase === "q" || g.phase === "reveal") {
    body = gameTop() + roundTag() + (g.phase === "q" ? tutoCoach(g) : "") + E().view(g) + (g.phase === "reveal" ? tutoCoach(g) + revealBox() : "");
  } else if (g.phase === "end") {
    body = vEnd();
  }
  $app.className = "";
  setAppHTML(`${lance || `<div class="game"><div class="gwrap${enter ? " enter" : ""}${sun ? " sunday" : ""}">${body}</div></div>`}${ui.confirm ? vConfirm() : ""}${ui.evo ? vEvo() : ""}${ui.toast && ui.toast !== "copied" ? `<div class="toast" role="status">${esc(ui.toast)}</div>` : ""}`);
  if (lance) entApres(); else if (g.phase !== "diff") entDepFin(); else if (g.exp) entBandeau(g);
  afterGameRender();
  syncBack();
  if (g.phase === "end" && (!lgOn(g) || (g.lgFin && !g.lgDit && (g.lgDit = true)))) announce(`Partie terminée : ${fmtNum(g.score)} points.${lgOn(g) ? lgAnnonce(g) : ""}`);
  if (g.phase === "reveal") { const r = document.querySelector(".reveal"); if (r) { const t = document.querySelector(".gain b"), a = r.querySelector(".ans"); announce(`${t ? t.textContent + " points. " : ""}${a ? a.textContent : ""}`); } }
}
const roundChip = (m, i) => `<span class="rnd" style="--c:${m.color}"><i class="num">${i + 1}</i>${mIcon(m, 16)}${esc(m.label)}</span>`;

function revealBox() {
  const g = game, a = g.answer, d = g.diffs[g.round];
  const last = g.qi === g.qs.length - 1;
  const gain = `<div class="gain"><b class="num" style="color:${a.base > 0 ? "var(--ok)" : "var(--bad)"}">+${fmtNum(a.pts)}</b><span class="mono muted num">${fmtNum(Math.round(a.base * ptScale(g) / CONFIG.mult[d]))} × ${String(CONFIG.mult[d]).replace(".", ",")}</span></div>`, lg = lgOn(g);
  return `<div class="reveal" role="status">
    ${lg ? "" : gain}
    ${a.ans ? `<div class="ans">${a.ans}</div>` : ""}
    ${a.extra || ""}
    ${a.fact ? `<div class="fact"><div class="mono">Le saviez-vous ?</div><p>${fr(a.fact)}</p></div>` : ""}
    ${vReport()}
  </div>${lgPied(g, gain, `<button class="btn" data-g="next">${last ? (g.round === (g.tuto ? 0 : 2) ? "Voir mon score" : "Manche suivante") : (E().nextWord || "Question suivante")}</button>`)}`;
}

/* carte « prochaine étape » : progression vers l'évolution du familier, puis vers le prochain déblocage une fois au stade 3 */
function endProgress() {
  const pet = store.profile.pet, Sp = SPECIES[pet.species], prog = petProg(pet.species); // expérience de CE familier
  const maxStage = stageMax(pet.species), ap = approche(progress()), apLine = ap ? `<p class="note center">${ap}</p>` : ""; // dernier stade débloqué (on peut en choisir un plus bas)
  const bar = (have, total, label) => `<div class="bar" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${have}"><i style="--w:${Math.round(have / total * 100)}%"></i></div>`;
  if (maxStage < 3) {
    const n = EVO_NEED[maxStage], have = Math.min(prog.games, n.v), left = n.v - prog.games;
    const from = Sp.names[maxStage - 1], to = Sp.names[maxStage];
    return `<div class="nextcard" style="--c:${TYPES[Sp.type].color}"><span class="evopair">${petAv({ ...pet, stage: String(maxStage) }, "md", from)}<i aria-hidden="true">›</i>${petAv({ ...pet, stage: String(maxStage + 1) }, "md", to)}</span>
      <div class="grow"><span class="mono">Prochaine évolution</span><b>${esc(from)} évolue en ${esc(to)}</b>${bar(have, n.v, "Progression vers l'évolution")}
      <span class="note">${have} sur ${n.v} parties terminées · plus que ${left} partie${left > 1 ? "s" : ""}</span></div></div>${apLine}`;
  }
  const nx = nextUnlock(progress()); if (!nx) return "";
  const have = Math.min(nx.have, nx.it.need.v);
  return `<div class="nextcard"><div class="grow"><span class="mono">Prochain déblocage</span><b>${nx.cat === "species" ? "Quelqu’un approche" : `${esc(ITEMS[nx.cat].label)} : ${esc(nx.it.label)}`}</b>${bar(have, nx.it.need.v, "Progression vers le prochain déblocage")}<span class="note">${esc(reqText(nx.it.need))}</span></div></div>`;
}

/* v152 : record personnel par jeu. Un jeu revient tous les 41 jours : le but est de se battre soi-même, pas seulement les autres.
   store.best[jeu] = { s : score, d : jour } (facultatif, sur l'appareil) ; repris des parties déjà connues, sans celles qui avaient un boost. */
function bestOf(fmt) {
  let b = (store.best || {})[fmt] || null; const see = (s, d) => { if (s > 0 && (!b || s > b.s)) b = { s, d }; };
  for (const k in store.plays || {}) if (Array.isArray(store.plays[k]) && fmtOf(k) === fmt) store.plays[k].forEach(p => see(p.score || 0, k));
  if (srvOn()) (SRV.ov || []).forEach(r => { if (r.player_id === myUid() && !r.boost && fmtOf(r.play_day) === fmt) see(r.best || 0, r.play_day); });
  return b;
}
function recordLine(g) {
  if (g.practice || g.tuto) return ""; const b = bestOf(g.fmt);
  return b ? `<div class="f"><span class="kicker">Ton record</span><span><b>${fmtNum(b.s)} pts</b> à ce jeu (${esc(shortDate(b.d))})</span></div>` : "";
}
function vEnd() {
  if (game.tuto) return vEndTuto();
  const g = game, F = FORMATS[g.fmt], mine = g.practice ? [] : g.online ? playsOf(g.k).map((p, i) => i === g.tryIdx ? { score: g.score } : p) : store.plays[g.k];
  const res = g.practice ? null : dayResults(g.k);
  const me = res && res.played.find(r => r.me);
  const left = g.practice || g.catchup ? 0 : triesOf(g.k) - mine.length;
  const pet = petAvant(store.profile.pet), evDue = evoDues(g.evoSp || pet.species), evP = petStateOf(g.evoSp || pet.species), Sp = SPECIES[g.evoSp || pet.species]; // celui qui a joué cette partie, même si on en change à la fin
  const maxP = g.manches.reduce((s, m, i) => s + F.max * CONFIG.mult[g.diffs[i] ?? 0], 0), ratio = g.score / maxP, kind = ratio >= .6 ? "good" : ratio >= .3 ? "mid" : "bad";
  const stamps = g.newStamps || [];
  const record = !g.practice && g.tryIdx > 0 && mine.slice(0, -1).every(p => p.score < g.score);
  const fold = (title, inner, open) => inner ? `<details class="fold"${open ? " open" : ""}><summary>${title}</summary><div class="foldbody">${inner}</div></details>` : "";
  const evoSurprise = (p, u) => `<div class="unlock">${petAv(p, "lg", petName(p))}<div><span class="mono">Ton familier</span><b>${u.cat === "stage" ? `${esc(petName(p))} change…` : `Les couleurs de ${esc(petName(p))} changent…`}</b><span class="usub">${reqText(u.it.need)}</span></div></div>`; // la scène arrive : on ne la dévoile pas
  const unlockList = [
    ...(g.newAch || []).map(a => `<div class="unlock ach"><span class="medal">${achIcon(a, 46)}</span><div><span class="mono">Succès débloqué</span><b>${esc(a.label)}</b><span class="usub">${esc(a.desc)}</span></div></div>`),
    ...g.newUnlocks.filter(u => u.cat === "stage").map(u => evDue.includes(u.it.id) ? evoSurprise(petAvant(evP), u) : `<div class="unlock evolve" style="--c:${TYPES[Sp.type].color}"><span class="evopair">${petAv({ ...evP, stage: String(+u.it.id - 1) }, "lg", "Avant")}<i aria-hidden="true">›</i>${petAv({ ...evP, stage: u.it.id }, "lg", "Après")}</span><div><span class="mono">Évolution !</span><b>${esc(Sp.names[+u.it.id - 2])} évolue en ${esc(Sp.names[+u.it.id - 1])}</b><span class="usub">Stade ${u.it.id} · ${reqText(u.it.need)}</span></div></div>`),
    ...g.newUnlocks.filter(u => u.cat !== "stage").map(u => u.cat === "shiny" && evDue.includes("c") ? evoSurprise(petAvant(evP), u) : u.cat === "species" && rencAttend(u.it.id) ? `<div class="unlock">${petAv(defaultPet(u.it.id), "lg", "Un familier en silhouette", { sil: true })}<div><span class="mono">Nouveau familier</span><b>Il arrive…</b><span class="usub">${reqText(u.it.need)}</span></div></div>` : `<div class="unlock">${petAv(u.cat === "species" ? { ...store.profile.pet, species: u.it.id } : { ...store.profile.pet, [u.cat]: u.it.id }, "lg", u.it.label)}<div><span class="mono">${u.cat === "species" ? "Nouveau familier" : u.cat === "shiny" ? "Couleurs chromatiques" : "Nouveau fond"}</span><b>${esc(u.it.label)}</b><span class="usub">${esc(ITEMS[u.cat].label)} · ${reqText(u.it.need)}</span></div></div>`)
  ];
  // v125 : au-delà de 2 nouveautés, le reste se replie : le bouton d'action reste visible sans défiler
  const nMore = unlockList.length - 2;
  const unlocks = unlockList.slice(0, 2).join("") + (nMore > 0 ? `<div class="folds">${fold(`Et ${nMore} autre${nMore > 1 ? "s" : ""} nouveauté${nMore > 1 ? "s" : ""}`, unlockList.slice(2).join(""))}</div>` : "");
  // v152 : le détail des points est visible d'emblée (c'est ce qui dit où progresser au 2e essai), et rien ne passe devant le score
  const bd = `<section class="breakdown" aria-label="Détail par manche">${g.manches.map((m, i) => { const mx = Math.ceil(F.max * CONFIG.mult[g.diffs[i] ?? 0]), pc = Math.round(100 * g.roundPts[i] / mx);
    return `<div class="bd">${mancheChip({ ...m, label: g.mlabel[i] || m.label })}<span class="muted bdd">${g.diffs[i] != null ? `<i style="background:${DIFFS[g.diffs[i]].color}"></i>${DIFFS[g.diffs[i]].label}` : ""}</span><span class="num">${fmtNum(g.roundPts[i])}<small> / ${fmtNum(mx)}</small></span><i class="bar" aria-hidden="true"><i style="width:${pc}%"></i></i></div>`; }).join("")}</section>`;
  const stampsHtml = stamps.length ? `<div class="stamps">${stamps.slice(0, 18).map(id => `<span class="stamp" title="${esc(CBY[id] ? CBY[id].name : id)}">${CBY[id] ? flagOf(CBY[id]) : ""}</span>`).join("")}${stamps.length > 18 ? `<span class="stamp more num">+${stamps.length - 18}</span>` : ""}</div><span class="note">${Object.keys(store.carnet).length} pays tamponnés sur ${COUNTRIES.length}.</span>` : "";
  const learnedHtml = g.learned.length ? `<ul class="learnedlist">${g.learned.slice(0, 14).map(l => `<li><b>${fr(l.t)}</b>${l.f ? ` : ${fr(l.f)}` : ""}</li>`).join("")}</ul>` : "";
  const top = `<div class="endtop"><button class="backchip" data-g="exit" aria-label="Retour"><span aria-hidden="true">‹</span> Retour</button><span class="mono muted endlab">${esc(F.name)} · entraînement</span><span class="flag mono">Non compté</span></div>`; // entraînement
  if (lgOn(g)) { const F2 = [fold("Ta prochaine étape", evDue.length ? "" : endProgress()), fold("Temps forts et rival", endRecap(g, res, me, record)), fold("Détail par manche", bd), fold(`Ce que tu as appris (${g.learned.length})`, learnedHtml), fold(`Carnet de voyage · +${stamps.length} pays`, stampsHtml)].join("");
    return lgEnd(g, { haut: `<div class="endtop"><button class="rs-b" data-g="exit" aria-label="${g.k === today() ? "Retour au groupe" : "Voir le classement"}"><span aria-hidden="true">‹</span></button><span class="rs-t">${esc(F.name)}<small>${g.catchup ? "Rattrapage" : "Essai " + (g.tryIdx + 1)}</small></span><button class="roundbtn" data-g="share" aria-label="Partager mon score">${I.share(20)}</button></div>`, actions: left > 0 ? `<button class="btn" data-g="replay"><span class="stack">Rejouer<small>Essai ${mine.length + 1} sur ${triesOf(g.k)}</small></span></button><button class="btn ghost" data-g="exit">Le groupe</button>` : `<button class="btn" data-g="exit">${g.k === today() ? "Retour au groupe" : "Voir le classement"}</button>`, notes: g.online && srvSubmitNote(g) ? `<p class="note center" role="status">${esc(srvSubmitNote(g))}</p>` : "", debloque: g.lgFin ? unlocks + (g.newChap >= 0 && !evDue.length ? chapUnlockCard(g.newChap) : "") + (g.newUnlocks.length ? `<button class="btn ghost" data-g="topet">Voir mon familier</button>` : "") : "", pet: `<div class="lgpet">${petAv(pet, "md", petName(pet))}<span><b>${esc(petName(pet))}</b> ${fr(petLine(pet.species, kind, g.k + g.tryIdx))}</span></div>`, volets: `<div class="folds">${F2}</div>` }); }
  // entraînement : rien ne compte, pas de classement
  return `
    ${top}
    <section class="endhero" aria-label="Ton score">
      <div class="react"><span class="rtile" role="img" aria-label="${esc(petName(pet))}, ${kind === "good" ? "tout content" : kind === "bad" ? "un peu triste" : "attentif"}">${petSVG(pet, { mood: kind === "good" ? "joy" : kind === "bad" ? "sad" : null })}</span><div class="say3"><b>${esc(petName(pet))}</b><span>${fr(petLine(pet.species, kind, g.k + g.tryIdx))}</span></div></div>
      <div class="endscore"><div class="v num">${fmtNum(g.score)}</div><div class="u">points</div>
      </div>
    </section>
    ${unlocks}${g.newChap >= 0 && !evDue.length ? chapUnlockCard(g.newChap) : ""}
    <div class="endactions"><button class="btn" data-g="exit">Retour</button></div>
    <div class="folds">${fold("Ta prochaine étape", evDue.length ? "" : endProgress(), true)}${fold("Détail par manche", bd)}${fold(`Ce que tu as appris (${g.learned.length})`, learnedHtml)}${fold(`Carnet de voyage · +${stamps.length} pays`, stampsHtml)}</div>
    ${g.newUnlocks.length ? `<button class="btn ghost" data-g="topet">Voir mon familier</button>` : ""}`;
}
