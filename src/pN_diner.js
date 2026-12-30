/* =================== LE DÎNER DES AMBASSADEURS (pilote, lot 3) ===================
   Une rangée de places numérotées, autant d'ambassadeurs, et des indices qui les désignent par leur pays : « le pays le plus peuplé », « la monarchie »… Il faut
   reconnaître les pays, puis raisonner. Le programme vérifie qu'une seule disposition respecte tous les indices (dinSolve) et qu'aucun indice n'est de trop.
   Un indice n'est posé que si la description vaut pour un seul invité, sans discussion : écart d'au moins 25 % pour une taille ou une population, cas discutés écartés.
   Hors calendrier : essai par ?essai=diner. Placé après pN_damier.js (DAM_RULES). */
FORMATS.diner = { name: "Le Dîner des ambassadeurs", color: "#6B2F5C", eng: "diner", per: 1, max: 300, man: "kinds", special: true, map: true,
  kinds: { monde: { label: "Table du monde", color: "#24608A" }, eu: { label: "Table d’Europe", color: "#3B4A8C" }, af: { label: "Table d’Afrique", color: "#C2562F" }, as: { label: "Table d’Asie", color: "#8A4FA8" }, am: { label: "Table d’Amérique", color: "#1F7A6B" } },
  sub: "Des invités, des places, des indices. Qui s'assoit où ?",
  how: ["Lis les indices : chacun parle d'un invité sans dire son nom. « Le pays le plus peuplé » : le plus peuplé des invités.", "Touche une chaise, puis l'invité à y asseoir. Les places vont de gauche à droite.", "Tout le monde est assis ? Valide. Tu n'as qu'un essai."] };
CHRONO.diner = 180;
ART2.diner = (r, rot) => bgr("#6B2F5C", "#7E3E6D", rot) + `
  <g transform="translate(-20 0)">${[[236, "#FFD45C"], [286, "#9CCBE8"], [336, "#F2A07B"], [386, "#BFE3D6"]].map(([x, c]) => `<path d="M${x - 20} 128v-16a20 20 0 0 1 40 0v16z" fill="${c}" stroke="#2A2333" stroke-width="4"/><circle cx="${x}" cy="78" r="15" fill="#FFF6EC" stroke="#2A2333" stroke-width="4"/>`).join("")}
  <rect x="204" y="126" width="214" height="26" rx="10" fill="#FFF6EC" stroke="#2A2333" stroke-width="5"/><path d="M220 152v38M402 152v38" stroke="#2A2333" stroke-width="8" stroke-linecap="round"/>
  ${spark(214, 40, 8, "#FFD45C")}${spark(408, 36, 9, "#F2A07B")}</g>`;

const DIN_N = [4, 5, 6], DIN_MAX = [5, 6, 7], DIN_BONUS = 1 / 3, DIN_GAP = 1.25; // convives, indices au plus, part des points réservée à la table entière, écart minimal entre le premier et le second
const dinDe = n => intDe(n), dinA = n => `à côté ${intDe(n)}`;
/* descriptions : t « le pays le plus peuplé », who(ids) → le seul invité concerné, ou null ; why(c) pour la correction ; l : niveau minimum */
const DIN_SUP = [["le pays le plus peuplé", "pop", 1], ["le pays le moins peuplé", "pop", -1], ["le plus grand pays", "area", 1], ["le plus petit pays", "area", -1]].map(([t, k, s]) => ({
  t, f: k, l: 0, why: c => intNum(c)[k], who: ids => {
    const v = id => (k === "area" && id === "FRA" ? (s > 0 ? 552 : 640) : CBY[id][k]), L = ids.slice().sort((a, b) => s * (v(b) - v(a))), a = v(L[0]), b = v(L[1]);
    return (s > 0 ? a / b : b / a) >= DIN_GAP ? L[0] : null;
  } }));
const DIN_L = { land: 0, mon: 0, ile: 0, eu: 0, af: 0, as: 0, am: 0, medi: 0, ue: 1, euro: 1, otan: 1, urss: 1, fra: 1, esp: 1, ara: 1, atl: 1, pac: 1, ind: 1, bal: 1, noire: 1, car: 1, equ: 1, gau: 1, foot: 1, jo: 2, por: 2, and: 1, sah: 1 };
const DIN_RULE = DAM_RULES.filter(R => R.k in DIN_L).map(R => ({ t: R.p, f: R.f, k: R.k, l: DIN_L[R.k], why: () => "", who: ids => {
  const v = ids.map(id => (R.k === "mon" && INT_REALM.concat("TUV").includes(id) ? null : damVal(R, CBY[id]))); return v.includes(null) || v.filter(x => x).length !== 1 ? null : ids[v.indexOf(true)]; } }));
