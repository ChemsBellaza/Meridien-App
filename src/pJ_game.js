/* ============ JEU : démarrage, manches, barème, chrono ============ */
function startGame(practice, fmtForced, catchDay) {
  const k = catchDay || today(); // catchDay : rattrapage d'un jeu précédent de la saison (1 seul essai, en ligne)
  const fmt = practice ? fmtForced : fmtOf(k);
  const online = !practice && srvOn(); // en ligne : essais et jour décidés par le serveur
  let tryIdx = 0;
  if (catchDay && !online) return;
  if (!practice && !catchDay) {
    const mine = online ? (SRV.attempts[k] || []) : (store.plays[k] = store.plays[k] || []);
    if (mine.length >= triesOf(k)) return;
    tryIdx = mine.length;
  }
  const seed = practice ? "p" + Date.now() : k;
  game = { k, fmt, seed, practice, online, tryIdx, catchup: !!catchDay, manches: manchesOf(seed, fmt), round: 0, phase: "intro", diffs: [], qs: [], qi: 0, score: 0, roundPts: [0, 0, 0],
    learned: [], answer: null, playIdx: null, newUnlocks: [], newAch: [], jokers: [false, false, false], stamps: [], mlabel: [], grid: [], usedLetters: [] };
  game.prevBest = practice ? 0 : (bestOf(fmt) || { s: 0 }).s; // v152 : record personnel à ce jeu, avant cette partie
  expSetup(game); // v133 : dimanche, trois mini-jeux
  renderGame();
}
const E = () => ENG[FORMATS[game.fmt].eng];
// générateur pseudo-aléatoire propre à la manche (différent à chaque essai)
const roundRng = (g, extra = "") => g.practice ? Math.random : rng(`${g.k}|${g.fmt}|${g.manches[g.round].key}|${g.diffs[g.round]}|${g.tryIdx}|${g.round}|${extra}`);
// tire « per » éléments d'une réserve : ordre fixe du jour, tranche différente à chaque essai
// v169 : tirage utilisé jusqu'à TIRAGE_FROM (pJ_tirage.js) ; gardé tel quel pour les jours d'avant et pour savoir ce qui a déjà été posé
function poolAncien(g, pool, per, poolKey, shared) {
  if (!pool || !pool.length) return [];
  if (g.practice) return shuffle(pool).slice(0, per);
  // ordre fixe pour ce jeu et cette réserve (indépendant du jour) ; chaque passage du jeu (tous les 28 jours) avance de tout un bloc :
  // les questions ne reviennent qu'après avoir fait le tour de la réserve
  // v63 : chaque groupe a son propre ordre et son propre décalage, pour que deux groupes qui jouent le même jeu n'aient pas les mêmes questions
  // (à partir du 22 novembre : les joueurs qui n'ont pas encore rechargé l'appli ne voient pas de jeu différent de leurs amis en cours de journée)
  const gk = g.k >= CONFIG.poolGroupFrom && typeof srvOn === "function" && srvOn() && SRV.gid ? String(SRV.gid) : "";
  const order = shuffle(pool.map((_, i) => i), rng(`${g.fmt}|${poolKey}${gk ? "|" + gk : ""}`));
  const occ = (g.fmt === "megaquiz" ? Math.max(0, Math.floor(diffDays(CONFIG.formatAnchor, g.k) / 7)) : rotPass(g.fmt, g.k, typeof srvGroupNow === "function" && srvOn() ? srvGroupNow() : null)) + (gk ? hashSeed(gk) % 7 : 0), block = (shared ? 3 : 1) * per * (g.fmt === "megaquiz" && g.k >= MEGA_FROM ? 1 : CONFIG.tries); // v123 : le méga-quiz n'a qu'un essai, la tranche avance du nombre de questions posées
  const off = occ * block + (shared ? (g.tryIdx * 3 + g.round) * per : g.tryIdx * per);
  return Array.from({ length: per }, (_, i) => pool[order[(off + i) % order.length]]);
}
function beginTry() {
  // l'essai compte dès qu'il commence (évite d'abandonner pour retenter)
  if (!game.practice) { const mine = store.plays[game.k]; mine.push({ at: minutesNow(), score: 0, rounds: [] }); game.playIdx = mine.length - 1; save(); }
}
function persistScore() {
  if (game.practice || game.online) return; // en ligne, le score n'est enregistré qu'à la fin, par le serveur (srvSubmit)
  const p = store.plays[game.k][game.playIdx];
  p.score = game.score; p.rounds = game.manches.map((m, i) => ({ m: m.key, diff: game.diffs[i] ?? null, pts: game.roundPts[i] }));
  save();
}
function chooseDiff(d) {
  const g = game; g.diffs[g.round] = d;
  if (g.exp) g.fmt = g.exp.fmts[g.round]; // v133 : le mini-jeu de la manche
  g.tires = g.online && g.attemptId ? [] : null;
  g.qs = E().build(g, g.manches[g.round], d) || [];
  if (g.tires && g.tires.length) srvNoter(g);
  g.qi = 0; persistScore(); startQuestion();
}
function startQuestion() {
  const g = game;
  stopTimer();
  g.phase = "q"; g.answer = null; g.st = {};
  if (E().start) E().start(g);
  renderGame();
}
// le dimanche, chaque manche est ramenée à 400 points : les points ANNONCÉS avant de répondre doivent en tenir compte (v152)
const ptScale = g => (g.exp ? g.exp.scale[g.round] : 1) * CONFIG.mult[g.diffs[g.round]];
/* attribue les points d'une question ou d'une manche et passe à la correction */
function award(base, o = {}) {
  const g = game; if (g.phase !== "q") return;
  stopTimer();
  const d = g.diffs[g.round];
  // v92 : une manche ne dépasse jamais le maximum accepté par le serveur. Plusieurs arrondis au supérieur pouvaient donner 1 point de trop
  // (Classement parfait en Moyen : 188 + 188 = 376 pour 375) et le serveur refusait alors TOUTE la partie.
  const sc = g.exp ? g.exp.scale[g.round] : 1, mx = g.exp ? 400 : FORMATS[g.fmt].max; // v133 : dimanche, chaque manche ramenée à 400 points
  const room = Math.max(0, Math.ceil(mx * CONFIG.mult[d]) - g.roundPts[g.round]);
  const pts = Math.min(Math.round(base * sc * CONFIG.mult[d]), room);
  g.score += pts; g.roundPts[g.round] += pts;
  (o.learn || []).forEach(l => g.learned.push(l));
  (o.stamps || []).forEach(id => { if (!g.stamps.includes(id)) g.stamps.push(id); });
  lgNote(g, base);
  g.answer = { base, pts, ans: o.ans || "", fact: o.fact || "", extra: o.extra || "" };
  g.phase = "reveal";
  buzz(base > 0 ? 12 : [30, 40, 30]); // retour tactile : court si juste, double si raté
  persistScore(); renderGame();
}
function nextStep() {
  const g = game; clearLater();
  if (g.qi < g.qs.length - 1) { g.qi++; startQuestion(); return; }
  if (g.exp) g.fmt = "megaquiz"; // v133 : retour au format du dimanche entre deux manches et à la fin
  if (g.round < (g.tuto ? 0 : 2)) { g.round++; g.phase = "diff"; renderGame(); return; }
  g.phase = "end"; finishTry(); renderGame();
}

