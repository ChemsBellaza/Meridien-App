/* =================== LE TIRAGE DES QUESTIONS (v169) ===================
   Avant : l'ordre d'une réserve dépendait de sa TAILLE. Ajouter des questions rebattait tout, et des questions vues au passage précédent revenaient.
   À partir de TIRAGE_FROM, chaque réserve est une file, propre au groupe et la même pour tous ses membres :
   - les questions d'un nouveau lot passent devant, puis viennent les anciennes, de la plus oubliée à la plus récente ;
   - la file n'avance que si la catégorie est vraiment jouée ce jour-là (avant, les dix thèmes du Quiz éclair avançaient ensemble, même absents) ;
   - Le Cap et La Mise partagent la même file : une question posée dans l'un ne revient pas aussitôt dans l'autre.
   Rien n'est tiré au hasard en direct : même groupe, même jour, mêmes questions.
   v178, la mémoire : au premier départ du jour, le serveur fige pour tout le groupe une liste { empreinte : poids } de ce que ses membres ont déjà vu,
   dans tous leurs groupes (20270202000000_memoire_des_questions.sql). La file est alors rangée du plus frais au plus vu. Sans liste, ou liste vide : la file telle quelle. */
const empreinteQ = q => hashSeed(cleQ(q));
const TIRAGE_FROM = "2027-01-11";
const LOT2_FROM = "2027-01-18";
const LOT3_FROM = "2027-02-08";
const LOT4_FROM = "2027-02-15";
const LOT5_FROM = "2027-02-22";
const LOTS = new WeakMap(); // question → jour à partir duquel elle existe (les questions sans date sont d'origine)
const lotNeuf = (from, rows) => { rows.forEach(r => LOTS.set(r, from)); return rows; };
const RETRAITS = {}; // réserve → questions retirées à partir de TIRAGE_FROM (doublons), voir pQ_lot1.js
// ce qui reconnaît une question, sans dépendre de sa place dans la liste
function cleQ(x) {
  if (x == null || typeof x !== "object") return String(x);
  if (!Array.isArray(x)) return x.t || x.id || x.label || x.name || JSON.stringify(x);
  if (Array.isArray(x[0])) return x.map(cleQ).join("+"); // une grille de Connexions : ses quatre groupes
  return cleQ(x[0]) + (typeof x[1] === "string" ? "|" + x[1] : "");
}
// réserve commune à deux jeux : la clé de chacun dans l'ancien tirage
const FAMILLES = [{ lecap: "cap", lamise: "mise" }];
const groupeTirage = () => (typeof srvOn === "function" && srvOn() ? srvGroupNow() : null);
// ce que le groupe joue ce jour-là : [{ fmt, key, round, tries }]
function partiesDu(k, grp) {
  if (isSunday(k)) return isExped(k) ? expTrio(k).map((f, i) => ({ fmt: f, key: manchesOf(k + "|x" + i, f)[0].key, round: i, tries: 1 })) : [];
  const f = fmtOfFor(k, grp); return manchesOf(k, f).map((m, i) => ({ fmt: f, key: m.key, round: i, tries: CONFIG.tries }));
}
function fileTirage(g, pool, per, poolKey, shared) {
  const grp = groupeTirage(), gk = grp && SRV.gid ? String(SRV.gid) : "", F = FAMILLES.find(f => f[g.fmt]) || { [g.fmt]: "" };
  const suite = poolKey.slice(poolKey.indexOf("|") + 1), cle = Object.values(F)[0] ? `${Object.values(F)[0]}|${suite}` : poolKey, key = g.manches[g.round].key;
  const perDe = f => (f === g.fmt ? per : FORMATS[f].per), joue = p => F[p.fmt] !== undefined && (shared || p.key === key);
  const melange = (rows, seed) => rows.map((q, i) => ({ q, i, h: hashSeed(`${seed}|${cle}|${gk}|${cleQ(q)}`) })).sort((a, b) => a.h - b.h || a.i - b.i).map(x => x.q);
  const out = RETRAITS[poolKey], cles = new Set(),
    garde = pool.filter(q => { const c = cleQ(q); if (cles.has(c) || (out && out.has(q[0]))) return false; cles.add(c); return true; }); // ni doublon retiré, ni la même entrée deux fois
  // 1. les questions d'origine : la plus oubliée d'abord, d'après ce que l'ancien tirage a vraiment posé à ce groupe
  const orig = pool.filter(q => !LOTS.has(q)), vu = new Map();
  if (!["drapeaux", "silhouettes"].includes(g.fmt)) for (let d = CONFIG.formatAnchor; d < TIRAGE_FROM; d = addDays(d, 1)) partiesDu(d, grp).filter(joue).forEach(p => {
    for (let t = 0; t < p.tries; t++) poolAncien({ fmt: p.fmt, k: d, tryIdx: t, round: p.round }, orig, perDe(p.fmt), F[p.fmt] ? `${F[p.fmt]}|${suite}` : poolKey, shared).forEach(q => vu.set(q, d));
  });
  let file = melange(garde.filter(q => !LOTS.has(q)), "origine"); file = file.map((q, i) => ({ q, i, v: vu.get(q) || "" })).sort((a, b) => (a.v < b.v ? -1 : a.v > b.v ? 1 : a.i - b.i)).map(x => x.q);
  // 2. chaque lot passe devant à sa date ; entre deux lots, la file tourne de ce qui a été posé
  const pose = (a, z) => { let n = 0; for (let d = a; d < z; d = addDays(d, 1)) partiesDu(d, grp).filter(joue).forEach(p => { n += p.tries * perDe(p.fmt); }); return n; };
  const dates = [...new Set(garde.map(q => LOTS.get(q)).filter(d => d && d <= g.k))].sort(); let depuis = TIRAGE_FROM;
  for (const d of dates) {
    const n = d > depuis && file.length ? pose(depuis, d) % file.length : 0;
    file = melange(garde.filter(q => LOTS.get(q) === d), d).concat(file.slice(n), file.slice(0, n)); if (d > depuis) depuis = d;
  }
  return { file, pos: pose(depuis, g.k) };
}
// tire « per » questions : tranches différentes d'un essai à l'autre (et d'une manche à l'autre quand les trois manches partagent la réserve)
function fromPool(g, pool, per, poolKey, shared) {
  if (!pool || !pool.length) return [];
  if (g.practice) return shuffle(pool).slice(0, per);
  if (g.k < TIRAGE_FROM || g.fmt === "megaquiz" || !g.manches) return poolAncien(g, pool.filter(q => !(LOTS.get(q) > g.k)), per, poolKey, shared);
  const { file, pos } = fileTirage(g, pool, per, poolKey, shared), dim = isSunday(g.k), off = dim ? 0 : shared ? (g.tryIdx * 3 + g.round) * per : g.tryIdx * per;
  let L = file.map((_, i) => file[(pos + i) % file.length]);
  if (g.tirage && !dim) { const poids = q => g.tirage[empreinteQ(q)] || 0; L = L.map((q, i) => ({ q, i, p: poids(q) })).sort((a, b) => a.p - b.p || a.i - b.i).map(x => x.q); }
  const out = Array.from({ length: per }, (_, i) => L[(off + i) % L.length]);
  if (g.tires) out.forEach(q => g.tires.push(empreinteQ(q))); // ce que la manche a posé, pour la mémoire
  return out;
}
// Drapeaux et Silhouettes : une file de pays par continent et par niveau, au lieu d'un hasard qui ramenait souvent les mêmes
function filePays(g, cont, d, per, pool) {
  const niv = [c => c.tier === 1, c => c.tier <= 2, c => c.tier >= 2][d], bons = pool.filter(niv), L = bons.length >= per * CONFIG.tries ? bons : bons.concat(pool.filter(c => !niv(c)).sort((a, b) => (d === 2 ? b.tier - a.tier : a.tier - b.tier) || (a.id < b.id ? -1 : 1)).slice(0, per * CONFIG.tries - bons.length));
  return fromPool(g, L, per, `${g.fmt}|${cont}|${d}`);
}
