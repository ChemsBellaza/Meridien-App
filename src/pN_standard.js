/* =================== LE STANDARD (pilote) ===================
   Cinq ou six proches dans le monde, chacun demande un appel à une heure de SA ville. On a autant de créneaux, à l'heure de chez soi : qui appeler à quelle
   heure ? Chaque créneau tombe juste pour une seule personne. Les décalages sont calculés pour le jour du jeu (heure d'été comprise), par le téléphone.
   Facile : les décalages sont écrits sur la carte ; Moyen : les villes seulement ; Difficile : six appels, sans les villes. Hors calendrier. Essai : ?essai=standard */
FORMATS.standard = { name: "Le Standard", color: "#24608A", eng: "standard", per: 1, max: 300, man: "kinds", special: true, map: true,
  kinds: { paris: { label: "Depuis Paris", color: "#2F5AA8" }, montreal: { label: "Depuis Montréal", color: "#B0662A" }, dakar: { label: "Depuis Dakar", color: "#1F7A6B" }, tokyo: { label: "Depuis Tokyo", color: "#8A4FA8" } },
  sub: "Tes proches vivent partout dans le monde. Trouve à quelle heure de chez toi les appeler.",
  how: ["Tes créneaux sont à l'heure de chez toi.", "Paris, pour leur déjeuner, 12 h : il doit être midi à Paris quand tu appelles, pas chez toi.", "L'hiver, Tokyo a 8 h d'avance sur Paris : pour leur goûter, 16 h, appelle à 8 h de Paris."] };
CHRONO.standard = 120;
ART2.standard = (r, rot) => bgr("#24608A", "#317099", rot) + `
  <g transform="translate(-24 0)"><circle cx="266" cy="112" r="58" fill="#FFF6EC" stroke="#2A2333" stroke-width="6"/><path d="M266 112V74M266 112l28 16" stroke="#2A2333" stroke-width="8" stroke-linecap="round"/><circle cx="266" cy="112" r="6" fill="#E8483B"/>
  ${[0, 90, 180, 270].map(a => `<path d="M266 62v8" stroke="#2A2333" stroke-width="5" transform="rotate(${a} 266 112)"/>`).join("")}
  <path d="M344 66c-8 6-10 16-4 30 8 20 22 38 40 50 12 8 22 8 30 0l6-8c3-4 2-8-2-11l-17-12c-4-3-8-2-11 1l-6 7c-10-6-18-16-23-28l8-5c4-3 5-7 3-11l-8-19c-2-4-6-5-10-3z" fill="#FFD45C" stroke="#2A2333" stroke-width="5" stroke-linejoin="round"/>${spark(330, 40, 8, "#FFD45C")}</g>`;

