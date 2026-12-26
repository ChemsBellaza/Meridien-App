/* =================== À L'ÉCHELLE (pilote) ===================
   Un pays repère est posé à sa vraie taille ; un second, trop petit au départ, se superpose à lui. On l'agrandit jusqu'à sa vraie taille : en écartant le
   doigt, au curseur ou aux boutons. Le score dépend du rapport entre les deux surfaces. Les tracés sont redressés à leur latitude et calés sur la surface
   réelle : aucune déformation de carte. L'échelle du curseur glisse au hasard, la réponse n'a donc pas de place habituelle.
   Hors calendrier. Essai par l'adresse ?essai=echelle : rien ne compte. */
FORMATS.echelle = { name: "À l'échelle", color: "#C2562F", eng: "echelle", per: 3, max: 300, man: "conts", conts: ["af", "eu", "as", "am"], map: true, special: true,
  sub: "Un pays a perdu sa taille. Agrandis-le jusqu'à sa vraie taille, comparé au pays repère." };
CHRONO.echelle = 30;
ART2.echelle = (r, rot) => bgr("#C2562F", "#CF6640", rot) + `
  <g transform="translate(-24 0)">
  <path d="M226 74l58-30 70 12 40 52-18 66-72 28-62-18-34-54z" fill="none" stroke="#FFF6EC" stroke-width="6" stroke-dasharray="4 13" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M262 100l32-17 39 7 22 29-10 36-40 16-34-10-19-30z" fill="#FFD45C" stroke="#2A2333" stroke-width="5" stroke-linejoin="round"/>
  <path d="M350 158l34 30m0-19v19h-19M264 94l-28-22m0 18V72h18" fill="none" stroke="#2A2333" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  ${spark(396, 38, 9, "#FFD45C")}${spark(206, 186, 7, "#F7CDB9")}</g>`;

