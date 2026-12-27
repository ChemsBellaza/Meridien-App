/* =================== LA MISE (v138, refaite le 27 déc. 2026) : mini-jeu du dimanche (acte « Sommet ») ===================
   Quitte ou double sur un nombre. « L'édit de Nantes : avant ou après 1850 ? » Bonne réponse : on encaisse, ou on continue avec un nombre plus proche de la
   vérité. Trois étapes : 50 %, 75 %, 100 % des points. Une erreur : zéro. Avant, on choisissait une « mise » et un « seuil » sans savoir sur quoi on pariait.
   Les questions viennent du Cap (CAP_DATA, mêmes valeurs et mêmes explications) : aucune donnée à écrire. Jeu réservé au dimanche (hors rotation). */
FORMATS.lamise = { name: "La Mise", color: "#5B4BB7", eng: "mise", per: 3, max: 300, man: "themes", themes: ["geo", "hist", "sciences"], special: true,
  sub: "Quitte ou double : avant ou après cette date, plus ou moins que ce nombre ? Encaisse tes points, ou remets-les en jeu.",
  how: ["Avant ou après cette date ? Plus ou moins que ce nombre ?", "Juste : encaisse tes points, ou continue pour en gagner plus.", "Une seule erreur, et la question ne rapporte rien."] };