const STD_MOM = { 7: "réveil", 9: "matinée", 12: "déjeuner", 16: "goûter", 20: "soirée", 22: "coucher" }; // « pour leur … » : toujours la journée du proche
const STD_N = [5, 5, 6], STD_HOME = { paris: "Paris", montreal: "Montréal", dakar: "Dakar", tokyo: "Tokyo" };
// [ville, latitude, longitude, fuseau, niveau] : décalages en heures entières seulement
const STD_CITIES = [["Paris", 48.86, 2.35, "Europe/Paris", 0], ["Montréal", 45.5, -73.57, "America/Toronto", 0], ["Dakar", 14.69, -17.45, "Africa/Dakar", 0], ["Tokyo", 35.68, 139.69, "Asia/Tokyo", 0],
  ["Londres", 51.51, -.13, "Europe/London", 0], ["New York", 40.71, -74.01, "America/New_York", 0], ["Los Angeles", 34.05, -118.24, "America/Los_Angeles", 0], ["Pékin", 39.9, 116.4, "Asia/Shanghai", 0], ["Sydney", -33.87, 151.21, "Australia/Sydney", 0],
  ["Moscou", 55.76, 37.62, "Europe/Moscow", 0], ["Rio de Janeiro", -22.91, -43.17, "America/Sao_Paulo", 0], ["Dubaï", 25.2, 55.27, "Asia/Dubai", 0], ["Le Cap", -33.92, 18.42, "Africa/Johannesburg", 0], ["Mexico", 19.43, -99.13, "America/Mexico_City", 0], ["Bangkok", 13.76, 100.5, "Asia/Bangkok", 0], ["Le Caire", 30.04, 31.24, "Africa/Cairo", 0],
  ["Istanbul", 41.01, 28.98, "Europe/Istanbul", 1], ["Nairobi", -1.29, 36.82, "Africa/Nairobi", 1], ["Lagos", 6.52, 3.38, "Africa/Lagos", 1], ["Buenos Aires", -34.6, -58.38, "America/Argentina/Buenos_Aires", 1], ["Lima", -12.05, -77.04, "America/Lima", 1], ["Séoul", 37.57, 126.98, "Asia/Seoul", 1], ["Singapour", 1.35, 103.82, "Asia/Singapore", 1], ["Hanoï", 21.03, 105.85, "Asia/Ho_Chi_Minh", 1], ["Vancouver", 49.28, -123.12, "America/Vancouver", 1], ["Chicago", 41.88, -87.63, "America/Chicago", 1], ["Auckland", -36.85, 174.76, "Pacific/Auckland", 1], ["Honolulu", 21.31, -157.86, "Pacific/Honolulu", 1],
  ["Karachi", 24.86, 67.01, "Asia/Karachi", 2], ["Dacca", 23.81, 90.41, "Asia/Dhaka", 2], ["Santiago", -33.45, -70.67, "America/Santiago", 2], ["Bogota", 4.71, -74.07, "America/Bogota", 2], ["Denver", 39.74, -104.99, "America/Denver", 2], ["Anchorage", 61.22, -149.9, "America/Anchorage", 2], ["Jakarta", -6.21, 106.85, "Asia/Jakarta", 2], ["Manille", 14.6, 120.98, "Asia/Manila", 2], ["Perth", -31.95, 115.86, "Australia/Perth", 2], ["Nouméa", -22.26, 166.45, "Pacific/Noumea", 2], ["Tachkent", 41.3, 69.24, "Asia/Tashkent", 2], ["Reykjavik", 64.15, -21.94, "Atlantic/Reykjavik", 2], ["Riyad", 24.71, 46.68, "Asia/Riyadh", 2]];
