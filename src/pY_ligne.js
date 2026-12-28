/* ============ LA LIGNE (validée par Chems le 28 déc. 2026) ============
   Un seul fil de la réponse au classement : pendant la partie, tes points avancent vers le prochain joueur ;
   à la fin, ton score monte dans le VRAI classement du jour (vRanking, podium compris) jusqu'à ta vraie place.
   Présentation seule : aucun calcul de points, de rang ou de boussoles n'est fait ici, sauf ta ligne provisoire
   tant que le serveur n'a pas répondu (ton score du jour comparé à ceux déjà chargés). */
// nature des réponses, par moteur : « qcm » se compte en bonnes réponses, « proche » peut être presque juste, « part » rapporte une partie des points ; les autres sont justes dès qu'ils rapportent
const LG_GENRE = { mcq: "qcm", douane: "qcm", clues: "qcm", carte: "proche", frise: "proche", distance: "proche", derive: "proche", boussole: "proche", echelle: "proche", order: "proche", coal: "proche", itin: "part", convoi: "part", tour: "part", fleuve: "part", standard: "part" };
const lgGenre = (g, i) => LG_GENRE[FORMATS[g.exp ? g.exp.fmts[i] : g.fmt].eng] || ""; // le dimanche, chaque manche a son jeu
const lgOn = g => !!g && !g.practice && !g.tuto && !g.essai; // toute partie qui compte
const lgFois = g => g.online && !g.catchup && typeof SRV !== "undefined" && SRV.boost && SRV.boost.active_today ? 1.5 : 1; // le Boost est appliqué par le serveur : l'écart en tient compte
const lgPts = (g, s) => Math.round(s * lgFois(g));
const lgPlace = n => n === 1 ? "1re" : n + "e";
const lgS = (n, mot) => `${fmtNum(n)} ${mot}${n > 1 ? "s" : ""}`;

/* photo prise au départ, avant que l'essai compte : ta place et ton meilleur score d'avant */
function lgDepart(g) {
  if (!lgOn(g) || g.lgAv) return;
  const me = dayResults(g.k).played.find(r => r.me), k = today(), st = standings(k), my = st.list.find(r => r.me);
  g.lgAv = { pos: me ? me.pos : 0, best: me ? me.best : 0, saison: my && my.total > 0 && dayInSeason(k) > 1 ? my.rank : 0 };
}
const lgAvant = g => g.lgAv || { pos: 0, best: 0, saison: 0 };

