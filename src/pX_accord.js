/* =================== L'ACCORD : la fin de la cérémonie de saison (v146) ===================
   Le récap de fin de saison (pX_recap.js) se termine par cinq temps, écrits ici :
   · accIntro   : le fil de la saison se déroule (un nœud par jour ; sa taille = la part du groupe qui a joué ce jour-là ; cerclé = toi) ;
   · accPodium  : le podium se révèle de la 3e à la 1re place, sans te nommer ;
   · accVisa    : « Visa d'arrivée », ton rang tamponné sur une page de carnet, avec ton Veilleur ;
   · accAccord  : le fil pend, tu le tends (ou il se tend seul au bout de 3,5 s), il vibre une fois, une étincelle tombe ;
   · accSuite   : le premier nœud de la saison suivante, le jeu du jour, partager, fermer.
   Lecture seule : ni points, ni boussoles, ni classements (les récompenses sont versées par le serveur avant l'affichage).
   Les données viennent de season_recap (d.players, d.rows). Un toucher sur un écran animé passe l'animation ; avec « réduire les
   animations », on voit directement l'état final (la règle globale coupe les animations CSS, accThread n'écrit alors aucune animation SMIL).
   Uniquement des fonctions déclarées (hoisting) : appelées par rcRealSlides. */
const ACC_VW = 320;
const accX = (i, n) => 18 + i * ((ACC_VW - 36) / Math.max(1, n - 1));
// forme du fil : "slack" (détendu : il pend, plus à gauche qu'à droite), "taut" (tendu), "vib" (corde pincée, k entre -1 et 1)
function accY(i, n, ph, k = 0) {
  const t = i / Math.max(1, n - 1), sh = Math.sin(Math.PI * t);
  return ph === "slack" ? 36 + 74 * sh * (1 - .45 * t) : ph === "vib" ? 36 + 30 * k * sh : 36;
}
const ACC_PH = [["slack"], ["taut"], ["vib", 1], ["vib", -.7], ["vib", .45], ["vib", -.25], ["vib", .1], ["taut"]];
function accPath(n, ph, k) { let d = ""; for (let s = 0; s <= 2 * (n - 1); s++) { const i = s / 2; d += (s ? "L" : "M") + (18 + i * ((ACC_VW - 36) / Math.max(1, n - 1))).toFixed(1) + " " + accY(i, n, ph, k).toFixed(1); } return d; }
const accAnim = (attr, vals) => `<animate attributeName="${attr}" values="${vals.join(";")}" keyTimes="0;.2;.34;.48;.6;.72;.84;1" dur="3.2s" begin="indefinite" fill="freeze" calcMode="spline" keySplines="${Array(7).fill(".35 0 .25 1").join(";")}"/>`;
// acc = { part: [0..1 par jour], mine: [bool par jour] } ; mode : "intro" (se déroule), "slack" (avant l'Accord, animable), "taut" (après, fixe)
function accThread(acc, mode) {
  const { part, mine } = acc, n = part.length, still = mode === "taut" || reduceMotion(), ph0 = mode === "taut" ? "taut" : "slack";
  const line = `<path class="accline ${mode === "intro" && !reduceMotion() ? "draw" : ""}" d="${accPath(n, ph0)}" fill="none" stroke="#FFD66B" stroke-opacity=".85" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" pathLength="1">${mode === "slack" && !still ? accAnim("d", ACC_PH.map(([p, k]) => accPath(n, p, k))) : ""}</path>`;
  const knots = part.map((pt, i) => {
    const r = 3.6 + 5 * pt, cx = accX(i, n), cy = accY(i, n, ph0), op = (.38 + .62 * pt).toFixed(2);
    const an = mode === "slack" && !still ? accAnim("cy", ACC_PH.map(([p, k]) => accY(i, n, p, k).toFixed(1))) : "";
    return `<g class="knot" style="--i:${i}"><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="#FFD66B" fill-opacity="${op}" stroke="#8A5A00" stroke-width="1">${an}</circle>${mine[i] ? `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r + 3.4).toFixed(1)}" fill="none" stroke="#fff" stroke-width="1.6">${an}</circle>` : ""}</g>`;
  }).join("");
  const played = mine.filter(Boolean).length;
  return `<svg class="accsvg ${mode}" viewBox="0 -8 ${ACC_VW} 140" role="img" aria-label="Le fil de la saison : ${n} nœuds, un par jour. La taille d'un nœud montre combien de voyageurs ont joué ce jour-là.${played ? ` Tu as joué ${played} jour${played > 1 ? "s" : ""}, cerclé${played > 1 ? "s" : ""} de blanc.` : ""}">${line}${knots}</svg>`;
}
// part du groupe et jours joués par toi, jour par jour
function accStats(d, days, uid) {
  const by = {}; (d.rows || []).forEach(r => { (by[r.d] = by[r.d] || new Set()).add(r.u); });
  const N = Math.max(1, (d.players || []).length);
  return { part: days.map(k => (by[k] ? by[k].size : 0) / N), mine: days.map(k => !!(by[k] && by[k].has(uid))), days };
}