function dinDesc(ids, d, kind) { // toutes les descriptions valables pour cette table
  const L = [...DIN_SUP, ...DIN_RULE.filter(R => R.l <= d && (R.f !== "cont" || kind === "monde"))].map(D => ({ t: D.t, f: D.f, id: D.who(ids), D })).filter(x => x.id);
  if (d < 2) ids.forEach(id => { if (!CBY[id].capAlt.length || ["GRC", "EGY", "PER"].includes(id)) L.push({ t: `le pays dont la capitale est ${CBY[id].cap}`, f: "cap", id, D: null }); });
  return L;
}
/* les modèles d'indices : [genre, négatif, phrase, vrai(place de a, place de b, nombre de places, n)] ; « juste après » : la place suivante, vers la droite */
const DIN_CLUE = {
  at: { say: (a, b, k) => `${a} est en place\u00a0${k + 1}.`, ok: (x, y, n, k) => x === k },
  next: { two: 1, say: (a, b) => `${a} est juste après ${b}.`, ok: (x, y) => x === y + 1 },
  prev: { two: 1, say: (a, b) => `${a} est juste avant ${b}.`, ok: (x, y) => x === y - 1 },
  adj: { two: 1, say: (a, b) => `${a} est ${dinA(b)}.`, ok: (x, y) => Math.abs(x - y) === 1 },
  aft: { two: 1, say: (a, b) => `${a} est quelque part après ${b}.`, ok: (x, y) => x > y },
  bef: { two: 1, say: (a, b) => `${a} est quelque part avant ${b}.`, ok: (x, y) => x < y },
  gap: { two: 1, l: 1, say: (a, b) => `Il y a une seule place entre ${a[0].toLowerCase() + a.slice(1)} et ${b}.`, ok: (x, y) => Math.abs(x - y) === 2 },
  end: { say: a => `${a} est à un bout de la table.`, ok: (x, y, n) => x === 0 || x === n - 1 },
  nat: { neg: 1, say: (a, b, k) => `${a} n’est pas en place\u00a0${k + 1}.`, ok: (x, y, n, k) => x !== k },
  nadj: { neg: 1, two: 1, say: (a, b) => `${a} n’est pas ${dinA(b)}.`, ok: (x, y) => Math.abs(x - y) !== 1 },
  nend: { neg: 1, say: a => `${a} n’est à aucun bout de la table.`, ok: (x, y, n) => x !== 0 && x !== n - 1 }
};
const dinPerm = (() => { const M = {}; const go = n => (n === 0 ? [[]] : go(n - 1).flatMap(p => [...Array(n)].map((_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]))); return n => M[n] || (M[n] = go(n)); })(); // p[invité] = place
const dinOk = (c, p, n) => DIN_CLUE[c.g].ok(p[c.a], c.b === undefined ? -1 : p[c.b], n, c.k);
const dinSolve = (L, n) => dinPerm(n).filter(p => L.every(c => dinOk(c, p, n)));
const dinCap = s => s[0].toUpperCase() + s.slice(1);
const dinPool = (kind, d) => COUNTRIES.filter(c => (kind === "monde" ? true : c.cont === kind || (kind === "as" && c.id === "AUS")) && c.tier <= d + 1 && !DOU_SKIP.includes(c.id) && c.cap && c.area > 1 && c.name.length <= 17 && c.name.split(/[ -]/).every(w => w.length <= 11));
function dinMake(kind, d, r) {
  const n = DIN_N[d], pool = dinPool(kind, d);
  for (let t = 0; t < 4000; t++) {
    const ids = shuffle(pool, r).slice(0, n).map(c => c.id), D = dinDesc(ids, d, kind), sit = shuffle([...Array(n).keys()], r); // sit[invité] = sa place
    if (new Set(D.filter(x => x.f !== "cap").map(x => x.f)).size < 3 || new Set(D.map(x => x.id)).size < n - (d === 2 ? 1 : 0)) continue;
    const cand = [];
    for (let j = 0; j < 90; j++) {
      const gs = Object.keys(DIN_CLUE).filter(g => (d === 2 || !DIN_CLUE[g].neg) && (DIN_CLUE[g].l || 0) <= d), g = gs[Math.floor(r() * gs.length)], G = DIN_CLUE[g], A = D[Math.floor(r() * D.length)], a = ids.indexOf(A.id);
      let b, B = null, bt = "";
      if (G.two) { b = Math.floor(r() * n); if (b === a) continue; const o = D.filter(x => x.id === ids[b] && x.t !== A.t && x.f !== A.f); if (o.length && r() < [.35, .6, .9][d]) { B = o[Math.floor(r() * o.length)]; bt = B.t; } else bt = leN(CBY[ids[b]]).replace("'", "’"); }
      const k = g === "at" ? sit[a] : g === "nat" ? Math.floor(r() * n) : -1; if (!G.ok(sit[a], b === undefined ? -1 : sit[b], n, k)) continue;
      cand.push({ g, a, b, k, A, B, s: G.say(dinCap(A.t), bt, k) });
    }
    const L = []; let left = dinPerm(n);
    for (const c of cand) { // on garde un indice s'il élimine des dispositions, sans répéter une description ni un genre
      const lim = c.g === "at" ? (d === 0 ? 2 : 1) : 2; if (L.filter(x => x.g === c.g).length >= lim) continue;
      const seen = L.flatMap(x => [x.A.t, x.B && x.B.t]); if (seen.includes(c.A.t) || (c.B && seen.includes(c.B.t))) continue;
      if (L.some(x => c.b !== undefined && x.b !== undefined && [x.a, x.b].sort().join() === [c.a, c.b].sort().join())) continue;
      const nx = left.filter(p => dinOk(c, p, n)); if (nx.length === left.length) continue; left = nx; L.push(c); if (left.length === 1) break;
    }
    if (left.length !== 1) continue;
    for (let i = L.length - 1; i >= 0; i--) if (dinSolve(L.filter((_, j) => j !== i), n).length === 1) L.splice(i, 1); // rien de trop
    if (L.length < n - 1 || L.length > DIN_MAX[d] || (d === 2 && L.filter(c => DIN_CLUE[c.g].neg).length < 1)) continue;
    return { d, kind, ids, sit, clues: shuffle(L, r).map(({ g, a, b, k, A, B, s }) => ({ g, a, b, k, s, A: { t: A.t, id: A.id, w: A.D ? A.D.why(CBY[A.id]) : "" }, B: B && { t: B.t, id: B.id, w: B.D ? B.D.why(CBY[B.id]) : "" } })) };
  }
  return null;
}
const dinGot = (q, at) => at.filter((x, p) => x >= 0 && q.sit[x] === p).length;
const dinShare = (ok, n) => (1 - DIN_BONUS) * ok / n + (ok === n ? DIN_BONUS : 0);

