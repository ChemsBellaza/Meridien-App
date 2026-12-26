/* =================== L'INTERROGATOIRE (pilote) ===================
   Un pays coupable se cache parmi 9, 12 ou 16 suspects. On choisit ses questions, le coupable répond oui ou non, on barre SOI-MÊME les innocents
   (l'appli ne corrige rien avant la fin), puis on accuse. Une seconde accusation est possible, pour 40 % des points.
   Une question n'est proposée que si la réponse est nette pour TOUS les suspects : un pays trop près d'un seuil, ou dont le cas se discute, l'écarte.
   Hors calendrier. Essai par l'adresse ?essai=interrogatoire : rien ne compte. Placé après pN_itin.js (itinGraph). */
FORMATS.interro = { name: "L'Interrogatoire", color: "#3B4A8C", eng: "interro", per: 1, max: 300, man: "kinds", special: true, map: true,
  kinds: { monde: { label: "Le monde entier", color: "#3B4A8C" }, vieux: { label: "Europe et Asie", color: "#8A4FA8" }, sud: { label: "Afrique et Amériques", color: "#B0662A" } },
  sub: "Un pays coupable se cache parmi les suspects. Choisis tes questions, barre les innocents, puis accuse." };
CHRONO.interro = 120;
ART2.interro = (r, rot) => bgr("#3B4A8C", "#475798", rot) + `
  <g transform="translate(-20 0)">
  ${[[214, 60], [268, 60], [214, 122], [322, 122], [268, 122], [322, 60]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="44" height="50" rx="8" fill="${i === 3 ? "#FFD45C" : "#FFF6EC"}" stroke="#2A2333" stroke-width="4"/>${i === 3 ? "" : `<path d="M${x + 9} ${y + 11}l26 28M${x + 35} ${y + 11}l-26 28" stroke="#E8483B" stroke-width="5" stroke-linecap="round"/>`}`).join("")}
  <text x="344" y="160" text-anchor="middle" font-size="36" font-weight="900" font-family="Unbounded, sans-serif" fill="#2A2333">?</text>
  <circle cx="350" cy="146" r="40" fill="none" stroke="#2A2333" stroke-width="8"/><path d="M379 176l22 24" stroke="#2A2333" stroke-width="13" stroke-linecap="round"/>
  ${spark(196, 40, 8, "#FFD45C")}${spark(388, 50, 9, "#C9D2F5")}</g>`;

const INT_N = [9, 12, 16], INT_MAXQ = [4, 5, 6], INT_HAND = 4, INT_PTS = [1, 1, 1, 1, .9, .8, .7], INT_SECOND = .4;
const INT_POOL = { monde: ["af", "eu", "as", "am"], vieux: ["eu", "as"], sud: ["af", "am"] };
const INT_CONT = { af: "en Afrique", eu: "en Europe", as: "en Asie", am: "en Amérique" };
const INT_2CONT = ["RUS", "TUR", "EGY", "KAZ", "GEO", "ARM", "AZE", "CYP"]; // continent discuté ou à cheval sur deux
const INT_CASP = ["KAZ", "AZE", "TKM", "IRN", "RUS"]; // riverains de la Caspienne : « accès à la mer » se discute pour les trois premiers
const INT_REALM = ["CAN", "AUS", "NZL", "JAM", "BHS", "BLZ", "PNG", "SLB"]; // même souverain que le Royaume-Uni : « monarchie » se discute
const INT_NEAR = { RUS: "la Russie", CHN: "la Chine", DEU: "l’Allemagne", BRA: "le Brésil", DZA: "l’Algérie", IRN: "l’Iran", TUR: "la Turquie", ZAF: "l’Afrique du Sud", AUT: "l’Autriche", COD: "la RD Congo" };
// part du pays (boîte du tracé principal) au-delà d'une ligne : oui au-dessus de 85 %, non sous 15 %, sinon la question ne se pose pas
function intSide(c, axis, v) {
  const b = MAP.shapes[c.id] && MAP.shapes[c.id].mb; if (!b) return null;
  const lo = b[axis], hi = b[axis + 2], s = Math.max(0, Math.min(1, (hi - v) / (hi - lo)));
  return s > .85 ? true : s < .15 ? false : null;
}
const intOver = (v, t) => (Math.abs(v / t - 1) < .12 ? null : v > t);
const intNum = c => ({ pop: `${String(c.pop >= 10 ? Math.round(c.pop) : c.pop).replace(".", ",")} millions d’habitants`, area: `${fmtNum(Math.round(c.area) * 1000)} km²` });
// toutes les questions possibles : [famille, question, réponse(pays) → oui, non ou null si elle se discute, preuve à montrer]
function intAll(kind) {
  const L = [
    ["pos", "Es-tu surtout au nord de l’équateur ?", c => intSide(c, 1, 0)],
    ["pos", "Es-tu surtout à l’est de Greenwich ?", c => (c.id === "RUS" ? true : intSide(c, 0, 0))],
    ["pos", "Es-tu surtout entre les deux tropiques ?", c => { const n = intSide(c, 1, 23.4), s = intSide(c, 1, -23.4); return n === false && s === true ? true : n === true || s === false ? false : null; }],
    ["mer", "Es-tu privé d’accès à la mer ?", c => (["KAZ", "AZE", "TKM"].includes(c.id) ? null : c.land)],
    ["roi", "Es-tu une monarchie ?", c => (INT_REALM.includes(c.id) ? null : c.mon)]
  ];
  if (kind !== "sud") L.push(["ue", "Es-tu membre de l’Union européenne ?", c => c.eu], ["otan", "Es-tu membre de l’OTAN ?", c => c.nato], ["euro", "Fais-tu partie de la zone euro ?", c => c.euro]);
  INT_POOL[kind].forEach(k => L.push(["cont", `Es-tu ${INT_CONT[k]} ?`, c => (INT_2CONT.includes(c.id) ? null : c.cont === k)]));
  [5, 10, 20, 30, 50, 80, 100].forEach(t => L.push(["pop", `As-tu plus de ${t} millions d’habitants ?`, c => intOver(c.pop, t), "pop"]));
  [[50, "50 000 km²"], [100, "100 000 km²"], [300, "300 000 km²"], [1000, "1 million de km²"]].forEach(([t, l]) => L.push(["area", `Es-tu plus grand que ${l} ?`, c => intOver(c.area, t), "area"]));
  L.push(["area", "Dépasses-tu la surface de la France métropolitaine ?", c => (c.id === "FRA" ? null : intOver(c.area, 551)), "area"]);
  const G = itinGraph(); Object.keys(INT_NEAR).forEach(id => L.push(["vois", `As-tu une frontière avec ${INT_NEAR[id]} ?`, c => (c.id === id || !G[c.id] || (c.id === "FRA" && id === "BRA") ? null : G[c.id].has(id))]));
  return L;
}
const intPool = (kind, d) => COUNTRIES.filter(c => INT_POOL[kind].includes(c.cont) && c.tier <= d + 1 && c.name.length <= 20 && MAP.shapes[c.id] && MAP.shapes[c.id].mb);
// la pioche : questions nettes pour tous les suspects et qui les séparent, sans trop de variantes d'une même famille
function intDeck(ids, all, r) {
  const n = ids.length, fam = {}, deck = [];
  for (const [f, t, fn, proof] of shuffle(all, r)) {
    if ((fam[f] || 0) >= (f === "pos" || f === "vois" ? 3 : 2)) continue;
    const a = ids.map(id => fn(CBY[id])), yes = a.filter(x => x === true).length;
    if (a.includes(null) || !yes || yes === n) continue;
    if (deck.some(q => q.a.every((x, i) => x === a[i]) || q.a.every((x, i) => x !== a[i]))) continue; // même partage qu'une autre : inutile
    fam[f] = (fam[f] || 0) + 1; deck.push({ t, a, proof });
  }
  return deck;
}
// un bon enquêteur (il coupe la liste au plus près de la moitié) arrive-t-il au bout ?
function intSolve(q) {
  let left = q.ids.map((_, i) => i), hand = q.deck.slice(0, INT_HAND), next = INT_HAND, n = 0;
  while (left.length > 1 && n < q.maxq && hand.length) {
    const k = hand.map((c, i) => [Math.abs(left.filter(x => c.a[x]).length - left.length / 2), i]).sort((a, b) => a[0] - b[0])[0][1], c = hand[k];
    left = left.filter(x => c.a[x] === c.a[q.cul]); n++;
    if (next < q.deck.length) hand[k] = q.deck[next++]; else hand.splice(k, 1);
  }
  return { left: left.length, n };
}
function intCase(kind, d, r) {
  const pool = intPool(kind, d), all = intAll(kind), n = INT_N[d]; let best = null;
  for (let t = 0; t < 160; t++) {
    let list = shuffle(pool, r);
    if (d === 2) { // Difficile : des pays proches les uns des autres
      const o = MAP.shapes[list[0].id].cen, far = c => haversine({ lon: o[0], lat: o[1] }, { lon: MAP.shapes[c.id].cen[0], lat: MAP.shapes[c.id].cen[1] });
      list = shuffle(list.map(c => [far(c), c]).sort((a, b) => a[0] - b[0]).slice(0, Math.round(n * 1.6)).map(x => x[1]), r);
    }
    const ids = list.slice(0, n).sort((a, b) => a.name.localeCompare(b.name, "fr")).map(c => c.id), deck = intDeck(ids, all, r);
    if (deck.length < 7) continue;
    const q = { ids, deck, maxq: INT_MAXQ[d], cul: Math.floor(r() * n) }, s = intSolve(q);
    if (s.left === 1 && s.n >= 3) return q;
    if (!best || s.left < best.s) best = { s: s.left, q };
  }
  return best && best.q;
}
const intLeft = st => st.out.map((x, i) => (x ? -1 : i)).filter(i => i >= 0);
const intName = id => `${flagOf(CBY[id])} ${esc(CBY[id].name)}`;

ENG.interro = {
  needsMap: true, board: true, nextWord: "Affaire suivante",
  diffHint: ["9 suspects connus, 4 questions", "12 suspects, 5 questions", "16 suspects voisins, 6 questions"],
  build(g, m, d) { return [{ kind: m.key, d }]; },
  start(g) {
    const q = g.qs[g.qi];
    if (!MAP.ready) { g.st = { wait: !MAP.failed }; return; }
    if (!q.ids) Object.assign(q, intCase(q.kind, q.d, roundRng(g, "int")));
    g.st = { out: q.ids.map(() => false), asked: [], hand: q.deck.slice(0, INT_HAND).map((_, i) => i), next: INT_HAND, tries: 0, acc: false, pick: -1, bad: -1 };
  },
  view(g) {
    const q = g.qs[g.qi], st = g.st, rev = g.phase === "reveal";
    if (!MAP.ready || !st.out) return `<div class="mapwrap"><div class="mapfail">${MAP.failed ? `Les pays n'ont pas pu se charger.<br><br><button class="smallbtn" data-g="intfail">Passer (0 pt)</button>` : "Les suspects arrivent…"}</div></div>`;
    const card = (id, i) => {
      if (rev) return `<div class="isus${i === q.cul ? " cul" : st.out[i] ? " out" : ""}"><span class="ifl" aria-hidden="true">${flagOf(CBY[id])}</span><b>${esc(CBY[id].name)}</b>${i === q.cul ? `<small>coupable</small>` : ""}</div>`;
      const lab = i === st.bad ? ", déjà accusé, innocent" : st.acc ? (st.pick === i ? ", choisi" : "") : st.out[i] ? ", barré" : "";
      return `<button class="isus${st.out[i] ? " out" : ""}${st.acc && st.pick === i ? " pick" : ""}" data-g="intsus" data-v="${i}" aria-pressed="${st.acc ? st.pick === i : st.out[i]}"${i === st.bad ? " disabled" : ""} aria-label="${esc(CBY[id].name)}${lab}"><span class="ifl" aria-hidden="true">${flagOf(CBY[id])}</span><b aria-hidden="true">${esc(CBY[id].name)}</b></button>`;
    };
    const grid = `<div class="igrid c${q.ids.length === 16 ? 4 : 3}" role="group" aria-label="Suspects">${q.ids.map(card).join("")}</div>`;
    if (rev) return grid;
    const last = st.asked[st.asked.length - 1], left = intLeft(st), nq = q.maxq - st.asked.length;
    const log = `<div class="ilog" role="status">${st.tries && !st.saw ? `<b>Ce n’était pas ${esc(leN(CBY[q.ids[st.bad]]))}.</b> <span>Dernière chance, pour ${Math.round(INT_SECOND * 100)} % des points.</span>`
      : last !== undefined ? `<span>${fr(q.deck[last].t)}</span> <b class="${q.deck[last].a[q.cul] ? "yes" : "no"}">${q.deck[last].a[q.cul] ? "Oui" : "Non"}</b>` : `<span>Interroge, puis barre les innocents.</span>`}</div>`;
    const past = st.asked.length > 1 ? `<details class="ipast"${st.open ? " open" : ""}><summary data-g="intpast">Réponses précédentes (${st.asked.length - 1})</summary><ul>${st.asked.slice(0, -1).map(k => `<li>${fr(q.deck[k].t)} <b>${q.deck[k].a[q.cul] ? "Oui" : "Non"}</b></li>`).join("")}</ul></details>` : "";
    const cards = st.acc ? "" : nq > 0 ? `<div class="iqs" role="group" aria-label="Questions">${st.hand.map(k => `<button class="iq" data-g="intask" data-v="${k}">${fr(q.deck[k].t)}</button>`).join("")}</div>` : `<p class="note center">Plus de question. À toi d’accuser.</p>`;
    const one = left.length === 1 ? left[0] : -1, who = st.acc ? st.pick : one;
    const val = st.tries ? INT_SECOND : INT_PTS[st.asked.length], pts = Math.round(unitOf(g) * val * CONFIG.mult[g.diffs[g.round]]);
    return `${log}${grid}
      <p class="note center icount">${st.acc ? "Touche le coupable." : `${left.length} suspect${left.length > 1 ? "s" : ""} · ${nq} question${nq > 1 ? "s" : ""} · ${pts} pts si tu trouves`}</p>
      ${cards}${past}
      <div class="ibar">${st.acc ? `<button class="btn ghost" data-g="intback">Retour</button>` : ""}<button class="btn" data-g="intacc"${st.acc && who < 0 ? " disabled" : ""}>${who >= 0 ? `Accuser ${esc(leN(CBY[q.ids[who]]))}` : "Accuser"}</button></div>`;
  },
  act(g, a, v, el) {
    if (g.phase !== "q") return;
    const q = g.qs[g.qi], st = g.st, redo = () => { g._keepScroll = true; renderGame(); g._keepScroll = false; return true; };
    if (a === "intfail") { award(0, { ans: "Affaire passée." }); return true; }
    if (!st.out) return;
    if (a === "intpast") { st.open = !(el && el.parentNode.open); return true; }
    if (a === "intask") {
      const k = +v, at = st.hand.indexOf(k); if (at < 0 || st.asked.length >= q.maxq || st.acc) return true;
      st.asked.push(k); st.saw = true;
      if (st.next < q.deck.length) st.hand[at] = st.next++; else st.hand.splice(at, 1);
      redo(); window.scrollTo(0, 0); return true; // la réponse s'affiche en haut
    }
    if (a === "intsus") {
      const i = +v; if (i === st.bad) return true;
      if (st.acc) st.pick = i; else st.out[i] = !st.out[i];
      return redo();
    }
    if (a === "intback") { st.acc = false; st.pick = -1; return redo(); }
    if (a === "intacc") {
      const left = intLeft(st), who = st.acc ? st.pick : left.length === 1 ? left[0] : -1;
      if (who < 0) { st.acc = true; st.pick = -1; return redo(); }
      if (who === q.cul) { intEnd(g, true, who); return true; }
      if (st.tries) { intEnd(g, false, who); return true; }
      st.tries = 1; st.bad = who; st.out[who] = true; st.acc = false; st.pick = -1; st.saw = false; buzz([30, 40, 30]);
      redo(); window.scrollTo(0, 0); return true;
    }
  },
  timeout(g) { // temps écoulé : s'il ne reste qu'un suspect, c'est lui qu'on accuse
    const st = g.st; if (!st.out) { award(0, { ans: "Temps écoulé." }); return; }
    const left = intLeft(st), who = left.length === 1 ? left[0] : -1;
    intEnd(g, who === g.qs[g.qi].cul, who, true);
  },
  after(g) { if (g.st && g.st.wait && MAP.ready) { ENG.interro.start(g); renderGame(); } }
};
function intEnd(g, ok, who, time) {
  const q = g.qs[g.qi], st = g.st, C = CBY[q.ids[q.cul]];
  const wrong = q.ids.map((id, i) => ({ id, i })).filter(x => st.out[x.i] && x.i !== st.bad && st.asked.every(k => q.deck[k].a[x.i] === q.deck[k].a[q.cul])); // barrés alors que toutes les réponses leur allaient
  let left = q.ids.map((_, i) => i);
  const steps = st.asked.map(k => {
    const D = q.deck[k], n0 = left.length; left = left.filter(i => D.a[i] === D.a[q.cul]); const cut = n0 - left.length;
    return `<li><span>${fr(D.t)}</span> <b>${D.a[q.cul] ? "Oui" : "Non"}</b><small>${D.proof ? `${esc(C.name)} : ${intNum(C)[D.proof]}. ` : ""}${cut ? `Écartait ${cut} suspect${cut > 1 ? "s" : ""} de plus.` : "N’écartait personne de plus."}</small></li>`;
  }).join("");
  const miss = q.ids.filter((id, i) => !st.out[i] && i !== q.cul && !left.includes(i));
  const say = (title, ids, cls) => (ids.length ? `<div class="mono muted">${title}</div><div class="pchips">${ids.map(id => `<span class="pchip ${cls}">${intName(id)}</span>`).join("")}</div>` : "");
  award(ok ? Math.round(unitOf(g) * (st.tries ? INT_SECOND : INT_PTS[st.asked.length])) : 0, {
    ans: `${time ? "Temps écoulé. " : ""}${ok ? `Affaire résolue${st.tries ? " à la seconde accusation" : ` en ${st.asked.length} question${st.asked.length > 1 ? "s" : ""}`} :` : "Le coupable :"} ${esc(leN(C))}.`,
    extra: `${steps ? `<ol class="intsteps">${steps}</ol>` : ""}${say("Barrés trop tôt", wrong.map(x => x.id), "miss")}${say("Tu pouvais aussi barrer", miss, "")}${left.length > 1 && st.asked.length ? `<p class="note">Avec ces réponses, il restait ${left.length} suspects possibles.</p>` : ""}`,
    fact: `${C.cap ? `Capitale : ${C.cap}. ` : ""}${intNum(C).pop}, ${intNum(C).area}.`, stamps: [C.id],
    learn: [{ t: `${flagOf(C)} ${C.name}`, f: `${C.cap ? `capitale ${C.cap}, ` : ""}${intNum(C).pop}` }]
  });
}