/* ---------- les cinq temps (appelés par rcRealSlides) ---------- */
function accIntro(c, acc, nm) {
  const d = c.d, A = c.a, P = A.P, g = A.groupTop;
  const best = g && g.p ? `<br>Meilleur score : <b>${fmtNum(g.r.b)} pts</b>, par ${nm(g.p)}.` : "";
  return { bg: "linear-gradient(165deg,#3A2C8C,#15102E 72%)", html: `<div class="rctop"><div class="rckick">Carnet de bord</div><h2 class="acc-up" style="--d:.1s">Saison ${d.season}</h2><p class="rcsub acc-up" style="--d:.3s"><b class="rcgold">${esc(d.group)}</b></p></div>
    <div class="rcmid">${accThread(acc, "intro")}<p class="acclegend">Un nœud par jour. Plus il est gros, plus vous étiez nombreux.${acc.mine.some(Boolean) ? " Cerclé : tu étais là." : ""}</p>
      <p class="rcnote acc-up" style="--d:2.4s">${P.length} voyageurs, ${fmtNum(A.games)} parties.${best}</p><p class="rcsub acc-up" style="--d:3s">Détendu le premier jour.<br>Il ne reste qu'à l'accorder.</p></div><div class="rcfoot"><span>Touche pour embarquer</span></div>`, busy: 3.4 };
}
function accPodium(c, av, nm, uid) {
  const P = c.a.P, top = P.slice(0, 3), shown = [top[1], top[0], top[2]].filter(Boolean);
  const order = top.slice().sort((a, b) => b.rank - a.rank), delay = new Map(order.map((p, i) => [p.id, [.2, 1.5, 2.8][i + (3 - order.length)] || .2]));
  const pod = p => { const dl = delay.get(p.id); return `<div class="rcpod p${Math.min(p.rank, 3)} acc-pod ${p.id === uid ? "me" : ""}" style="--d:${dl}s">${p.rank === 1 ? `<span class="rcflag acc-flag" aria-hidden="true">⚑</span>` : ""}<span class="rcpodpet">${av(p, "xl", { mood: "joy" })}</span><b${String(p.name).length > 9 && p.id !== uid ? ` class="long"` : ""}>${nm(p)}</b><span class="rcg">${I.compass(16)}${fmtNum(p.total)}</span><span class="rcstep"><i>${p.rank}</i></span></div>`; };
  const last = Math.max(...shown.map(p => delay.get(p.id))), w = P[0];
  return { pod: 1, bg: "linear-gradient(165deg,#3A2C8C,#15102E 72%)", busy: last + 2, html: `<div class="rctop"><div class="rckick">L'arrivée</div><h2 class="acc-up" style="--d:${last + 1.3}s">${w ? (w.id === uid ? "Tu remportes la saison" : `${nm(w)} remporte la saison`) : `Saison ${c.d.season}`}</h2></div><div class="rcmid"><div class="accburst" style="--d:${last + .3}s" aria-hidden="true"></div><div class="rcpodium">${shown.map(pod).join("")}</div></div><div class="rcfoot"><span class="acc-up" style="--d:${last + 1.8}s">Touche pour continuer</span></div>` };
}
// ton titre de la saison, tamponné comme un sceau (v147)
function accTitre(t) {
  return { bg: "linear-gradient(165deg,#7A3E8E,#2A1347 80%)", busy: 1.2, html: `<div class="rctop"><div class="rckick">Ton titre de la saison</div></div>
    <div class="rcmid"><div class="ttlseal acc-ttl" role="img" aria-label="Titre : ${esc(t.name)}"><span class="ttlico" aria-hidden="true">${t.ico}</span><b>${esc(t.name)}</b></div>
      <p class="rcnote acc-up" style="--d:1s">${fr(t.why.charAt(0).toUpperCase() + t.why.slice(1))}</p></div>` };
}
// « Visa d'arrivée » : une page de carnet, le rang tamponné dessus, ton Veilleur qui dépasse du coin
function accVisa(c, av, sd) {
  const d = c.d, me = c.a.me, P = c.a.P, rk = me.rank, big = rk + (rk === 1 ? "er" : "e");
  const col = rk === 1 ? "#B97A06" : rk === 2 ? "#5C6E99" : rk === 3 ? "#A85A26" : "#4C3EBE", label = `${rk}e place sur ${P.length}, ${fmtNum(me.total)} boussoles, ${me.days} jours sur ${sd}`;
  const aw = me.award ? `<p class="rcnote acc-up" style="--d:1.7s">+${fmtNum(me.award)} boussoles de récompense, déjà dans ton portefeuille.${rk === 1 ? " Fond de familier «\u00a0Or\u00a0de\u00a0champion\u00a0» débloqué." : rk <= 3 ? " Fond de familier «\u00a0Podium\u00a0» débloqué." : ""}</p>` : "";
  const mrz = `SAISON&lt;${d.season}&lt;&lt;RANG&lt;${String(rk).padStart(2, "0")}&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;`;
  return { bg: "linear-gradient(165deg,#6B5BE2,#2E2380 80%)", busy: 2.4, html: `<div class="rctop"><div class="rckick">Ton arrivée</div></div>
    <div class="rcmid"><div class="visa acc-visa" style="--vc:${col}" role="group" aria-label="Visa d'arrivée : ${label}">
        <svg class="visabg" viewBox="0 0 300 330" aria-hidden="true" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width="1.2"><ellipse cx="150" cy="165" rx="42" ry="150"/><ellipse cx="150" cy="165" rx="95" ry="150"/><ellipse cx="150" cy="165" rx="148" ry="150"/><path d="M0 165H300M10 95Q150 125 290 95M10 235Q150 205 290 235"/></svg>
        <div class="visahead"><span>Méridien</span><span>Visa d'arrivée</span></div>
        <div class="visastamp acc-thump">${rcStamp(big, `${rk}e place au classement final`, `CLASSEMENT FINAL · SAISON ${d.season} · MÉRIDIEN ·`)}</div>
        <div class="visarows"><div><small>Sur</small><b class="num">${P.length}</b><small>voyageurs</small></div><div><small>Boussoles</small><b class="num">${fmtNum(me.total)}</b></div><div><small>Jours tenus</small><b class="num">${me.days}<i>/${sd}</i></b></div></div>
        <div class="visamrz" aria-hidden="true">${mrz}</div>
        <span class="visapet acc-pet">${av(me, "xl", { mood: "joy" })}</span></div>${aw}</div><div class="rcfoot"><span>Touche pour continuer</span></div>` };
}
function accAccord(c, acc) {
  const done = !!c.accDone || reduceMotion(), peak = acc.part.indexOf(Math.max(...acc.part)), n = acc.part.length;
  return { bg: "linear-gradient(165deg,#1B2A55,#0F0B26 80%)", cls: "acc3", accord: !done, html: `<div class="rctop"><div class="rckick">L'Accord</div>
      <h2 class="acc-before" ${done ? "hidden" : ""}>Le fil est détendu.</h2><h2 class="acc-after" ${done ? "" : "hidden"}>Le fil est accordé.</h2></div>
    <div class="rcmid">${accThread(acc, done ? "taut" : "slack")}<span class="accspark" aria-hidden="true" style="--x:${(accX(Math.max(0, peak), n) / ACC_VW * 100).toFixed(1)}%"></span>
      <p class="rcsub rcfiltx acc-before" ${done ? "hidden" : ""}>Il t'a suivi tout au long de la saison. Tends-le une dernière fois.</p>
      <p class="rcsub rcfiltx acc-after" ${done ? "" : "hidden"}>${esc(filSaisonText(c.d.season))}</p></div>
    <div class="rcfoot"><button class="btn acc-pull acc-before" data-acc="pull" ${done ? "hidden" : ""}>Tendre le fil</button><span class="acc-after" ${done ? "" : "hidden"}>Touche pour continuer</span></div>` };
}
function accSuite(c) {
  const d = c.d; let live = false;
  try { const g = (SRV.groups || []).find(x => x.id === d.group_id); live = !!g && seasonOfIn(sAnchorOf(g), today()).n === d.season + 1; } catch (e) { /* sans importance */ }
  let hint = ""; try { const nx = nextUnlock(progress()); if (live && nx && nx.cat === "species") hint = `<p class="rcnote acc-up" style="--d:1.8s">Un Veilleur t'attend : ${esc(reqText(nx.it.need))}, encore ${fmtNum(nx.left)}.</p>`; } catch (e) { /* sans importance */ }
  const share = c.a.me ? `<button class="smallbtn ghost rcfin acc-up" style="--d:2.3s" data-act="cershare">Partager ma saison</button>` : "";
  return { bg: "linear-gradient(172deg,#241B66 0%,#5B46C8 58%,#E3A72F 150%)", html: `<div class="rctop"><div class="rckick">Une nouvelle saison</div><h1 class="acc-up" style="--d:.2s">Saison ${d.season + 1}</h1>${live ? `<p class="rcsub acc-up" style="--d:.5s">Jour 1</p>` : ""}</div>
    <div class="rcmid"><svg class="accnext" viewBox="0 0 320 70" aria-hidden="true"><path class="accdot" d="M30 35H312" fill="none" stroke="#FFD66B" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="1 9"/><g class="accfirst"><circle cx="30" cy="35" r="16" fill="#FFD66B" fill-opacity=".25"/><circle cx="30" cy="35" r="8" fill="#FFD66B" stroke="#8A5A00" stroke-width="1.2"/></g></svg>
      <p class="rcsub acc-up" style="--d:1.3s">${live ? "Le fil est tendu à nouveau.<br>Le jeu du jour t'attend." : "Le fil s'est tendu à nouveau."}</p>${hint}</div>
    <div class="rcfoot">${live ? `<button class="btn acc-up" style="--d:2.1s" data-act="cerplay" data-v="${esc(d.group_id || "")}">Voir le jeu du jour</button>` : ""}${share}<button class="smallbtn ghost rcfin acc-up" style="--d:2.5s" data-act="cerclose">Fermer</button></div>` };
}