/* les convives : six silhouettes, sans rapport avec le pays (le drapeau est leur badge) */
const DIN_COL = ["#FFD45C", "#9CCBE8", "#F2A07B", "#BFE3D6", "#D9B8EC", "#F5B5C8"];
const DIN_HAT = [
  `<path d="M20 19q12-13 24 0" fill="none" stroke="#2A2333" stroke-width="6" stroke-linecap="round"/>`,
  `<path d="M22 14V4h20v10M16 15h32" fill="#2A2333" stroke="#2A2333" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`,
  `<circle cx="32" cy="7" r="6" fill="#8A4B2A" stroke="#2A2333" stroke-width="3"/><path d="M18 22q2-13 14-13t14 13q-14-8-28 0z" fill="#8A4B2A" stroke="#2A2333" stroke-width="3" stroke-linejoin="round"/>`,
  `<path d="M17 18q15-20 30 0l4 3H13z" fill="#E8483B" stroke="#2A2333" stroke-width="3" stroke-linejoin="round"/>`,
  `<path d="M17 30q-5-22 15-22t15 22q-3-12-15-12T17 30z" fill="#E9A23B" stroke="#2A2333" stroke-width="3" stroke-linejoin="round"/>`,
  `<path d="M21 15l3-10 8 7 8-7 3 10z" fill="#FFD45C" stroke="#2A2333" stroke-width="3" stroke-linejoin="round"/>`];
