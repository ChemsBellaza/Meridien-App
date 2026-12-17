/* =================== LA MISE (v138) : mini-jeu du dimanche (acte « Sommet ») ===================
   Un nombre à estimer, mais on ne le tape pas : on PARIE. Trois seuils sont proposés autour de la vraie valeur, plus ou moins proches. On choisit sa mise
   (Prudente : seuil loin, 40 % des points ; Équilibrée : 70 % ; Audacieuse : seuil tout près, 100 %), puis on tranche : la vraie valeur est-elle plus haute
   ou plus basse que le seuil ? Bon pari : la part de points de la mise ; mauvais pari : zéro.
   Les questions viennent du Cap (CAP_DATA, mêmes valeurs et mêmes explications) : aucune donnée à écrire. Jeu réservé au dimanche (hors rotation). */
FORMATS.lamise = { name: "La Mise", color: "#5B4BB7", eng: "mise", per: 3, max: 300, man: "themes", themes: ["geo", "hist", "sciences"], special: true,
  sub: "Un nombre à deviner, mais tu paries : choisis ta mise, puis dis si la vraie valeur est au-dessus ou au-dessous du seuil. Plus le seuil est proche, plus ça rapporte." };
CHRONO.lamise = 20;
const MISE_LEVELS = [{ label: "Prudente", gap: .3, gain: .4 }, { label: "Équilibrée", gap: .12, gain: .7 }, { label: "Audacieuse", gap: .04, gain: 1 }];
// seuils d'une question : écart à la vraie valeur (part de l'échelle), côté tiré au sort (même tirage pour tous), jamais une année future ni un nombre négatif impossible
function miseQ(a, rand) {
  const [q, v, unit, min, max, step, fact] = a, span = max - min;
  const t = MISE_LEVELS.map(L => {
    const gap = Math.max(step, Math.round(span * L.gap / step) * step);
    let s = rand() < .5 ? -1 : 1, x = Math.round((v + s * gap) / step) * step;
    if ((unit === "an" && x > 2026) || (unit === "%" && x > 100)) { s = -1; x = Math.round((v - gap) / step) * step; }
    if (unit !== "°C" && x <= 0) { s = 1; x = Math.round((v + gap) / step) * step; }
    return x;
  });
  return { q, v, unit, step, fact, t };
}
const miseWords = q => q.unit === "an" ? ["Avant", "Après", "Avant ou après"] : ["Moins", "Plus", "Plus ou moins que"];
ENG.mise = {
  diffHint: ["Les grands repères", "Il faut de bons repères", "Pour les navigateurs aguerris"],
  build(g, m, d) {
    return fromPool(g, CAP_DATA[m.key][d], FORMATS[g.fmt].per, `mise|${m.key}|${d}`).map(a => miseQ(a, roundRng(g, "mise|" + a[0])));
  },
  start(g) { g.st.mise = 1; g.st.pick = null; },
  view(g) {
    const q = g.qs[g.qi], rev = g.phase === "reveal", st = g.st, w = miseWords(q), unit = q.unit === "an" || !q.unit ? "" : q.unit;
    const head = `<div><div class="mono muted" style="margin-bottom:4px">${q.unit === "an" ? "En quelle année ?" : "À ton avis ?"}</div><h2 class="qtitle">${esc(q.q)}</h2></div>`;
    if (rev) {
      const p = st.pick || { mise: st.mise, dir: 0 };
      return `${head}<div class="yearbig num">${capNum(q.v, q.unit)} <small>${esc(unit)}</small></div><p class="note center">${p.dir ? `Ton pari : ${w[p.dir > 0 ? 1 : 0].toLowerCase()} que ${capVal(q.t[p.mise], q.unit)}, mise ${MISE_LEVELS[p.mise].label.toLowerCase()}.` : "Pas de pari posé."}</p>`;
    }
    return `${head}
      <div class="mono muted center" style="margin-top:2px">${w[2]}</div>
      <div class="yearbig num" id="misebig">${capNum(q.t[st.mise], q.unit)} <small>${esc(unit)}</small></div>
      <div class="seg light three capopen" role="group" aria-label="Ta mise">${MISE_LEVELS.map((o, i) => `<button data-g="mise" data-v="${i}" aria-pressed="${st.mise === i}">${o.label}<b class="num">${Math.round(o.gain * 100)}\u00a0%</b><small>${Math.round(unitOf(g) * o.gain * CONFIG.mult[g.diffs[g.round]])} pts</small></button>`).join("")}</div>
      <div class="yearctl two"><button data-g="misego" data-v="-1">${w[0]}</button><button data-g="misego" data-v="1">${w[1]}</button></div>
      <p class="note center capnote">Plus le seuil est proche de la vraie valeur, plus il est difficile de trancher, et plus la mise rapporte. Si tu te trompes, zéro.</p>`;
  },
  act(g, a, v) {
    if (g.phase !== "q") return;
    const q = g.qs[g.qi], st = g.st;
    if (a === "mise") { st.mise = +v; miseSync(); return true; }
    if (a === "misego") {
      const dir = +v, hit = (q.v > q.t[st.mise]) === (dir > 0), w = miseWords(q), ans = capVal(q.v, q.unit);
      st.pick = { mise: st.mise, dir };
      award(hit ? Math.round(unitOf(g) * MISE_LEVELS[st.mise].gain) : 0, {
        ans: `${hit ? "Bien parié." : "Perdu."} Réponse : ${ans}, soit ${q.v > q.t[st.mise] ? w[1].toLowerCase() : w[0].toLowerCase()} que ${capVal(q.t[st.mise], q.unit)}.`,
        fact: q.fact, learn: [{ t: q.q, f: ans }]
      });
      return true;
    }
  }
};
function miseSync() { // met à jour le seuil et la mise choisie sans reconstruire l'écran
  const q = game.qs[game.qi], st = game.st, unit = q.unit === "an" || !q.unit ? "" : q.unit, big = document.getElementById("misebig");
  if (big) big.innerHTML = `${capNum(q.t[st.mise], q.unit)} <small>${esc(unit)}</small>`;
  document.querySelectorAll('[data-g="mise"]').forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.v === st.mise)));
}