/* ---------- l'Accord : tendre le fil ---------- */
function accPull() {
  const c = ui.cer; if (!c || c.accDone) return; c.accDone = true;
  const root = document.querySelector(".rcp.acc3"); if (!root) return;
  root.classList.add("pulled");
  root.querySelectorAll("animate").forEach(a => { try { a.beginElement(); } catch (e) { /* sans importance */ } });
  buzz([28, 40, 16, 40, 10]);
  later(() => { root.querySelectorAll(".acc-before").forEach(e => { e.hidden = true; }); root.querySelectorAll(".acc-after").forEach(e => { e.hidden = false; }); }, 3000);
}
// après l'affichage d'un écran : annule le « busy » au bout de l'animation, et tend le fil tout seul si le joueur n'y touche pas
function accTimers(s) {
  if (s.busy) later(() => { const r = document.querySelector(".rcp"); if (r) r.dataset.busy = ""; }, s.busy * 1000);
  if (s.accord) later(accPull, 3500);
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-acc]"); if (b) { if (b.dataset.acc === "pull") accPull(); return; }
  const root = document.querySelector(".rcp[data-busy='1']");
  if (root && e.target.closest(".rczone")) { e.stopPropagation(); e.preventDefault(); root.classList.add("accskip"); root.dataset.busy = ""; } // un toucher passe l'animation
}, true);
