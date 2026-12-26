/* =================== LA MISE (v138) : mini-jeu du dimanche (acte « Sommet ») ===================
   Un nombre à estimer, mais on ne le tape pas : on PARIE. Trois seuils sont proposés autour de la vraie valeur, plus ou moins proches. On choisit sa mise
   (Prudente : seuil loin, 65 % des points ; Équilibrée : 80 % ; Audacieuse : seuil tout près, 100 %), le seuil apparaît, puis on tranche : la vraie valeur est-elle plus haute
   ou plus basse que le seuil ? Bon pari : la part de points de la mise ; mauvais pari : zéro.
   Les questions viennent du Cap (CAP_DATA, mêmes valeurs et mêmes explications) : aucune donnée à écrire. Jeu réservé au dimanche (hors rotation). */
FORMATS.lamise = { name: "La Mise", color: "#5B4BB7", eng: "mise", per: 3, max: 300, man: "themes", themes: ["geo", "hist", "sciences"], special: true,
  sub: "Un nombre à deviner, mais tu paries : pose ta mise, découvre le seuil, puis dis si la vraie valeur est au-dessus ou au-dessous. Plus le seuil est proche, plus ça rapporte." };
CHRONO.lamise = 25; // v149b : 5 s de plus, le pari se fait en deux temps
// v149b : gains .65 / .8 / 1 (avant .4 / .7 / 1 : la mise prudente rapportait toujours moins qu'une audacieuse tentée au hasard). Le seuil n'apparaît
// qu'une fois la mise posée : quand on pouvait passer d'un seuil à l'autre, les comparer donnait la réponse.
const MISE_LEVELS = [{ label: "Prudente", gap: .3, gain: .65, s: "seuil loin" }, { label: "Équilibrée", gap: .12, gain: .8, s: "seuil proche" }, { label: "Audacieuse", gap: .04, gain: 1, s: "seuil tout près" }];
// points annoncés : le dimanche, chaque manche est ramenée à 400 points (g.exp.scale), le montant affiché en tient compte
const miseScale = g => (g.exp ? g.exp.scale[g.round] : 1) * CONFIG.mult[g.diffs[g.round]];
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
  start(g) { g.st.mise = null; g.st.pick = null; },
  view(g) {
    const q = g.qs[g.qi], rev = g.phase === "reveal", st = g.st, w = miseWords(q), unit = q.unit === "an" || !q.unit ? "" : q.unit;
    const head = `<div><div class="mono muted" style="margin-bottom:4px">${q.unit === "an" ? "En quelle année ?" : "À ton avis ?"}</div><h2 class="qtitle">${esc(q.q)}</h2></div>`;
    if (rev) {
      const p = st.pick || { mise: 0, dir: 0 };
      return `${head}<div class="yearbig num">${capNum(q.v, q.unit)} <small>${esc(unit)}</small></div><p class="note center">${p.dir ? `Ton pari : ${w[p.dir > 0 ? 1 : 0].toLowerCase()} que ${capVal(q.t[p.mise], q.unit)}, mise ${MISE_LEVELS[p.mise].label.toLowerCase()}.` : "Pas de pari posé."}</p>`;
    }
    if (st.mise == null) return `${head}
      <p class="qsub">Pose ta mise. Le seuil n'apparaît qu'après.</p>
      <div class="diffs miselv">${MISE_LEVELS.map((o, i) => `<button class="diff" data-g="mise" data-v="${i}"><span class="mult num" style="--c:#5B4BB7;--onc:#fff">${Math.round(o.gain * 100)}\u00a0%</span><span><span class="lbl">${o.label}</span><br><span class="s">${o.s}, ${Math.round(unitOf(g) * o.gain * miseScale(g))} pts</span></span>${pips(i)}</button>`).join("")}</div>
      <p class="note center capnote">Plus le seuil est proche de la vraie valeur, plus il est dur de trancher. Si tu te trompes, zéro.</p>`;
    return `${head}
      <p class="qsub center">Mise ${MISE_LEVELS[st.mise].label.toLowerCase()}. ${w[2]}…</p>
      <div class="yearbig num">${capNum(q.t[st.mise], q.unit)} <small>${esc(unit)}</small></div>
      <div class="yearctl two"><button data-g="misego" data-v="-1">${w[0]}</button><button data-g="misego" data-v="1">${w[1]}</button></div>`;
  },
  act(g, a, v) {
    if (g.phase !== "q") return;
    const q = g.qs[g.qi], st = g.st;
    if (a === "mise") { if (st.mise == null && MISE_LEVELS[+v]) { st.mise = +v; renderGame(); announce(`Seuil : ${capVal(q.t[st.mise], q.unit)}`); } return true; } // une mise posée ne se change plus
    if (a === "misego" && st.mise != null) {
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