function stdOff(tz, k) { // décalage avec l'heure universelle, en heures, ce jour-là à midi
  const t = new Date(k + "T12:00:00Z"), p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(t).forEach(x => { p[x.type] = +x.value; });
  return (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - t) / 36e5;
}
const stdGap = (a, b) => { const x = Math.abs(a - b) % 24; return Math.min(x, 24 - x); }, stdH = h => `${((h % 24) + 24) % 24} h`;
const stdDiff = d => (d === 0 ? "même heure" : `${d > 0 ? "+" : "−"}${Math.abs(d)} h`);
function stdMake(kind, k, d, r) {
  const home = STD_CITIES.find(c => c[0] === STD_HOME[kind]), o0 = stdOff(home[3], k), n = STD_N[d], W = d < 2 ? [7, 12, 16, 20] : [7, 9, 12, 16, 20, 22];
  const pool = STD_CITIES.filter(c => c[4] <= d && c !== home).map(c => ({ c, o: stdOff(c[3], k) - o0 })).filter(x => Number.isInteger(x.o) && x.o !== 0);
  for (let t = 0; t < 900; t++) {
    const L = []; for (const x of shuffle(pool, r)) { // des décalages tous différents, des créneaux espacés, dans une journée normale
      if (L.some(y => y.o === x.o)) continue;
      const w = shuffle(W, r).find(h => { const s = ((h - x.o) % 24 + 24) % 24; return s >= 7 && s <= 23 && !L.some(y => Math.abs(y.s - s) < (d === 2 && L.length > 3 ? 1 : 2)) && L.filter(y => y.w === h).length < 2; });
      if (w === undefined) continue; L.push({ ...x, w, s: ((w - x.o) % 24 + 24) % 24 }); if (L.length === n) break;
    }
    if (L.length < n || !(L.some(x => x.o > 0) && L.some(x => x.o < 0)) && t < 500) continue;
    return { home, F: L.map(x => ({ v: x.c, o: x.o, w: x.w, s: x.s })), slots: L.map(x => x.s).sort((a, b) => a - b) };
  }
  return null;
}
const stdGot = (q, st) => q.slots.filter((s, i) => st.at[i] >= 0 && q.F[st.at[i]].s === s).length;
function stdMap(q, rev) {
  const Q = { v: [q.home, ...q.F.map(f => f.v)], box: [Math.min(-136, ...q.F.map(f => f.v[2] - 14)), 194, -60, 62], k: .46, lab: "Le monde", under: (view, c, s) => { // décalages en bas de la carte, sur deux lignes si deux villes sont proches
    if (q.d && !rev) return ""; let last = -999, up = false;
    return [...q.F].sort((a, b) => a.v[2] - b.v[2]).map(f => { const x = f.v[2] * c; up = x - last < s * 3.1 && !up; last = x; const y = view.y + view.h - s * (up ? 1.7 : .6);
      return `<path d="M${f1(x)} ${f1(-f.v[1] + s * .7)}V${f1(y - s)}" stroke="var(--ink-2)" stroke-width="1.5" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/><text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" font-size="${f1(s * .92)}" font-weight="900" font-family="Nunito, sans-serif" fill="var(--ink)" stroke="var(--ocean)" stroke-width="3" paint-order="stroke" vector-effect="non-scaling-stroke">${stdDiff(f.o)}</text>`; }).join("");
  } };
  return tourMap(Q, q.d < 2 || rev ? Q.v.map((_, i) => i) : [0], [], null, false);
}