/* ---------- chrono pour les jeux qui n'en avaient pas (v23) : une durée par question ou par manche, fin de chrono propre à chaque jeu ---------- */
const CHRONO = { carte: 30, frise: 25, plusmoins: 60, classement: 45, connexions: 150, motdujour: 90, quisuisje: 45, relier: 75, paysmystere: 180, distance: 20 }; // secondes
const chronoLabel = fmt => CHRONO[fmt] ? (CHRONO[fmt] >= 60 ? `${Math.floor(CHRONO[fmt] / 60)} min${CHRONO[fmt] % 60 ? " " + CHRONO[fmt] % 60 + " s" : ""}` : `${CHRONO[fmt]} s`) : "";
function chronoTimeout(g) { // temps écoulé : on valide ce qui est en cours, ou 0 point
  const q = g.qs[g.qi], st = g.st || {}, eng = FORMATS[g.fmt].eng, out = { ans: "Temps écoulé." };
  if (E().timeout) { E().timeout(g); return; } // jeux récents : chacun sait finir sa manche
  if (eng === "carte") { if (g.pin) answerCarte(); else award(0, { ...out, fact: q[5] }); }
  else if (eng === "piste") { if (g.pin) answerPiste(); else award(0, { ...out, fact: q[5], learn: [{ t: q[0], f: q[5] }] }); }
  else if (eng === "frise") E().act(g, "validate");
  else if (eng === "plusmoins") { if (!st.lock) award(st.streak * 30, { ans: `Temps écoulé. Série de ${st.streak}.`, fact: PM_TXT[q.stat].f }); }
  else if (eng === "order") { if (st.order && st.order.length === q.items.length) E().act(g, "ordok"); else award(0, out); }
  else if (eng === "connex") cxEnd(g);
  else if (eng === "wordle") award(0, { ans: `Temps écoulé. Le mot était ${q.word}.`, fact: q.fact, learn: [{ t: q.word, f: q.fact }] });
  else if (eng === "clues") award(0, { ans: `Temps écoulé. C'était ${fr(q.ans)}.`, fact: q.fact, learn: [{ t: q.ans, f: q.fact }] });
  else if (eng === "pairs") award(Math.max(0, Math.round(FORMATS.relier.max * st.done.length / q.pairs.length) - st.mist * 15), { ans: `Temps écoulé : ${st.done.length} paire${st.done.length > 1 ? "s" : ""} sur ${q.pairs.length}.`, learn: q.pairs.map(p => ({ t: p[0], f: p[1] })) });
  else if (eng === "mystere") E().act(g, "myfail");
  else if (eng === "coal") E().act(g, "coalok"); // les pays déjà touchés comptent
  else if (eng === "itin" || eng === "convoi") E().act(g, "itfail"); // le chemin déjà parcouru rapporte sa part
  else if (eng === "distance") E().act(g, "kmok");
  else if (eng === "fleuve") E().act(g, "rvend");
  else if (eng === "derive") E().act(g, "dok");
  else if (eng === "boussole") E().act(g, "btime");
  else if (eng === "frisev") fvEnd(g, "time");
  else if (eng === "cap") { if (st.touched) E().act(g, "capok"); else award(0, { ans: `Temps écoulé. Réponse : ${capVal(q.v, q.unit)}.`, fact: q.fact, learn: [{ t: q.q, f: capVal(q.v, q.unit) }] }); }
  else award(0, out);
}
// appelée après chaque affichage : démarre le chrono de la question / manche, et l'affiche s'il manque
function chronoEnsure() {
  const g = game, secs = g && CHRONO[g.fmt]; if (!g || !secs || g.phase !== "q" || g.tuto) return;
  const key = g.round + ":" + g.qi;
  if (g.chronoKey !== key && !g.T && (!E().needsMap || MAP.ready) && !(g.st && g.st.wait)) { g.chronoKey = key; startTimer(secs, () => { if (game === g && g.phase === "q") chronoTimeout(g); }); }
  if (g.T && !document.getElementById("timer")) { const anchor = document.querySelector("#app .lgbar") || document.querySelector("#app .hzq"); if (anchor) { anchor.insertAdjacentHTML("afterend", timerHTML(true)); tickTimer(); } }
}

