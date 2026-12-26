/* =================== LE DOUANIER (pilote) ===================
   Cinq voyageurs présentent leur passeport : drapeau, carte, capitale et deux affirmations. Un seul détail peut être faux. On laisse passer, on montre
   le détail faux, ou (Moyen et Difficile) on refuse parce que la consigne du jour ferme la frontière à ce pays.
   Une seule bonne réponse par voyageur : un faux passeport respecte toujours la consigne, un pays interdit a toujours des papiers vrais.
   Les faits viennent de L'Interrogatoire (INT_FACTS) : un fait qui se discute n'est jamais affirmé. Hors calendrier. Essai : ?essai=douanier */
FORMATS.douanier = { name: "Le Douanier", color: "#7A3E2E", eng: "douane", per: 5, max: 300, man: "kinds", special: true, map: true,
  kinds: { eu: { label: "Voyageurs d’Europe", color: "#3B4A8C" }, af: { label: "Voyageurs d’Afrique", color: "#C2562F" }, as: { label: "Voyageurs d’Asie", color: "#8A4FA8" }, am: { label: "Voyageurs d’Amérique", color: "#1F7A6B" } },
  sub: "Cinq voyageurs, cinq passeports. À toi de repérer les faux.",
  how: ["Lis le passeport : au plus un détail est faux.", "Touche ce détail pour refuser, ou laisse passer si tout est vrai.", "En Moyen et en Difficile, une consigne ferme aussi la frontière à certains pays."] };
CHRONO.douanier = 30;
ART2.douanier = (r, rot) => bgr("#7A3E2E", "#8C4B39", rot) + `
  <g transform="translate(-20 0)"><rect x="216" y="42" width="112" height="146" rx="12" fill="#5A2A1E"/><rect x="208" y="34" width="112" height="146" rx="12" fill="#24407A" stroke="#2A2333" stroke-width="5"/>
  <circle cx="264" cy="88" r="26" fill="none" stroke="#FFD45C" stroke-width="5"/><path d="M238 88h52M264 62c-15 16-15 36 0 52M264 62c15 16 15 36 0 52" fill="none" stroke="#FFD45C" stroke-width="4"/><path d="M234 138h60M244 154h40" stroke="#FFD45C" stroke-width="6" stroke-linecap="round"/>
  <g transform="rotate(-16 354 130)"><rect x="306" y="106" width="98" height="46" rx="9" fill="#FFF6EC" stroke="#E8483B" stroke-width="6"/><path d="M330 118l22 22M352 118l-22 22" stroke="#E8483B" stroke-width="7" stroke-linecap="round"/><path d="M366 129h24" stroke="#E8483B" stroke-width="7" stroke-linecap="round"/></g>
  ${spark(382, 54, 9, "#FFD45C")}</g>`;

