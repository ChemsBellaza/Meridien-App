/* =================== LA BOUSSOLE FOLLE (v140) : mini-jeu du dimanche (acte « Traversée ») ===================
   Une ville de départ, une ville d'arrivée, pas de carte : on tourne l'aiguille pour donner le CAP, puis on estime la DISTANCE (comme Distance).
   « Folle » : le cadran est décalé. En Moyen, il a tourné d'un quart de tour ou plus ; en Difficile, d'un angle quelconque ; en Facile, il est à l'endroit.
   On lit donc les lettres N, E, S, O imprimées sur le cadran, jamais le haut de l'écran. Cap et distance valent chacun la moitié des points.
   Mêmes villes que Distance (CITIES). Jeu réservé au dimanche (hors rotation). */
FORMATS.boussole = { name: "La Boussole folle", color: "#C0502B", eng: "boussole", per: 3, max: 300, man: "kinds", kinds: FORMATS.distance.kinds, special: true,
  sub: "Le cadran est décalé : tourne l'aiguille vers l'arrivée en lisant ses lettres, puis estime la distance." };
CHRONO.boussole = 45;
// une boussole de poche tenue droite, mais dont le cadran a tourné
ART2.boussole = (r, rot) => bgr("#C0502B", "#CC6040", rot) + `
  <circle cx="293" cy="133" r="70" fill="#7E2F16"/><g><circle cx="286" cy="38" r="12" fill="none" stroke="#2A2333" stroke-width="7"/><rect x="276" y="46" width="20" height="16" rx="4" fill="#E09A1E" stroke="#2A2333" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="286" cy="126" r="70" fill="#FFD45C" stroke="#2A2333" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="286" cy="126" r="55" fill="#FFF6EC" stroke="#2A2333" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></g>
  <g transform="rotate(38 286 126)">${["N", "E", "S", "O"].map((l, i) => { const a = i * Math.PI / 2; return `<text x="${f1(286 + 40 * Math.sin(a))}" y="${f1(133 - 40 * Math.cos(a))}" text-anchor="middle" font-size="19" font-weight="900" font-family="Unbounded, sans-serif" fill="${i ? "#2A2333" : "#E8483B"}">${l}</text>`; }).join("")}</g>
  <g transform="rotate(-24 286 126)"><path d="M286 94l10 32h-20z" fill="#E8483B" stroke="#2A2333" stroke-width="4" stroke-linejoin="round"/><path d="M286 158l10-32h-20z" fill="#fff" stroke="#2A2333" stroke-width="4" stroke-linejoin="round"/><circle cx="286" cy="126" r="6" fill="#2A2333"/></g>
  <path d="M194 104a96 96 0 0 1 16-38M210 66l-15 2M210 66l1 15" fill="none" stroke="#FFF6EC" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M378 148a96 96 0 0 1-16 38M362 186l15-2M362 186l-1-15" fill="none" stroke="#FFF6EC" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  ${spark(366, 52, 9, "#FFD45C")}`;