const dinWho = (i, mood) => `<svg class="dnw" viewBox="0 0 64 72" aria-hidden="true"><path d="M8 74V62q0-18 24-18t24 18v12z" fill="${DIN_COL[i]}" stroke="#2A2333" stroke-width="3.5"/><circle cx="32" cy="27" r="16" fill="#FFF6EC" stroke="#2A2333" stroke-width="3.5"/>${DIN_HAT[i]}<circle cx="26" cy="28" r="2.4" fill="#2A2333"/><circle cx="38" cy="28" r="2.4" fill="#2A2333"/><path d="${mood === "ko" ? "M27 37q5-4 10 0" : "M26 34q6 6 12 0"}" fill="none" stroke="#2A2333" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const DIN_CHAIR = `<svg class="dnw" viewBox="0 0 64 72" aria-hidden="true"><path d="M14 74V26q0-12 18-12t18 12v48" fill="#8E5A7E" stroke="#2A2333" stroke-width="3.5"/><path d="M25 30v44M39 30v44" stroke="#2A2333" stroke-width="3" opacity=".5"/></svg>`;
/* le petit dessin de chaque indice : A en violet, B en orange, les places vides en pointillés ; barré quand l'indice dit « n'est pas » */
const DIN_PIC = { at: (c, n) => [...Array(n)].map((_, i) => (i === c.k ? "a" : "-")).join(""), nat: (c, n) => DIN_PIC.at(c, n), end: (c, n) => "a" + "-".repeat(n - 2) + "a", nend: (c, n) => DIN_PIC.end(c, n), next: () => "ba", prev: () => "ab", adj: () => "ab|ba", nadj: () => "ab|ba", aft: () => "b…a", bef: () => "a…b", gap: () => "a-b|b-a" };
const dinPic = (c, n) => `<span class="dnp${DIN_CLUE[c.g].neg ? " no" : ""}" aria-hidden="true">${DIN_PIC[c.g](c, n).split("|").map(R => `<span>${[...R].map(x => (x === "…" ? "<u></u>" : `<i class="${x === "a" ? "a" : x === "b" ? "b" : ""}"></i>`)).join("")}</span>`).join("<em>ou</em>")}</span>`;
function dinMark(c) { // la phrase, avec les deux invités dans la couleur du dessin
  const t = c.s, two = DIN_CLUE[c.g].two; let m;
  if (c.g === "gap" && (m = t.match(/^(.* entre )(.*?)( et )(.*)\.$/))) return `${m[1]}\u0001${m[2]}\u0003${m[3]}\u0002${m[4]}\u0003.`;
  const A = dinCap(c.A.t), R = t.slice(A.length); if (!t.startsWith(A)) return t;
  if (two && (m = R.match(/^( (?:est|n’est pas) (?:à côté|juste après|juste avant|quelque part après|quelque part avant) )(.*)\.$/))) return `\u0001${A}\u0003${m[1]}\u0002${m[2]}\u0003.`;
  return `\u0001${A}\u0003${R}`;
}
const dinSay = c => fr(dinMark(c)).replace(/\u0001/g, `<b class="a">`).replace(/\u0002/g, `<b class="b">`).replace(/\u0003/g, "</b>"); // les balises après fr(), qui protège le texte

ENG.diner = {
  board: true, nextWord: "Table suivante",
  diffHint: ["4 invités", "5 invités", "6 invités, avec des indices « n’est pas »"],
  build(g, m, d) { return [dinMake(m.key, d, roundRng(g, "din")) || { d, kind: m.key }]; },
  start(g) { const q = g.qs[0]; g.st = { at: (q.ids || []).map(() => -1), cur: 0, off: (q.clues || []).map(() => false) }; },
  view(g) {
    const q = g.qs[0], st = g.st, rev = g.phase === "reveal"; if (!q.ids) return `<p class="note center">La table n’est pas prête.</p><button class="btn" data-g="dinok">Passer</button>`;
    const n = q.ids.length, full = st.at.every(x => x >= 0), at = rev ? st.at.map((_, p) => q.sit.indexOf(p)) : st.at, nm = i => esc(CBY[q.ids[i]].name);
    const seat = (x, p) => { const good = rev && st.at[p] === x, body = `${x >= 0 ? `${dinWho(x, rev && !good ? "ko" : "")}<span class="dnf" aria-hidden="true">${flagOf(CBY[q.ids[x]])}</span>` : DIN_CHAIR}<span class="dnm"><i class="num" aria-hidden="true">${p + 1}</i><b>${x >= 0 ? nm(x) : "libre"}</b></span>`;
      return rev ? `<div class="dns on ${good ? "ok" : "ko"}">${body}<em aria-hidden="true">${good ? "✓" : "✕"}</em><span class="sr">${good ? ", bien placé" : ", à revoir"}</span></div>` : `<button class="dns${p === st.cur && !full ? " cur" : ""}${x >= 0 ? " on" : ""}" data-g="dinseat" data-v="${p}" aria-pressed="${p === st.cur}" aria-label="Place ${p + 1}${x >= 0 ? `, ${nm(x)}` : ", libre"}">${body}</button>`; };
    const table = `<div class="dnt" style="--n:${n}" role="group" aria-label="La table, de la place 1 à la place ${n}, de gauche à droite">${at.map(seat).join("")}</div>`;
    if (rev) return `<p class="slab">La bonne table <small>${dinGot(q, st.at) === n ? "" : "✕ : quelqu’un d’autre ici."}</small></p>${table}`;
    return `${table}<p class="slab dnh" role="status">${full ? "Tout le monde est assis. Relis les indices, puis valide." : `Qui s’assoit en place ${st.cur + 1} ?`}</p>
      <div class="dng">${q.ids.map((id, i) => { const p = st.at.indexOf(i); return `<button class="${p >= 0 ? "on" : ""}" data-g="dinwho" data-v="${i}" aria-pressed="${p >= 0}">${dinWho(i)}<span class="dnf" aria-hidden="true">${flagOf(CBY[id])}</span><b>${nm(i)}</b>${p >= 0 ? `<em class="num"><span class="sr">, place </span>${p + 1}</em>` : ""}</button>`; }).join("")}</div>
      <p class="slab">Les indices <small>Touche-les pour les barrer.</small></p><div class="dnc" role="group" aria-label="Indices">${q.clues.map((c, i) => `<button data-g="dinclue" data-v="${i}" aria-pressed="${st.off[i]}"${st.off[i] ? ` class="off"` : ""}>${dinPic(c, n)}<span class="t">${dinSay(c)}</span></button>`).join("")}</div>
      <div class="ibar${full ? "" : " dnwait"}"><button class="btn ghost" data-g="dinclear"${st.at.some(x => x >= 0) ? "" : " disabled"}>Effacer</button><button class="btn" data-g="dinok"${full ? "" : " disabled"}>Valider</button></div>`;
  },
  act(g, a, v) {
    if (g.phase !== "q") return; const q = g.qs[0], st = g.st, redo = () => { g._keepScroll = true; renderGame(); g._keepScroll = false; return true; };
    if (!q.ids) { award(0, { ans: "Manche passée." }); return true; }
    if (a === "dinclue") { st.off[+v] = !st.off[+v]; return redo(); }
    if (a === "dinseat") { st.cur = +v; return redo(); }
    if (a === "dinclear") { st.at = st.at.map(() => -1); st.cur = 0; return redo(); }
    if (a === "dinwho") { // toucher un invité déjà assis le relève ; sinon il prend la place choisie, puis on passe à la suivante encore libre
      const i = +v, p = st.at.indexOf(i); if (p >= 0) { st.at[p] = -1; st.cur = p; return redo(); }
      st.at[st.cur] = i; const n = st.at.length; for (let j = 1; j < n; j++) { const z = (st.cur + j) % n; if (st.at[z] < 0) { st.cur = z; break; } } return redo();
    }
    if (a === "dinok" && st.at.every(x => x >= 0)) { dinEnd(g); return true; }
  },
  timeout(g) { if (g.qs[0].ids) dinEnd(g, true); else award(0, { ans: "Temps écoulé." }); }
};
function dinEnd(g, time) {
  const q = g.qs[0], st = g.st, n = q.ids.length, ok = dinGot(q, st.at), who = X => `${dinCap(X.t)} : ${esc(leN(CBY[X.id]))}${X.w ? ` (${X.w})` : ""}.`;
  award(Math.round(unitOf(g) * dinShare(ok, n)), {
    ans: `${time ? "Temps écoulé. " : ""}${ok === n ? "Toute la table est juste, bonus compris !" : `${ok} invité${ok > 1 ? "s" : ""} bien placé${ok > 1 ? "s" : ""} sur ${n}.`}`,
    extra: `<ol class="intsteps">${q.clues.map(c => `<li>${dinSay(c)}<small>${who(c.A)}${c.B ? ` ${who(c.B)}` : ""}</small></li>`).join("")}</ol>`,
    learn: q.clues.filter(c => c.A.t.indexOf("capitale") < 0).slice(0, 2).map(c => ({ t: `${flagOf(CBY[c.A.id])} ${CBY[c.A.id].name}`, f: `${c.A.t}${c.A.w ? ` (${c.A.w})` : ""}, ce jour-là à table` }))
  });
}
PILOTES.diner = "diner";
