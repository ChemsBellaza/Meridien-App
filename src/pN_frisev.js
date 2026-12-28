/* =================== LA FRISE VIVANTE (v138) : mini-jeu du dimanche (acte « Sommet ») ===================
   Cinq événements, une seule frise : le premier est posé avec sa date, puis on place les quatre autres un par un dans l'ordre chronologique, sans
   voir leur date. Chaque bon placement ajoute une marche et rapporte (10, 20, 30 puis 40 % des points : plus la frise est longue, plus c'est dur).
   Un mauvais placement et la frise s'effondre : on garde ce qui est acquis. Les événements viennent de La Frise (mêmes données). Dimanche seulement. */
FORMATS.frisev = { name: "La Frise vivante", color: "#2F5AA8", eng: "frisev", per: 1, max: 300, man: "themes", themes: ["hist", "geopo", "geo", "sport", "sciences", "cine"], special: true,
  sub: "Place les événements dans l'ordre chronologique, un à un. Chaque bon placement agrandit la frise, une erreur la fait s'effondrer." };
CHRONO.frisev = 60;
// trois époques sur des marches de plus en plus hautes
ART2.frisev = (r, rot) => bgr("#2F5AA8", "#3D68B6", rot) + `
  ${[[204, 128, "#FFF6EC", `<path d="M12 48L29 18l17 30z" fill="#E09A1E" fill-rule="evenodd" stroke="#2A2333" stroke-width="3.5" stroke-linejoin="round"/><path d="M29 18l5 30" fill-rule="evenodd" stroke="#2A2333" stroke-width="3.5" stroke-linejoin="round"/>`], [264, 92, "#FFD45C", `<path d="M13 48V20h8v7h5v-7h8v7h5v-7h8v28z" fill="#CBD3E4" fill-rule="evenodd" stroke="#2A2333" stroke-width="3.5" stroke-linejoin="round"/><path d="M26 48V38h7v10z" fill="#2A2333"/>`], [324, 56, "#FFF6EC", `<path d="M22 44c-4-14 0-24 8-31 8 7 12 17 8 31z" fill="#fff" fill-rule="evenodd" stroke="#2A2333" stroke-width="3.5" stroke-linejoin="round"/><path d="M22 34l-8 12h8M38 34l8 12h-8" fill="#E8483B" fill-rule="evenodd" stroke="#2A2333" stroke-width="3.5" stroke-linejoin="round"/><circle cx="30" cy="28" r="4" fill="#2A7FA8"/><path d="M26 46l4 8 4-8z" fill="#E8483B"/>`]].map(([x, y, c, d]) => `<g transform="translate(${x} ${y})"><path d="M6 7h58v${193 - y}H6z" fill="#173C7C"/><rect width="58" height="${194 - y}" rx="7" fill="${c}" stroke="#2A2333" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>${d}</g>`).join("")}
  <path d="M192 196H396" stroke="#FFF6EC" stroke-width="7" stroke-linecap="round"/>
  ${spark(226, 74, 9, "#FFD45C")}`;