ENG.standard = {
  needsMap: true, board: true, nextWord: "Suite",
  diffHint: ["5 appels, décalages sur la carte", "5 appels, villes sur la carte", "6 appels, villes à situer de tête"],
  build(g, m, d) { return [{ ...stdMake(m.key, g.k, d, roundRng(g, "std")), d }]; },
  start(g) { const q = g.qs[g.qi]; g.st = { at: (q.slots || []).map(() => -1), cur: 0 }; },
  view(g) {
    const q = g.qs[g.qi], st = g.st, rev = g.phase === "reveal"; if (!q.F) return `<p class="note center">Les lignes sont coupées.</p><button class="btn" data-g="stdok">Passer</button>`;
    const map = MAP.ready ? `<div class="mapwrap tmap">${stdMap(q, rev)}</div>` : `<div class="mapwrap"><div class="mapfail">${MAP.failed ? "La carte n'a pas pu se charger, mais tu peux jouer sans elle." : "Chargement de la carte…"}</div></div>`;
    if (rev) return map;
    const slot = (s, i) => { const f = q.F[st.at[i]]; return `<button class="sslot${i === st.cur ? " cur" : ""}${f ? " on" : ""}" data-g="stdslot" data-v="${i}" aria-pressed="${i === st.cur}" aria-label="${stdH(s)} chez toi${f ? `, appel : ${esc(f.v[0])}` : ", libre"}"><b class="num">${stdH(s)}</b><small>${f ? esc(f.v[0]) : "libre"}</small></button>`; };
    const full = st.at.every(x => x >= 0);
    const now = q.slots[st.cur], H = esc(q.home[0]);
    return `${map}<p class="slab">Chez toi, heure de ${H}</p><div class="sslots" style="--n:${q.slots.length}" role="group" aria-label="Tes créneaux, heure de ${H}">${q.slots.map(slot).join("")}</div>
      <p class="slab" role="status">${full ? "Tous les appels sont placés." : `Quand il est ${stdH(now)} à ${H}, qui appeler ?`}</p>
      <div class="tsteps">${q.F.map((f, i) => { const a = st.at.indexOf(i); return `<button class="tstep sfr${a >= 0 ? " on" : ""}" data-g="stdwho" data-v="${i}" aria-pressed="${a >= 0}"><span><b>${esc(f.v[0])}</b><small>pour <b>leur ${STD_MOM[f.w]}</b>, ${stdH(f.w)}</small></span>${a >= 0 ? `<em>appel à ${stdH(q.slots[a])}</em>` : ""}</button>`; }).join("")}</div>
      <div class="ibar"><button class="btn ghost" data-g="stdclear"${st.at.some(x => x >= 0) ? "" : " disabled"}>Effacer</button><button class="btn" data-g="stdok"${full ? "" : " disabled"}>Valider</button></div>`;
  },
  act(g, a, v) {
    if (g.phase !== "q") return; const q = g.qs[g.qi], st = g.st, redo = () => { g._keepScroll = true; renderGame(); g._keepScroll = false; return true; };
    if (!q.F) { award(0, { ans: "Manche passée." }); return true; }
    if (a === "stdslot") { st.cur = +v; return redo(); }
    if (a === "stdclear") { st.at = st.at.map(() => -1); st.cur = 0; return redo(); }
    if (a === "stdwho") { // retoucher un proche déjà placé libère son créneau ; sinon il prend le créneau en cours, puis on passe au suivant encore libre
      const i = +v, at = st.at.indexOf(i); if (at >= 0) { st.at[at] = -1; st.cur = at; return redo(); }
      st.at[st.cur] = i; const n = st.at.length; for (let j = 1; j < n; j++) { const z = (st.cur + j) % n; if (st.at[z] < 0) { st.cur = z; break; } } return redo();
    }
    if (a === "stdok" && st.at.every(x => x >= 0)) { stdEnd(g); return true; }
  },
  timeout(g) { if (g.qs[g.qi].F) stdEnd(g, true); else award(0, { ans: "Temps écoulé." }); }
};
function stdEnd(g, time) {
  const q = g.qs[g.qi], st = g.st, n = q.slots.length, ok = stdGot(q, st);
  const row = (s, i) => { const f = q.F.find(x => x.s === s), m = st.at[i] >= 0 ? q.F[st.at[i]] : null, good = m === f;
    return `<li><span>Quand il est <b>${stdH(s)}</b> à ${esc(q.home[0])}, il est ${stdH(f.w)} à ${esc(f.v[0]).replace(/^Le /, "")}\u00a0: leur ${STD_MOM[f.w]}</span><small>${good ? `Bon appel : ${stdDiff(f.o)}.` : `C’était pour ${esc(f.v[0])} (${stdDiff(f.o)}).${m ? ` Tu as appelé ${esc(m.v[0])}\u00a0: il y était ${stdH(s + m.o)}, pas l’heure de leur ${STD_MOM[m.w]}.` : ""}`}</small></li>`.replace(/ à (?=Caire|Cap\b)/, " au "); };
  award(Math.round(unitOf(g) * ok / n), {
    ans: `${time ? "Temps écoulé. " : ""}${ok === n ? "Tout le monde a décroché." : `${ok} appel${ok > 1 ? "s" : ""} sur ${n} au bon moment.`}`, extra: `<ol class="intsteps">${q.slots.map(row).join("")}</ol>`,
    fact: "La Terre tourne vers l’est : le soleil se lève d’abord à l’est, et l’heure y avance d’environ 1 h tous les 15 degrés.", learn: q.F.slice(0, 2).map(f => ({ t: `Décalage : ${f.v[0]}`, f: `${stdDiff(f.o)} par rapport à ${q.home[0]}` }))
  });
}
PILOTES.standard = "standard";