const BOU_TOL = [20, 12, 6], BOU_WIND = ["nord", "nord-est", "est", "sud-est", "sud", "sud-ouest", "ouest", "nord-ouest"];
const bouWind = a => BOU_WIND[Math.round(a / 45) % 8];
function bouScore(g, q, a) { // part des points du cap : plein dans la tolérance, puis dégressif jusqu'à 60° de plus
  const e = Math.abs(((a - q.brg + 540) % 360) - 180), tol = BOU_TOL[g.diffs[g.round]];
  return { e: Math.round(e), f: e <= tol ? 1 : Math.max(0, 1 - (e - tol) / 60) };
}
function bouDial(q, st, rev) {
  const dl = q.dl, mark = (i, long) => `<line x1="0" y1="-88" x2="0" y2="${long ? -76 : -82}" transform="rotate(${i * 15})" stroke="var(--ink)" stroke-width="${long ? 3 : 2}"/>`;
  const lab = [["N", 0], ["E", 90], ["S", 180], ["O", 270]].map(([t, a]) => `<text x="0" y="-60" transform="rotate(${a})" text-anchor="middle" font-size="${t === "N" ? 24 : 20}" font-weight="900" font-family="Unbounded, sans-serif" fill="${t === "N" ? "#E8483B" : "var(--ink)"}">${t}</text>`).join("");
  const mid = [45, 135, 225, 315].map(a => `<circle cx="0" cy="0" r="3.2" fill="var(--ink-2)" transform="rotate(${a}) translate(0 -62)"/>`).join("");
  const ticks = Array.from({ length: 24 }, (_, i) => mark(i, i % 6 === 0)).join("");
  const needle = a => `<g transform="rotate(${a + dl})"><path d="M0 -80L9 0L-9 0Z" fill="#E8483B" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/><path d="M0 40L9 0L-9 0Z" fill="var(--card-2)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/></g>`;
  return `<svg id="bdial" class="bdial" viewBox="-100 -100 200 200" role="img" aria-label="Cadran de boussole${dl ? ", décalé" : ""}">
    <circle r="96" fill="var(--card)" stroke="var(--ink)" stroke-width="4"/><g transform="rotate(${dl})">${ticks}${lab}${mid}</g>
    <g id="bneedle">${needle(st.a)}</g><circle r="7" fill="var(--ink)"/></svg>`;
}
ENG.boussole = Object.assign({}, ENG.distance, {
  diffHint: ["Le cadran est à l'endroit", "Le cadran a tourné d'un quart de tour ou plus", "Le cadran peut être décalé de n'importe quel angle"],
  build(g, m, d) {
    return ENG.distance.build(g, m, d).map(q => {
      const r = rng(g.k + "|bou|" + q.a[0] + q.b[0]), brg = bearing({ lat: q.a[1], lon: q.a[2] }, { lat: q.b[1], lon: q.b[2] });
      const dl = d === 0 ? 0 : d === 1 ? 90 * (1 + Math.floor(r() * 3)) : 15 * (1 + Math.floor(r() * 23));
      return { ...q, brg: Math.round(brg), dl, a0: Math.round((brg + 90 + r() * 180) % 360) };
    });
  },
  start(g) { ENG.distance.start(g); const q = g.qs[g.qi]; g.st.a = q.a0; g.st.stage = 1; },
  view(g) {
    const q = g.qs[g.qi], st = g.st, rev = g.phase === "reveal";
    const head = `<div><div class="mono muted" style="margin-bottom:4px">${st.stage === 1 && !rev ? "Quel cap ?" : "À vol d'oiseau"}</div><h2 class="qtitle">${esc(q.a[0])} → ${esc(q.b[0])}</h2></div>`;
    if (rev) return `${head}${MAP.ready ? `<div class="mapwrap">${distMap(q)}</div>` : ""}<p class="note center">Ton cap : ${st.a} degrés. Cap réel : ${q.brg} degrés, plein ${bouWind(q.brg)}.</p>`;
    if (st.stage === 1) return `${head}
      <p class="note center">${q.dl ? "Le cadran est décalé : lis ses lettres, pas le haut de l'écran." : "Fais tourner l'aiguille vers l'arrivée."}</p>
      <div class="bwrap">${bouDial(q, st)}</div>
      <p class="num center bread" id="bread" aria-live="polite">${st.a}° · ${bouWind(st.a)}</p>
      <div class="yearctl"><button data-g="bdeg" data-v="-10">−10°</button><button data-g="bdeg" data-v="-1">−1°</button><button data-g="bdeg" data-v="1">+1°</button><button data-g="bdeg" data-v="10">+10°</button></div>
      <button class="btn stickybtn" data-g="bcap">Fixer le cap</button>`;
    const [s1, s2] = DIST_STEP[q.kind];
    return `${head}<p class="note center">Cap fixé : ${st.a}° (${bouWind(st.a)}). Quelle distance à vol d'oiseau ?</p>
      <div class="yearbig num" id="kmbig">${fmtNum(g.km)} <small>KM</small></div>
      <input type="range" id="kmr" min="0" max="${DIST_MAX[q.kind]}" step="${s1}" value="${g.km}" aria-label="Distance en kilomètres">
      <div class="yearctl"><button data-g="km" data-v="-${s2}">−${fmtNum(s2)}</button><button data-g="km" data-v="-${s1}">−${s1}</button><button data-g="km" data-v="${s1}">+${s1}</button><button data-g="km" data-v="${s2}">+${fmtNum(s2)}</button></div>
      <button class="btn stickybtn" data-g="bok">Valider</button>`;
  },
  act(g, a, v) {
    if (g.phase !== "q") return;
    const q = g.qs[g.qi], st = g.st;
    if (a === "bdeg" && st.stage === 1) { st.a = (st.a + (+v) + 360) % 360; bouSync(); return true; }
    if (a === "bcap" && st.stage === 1) { st.stage = 2; renderGame(); return true; }
    if (a === "km" && st.stage === 2) return ENG.distance.act(g, a, v);
    if (a === "bok" || a === "btime") {
      const cp = bouScore(g, q, st.a), err = Math.abs(g.km - q.km) / q.km, tol = DIST_TOL[g.diffs[g.round]];
      const fd = st.stage === 2 ? (err <= tol ? 1 : Math.max(0, 1 - (err - tol) / .45)) : 0;
      award(Math.round(unitOf(g) * (cp.f + fd) / 2), {
        ans: `Cap réel : ${q.brg}° (${bouWind(q.brg)}), tu as dit ${st.a}°, soit ${cp.e}° d'écart.${st.stage === 2 ? ` Distance : ${fmtNum(q.km)} km, tu as dit ${fmtNum(g.km)} km.` : ` Distance : ${fmtNum(q.km)} km.`}`,
        fact: `De ${q.a[0]}, ${q.b[0]} est plein ${bouWind(q.brg)}, à ${fmtNum(q.km)} km à vol d'oiseau.`, learn: [{ t: `${q.a[0]} → ${q.b[0]}`, f: `cap ${q.brg}° (${bouWind(q.brg)}), ${fmtNum(q.km)} km` }]
      });
      return true;
    }
  }
});
function bouSync() {
  const q = game.qs[game.qi], st = game.st, n = document.getElementById("bneedle"), r = document.getElementById("bread");
  if (n) n.innerHTML = `<g transform="rotate(${st.a + q.dl})"><path d="M0 -80L9 0L-9 0Z" fill="#E8483B" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/><path d="M0 40L9 0L-9 0Z" fill="var(--card-2)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/></g>`;
  if (r) r.textContent = `${st.a}° · ${bouWind(st.a)}`;
}
// glisser l'aiguille : l'angle à l'écran moins le décalage du cadran donne le cap lu sur le cadran
function bouPoint(e) {
  const g = game; if (!g || g.phase !== "q" || !g.st || g.st.stage !== 1 || !g.qs || !g.qs[g.qi] || !g.qs[g.qi].brg && g.qs[g.qi].brg !== 0) return;
  const s = document.getElementById("bdial"); if (!s) return;
  const r = s.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  if (Math.hypot(dx, dy) < 8) return;
  const th = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
  g.st.a = Math.round((th - g.qs[g.qi].dl + 720) % 360) % 360; bouSync();
}
document.addEventListener("pointerdown", e => { if (e.target.closest && e.target.closest("#bdial")) { game.st._drag = true; bouPoint(e); } });
document.addEventListener("pointermove", e => { if (game && game.st && game.st._drag) bouPoint(e); });
document.addEventListener("pointerup", () => { if (game && game.st) game.st._drag = false; });