/* ---------- chrono (barre animée, fin automatique) ---------- */
const timeFactor = () => 1; // « temps de réflexion » annulé (décision du propriétaire, 12 nov. 2026) : les chronos sont identiques pour tous
function startTimer(secs, onEnd) {
  const g = game; stopTimer();
  g.T = { t0: performance.now(), ms: secs * 1000 * timeFactor(), onEnd, bonus: 0 };
  tickTimer();
}
function addTime(secs) { if (game && game.T) game.T.bonus += secs * 1000; }
function timeLeft() { const T = game && game.T; return T ? Math.max(0, T.ms + T.bonus - ((T.hold || performance.now()) - T.t0)) / 1000 : 0; }
/* v124 : pause du chrono pendant l'affichage d'une réponse (le temps de lecture ne coûte rien au joueur) */
const FB_MS = { ok: 1000, ko: 1800 }; // durée d'affichage après une réponse dans les jeux qui enchaînent seuls (juste / faux)
const END_MS = 900; // pause avant l'écran de résultat quand la dernière réponse d'une liste / d'anagrammes vient d'être trouvée
function holdTimer() { const T = game && game.T; if (T && !T.hold) T.hold = performance.now(); }
function releaseTimer() { const T = game && game.T; if (T && T.hold) { T.t0 += performance.now() - T.hold; T.hold = 0; } }
function stopTimer() { if (game && game.T) { cancelAnimationFrame(game.T.raf); game.T = null; } }
function tickTimer() {
  const g = game, T = g && g.T; if (!T) return;
  const left = timeLeft(), tot = (T.ms + T.bonus) / 1000;
  const bar = document.getElementById("timerbar"), box = document.getElementById("timer"), txt = document.getElementById("timertxt");
  if (bar) bar.style.transform = `scaleX(${Math.max(0, left / tot)})`;
  if (box) box.classList.toggle("low", left < Math.min(5, tot / 3));
  if (txt) txt.textContent = Math.ceil(left) + " s";
  for (const th of [10, 5]) if (left <= th && tot > th + 2 && !(T.said || (T.said = {}))[th]) { T.said[th] = 1; announce(th + " secondes restantes"); }
  if (left <= 0) { const f = T.onEnd; g.T = null; f(); return; }
  T.raf = requestAnimationFrame(tickTimer);
}
const timerHTML = (big) => `<div class="timerrow ${big ? "big" : ""}"><div class="timer" id="timer" role="timer" aria-label="Temps restant" aria-live="off"><i id="timerbar"></i></div>${big ? `<span class="ttxt num" id="timertxt"></span>` : ""}</div>`;