// la question de L'Interrogatoire, dite par un voyageur
const DOU_SAY = {
  "Le français est-il officiel chez toi ?": "Le français est officiel chez moi.", "L’espagnol est-il officiel chez toi ?": "L’espagnol est officiel chez moi.", "L’arabe est-il officiel chez toi ?": "L’arabe est officiel chez moi.",
  "Le portugais est-il officiel chez toi ?": "Le portugais est officiel chez moi.", "L’allemand est-il officiel chez toi ?": "L’allemand est officiel chez moi.", "L’anglais est-il officiel chez toi ?": "L’anglais est officiel chez moi.",
  "L’alphabet cyrillique est-il officiel chez toi ?": "Chez moi, on écrit en cyrillique.", "As-tu une côte sur la Méditerranée ?": "Mon pays borde la Méditerranée.", "As-tu une côte sur le Pacifique ?": "Mon pays borde le Pacifique.",
  "As-tu une côte sur l’océan Indien ?": "Mon pays borde l’océan Indien.", "As-tu une côte sur la mer Baltique ?": "Mon pays borde la mer Baltique.", "As-tu une côte sur la mer du Nord ?": "Mon pays borde la mer du Nord.",
  "As-tu une côte sur la mer Noire ?": "Mon pays borde la mer Noire.", "As-tu une côte sur l’Atlantique ?": "Mon pays borde l’Atlantique.", "As-tu une côte sur la mer des Caraïbes ?": "Mon pays borde la mer des Caraïbes.",
  "As-tu une côte sur le golfe Persique ?": "Mon pays borde le golfe Persique.", "Touches-tu la mer Caspienne ?": "Mon pays borde la mer Caspienne.", "Les Andes te traversent-elles ?": "Les Andes traversent mon pays.",
  "As-tu une partie des Alpes ?": "On trouve les Alpes dans mon pays.", "As-tu une partie du Sahara ?": "Le Sahara couvre une partie de mon pays.", "Le Danube passe-t-il chez toi ?": "Le Danube passe dans mon pays.",
  "Le Rhin passe-t-il chez toi ?": "Le Rhin passe dans mon pays.", "Le Mékong passe-t-il chez toi ?": "Le Mékong passe dans mon pays.", "L’équateur te traverse-t-il ?": "L’équateur traverse mon pays.",
  "As-tu une rive sur le lac Victoria ?": "Mon pays borde le lac Victoria.", "As-tu une partie de l’Himalaya ?": "On trouve l’Himalaya dans mon pays.", "As-tu une partie de l’Amazonie ?": "Mon pays a une part de l’Amazonie.",
  "Es-tu en Amérique du Sud ?": "Je viens d’Amérique du Sud.", "Es-tu en Amérique centrale ?": "Je viens d’Amérique centrale.", "Es-tu sur la péninsule Arabique ?": "Je viens de la péninsule Arabique.",
  "Es-tu en Asie du Sud-Est, membre de l’ASEAN ?": "Mon pays est membre de l’ASEAN, en Asie du Sud-Est.", "Paie-t-on en francs CFA chez toi ?": "Chez moi, on paie en francs CFA.",
  "Faisais-tu partie de l’URSS ?": "Mon pays faisait partie de l’URSS.", "Faisais-tu partie de la Yougoslavie ?": "Mon pays faisait partie de la Yougoslavie.", "Les Mayas vivaient-ils chez toi ?": "Les Mayas vivaient dans mon pays.",
  "L’Empire inca s’étendait-il chez toi ?": "L’Empire inca s’étendait dans mon pays.", "As-tu une croix nordique sur ton drapeau ?": "", "Roule-t-on à gauche chez toi ?": "Chez moi, on roule à gauche.",
  "As-tu déjà accueilli les JO d’été ?": "Mon pays a déjà accueilli les JO d’été.", "As-tu déjà accueilli la Coupe du monde de foot ?": "Mon pays a déjà accueilli la Coupe du monde de foot.", "Es-tu une île ou un archipel ?": "Mon pays est une île ou un archipel.",
  "Es-tu privé d’accès à la mer ?": "Mon pays n’a pas d’accès à la mer.", "Es-tu une monarchie ?": "Mon pays est une monarchie.", "Es-tu membre de l’Union européenne ?": "Mon pays est dans l’Union européenne.",
  "Es-tu membre de l’OTAN ?": "Mon pays est membre de l’OTAN.", "Paie-t-on en euros chez toi ?": "Chez moi, on paie en euros."
};
const DOU_SKIP = ["ISR", "PSE", "TWN", "CYP"]; // capitale, statut ou drapeau contestés : pas de passeport à juger
const DOU_SAME = ["ROU TCD", "IDN MCO", "LUX NLD"]; // drapeaux impossibles à distinguer en petit
const DOU_NEARF = ["MLI GIN SEN", "IRL CIV", "SVN SVK RUS", "NOR ISL DNK FIN SWE", "ECU COL VEN", "HND SLV NIC GTM", "EGY SYR IRQ YEM", "LVA AUT", "HUN ITA BGR", "AUS NZL", "NLD HRV", "BEL DEU", "CMR SEN GHA", "BOL GHA ETH", "ARE KWT JOR SDN", "LTU GAB", "ARG URY", "PRY HRV", "CRI THA", "IND NER"]; // drapeaux proches, pour Difficile
const DOU_CITY = { TUR: "Istanbul", BRA: "Rio de Janeiro", CAN: "Toronto", USA: "New York", CHE: "Zurich", MAR: "Casablanca", NGA: "Lagos", KAZ: "Almaty", VNM: "Hô Chi Minh-Ville", PAK: "Karachi", IND: "Bombay", CHN: "Shanghai", ECU: "Guayaquil", DEU: "Munich", ITA: "Milan", ESP: "Barcelone", SYR: "Alep", ARE: "Dubaï", SAU: "Djeddah", LBY: "Benghazi", CMR: "Douala", JPN: "Osaka", POL: "Cracovie", AUT: "Salzbourg", PRT: "Porto", GBR: "Manchester", RUS: "Saint-Pétersbourg", SWE: "Göteborg", GRC: "Thessalonique", EGY: "Alexandrie", KEN: "Mombasa", GHA: "Kumasi", COL: "Medellín", MEX: "Guadalajara", FRA: "Marseille" }; // grande ville qu'on prend pour la capitale
const DOU_RULE = ["mer", "roi", "club"]; // familles dont la consigne peut aussi viser les pays pour qui la réponse est non
const douPool = (kind, d) => COUNTRIES.filter(c => c.cont === kind && c.tier <= d + 1 && !DOU_SKIP.includes(c.id) && c.cap && c.name.length <= 22 && echShape(c.id));
const douAll = kind => intAll(kind, []).filter(q => DOU_SAY[q.t]);
const douSep = (a, b) => DOU_SAME.includes([a, b].sort().join(" "));
const douTouch = (a, b) => { const G = itinGraph(); return INT_NOBORD.includes([a, b].sort().join(" ")) ? null : !!(G[a] && G[a].has(b)); };
const douAdj = id => [...(itinGraph()[id] || [])].filter(x => CBY[x] && CBY[x].cont === CBY[id].cont && douTouch(id, x));
// la consigne : un groupe net de pays de la région, ni minuscule ni majoritaire
function douRule(kind, pool, r) {
  const L = [];
  douAll(kind).forEach(q => { if (q.f === "foot") return; [true, false].forEach(v => { if (!v && !DOU_RULE.includes(q.f)) return; const n = pool.filter(c => q.fn(c) === v).length, m = pool.filter(c => q.fn(c) === !v).length; if (n >= 3 && n <= pool.length * .5 && m >= 7) L.push({ q, v, t: q.si[v ? 1 : 0].replace(/^les /, "") }); }); });
  return L.length ? shuffle(L, r)[0] : null;
}
function douSay(c, kind, d, pool, rule, ok, r) { // affirmations vraies (ok) ou fausses sur un pays : [famille, texte, correction]
  const L = [], G = douAdj(c.id), big = pool.filter(x => x.id !== c.id && x.tier === 1);
  douAll(kind).forEach(q => {
    if (rule && rule.q.t === q.t) return; const v = q.fn(c);
    if (ok ? v === true : v === false && (d === 0 || q.f === "mer" || q.f === "roi" || q.f === "club" || G.some(x => q.fn(CBY[x]) === true))) L.push([q.f, DOU_SAY[q.t], ""]);
  });
  const near = ok ? G : d === 0 ? pool.map(x => x.id).filter(x => x !== c.id && douTouch(c.id, x) === false) : [...new Set(G.flatMap(douAdj))].filter(x => x !== c.id && douTouch(c.id, x) === false);
  if (G.length) shuffle(near, r).slice(0, 2).forEach(x => L.push(["vois", `J’ai une frontière avec ${leN(CBY[x])}.`, `Ses voisins : ${[...itinGraph()[c.id]].filter(y => CBY[y]).map(y => CBY[y].name).sort((a, b) => a.localeCompare(b, "fr")).join(", ")}.`]));
  shuffle(big.filter(x => (ok ? c.area > x.area * 1.4 : x.area > c.area * (d === 0 ? 3 : 1.7))), r).slice(0, 2).forEach(x => L.push(["taille", `Mon pays est plus grand que ${leN(x)}.`, `${fmtNum(Math.round(c.area) * 1000)} km² contre ${fmtNum(Math.round(x.area) * 1000)}.`]));
  return shuffle(L, r);
}
function douOne(kind, d, role, pool, rule, used, r) {
  for (const c of shuffle(pool, r)) {
    if (used.has(c.id)) continue;
    if (rule) { const v = rule.q.fn(c); if (v === null || (v === rule.v) !== (role === "ban")) continue; }
    const yes = douSay(c, kind, d, pool, rule, true, r), s = []; yes.forEach(x => { if (s.length < 2 && !s.some(y => y[0] === x[0])) s.push(x); });
    if (s.length < 2) continue;
    const L = [{ k: "flag", id: c.id }, { k: "map", id: c.id }, { k: "cap", t: c.cap }, { k: "say", t: s[0][1] }, { k: "say", t: s[1][1] }]; let bad = -1;
    if (role === "faux") {
      bad = Math.floor(r() * 5);
      const near = douAdj(c.id).filter(x => pool.some(p => p.id === x)), others = pool.filter(x => x.id !== c.id).map(x => x.id), mix = d && near.length ? near : others;
      if (bad === 0) { const g = d === 2 && DOU_NEARF.map(x => x.split(" ")).find(x => x.includes(c.id)), F = shuffle((g || mix).filter(x => x !== c.id && CBY[x] && !douSep(x, c.id)), r); if (!F.length) continue; L[0] = { k: "flag", id: F[0], fix: `Ce drapeau est celui ${intDe(leN(CBY[F[0]]))}.` }; }
      else if (bad === 1) { const F = shuffle(mix, r)[0]; L[1] = { k: "map", id: F, fix: `Cette silhouette est celle ${intDe(leN(CBY[F]))}.` }; }
      else if (bad === 2) { const F = d && DOU_CITY[c.id] ? DOU_CITY[c.id] : CBY[shuffle(mix, r)[0]].cap; if (F === c.cap || c.capAlt.includes(F)) continue; L[2] = { k: "cap", t: F, fix: `La capitale est ${c.cap}, pas ${F}.` }; }
      else { const keep = s[bad === 3 ? 1 : 0], no = douSay(c, kind, d, pool, rule, false, r).filter(x => x[0] !== keep[0])[0]; if (!no) continue; L[bad] = { k: "say", t: no[1], fix: `« ${no[1].replace(/\.$/, "")} » est faux. ${no[2]}`.trim() }; }
    }
    used.add(c.id); return { id: c.id, L, bad, role, kind, rule: rule && { t: rule.t } };
  }
  return null;
}
function douMake(kind, d, r) {
  for (let t = 0; t < 60; t++) {
    const pool = douPool(kind, d), rule = d ? douRule(kind, pool, r) : null; if (d && !rule) continue;
    const roles = shuffle(d ? ["ok", "ban", "faux", "faux", r() < .5 ? "ban" : r() < .5 ? "ok" : "faux"] : ["ok", "faux", "faux", "faux", r() < .5 ? "ok" : "faux"], r), used = new Set();
    const L = roles.map(x => douOne(kind, d, x, pool, rule, used, r)); if (L.every(Boolean)) return L;
  }
  return null;
}
const DOU_NAME = { flag: "Drapeau", map: "Carte", cap: "Capitale", say: "Affirmation" };