CHRONO.lamise = 30;
const MISE_LEVELS = [{ gap: .3, gain: .5 }, { gap: .12, gain: .75 }, { gap: .04, gain: 1 }];
// points annoncés : le dimanche, chaque manche est ramenée à 400 points (g.exp.scale), le montant affiché en tient compte
const miseScale = g => (g.exp ? g.exp.scale[g.round] : 1) * CONFIG.mult[g.diffs[g.round]];
const misePts = (g, i) => Math.round(Math.round(unitOf(g) * MISE_LEVELS[i].gain) * miseScale(g));
// les trois nombres d'une question : de plus en plus près de la vraie valeur, d'un côté tiré au sort (même tirage pour tous), à une distance un peu variable
// pour qu'on ne puisse pas la calculer ; jamais une année future ni un nombre négatif impossible
function miseQ(a, rand) {
  const [q, v, unit, min, max, step, fact] = a, span = max - min;
  const t = MISE_LEVELS.map(L => {
    const gap = Math.max(step, Math.round(span * L.gap * (.8 + .4 * rand()) / step) * step);
    let s = rand() < .5 ? -1 : 1, x = Math.round((v + s * gap) / step) * step;
    if ((unit === "an" && x > 2026) || (unit === "%" && x > 100)) x = Math.round((v - gap) / step) * step;
    if (unit !== "°C" && x <= 0) x = Math.round((v + gap) / step) * step;
    return x;
  });
  return { q, v, unit, step, fact, t };
}
const miseWords = q => q.unit === "an" ? ["Avant", "Après"] : ["Moins", "Plus"];
const miseThan = (q, i, dir) => `${miseWords(q)[dir > 0 ? 1 : 0].toLowerCase()} ${q.unit === "an" ? "" : "de "}${capVal(q.t[i], q.unit)}`; // « avant 1850 », « plus de 9 000 m »
const miseSide = (q, i) => (q.v > q.t[i] ? 1 : -1);
// échelle des points : ce que vaut chaque étape, où l'on en est ; sert aussi à La Piste
const ptsLadder = (vals, cur, done = 0, label = "Points en jeu") => `<ol class="ptl" aria-label="${label}">${vals.map((v, i) => `<li class="${i < done ? "ok" : i === cur ? "cur" : ""}"${i === cur ? ' aria-current="step"' : ""}><b class="num">${fmtNum(v)}</b><small>pts</small></li>`).join("")}</ol>`;
ENG.mise = {
  diffHint: ["Les grands repères", "Il faut de bons repères", "Pour les navigateurs aguerris"],
  build(g, m, d) {
    return fromPool(g, CAP_DATA[m.key][d], FORMATS[g.fmt].per, `mise|${m.key}|${d}`).map(a => miseQ(a, roundRng(g, "mise|" + a[0])));
  },
  start(g) { g.st.n = 0; g.st.choix = false; }, // n : bonnes réponses déjà données ; choix : encaisser ou continuer ?
  view(g) {
    const q = g.qs[g.qi], rev = g.phase === "reveal", st = g.st, n = st.n, w = miseWords(q), an = q.unit === "an";
    const head = `<div><h2 class="qtitle">${esc(q.q)}</h2></div>`, su = q.t.slice(0, n).map((_, i) => `<li>${esc(miseThan(q, i, miseSide(q, i)))}</li>`).join("");
    if (rev) return `${head}<div class="yearbig num">${capNum(q.v, q.unit)} <small>${esc(an || !q.unit ? "" : q.unit)}</small></div>`;
    const lad = ptsLadder(MISE_LEVELS.map((_, i) => misePts(g, i)), st.choix ? n - 1 : n, n);
    if (st.choix) return `${head}${lad}
      <p class="mok" role="status"><b>Bien vu !</b> C’est ${esc(miseThan(q, n - 1, miseSide(q, n - 1)))}.</p>
      <div class="mchoix"><button class="btn" data-g="misebank"><span class="stack">J’encaisse ${fmtNum(misePts(g, n - 1))} pts<small>Et je passe à la suite</small></span></button>
      <button class="btn ghost" data-g="misecont"><span class="stack">Je continue pour ${fmtNum(misePts(g, n))} pts<small>Si je me trompe : 0</small></span></button></div>`;
    return `${head}${lad}
      ${su ? `<div class="msu"><span>Tu sais déjà que c’est</span><ul>${su}</ul></div>` : ""}
      <p class="mask"><span>${an ? "Avant ou après" : "Plus ou moins de"}</span><b class="num${capVal(q.t[n], q.unit).length > 7 ? " long" : ""}">${capNum(q.t[n], q.unit)}${an || !q.unit ? "" : ` <small>${esc(q.unit)}</small>`} ?</b></p>
      <div class="yearctl two mgo"><button data-g="misego" data-v="-1"><span aria-hidden="true">${an ? "←" : "↓"}</span> ${w[0]}</button><button data-g="misego" data-v="1">${w[1]} <span aria-hidden="true">${an ? "→" : "↑"}</span></button></div>`;
  },
  act(g, a, v) {
    if (g.phase !== "q") return;
    const q = g.qs[g.qi], st = g.st;
    if (st.choix && performance.now() - st.t0 < 350) return true; // un double toucher ne décide pas à la place du joueur
    if (a === "misebank" && st.choix) { this.fin(g, st.n, st.n === 1 ? "Encaissé à la première étape." : "Encaissé à la deuxième étape."); return true; }
    if (a === "misecont" && st.choix) { st.choix = false; renderGame(); announce(`${q.unit === "an" ? "Avant ou après" : "Plus ou moins de"} ${capVal(q.t[st.n], q.unit)} ?`); return true; }
    if (a === "misego" && !st.choix) {
      if (+v !== miseSide(q, st.n)) { this.fin(g, 0, `Raté\u00a0: c’est ${miseThan(q, st.n, miseSide(q, st.n))}.`); return true; }
      st.n++;
      if (st.n === MISE_LEVELS.length) { this.fin(g, st.n, "Trois sur trois : tous les points."); return true; }
      st.choix = true; st.t0 = performance.now(); buzz(12); renderGame(); return true;
    }
  },
  fin(g, n, txt) { const q = g.qs[g.qi]; award(n ? Math.round(unitOf(g) * MISE_LEVELS[n - 1].gain) : 0, { ans: `${txt} Réponse\u00a0: ${capVal(q.v, q.unit)}.`, fact: q.fact, learn: [{ t: q.q, f: capVal(q.v, q.unit) }] }); },
  // temps écoulé : devant « encaisser ou continuer », on encaisse ; devant un nombre, c'est perdu (sinon on pourrait regarder le nombre suivant sans risque)
  timeout(g) { this.fin(g, g.st.choix ? g.st.n : 0, g.st.choix ? "Temps écoulé : points encaissés." : "Temps écoulé."); }
};