/* ---------- fin d'essai : déblocages, carnet, succès, messages ---------- */
function finishTry() {
  const g = game;
  stopTimer();
  if (g.tuto || g.essai) { g.newStamps = []; g.newUnlocks = []; g.newAch = []; return; } // manche d'essai : rien ne compte (ni carnet, ni stats, ni évolution)
  if (!g.practice && g.score > 0) { // record personnel par jeu (pG_gameviews.js)
    g.newBest = g.prevBest > 0 && g.score > g.prevBest;
    if (g.score > g.prevBest) (store.best = store.best || {})[g.fmt] = { s: g.score, d: g.k };
  }
  // carnet de voyage (aussi en entraînement)
  g.newStamps = g.stamps.filter(id => !store.carnet[id]);
  g.newStamps.forEach(id => store.carnet[id] = g.k);
  { // « Ce que tu as appris » du profil : on garde les anecdotes (sans doublon, les plus récentes d'abord, 120 au plus)
    const L = store.learned = store.learned || []; let at0 = null;
    g.learned.forEach(l => { const key = (l.t || "") + "|" + (l.f || ""), at = L.findIndex(x => (x.t || "") + "|" + (x.f || "") === key); at0 = at >= 0 ? L.splice(at, 1)[0] : null; L.unshift({ t: l.t, f: l.f || "", d: g.k, m: g.fmt, ...(l.q ? { q: l.q, a: l.a, o: l.o, ...(l.b ? { b: l.b } : {}) } : {}), ...(at0 && at0.r ? { r: at0.r } : {}) }); });
    if (L.length > 120) L.length = 120;
  }
  const st = store.stats; st.fmts[g.fmt] = (st.fmts[g.fmt] || 0) + 1;
  g.manches.forEach((m, i) => { if (g.roundPts[i] >= FORMATS[g.fmt].max * CONFIG.mult[g.diffs[i] ?? 0] * .999) st.perfect++; });
  { // déblocages et évolution : aussi après une partie d'entraînement
    petBookSeed(); rencSeed(); g.evoSp = store.profile.pet.species;
    chapsRead(store.profile.pet); const chapsAvant = petChapters(store.profile.pet).map(c => c.open);
    { // l'expérience va au familier équipé, et à lui seul
      const X = petXPOf(store.profile.pet.species); X.games++;
      if (!X.days.includes(g.k)) { X.days.push(g.k); X.days.sort(); if (X.days.length > 60) X.days.splice(0, X.days.length - 60); }
    }
    nvPartie(g);
    const prog = progress(), seen = store.profile.seen || [];
    const now = [...new Set([...unlockedIds(prog), ...(store.profile.attente || [])])]; delete store.profile.attente;
    g.newUnlocks = now.filter(id => !seen.includes(id) && !(/^(stage|shiny):/.test(id) && (store.profile.kept || []).includes(id))).map(id => { const [cat, iid] = id.split("@")[0].split(":"); return { cat, it: ITEMS[cat].list.find(i => i.id === iid) }; });
    store.profile.seen = [...new Set([...seen, ...now])]; // rien ne se retire (v88)
    keepUnlocks();
    g.newChap = petChapters(store.profile.pet).findIndex((c, i) => c.open && !chapsAvant[i]); // un chapitre qui s'ouvre s'annonce à la fin de la partie
    // évolution automatique quand un nouveau stade se débloque
    const evo = g.newUnlocks.filter(u => u.cat === "stage").map(u => +u.it.id);
    if (evo.length && store.profile.pet) store.profile.pet.stage = String(Math.max(...evo));
    if (g.newUnlocks.some(u => u.cat === "shiny")) store.profile.pet.shiny = "shiny"; // couleurs portées dès qu'elles sont gagnées ; on peut revenir aux normales dans sa fiche
    if (!store.profile.rencV) store.profile.scNeuf = [...new Set([...(store.profile.scNeuf || []), ...now.filter(id => !seen.includes(id))])]; // compte pas encore lu : la scène reste due (rencSeed)
  }
  if (g.online) srvSubmit(g); // score envoyé au serveur (recalculé et plafonné là-bas)
  if (!g.practice && !g.online) {
    persistScore();
    const res = dayResults(g.k), me = res.played.find(r => r.me), r = rng(g.k + "|react|" + g.tryIdx);
    const others = BOTS.filter(b => res.played.some(p => p.id === b.id));
    if (others.length && me) {
      const b = others[Math.floor(r() * others.length)];
      const lines = me.pos === 1 ? [`${store.profile.name} qui prend la tête, on se calme`, `${fmtNum(me.best)} ?! Respect`] : [`Bien joué ${store.profile.name} !`, `Pas mal du tout ${store.profile.name}`, `Tu peux faire mieux au 2e essai`];
      (store.chat[g.k] = store.chat[g.k] || []).push({ from: b.id, text: lines[Math.floor(r() * lines.length)], at: Math.min(minutesNow() + 1, 1439) });
    }
  }
  g.newAch = checkAchievements();
  save();
  if (srvOn()) srvPushPet(); // familier et expérience suivent le compte (v78)
  sceneAuto(g); // rencontre, évolution, couleurs : la scène part toute seule (pV_rdv.js)
}