ENG.douane = {
  needsMap: true, stepWord: "Voyageur", nextWord: "Voyageur suivant",
  diffHint: ["Pays connus, erreurs franches", "Une consigne en plus, erreurs proches", "Tous les pays, drapeaux et villes pièges"],
  build(g, m, d) { return [0, 1, 2, 3, 4].map(i => ({ kind: m.key, d, i })); },
  start(g) {
    const q = g.qs[g.qi]; if (!MAP.ready) { g.st = { wait: !MAP.failed }; return; }
    if (!q.L) { const L = douMake(q.kind, q.d, roundRng(g, "dou")); if (L) g.qs.forEach((x, i) => Object.assign(x, L[i])); }
    g.st = { pick: -1, go: true };
  },
  view(g) {
    const q = g.qs[g.qi], st = g.st, rev = g.phase === "reveal";
    if (!MAP.ready || !q.L) return `<div class="mapwrap"><div class="mapfail">${MAP.failed ? `Les passeports n'ont pas pu se charger.<br><br><button class="smallbtn" data-g="doufail">Passer (0 pt)</button>` : "Le bureau ouvre…"}</div></div>`;
    const C = CBY[q.id], cell = (x, i) => {
      const inner = x.k === "flag" ? `<span class="dfl" aria-hidden="true">${flagOf(CBY[x.id])}</span>` : x.k === "map" ? douShape(x.id) : x.k === "cap" ? `<small>Capitale</small><b>${esc(x.t)}</b>` : `<b>${fr(x.t)}</b>`;
      const lab = x.k === "flag" || x.k === "map" ? `${DOU_NAME[x.k]} : ${CBY[x.id].name}` : x.k === "cap" ? `Capitale : ${x.t}` : x.t, cls = `dcell d-${x.k}${rev ? (i === q.bad ? " bad" : "") + (st.said === i && i !== q.bad ? " mine" : "") : st.pick === i ? " pick" : ""}`;
      return rev ? `<div class="${cls}">${inner}${i === q.bad ? `<em>faux</em>` : ""}</div>` : `<button class="${cls}" data-g="doupick" data-v="${i}" aria-pressed="${st.pick === i}" aria-label="${esc(lab)}">${inner}</button>`;
    };
    const rule = q.rule ? `<p class="drule${rev && q.role === "ban" ? " hot" : ""}"><b>Consigne :</b> frontière fermée aux ${esc(q.rule.t)}.</p>` : "";
    return `${rule}<div class="dpass"><div class="dhead"><span class="mono">Passeport</span><h2 class="qtitle">${esc(C.name)}</h2></div><div class="dgrid">${q.L.map(cell).join("")}</div></div>
      ${rev ? "" : `<div class="ibar">${st.pick >= 0 ? `<button class="btn ghost" data-g="doupick" data-v="${st.pick}">Annuler</button><button class="btn dno" data-g="douno">Ce détail est faux</button>` : `${q.rule ? `<button class="btn dban" data-g="douban">Interdit</button>` : ""}<button class="btn" data-g="douok">Laisser passer</button>`}</div>`}`;
  },
  act(g, a, v) {
    if (g.phase !== "q") return; const st = g.st;
    if (a === "doufail") { award(0, { ans: "Voyageur passé." }); return true; }
    if (!st.go) return;
    if (a === "doupick") { st.pick = st.pick === +v ? -1 : +v; g._keepScroll = true; renderGame(); g._keepScroll = false; return true; }
    if (a === "douno" && st.pick >= 0) { douEnd(g, st.pick); return true; }
    if (a === "douban") { douEnd(g, "ban"); return true; }
    if (a === "douok") { douEnd(g, "ok"); return true; }
  },
  timeout(g) { if (g.qs[g.qi].L) douEnd(g, null); else award(0, { ans: "Temps écoulé." }); },
  after(g) { if (g.st && g.st.wait && MAP.ready) { ENG.douane.start(g); renderGame(); } }
};
function douShape(id) { const S = echShape(id), m = Math.max(S.w, S.h) * 1.12; return `<svg viewBox="${-m / 2} ${-m / 2} ${m} ${m}" aria-hidden="true"><path d="${S.d}"/></svg>`; }
function douEnd(g, said) {
  const q = g.qs[g.qi], C = CBY[q.id], n = leN(C), up = n[0].toUpperCase() + n.slice(1), ok = said === (q.role === "faux" ? q.bad : q.role); g.st.said = said;
  const many = /^les /.test(n), why = q.role === "faux" ? q.L[q.bad].fix : q.role === "ban" ? `Papiers vrais, mais la frontière est fermée aux ${q.rule.t} : ${n} en ${many ? "font" : "fait"} partie.` : ok ? "Tout était vrai." : "Tout était vrai : il fallait laisser passer.";
  award(ok ? unitOf(g) : 0, {
    ans: `${said === null ? "Temps écoulé." : ok ? "Bien vu." : "Raté."} ${fr(why)}`,
    fact: `${up} : capitale ${C.cap}, ${intNum(C).pop}, ${intNum(C).area}.`, stamps: [C.id], learn: [{ t: `${flagOf(C)} ${C.name}`, f: `capitale ${C.cap}` }]
  });
}
PILOTES.douanier = "douanier";