/* ---------- pendant la partie ---------- */
function lgNote(g, base) { // une marque par question : juste, presque, raté
  const R = g.lgR = g.lgR || [[], [], []], t = lgGenre(g, g.round), u = unitOf(g);
  R[g.round].push(base <= 0 ? "x" : (t === "proche" || t === "part") && base < u - 1 ? (base >= u / 2 ? "p" : "m") : "v");
}
function lgSegs(g) {
  const R = g.lgR || [[], [], []], n = g.qs.length || 1;
  return g.manches.map((m, i) => { const done = R[i], tot = i < g.round ? done.length || 1 : i === g.round && g.phase !== "diff" ? n : 1;
    return `<i class="lgseg">${Array.from({ length: tot }, (_, j) => `<s class="${done[j] || (i === g.round && j === done.length ? "c" : "")}"></s>`).join("")}</i>`; }).join("");
}
const lgAutres = g => dayResults(g.k).played.filter(r => !r.me).sort((a, b) => a.best - b.best);
function lgBar(g) {
  const s = lgPts(g, g.score), O = lgAutres(g), av = lgAvant(g).best, old = g.phase === "reveal" && g.answer ? lgPts(g, g.score - g.answer.pts) : s;
  const mx = Math.max(O.length ? O[O.length - 1].best : 0, s, av, 1) * (O.length ? 1.06 : 1.5), x = v => (Math.min(1, v / mx) * 100).toFixed(1) + "%";
  const nx = O.find(r => r.best > s), moi = av > s && (!nx || av < nx.best), passe = O.filter(r => r.best > old && r.best <= s).pop();
  const but = moi ? `Prochain : ton meilleur score du jour, <b class="num">${fmtNum(av)}</b>. Encore <b class="num">${fmtNum(av - s)}</b>.`
    : nx ? `Prochain : <b>${esc(nx.name)}</b>, <b class="num">${fmtNum(nx.best)}</b> pts. Encore <b class="num">${fmtNum(nx.best - s)}</b>.` : O.length ? "Personne devant toi pour l’instant." : "Tu ouvres le classement du jour.";
  const txt = passe && passe.best < s ? `Tu passes <b>${esc(passe.name)}</b> ! ${but}` : but;
  g.lgX = [x(old), x(s)];
  return `<div class="lgbar"><div class="lgrail" aria-hidden="true"><span class="lgtr" style="width:${x(s)}"></span>${O.map(r => `<i class="lgpt ${r.best <= s ? "ok" : ""}" style="left:${x(r.best)}"></i>`).join("")}${av ? `<i class="lgpt moi" style="left:${x(av)}"></i>` : ""}${nx && !moi ? `<span class="lgav" style="left:${x(nx.best)}">${avatar(nx, "sm")}</span>` : ""}<span class="lgav me" style="left:${x(s)}">${avatar(meP(), "sm")}</span></div><p>${txt}</p></div>`;
}
function lgBilan(g) { // au-dessus du choix de difficulté : ce que la manche vient de rapporter
  if (!lgOn(g) || !g.round) return "";
  const i = g.round - 1, R = (g.lgR || [])[i] || [], ok = R.filter(x => x === "v").length;
  return `<div class="lgbilan" role="status"><span><small>Manche ${g.round} terminée</small><b>${esc(g.mlabel[i] || g.manches[i].label)}</b>${lgGenre(g, i) === "qcm" ? `<small>${ok} ${ok > 1 ? "bonnes réponses" : "bonne réponse"} sur ${R.length}</small>` : ""}</span><strong class="num">+${fmtNum(g.roundPts[i])}</strong></div>`;
}
// pied de la correction, toujours visible : les points et « Suite » (« Suite » seul à l'entraînement)
function lgPied(g, gain, btn) {
  if (!lgOn(g)) return `<div class="rvfoot">${btn}</div>`;
  const R = (g.lgR || [[], [], []])[g.round], m = lgGenre(g, g.round) === "proche" && R[R.length - 1];
  return `<div class="rvfoot lg">${gain}${m === "p" ? `<b class="lgpres">Presque</b>` : ""}${btn}</div>`;
}
function lgApres(g) { // après chaque affichage
  if (!lgOn(g)) return;
  document.querySelectorAll(".lgvol").forEach(e => e.remove());
  if (g.phase === "end") { lgMonte(g); return; }
  const cle = g.round + ":" + g.qi;
  if (g.phase !== "reveal" || g.lgVu === cle || !g.answer) return;
  g.lgVu = cle; if (!g.answer.pts || reduceMotion() || !document.body.animate) return;
  const $ = s => document.querySelector("#app " + s), pil = $(".scorepill"), de = $(".rvfoot .gain b"), tr = $(".lgtr"), moi = $(".lgav.me"), [a, z] = g.lgX || [];
  const T = { duration: 620, delay: 260, easing: "cubic-bezier(.3,1.15,.5,1)", fill: "backwards" };
  if (tr) tr.animate([{ width: a }, { width: z }], T); if (moi) moi.animate([{ left: a }, { left: z }], T);
  if (pil && de) {
    const A = de.getBoundingClientRect(), B = pil.getBoundingClientRect(), v = document.createElement("span"); v.className = "lgvol num"; v.setAttribute("aria-hidden", "true"); v.textContent = de.textContent;
    v.style.cssText = `left:${A.left}px;top:${A.top}px`; document.body.append(v);
    const fin = () => v.remove(); setTimeout(fin, 900);
    v.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${B.left - A.left + 6}px,${B.top - A.top}px) scale(.5)`, opacity: .5 }], { duration: 480, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = fin;
    const t = pil.firstChild, n0 = g.score - g.answer.pts, n1 = g.score, t0 = performance.now() + 380; t.nodeValue = fmtNum(n0);
    const f = now => { if (!pil.isConnected) return; const p = Math.min(1, Math.max(0, (now - t0) / 380)); t.nodeValue = fmtNum(Math.round(n0 + (n1 - n0) * p)); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
    setTimeout(() => { t.nodeValue = fmtNum(n1); }, 1000); // secours si les images sont bloquées
    pil.animate([{ transform: "none" }, { transform: "scale(1.14)" }, { transform: "none" }], { duration: 320, delay: 460 });
  }
}

/* ---------- fin de partie : le score monte dans le classement ---------- */
const lgAttente = g => g.online && (g.submit === "pending" || g.submit === "queued");
function lgRes(g, s) { // le classement du jour avec « s » comme score pour toi ; les autres sont ceux du vrai classement
  const res = dayResults(g.k), moi = res.played.find(r => r.me), P = [...res.played.filter(r => !r.me), { plays: [], tries: 1, ...players().find(p => p.me), ...(moi || {}), best: s, gems: null }];
  P.sort((a, b) => b.best - a.best || (a.me ? 1 : b.me ? -1 : 0)); P.forEach(r => { r = Object.assign(r, { pos: 1 + P.filter(x => x.best > r.best).length }); });
  return { played: P.map(r => ({ ...r })), waiting: res.waiting.filter(w => !w.me), N: P.length };
}
const lgCible = g => Math.max(lgAvant(g).best, lgPts(g, g.score));
function lgFinal(g) { const res = dayResults(g.k), me = res.played.find(r => r.me); return lgAttente(g) || !me && !String(g.submit || "").startsWith("fail:") ? lgRes(g, lgCible(g)) : res; }
// une phrase d'écart sous tout classement du jour : le joueur juste devant, celui juste derrière
function lgEcart(res) {
  const me = res.played.find(r => r.me); if (!me) return "";
  if (res.N < 2) return `<p class="ecart">Tu ouvres le classement du jour.</p>`;
  const O = res.played.filter(r => !r.me), h = O.filter(r => r.best > me.best).sort((a, b) => a.best - b.best)[0], b = O.filter(r => r.best < me.best).sort((a, b) => b.best - a.best)[0], e = O.find(r => r.best === me.best);
  return `<p class="ecart">${[e ? `À égalité avec ${esc(e.name)}` : "", h ? `<b class="num">${lgS(h.best - me.best, "pt")}</b> derrière ${esc(h.name)}` : "", b ? `<b class="num">${lgS(me.best - b.best, "pt")}</b> devant ${esc(b.name)}` : ""].filter(Boolean).map(x => `<span>${x}</span>`).join("")}</p>`;
}
function lgSaison(g) {
  const res = dayResults(g.k), me = res.played.find(r => r.me); if (String(g.submit || "").startsWith("fail:")) return "";
  if (lgAttente(g) || !me) return `<div class="lgsais"><span><small>Saison</small><b>${g.submit === "queued" ? "En attente du réseau" : "Calcul en cours…"}</b></span></div>`;
  const st = standings(today()), my = st.list.find(r => r.me); if (!my) return "";
  const av = lgAvant(g).saison, h = st.list.filter(r => r.total > my.total).pop(), b = st.list.find(r => r.total < my.total);
  const voisin = res.N < 2 ? "Les boussoles arrivent dès qu’un 2e joueur a joué." : h ? `${esc(h.name)} est à ${lgS(h.total - my.total, "boussole")}.` : b ? `Tu devances ${esc(b.name)} de ${lgS(my.total - b.total, "boussole")}.` : "";
  return `<div class="lgsais"><span><small>Saison ${st.S.n}</small><b class="num">${av && av !== my.rank ? `<i aria-label="avant : ${lgPlace(av)}">${lgPlace(av)} <span aria-hidden="true">→</span> </i>` : ""}${lgPlace(my.rank)}<em> sur ${st.list.length}</em></b></span><span class="lgb"><b class="num">+${fmtNum(me.gems)} ${I.compass(18)}</b><small>${g.catchup ? "rattrapage" : "provisoires"}</small></span>${voisin ? `<small class="lgv">${voisin}</small>` : ""}</div>`;
}
function lgEnd(g, o) {
  if (!g.lgFin && reduceMotion()) g.lgFin = true; // animations réduites : l'état final, tout de suite
  const fin = g.lgFin, av = lgAvant(g), res = fin ? lgFinal(g) : lgRes(g, av.best), me = res.played.find(r => r.me), w = fin ? (g.lgNeuf ? " neuf" : "") : " att";
  const mieux = g.tryIdx > 0 && lgPts(g, g.score) > av.best, dit = fin && me ? (av.pos && mieux && av.pos !== me.pos ? `Record du jour, ${lgPlace(av.pos)} → ${lgPlace(me.pos)} place` : `${mieux ? "Record du jour, " : ""}${lgPlace(me.pos)} place sur ${res.N}${mieux ? "" : g.catchup ? " ce jour-là" : " aujourd’hui"}`) : "";
  return `${o.haut}
    <section class="lghero" aria-label="Ton score"><div class="v num" id="lgn">${fmtNum(fin ? g.score : 0)}</div><p class="u">points<span class="lgdit${w}">${dit ? ` · ${dit}` : ""}</span></p>
      <ol class="lgman" aria-label="Points par manche">${g.manches.map((m, i) => `<li class="${fin ? "on" : ""}"><small>Manche ${i + 1}</small><b class="num">+${fmtNum(g.roundPts[i])}</b></li>`).join("")}</ol></section>
    <section class="lgrank${fin ? "" : " monte"}" aria-label="Classement du jour"><div id="lgr">${vRanking(g.k, res, { prov: !fin || lgAttente(g) })}</div></section>
    <div class="lgsuite${w}">${lgSaison(g)}</div>
    ${fin && lgFois(g) > 1 && me ? `<p class="boostnote on"><span aria-hidden="true">⚡</span> Boost ×1,5 : ton score compte ${fmtNum(lgPts(g, g.score))} pts dans le classement.</p>` : ""}${o.notes}${g.tryIdx > 0 && !mieux && fin ? `<p class="note center">Ton meilleur score du jour reste ${fmtNum(av.best)} pts.</p>` : ""}${o.debloque}${o.pet}${o.volets}
    <div class="endactions lgact">${o.actions}</div>`;
}
/* passage d'un rang : le vrai classement est redessiné, puis chacun glisse de son ancienne place à la nouvelle */
function lgGlisse(box, html) {
  const av = {}, L = () => [...box.querySelectorAll("[data-rid]")]; L().forEach(e => { av[e.dataset.rid] = [e.querySelector(".av").getBoundingClientRect(), e.classList.contains("pdc")]; });
  box.innerHTML = html;
  L().forEach(e => {
    const o = av[e.dataset.rid], a = e.querySelector(".av"), n = a.getBoundingClientRect(), T = { duration: 440, easing: "cubic-bezier(.3,1.2,.45,1)" };
    if (!o) { e.animate([{ opacity: 0 }, { opacity: 1 }], 260); return; }
    const dx = o[0].left + o[0].width / 2 - n.left - n.width / 2, dy = o[0].top + o[0].height / 2 - n.top - n.height / 2, z = o[0].width / n.width, pd = e.classList.contains("pdc");
    if (!dx && !dy && Math.abs(z - 1) < .01) return;
    if (pd === o[1]) { e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], T); if (Math.abs(z - 1) > .01) a.animate([{ transform: `scale(${z})` }, { transform: "none" }], T); }
    else { a.animate([{ transform: `translate(${dx}px,${dy}px) scale(${z})` }, { transform: "none" }], T); [...e.children].forEach(c => c !== a && c.animate([{ opacity: 0 }, { opacity: 0, offset: .4 }, { opacity: 1 }], { duration: 440 })); } // de la liste au podium : le portrait saute sur sa marche
  });
}
function lgMonte(g) {
  if (g.lgFin || g.lgRun) return;
  const X = lgAvant(g).best, R = g.roundPts, D = 350, M = 800, P = 620, fin = D + 2 * M + P, x = lgFois(g), run = g.lgRun = { t0: performance.now(), ordre: "" };
  const vif = () => game === g && g.lgRun === run && g.phase === "end", ordre = s => lgRes(g, s).played.map(r => r.id).join();
  run.ordre = ordre(X);
  const pas = now => {
    if (!vif()) return; const u = now - run.t0, box = document.getElementById("lgr"), n = document.getElementById("lgn"); if (!box || !n) return;
    let s = 0; R.forEach((p, i) => { const q = Math.min(1, Math.max(0, (u - D - i * M) / P)); s += p * (1 - (1 - q) ** 3); if (q > 0) { const li = document.querySelectorAll(".lgman li")[i]; if (li) li.classList.add("on"); } });
    s = Math.round(s); n.textContent = fmtNum(s); const c = Math.max(X, Math.round(s * x)), or = ordre(c);
    if (or !== run.ordre) { run.ordre = or; lgGlisse(box, vRanking(g.k, lgRes(g, c), { prov: true })); buzz(8); }
    const b = box.querySelector("[data-rid].me b.num"); if (b && b.firstChild) b.firstChild.nodeValue = fmtNum(c) + (b.children.length ? "" : " pts");
    if (u < fin + 460) run.raf = requestAnimationFrame(pas); else lgFini(g);
  };
  run.raf = requestAnimationFrame(pas); setTimeout(() => { if (vif()) lgFini(g); }, fin + 1500); // secours : jamais bloqué
}
function lgStop(g) { if (g.lgRun) cancelAnimationFrame(g.lgRun.raf); g.lgRun = null; g.lgFin = true; }
function lgGarde(f) { const a = document.querySelector("#app .game"), y = a ? a.scrollTop : 0; f(); const b = document.querySelector("#app .game"); if (b && y) b.scrollTop = y; }
function lgFini(g) { if (g.lgFin || game !== g) return; lgStop(g); g.lgNeuf = !reduceMotion(); lgGarde(renderGame); g.lgNeuf = false; }
// le serveur a répondu : on attend la fin de la montée plutôt que de la couper
function lgReponse(g) { if (!g.lgRun) lgGarde(renderGame); }
// un toucher hors d'un bouton passe à la fin
document.addEventListener("click", e => { if (typeof game !== "undefined" && game && game.lgRun && e.target.closest && !e.target.closest("[data-g],[data-act],summary")) lgFini(game); }, true);
const lgAnnonce = g => { const me = lgFinal(g).played.find(r => r.me); return me ? ` ${lgPlace(me.pos)} place.` : ""; };

/* ---------- le score d'abord, l'animation du familier ensuite (tous les jeux) ---------- */
const evoDue = g => g.phase === "end" && !g.evoShown && g.newUnlocks && g.newUnlocks.some(u => ["stage", "species", "shiny"].includes(u.cat));
function evoApres(g) {
  if (!evoDue(g) || g.evoT || (lgOn(g) && !g.lgFin)) return;
  g.evoT = setTimeout(() => { if (game === g && evoDue(g)) evoJoue(g); }, 1500);
}
function evoJoue(g) { clearTimeout(g.evoT); g.evoShown = true; openUnlockFx(g); lgGarde(renderGame); }

/* ---------- saison : l'écart avec tes deux voisins ---------- */
function lgVoisin(st, r) {
  const my = st.list.find(x => x.me); if (!my || r.me) return "";
  const h = st.list.filter(x => x.total > my.total).pop(), b = st.list.find(x => x.total < my.total);
  return r === h ? `<span class="lgec">${lgS(r.total - my.total, "boussole")} devant toi</span>` : r === b ? `<span class="lgec">${lgS(my.total - r.total, "boussole")} derrière toi</span>` : "";
}