const ECH_ZERO = [1.65, 1.5, 1.4], ECH_FULL = 1.04, ECH_W = Math.log(5), ECH_OUT = ["RUS", "CAN", "USA", "GRL", "ATA", "FJI", "KIR", "NZL", "IDN", "JPN", "PHL", "MDV", "MYS", "CHL", "NOR"];
let echCache = {};
function echShape(id) { // tracé en milliers de km, centré, calé sur la surface réelle ; null si le tracé principal ne représente pas bien le pays
  if (id in echCache) return echCache[id];
  const s = MAP.shapes[id], c = CBY[id]; if (!s || !s.mb || !c || ECH_OUT.includes(id)) return (echCache[id] = null);
  const cy = (s.mb[1] + s.mb[3]) / 2, k = Math.cos(cy * Math.PI / 180), raw = s.mainA * k * .111195 * .111195 * 1000; // milliers de km²
  if (Math.abs(raw / c.area - 1) > .12) return (echCache[id] = null);
  const f = .111195 * Math.sqrt(c.area / raw), cx = (s.mb[0] + s.mb[2]) / 2;
  const w = (s.mb[2] - s.mb[0]) * k * f, h = (s.mb[3] - s.mb[1]) * f;
  return (echCache[id] = { d: s.main, tr: `scale(${(k * f).toFixed(6)} ${f.toFixed(6)}) translate(${(-cx).toFixed(3)} ${cy.toFixed(3)})`, w, h, r: Math.max(w, h) / 2, lat: Math.abs(cy) });
}
const echRatio = (a, b) => CBY[a].area / CBY[b].area;
const echScale = st => Math.exp(st.u); // rapport entre la largeur montrée et la vraie
function echStage(q, st, rev) {
  const R = echShape(q.ref), T = echShape(q.id), half = Math.max(R.r, .001) * 1.95; // le cadre ne dépend que du repère : il ne donne aucun indice
  const vw = rev ? Math.max(half * 1, T.r * 1.15, R.r * 1.15) : half, put = (S, k, cls) => `<g transform="scale(${k})" class="${cls}"><path d="${S.d}" transform="${S.tr}" vector-effect="non-scaling-stroke"/></g>`;
  return `<svg id="echsvg" viewBox="${-vw} ${-vw * .8} ${vw * 2} ${vw * 1.6}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(CBY[q.id].name)} posé sur ${esc(leN(CBY[q.ref]))}">
    ${put(R, 1, "eref")}<g id="echt">${put(T, echScale(st), "etar")}</g>${rev ? put(T, 1, "etrue") : ""}</svg>`;
}
function echPick(cont, d, r, used) {
  const ok = COUNTRIES.filter(c => c.tier <= Math.min(3, d + 1) && c.area >= 20 && echShape(c.id)), T = shuffle(ok.filter(c => c.cont === cont && !used.has(c.id)), r);
  for (const t of T) {
    const refs = (d === 0 ? ok.filter(c => c.id === "FRA") : shuffle(ok.filter(c => c.tier === 1 || d === 2), r)).filter(c => c.id !== t.id && !used.has(c.id + "*"));
    for (const c of refs) { const x = echRatio(t.id, c.id); if (x > .2 && x < 4.5) return { id: t.id, ref: c.id }; }
  }
  return null;
}
ENG.echelle = {
  needsMap: true,
  diffHint: ["Comparé à la France", "Comparé à un pays connu", "Tous les pays, marge serrée"],
  build(g, m, d) { return [0, 1, 2].map(i => ({ cont: m.key, d, i })); },
  start(g) {
    const q = g.qs[g.qi]; if (!MAP.ready) { g.st = { wait: !MAP.failed }; return; }
    if (!q.id) {
      const r = roundRng(g, "ech" + q.i), used = new Set(g.qs.slice(0, g.qi).flatMap(x => [x.id, ...(q.d ? [x.ref + "*"] : [])]));
      Object.assign(q, echPick(q.cont, q.d, r, used) || echPick(q.cont, 1, r, new Set()));
      q.lo = -(.12 + .76 * r()) * ECH_W;
    }
    g.st = { u: q.lo, moved: false };
  },
  view(g) {
    const q = g.qs[g.qi], st = g.st, rev = g.phase === "reveal";
    if (!MAP.ready || st.u === undefined) return `<div class="mapwrap"><div class="mapfail">${MAP.failed ? `Les pays n'ont pas pu se charger.<br><br><button class="smallbtn" data-g="echfail">Passer (0 pt)</button>` : "Chargement…"}</div></div>`;
    const head = `<div><div class="mono muted" style="margin-bottom:4px">Quelle est sa vraie taille ?</div><h2 class="qtitle">${flagOf(CBY[q.id])} ${esc(CBY[q.id].name)}</h2></div>`;
    const key = `<p class="note center colegend"><span class="elr">Repère : ${esc(CBY[q.ref].name)}</span><span class="elt">${rev ? "Ta taille" : esc(CBY[q.id].name)}</span>${rev ? `<span class="elv">Vraie taille</span>` : ""}</p>`;
    if (rev) return `${head}<div class="mapwrap ewrap">${echStage(q, st, true)}</div>${key}`;
    return `${head}<div class="mapwrap ewrap" id="echwrap">${echStage(q, st)}</div>${key}
      <div class="echrow"><button data-g="echs" data-v="-1" aria-label="Plus petit">−</button><input type="range" id="echr" min="0" max="200" step="1" value="${echPos(q, st)}" aria-label="Taille de ${esc(leN(CBY[q.id]))}" aria-valuetext="${echText(q, st)}"><button data-g="echs" data-v="1" aria-label="Plus grand">+</button></div>
      <button class="btn stickybtn" data-g="echok" id="echok"${st.moved ? "" : " disabled"}>C’est sa taille</button>`;
  },
  act(g, a, v) {
    if (g.phase !== "q") return;
    const q = g.qs[g.qi], st = g.st;
    if (a === "echfail") { award(0, { ans: "Question passée." }); return true; }
    if (a === "echs") { echSet(st.u + (+v) * ECH_W / 80); return true; }
    if (a === "echok" && st.u !== undefined && st.moved) { echEnd(g); return true; }
  },
  timeout(g) { if (g.st.moved) echEnd(g, true); else award(0, { ans: `Temps écoulé. ${echTruth(g.qs[g.qi])}` }); },
  after(g) { if (g.st && g.st.wait && MAP.ready) { ENG.echelle.start(g); renderGame(); } }
};
const echPos = (q, st) => Math.round((st.u - q.lo) / ECH_W * 200);
const echTimes = x => (x >= 10 ? Math.round(x) : Math.round(x * 10) / 10).toString().replace(".", ",");
const echText = (q, st) => { const x = echRatio(q.id, q.ref) * Math.exp(2 * st.u); return x >= 1 ? `${echTimes(x)} fois ${esc(leN(CBY[q.ref]))}` : `${Math.round(x * 100)} % ${esc(CBY[q.ref].name)}`; }; // pour les lecteurs d'écran, qui ne voient pas les formes
const echDe = c => ("de " + leN(c)).replace(/^de le /, "du ").replace(/^de les /, "des ");
function echTruth(q) {
  const x = echRatio(q.id, q.ref), B = esc(echDe(CBY[q.ref]));
  return Math.abs(x - 1) < .05 ? `En vrai : presque la même surface que ${esc(leN(CBY[q.ref]))}.` : x > 1 ? `En vrai : ${echTimes(x)} fois la surface ${B}.` : `En vrai : ${Math.round(x * 100)} % de la surface ${B}.`;
}
function echShare(u, d) { const e = Math.abs(2 * u), z = Math.log(ECH_ZERO[d]), f = Math.log(ECH_FULL); return e <= f ? 1 : Math.max(0, 1 - (e - f) / (z - f)); }
function echSet(u) {
  const g = game, q = g.qs[g.qi], st = g.st; st.u = Math.max(q.lo, Math.min(q.lo + ECH_W, u)); st.moved = true;
  const el = document.querySelector("#echt > g"), rg = document.getElementById("echr"), ok = document.getElementById("echok");
  if (el) el.setAttribute("transform", `scale(${echScale(st)})`);
  if (rg) { const p = echPos(q, st); if (+rg.value !== p) rg.value = p; rg.setAttribute("aria-valuetext", echText(q, st).replace(/&#39;/g, "'")); }
  if (ok) ok.disabled = false;
}
function echEnd(g, time) {
  const q = g.qs[g.qi], st = g.st, k = Math.exp(2 * st.u), T = CBY[q.id], R = CBY[q.ref], m = 1 / Math.cos(echShape(q.id).lat * Math.PI / 180) ** 2, pc = Math.round(Math.abs(k - 1) * 100);
  award(Math.round(unitOf(g) * echShare(st.u, q.d)), {
    ans: `${time ? "Temps écoulé. " : ""}${pc < 1 ? "Pile la bonne taille !" : `Tu l’as vu ${pc} % trop ${k > 1 ? "grand" : "petit"}.`} ${echTruth(q)}`,
    fact: `${T.name} : ${fmtNum(Math.round(T.area) * 1000)} km². ${R.name} : ${fmtNum(Math.round(R.area) * 1000)} km².${m > 1.6 ? ` Sur une carte de Mercator, sa surface est multipliée par ${echTimes(m)} par rapport à l’équateur.` : ""}`,
    stamps: [q.id], learn: [{ t: `${flagOf(T)} ${T.name}`, f: `${fmtNum(Math.round(T.area) * 1000)} km²` }]
  });
}
document.addEventListener("input", e => { const g = game; if (g && g.phase === "q" && e.target.id === "echr") echSet(g.qs[g.qi].lo + e.target.value / 200 * ECH_W); });
// le doigt s'éloigne du centre : le pays grandit d'autant ; à deux doigts, l'écart entre les doigts
{
  const pts = new Map(); let last = 0;
  const size = () => { const p = [...pts.values()]; if (p.length > 1) return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); const s = document.getElementById("echwrap"); if (!s || !p.length) return 0; const r = s.getBoundingClientRect(); return Math.max(24, Math.hypot(p[0].x - r.left - r.width / 2, p[0].y - r.top - r.height / 2)); };
  const on = () => game && game.phase === "q" && FORMATS[game.fmt].eng === "echelle" && game.st.u !== undefined;
  document.addEventListener("pointerdown", e => { const s = e.target.closest && e.target.closest("#echwrap"); if (!s || !on()) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); last = size(); try { s.setPointerCapture(e.pointerId); } catch (x) { /* sans effet */ } });
  document.addEventListener("pointermove", e => { if (!pts.has(e.pointerId)) return; if (!on()) { pts.clear(); return; } pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); const n = size(); if (last > 0 && n > 0) echSet(game.st.u + Math.log(n / last)); last = n; });
  const end = e => { if (pts.delete(e.pointerId)) last = size(); };
  document.addEventListener("pointerup", end); document.addEventListener("pointercancel", end);
}

// essais des trois pilotes, avant toute arrivée au calendrier : rien n'est compté (g.essai : voir finishTry)
const PILOTES = { interrogatoire: "interro", grandtour: "grandtour", echelle: "echelle" };
function piloteTry(fmt) { if (!store.profile || !store.profile.pet || game) return; startGame(true, fmt); game.essai = true; renderGame(); }
{ const p = (/[?&]essai=(interrogatoire|grandtour|echelle)\b/.exec(location.search) || [])[1]; if (p) window.addEventListener("load", () => setTimeout(() => { history.replaceState(null, "", location.pathname); piloteTry(PILOTES[p]); }, 600)); }