const FV_N = 5, FV_W = [.1, .2, .3, .4];
const fvRows = (g, key, d) => fromPool(g, frisePool(key, d, g.k), 12, `frisev|${key}|${d}`);
function fvPick(rows) { // cinq événements dont les années diffèrent d'au moins 3 ans (l'ordre ne doit jamais prêter à discussion)
  const out = [];
  rows.forEach(r => { if (out.length < FV_N && out.every(o => Math.abs(o[1] - r[1]) >= 3)) out.push(r); });
  return out;
}
const fvSorted = q => q.ev.map((e, i) => i).sort((a, b) => q.ev[a][1] - q.ev[b][1]);
const fvPts = (g, ok) => Math.round(unitOf(g) * FV_W.slice(0, ok).reduce((s, w) => s + w, 0));
function fvEnd(g, why) { // why : "full" (frise complète), "fail", "time"
  const q = g.qs[g.qi], st = g.st, ev = q.ev;
  st.over = why;
  const last = why === "fail" ? ev[st.cur] : ev[st.line[st.line.length - 1]];
  const lead = why === "full" ? "Frise complète." : why === "fail" ? `La frise s'effondre : ${fr(ev[st.cur][0])} date de ${yearTxt(ev[st.cur][1])}.` : "Temps écoulé.";
  award(fvPts(g, st.ok), { ans: `${lead} ${st.ok} événement${st.ok > 1 ? "s" : ""} bien placé${st.ok > 1 ? "s" : ""} sur ${FV_N - 1}.`, fact: last[4], learn: fvSorted(q).map(i => ({ t: `${ev[i][0]} (${yearTxt(ev[i][1])})`, f: ev[i][4] })) });
}
function fvGap(q, st, k) { const L = st.line, a = k > 0 ? q.ev[L[k - 1]][0] : null, b = k < L.length ? q.ev[L[k]][0] : null; return a && b ? `entre ${fr(a)} et ${fr(b)}` : a ? `après ${fr(a)}` : `avant ${fr(b)}`; }
ENG.frisev = {
  diffHint: ["Les grandes dates", "Il faut de bons repères", "Pour les historiens"],
  build(g, m, d) {
    const ev = fvPick(fvRows(g, m.key, d));
    return [{ ev: ev.length === FV_N ? ev : fvRows(g, m.key, d).slice(0, FV_N) }];
  },
  start(g) { g.st.line = [0]; g.st.cur = 1; g.st.ok = 0; g.st.over = null; }, // la ligne garde les numéros des événements, du plus ancien au plus récent
  view(g) {
    const q = g.qs[g.qi], st = g.st, ev = q.ev, rev = g.phase === "reveal";
    const item = (i, cls, mark) => `<li class="fvit ${cls}"><b class="num fvy">${yearTxt(ev[i][1])}</b><span>${fr(ev[i][0])}</span>${mark ? `<i aria-hidden="true">${mark}</i>` : ""}</li>`;
    if (rev) {
      const failed = st.over === "fail" ? st.cur : -1, placed = new Set(st.line);
      return `<div><div class="mono muted" style="margin-bottom:4px">La frise</div><h2 class="qtitle">${st.over === "full" ? "Frise complète" : "La frise s'est effondrée"}</h2></div>
        <ol class="fvrail">${fvSorted(q).map(i => item(i, i === failed ? "bad fall" : placed.has(i) ? "ok" : "left", i === failed ? "✗" : placed.has(i) ? "✓" : "")).join("")}</ol>
        <p class="note center">${st.ok} sur ${FV_N - 1} bien placé${st.ok > 1 ? "s" : ""}.</p>`;
    }
    const L = st.line, gap = k => `<li class="fvgapw"><button class="fvgap" data-g="fvgap" data-v="${k}" aria-label="Placer l'événement ${fvGap(q, st, k)}">Placer ici</button></li>`;
    let rail = gap(0);
    L.forEach((i, k) => { rail += item(i, "ok", "") + gap(k + 1); });
    return `<div><div class="mono muted" style="margin-bottom:4px">Événement ${st.cur} sur ${FV_N - 1} à placer</div><h2 class="qtitle">${fr(ev[st.cur][0])}</h2></div>
      <p class="note center fvnote">Où se place-t-il dans la frise ? Du plus ancien en haut au plus récent en bas.</p>
      <ol class="fvrail live">${rail}</ol>`;
  },
  act(g, a, v) {
    if (g.phase !== "q" || a !== "fvgap") return;
    const q = g.qs[g.qi], st = g.st, k = +v, L = st.line, y = q.ev[st.cur][1];
    const okPlace = (k === 0 || q.ev[L[k - 1]][1] < y) && (k === L.length || y < q.ev[L[k]][1]);
    if (!okPlace) { buzz(40); fvEnd(g, "fail"); return true; }
    L.splice(k, 0, st.cur); st.ok++; st.cur++;
    if (st.cur >= FV_N) { fvEnd(g, "full"); return true; }
    renderGame(); return true;
  }
};
