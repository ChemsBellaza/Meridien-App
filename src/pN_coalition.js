/* =================== COALITION (v110) ===================
   Un groupe de pays est nommé : on touche ses membres sur la carte, puis on valide. Toucher colore le pays et n'affiche
   AUCUN nom (remarque du propriétaire sur Itinéraire : les noms rendent le jeu trop facile). Les noms viennent à la correction.
   Groupes stables seulement (pas ceux dont la liste change en ce moment, comme l'OPEP actuelle, la CEDEAO ou l'espace Schengen).
   Les frontières de la carte sont celles d'aujourd'hui, y compris pour les groupes historiques.
   PAS ENCORE au calendrier (voir pN_cap.js). Essai par l'adresse ?essai=coalition : rien ne compte. Placé après pN_itin.js. */
FORMATS.coalition = { name: "Coalition", color: "#8A4FA8", eng: "coal", per: 2, max: 300, man: "kinds", map: true,
  kinds: { orga: { label: "Organisations", color: "#8A4FA8" }, hist: { label: "Histoire", color: "#B0662A" }, geo: { label: "Géographie", color: "#1E8A8A" } },
  sub: "Un groupe de pays est annoncé. Touche tous ses membres sur la carte, puis valide." };
CHRONO.coalition = 90;
ART2.coalition = (r, rot) => bgr("#8A4FA8", "#985EB5", rot) + `
  <path d="M232 132L300 74 372 112 336 182 252 180Z" fill="none" stroke="#FFF6EC" stroke-width="6" stroke-linejoin="round" stroke-dasharray="2 13" stroke-linecap="round"/>
  ${[[232, 132, "#FFD45C"], [300, 74, "#FFF6EC"], [372, 112, "#FFD45C"], [336, 182, "#FFF6EC"], [252, 180, "#FFD45C"]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="17" fill="${p[2]}" stroke="#2A2333" stroke-width="5"/>`).join("")}
  <path d="M286 128l11 12 21-25" fill="none" stroke="#2A2333" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  ${spark(396, 54, 9, "#FFD45C")}${spark(202, 64, 7, "#EAD8F3")}`;

const COAL_BOX = {
  monde: [-170, 180, -56, 72], eu: [-25, 45, 34, 71], nord: [-26, 33, 53, 72], centre: [5, 31, 42, 56], urss: [18, 150, 33, 74],
  atlantique: [-130, 35, 24, 72], am: [-92, -32, -56, 15], golfe: [34, 62, 12, 34], maghreb: [-18, 26, 14, 38], asie: [90, 142, -12, 30],
  indo: [92, 115, 6, 25], mernoire: [18, 52, 34, 56], caspienne: [38, 72, 24, 56], asiec: [45, 90, 32, 56], baltique: [4, 42, 50, 70],
  adria: [8, 25, 38, 48], balkans: [11, 26, 39, 48], danube: [5, 33, 41, 53], rhin: [0, 18, 44, 54], equateur: [-85, 142, -20, 20]
};
// [nom, cadre de la carte, membres, explication, précision affichée pendant le jeu]
const COAL = {
  orga: [[
    ["Le G7", "monde", "CAN DEU FRA GBR ITA JPN USA", "L’Union européenne participe aussi aux réunions, sans être comptée parmi les sept."],
    ["Les membres permanents du Conseil de sécurité de l’ONU", "monde", "CHN FRA GBR RUS USA", "Chacun dispose d’un droit de veto."],
    ["Le Conseil nordique", "nord", "DNK FIN ISL NOR SWE", "Les territoires autonomes des Féroé, du Groenland et d’Åland y participent aussi."],
    ["Les cinq premiers pays des BRICS", "monde", "BRA CHN IND RUS ZAF", "Le Brésil, la Russie, l’Inde et la Chine, rejoints par l’Afrique du Sud.", "Avant l’élargissement de 2024."]
  ], [
    ["Le groupe de Visegrád", "centre", "CZE HUN POL SVK", "Il est né en 1991, avec trois États avant la séparation de la Tchécoslovaquie."],
    ["Le Conseil de coopération du Golfe", "golfe", "ARE BHR KWT OMN QAT SAU", "Il est fondé en 1981."],
    ["L’Union du Maghreb arabe", "maghreb", "DZA LBY MAR MRT TUN", "Elle est créée en 1989."],
    ["Le Mercosur", "am", "ARG BOL BRA PRY URY", "La Bolivie en est devenue membre à part entière en 2024.", "Membres à part entière ; le Venezuela, suspendu, ne compte pas."]
  ], [
    ["La Communauté andine", "am", "BOL COL ECU PER", "Le Venezuela s’en est retiré."],
    ["L’ASEAN", "asie", "BRN IDN KHM LAO MMR MYS PHL SGP THA TLS VNM", "Le Timor oriental est devenu le onzième membre en 2025."],
    ["Les membres européens de l’OTAN hors de l’Union européenne", "eu", "ALB GBR ISL MKD MNE NOR TUR", "La Turquie est comptée ici avec l’Europe."],
    ["Les membres de l’Union européenne hors de l’OTAN", "eu", "AUT CYP IRL MLT", "La Finlande et la Suède ont rejoint l’OTAN en 2023 et 2024."]
  ]],
  hist: [[
    ["Les six pays fondateurs de la CEE en 1957", "eu", "BEL DEU FRA ITA LUX NLD", "Le traité de Rome est signé en mars 1957.", "Compte l’Allemagne d’aujourd’hui, alors l’Allemagne de l’Ouest."],
    ["Les trois signataires du pacte tripartite de 1940", "monde", "DEU ITA JPN", "D’autres États y ont adhéré ensuite."],
    ["Les trois pays issus de l’Indochine française", "indo", "KHM LAO VNM", "L’Indochine française réunissait plusieurs territoires, devenus trois États."]
  ], [
    ["Les États issus de la Yougoslavie", "balkans", "BIH HRV MKD MNE SRB SVN", "Le Kosovo, dont l’indépendance n’est pas reconnue par tous les États, n’est pas compté.", "Les six anciennes républiques."],
    ["Les cinq pays fondateurs de l’OPEP en 1960", "monde", "IRN IRQ KWT SAU VEN", "L’organisation est créée à Bagdad."],
    ["Les pays entrés dans l’Union européenne en 1995", "eu", "AUT FIN SWE", "L’Union passe alors de douze à quinze membres."]
  ], [
    ["Les anciennes républiques soviétiques", "urss", "ARM AZE BLR EST GEO KAZ KGZ LTU LVA MDA RUS TJK TKM UKR UZB", "L’URSS comptait quinze républiques à sa disparition en 1991."],
    ["Les douze pays fondateurs de l’OTAN en 1949", "atlantique", "BEL CAN DNK FRA GBR ISL ITA LUX NLD NOR PRT USA", "Le traité est signé à Washington."],
    ["Les pays entrés dans l’Union européenne en 2004", "eu", "CYP CZE EST HUN LTU LVA MLT POL SVK SVN", "C’est le plus grand élargissement : dix pays le même jour."]
  ]],
  geo: [[
    ["Les pays riverains de la mer Noire", "mernoire", "BGR GEO ROU RUS TUR UKR", "Elle communique avec la Méditerranée par le Bosphore et les Dardanelles."],
    ["Les cinq pays d’Asie centrale en « stan »", "asiec", "KAZ KGZ TJK TKM UZB", "Tous les cinq étaient des républiques soviétiques.", "Les anciennes républiques soviétiques seulement."],
    ["Les pays traversés par la cordillère des Andes", "am", "ARG BOL CHL COL ECU PER VEN", "C’est la plus longue chaîne de montagnes continentale."]
  ], [
    ["Les pays riverains de la mer Caspienne", "caspienne", "AZE IRN KAZ RUS TKM", "C’est la plus grande étendue d’eau fermée du monde."],
    ["Les pays riverains de la mer Baltique", "baltique", "DEU DNK EST FIN LTU LVA POL RUS SWE", "La Russie la borde par Saint-Pétersbourg et par Kaliningrad."],
    ["Les pays riverains de la mer Adriatique", "adria", "ALB BIH HRV ITA MNE SVN", "La Bosnie-Herzégovine n’y a qu’une très courte façade, à Neum.", "Sur la côte du continent ; les îles ne comptent pas."]
  ], [
    ["Les pays que le Danube traverse ou longe", "danube", "AUT BGR DEU HRV HUN MDA ROU SRB SVK UKR", "C’est le fleuve qui traverse ou longe le plus de pays au monde."],
    ["Les pays traversés par l’équateur", "equateur", "BRA COD COG COL ECU GAB IDN KEN SOM UGA", "L’équateur passe aussi par de petits États insulaires.", "Sans les petits États insulaires."],
    ["Les pays que le Rhin traverse ou longe", "rhin", "AUT CHE DEU FRA LIE NLD", "Il prend sa source en Suisse et se jette dans la mer du Nord."]
  ]]
};
const COAL_ZOOM = new Set(["monde", "atlantique", "urss", "equateur", "asie", "am"]); // cartes larges : les petits pays demandent un zoom
const COAL_SMALL_PX = 20; // un très petit pays se touche à côté de son centre
const coalIds = s => s.split(" ").filter(id => CBY[id] && (!MAP.ready || MAP.shapes[id])); // un pays sans tracé sur la carte n'est pas demandé
const coalName = id => `${flagOf(CBY[id])} ${esc(CBY[id].name)}`;

ENG.coal = {
  needsMap: true, board: true, stepWord: "Groupe", nextWord: "Groupe suivant",
  diffHint: ["Groupes connus, nombre indiqué", "Plus pointus, nombre indiqué", "Longues listes, nombre caché"],
  build(g, m, d) {
    const r = roundRng(g, "coal");
    return shuffle(COAL[m.key][d], r).slice(0, 2).map(c => ({ name: c[0], box: c[1], ids: c[2], fact: c[3], hint: c[4] || "", count: d < 2 }));
  },
  start(g) {
    g.mbox = COAL_BOX[g.qs[g.qi].box]; g.view = view0();
    g.st = { sel: [] };
  },
  view(g) {
    const q = g.qs[g.qi], st = g.st, rev = g.phase === "reveal";
    if (!MAP.ready) return `<div class="mapwrap"><div class="mapfail">${MAP.failed ? `La carte n'a pas pu se charger.<br><br><button class="smallbtn" data-g="coalfail">Passer le groupe (0 pt)</button>` : "Chargement de la carte…"}</div></div>`;
    const ids = coalIds(q.ids);
    const fill = id => !rev ? (st.sel.includes(id) ? "cosel" : "") : ids.includes(id) ? (st.sel.includes(id) ? "cook" : "comiss") : st.sel.includes(id) ? "cobad" : "";
    return `<p class="coname">${esc(q.name)}</p>
      ${q.hint || COAL_ZOOM.has(q.box) ? `<p class="note center">${esc(q.hint)}${q.hint && COAL_ZOOM.has(q.box) ? " " : ""}${COAL_ZOOM.has(q.box) ? "Zoome avec + pour viser les petits pays." : ""}</p>` : ""}
      <div class="mapwrap sprint comap">${countriesSVG(COAL_BOX[q.box], "map", g.view, fill, "Carte : " + q.name)}${zoomCtl()}</div>
      ${rev ? `<p class="note center colegend"><span class="cook">✓ trouvé</span><span class="comiss">oublié</span><span class="cobad">✗ en trop</span></p>`
        : `<p class="cocount" id="cocount" role="status">${coalCountText(g)}</p>
      <div class="btnline cobtns"><button class="smallbtn ghost" data-g="coalclear">Tout effacer</button><button class="btn" id="cook" data-g="coalok"${st.sel.length ? "" : " disabled"}>Valider</button></div>`}`;
  },
  onTap(g, p, e) {
    if (g.phase !== "q") return;
    const id = coalHit(e); if (!id) return;
    const i = g.st.sel.indexOf(id);
    if (i >= 0) g.st.sel.splice(i, 1); else g.st.sel.push(id);
    document.querySelectorAll(`#map path[data-id="${id}"]`).forEach(el => el.classList.toggle("cosel", i < 0));
    const c = document.getElementById("cocount"); if (c) c.textContent = coalCountText(g);
    const b = document.getElementById("cook"); if (b) b.disabled = !g.st.sel.length;
  },
  act(g, a) {
    if (g.phase !== "q") return;
    if (a === "coalfail") { award(0, { ans: "Groupe passé." }); return true; }
    if (a === "coalok") { coalEnd(g); return true; }
    if (a === "coalclear") { g.st.sel = []; g._keepScroll = true; renderGame(); g._keepScroll = false; return true; }
  },
  after(g) { const svg = document.getElementById("map"); if (svg) bindMap(svg); }
};
function coalCountText(g) {
  const q = g.qs[g.qi], n = g.st.sel.length, s = `${n} pays touché${n > 1 ? "s" : ""}`;
  return q.count ? `${s} sur ${coalIds(q.ids).length}` : s;
}
// pays visé : un très petit pays tout proche du doigt passe devant la forme touchée (même règle pour tous, membres ou non)
function coalHit(e) {
  const grp = document.getElementById("mapg"); if (!grp) return null;
  const el = document.elementFromPoint(e.clientX, e.clientY), hit = el && el.closest && el.closest("path[data-id]");
  const direct = hit && CBY[hit.dataset.id] ? hit.dataset.id : null;
  const small = id => { const b = MAP.shapes[id] && MAP.shapes[id].mb; return b && (b[2] - b[0]) * (b[3] - b[1]) < 6; };
  // doigt déjà sur un grand pays : un petit voisin ne passe devant que s'il est tout proche ; sur la mer ou un petit pays : rayon large
  const m = grp.getScreenCTM(), pt = grp.ownerSVGElement.createSVGPoint();
  let near = null, best = direct && !small(direct) ? 5 : COAL_SMALL_PX;
  for (const id in MAP.shapes) {
    const s = MAP.shapes[id]; if (!CBY[id] || !s.mb || !small(id)) continue;
    pt.x = (s.mb[0] + s.mb[2]) / 2; pt.y = -(s.mb[1] + s.mb[3]) / 2;
    const sp = pt.matrixTransform(m), dist = Math.hypot(sp.x - e.clientX, sp.y - e.clientY);
    if (dist < best) { best = dist; near = id; }
  }
  return near || direct;
}
// part des points : (membres trouvés − pays en trop) sur le nombre de membres, jamais négative
function coalShare(ids, sel) {
  const hits = sel.filter(id => ids.includes(id)).length;
  return ids.length ? Math.max(0, hits - (sel.length - hits)) / ids.length : 0;
}
function coalEnd(g) {
  const q = g.qs[g.qi], ids = coalIds(q.ids), sel = g.st.sel;
  const ok = ids.filter(id => sel.includes(id)), miss = ids.filter(id => !sel.includes(id)), bad = sel.filter(id => !ids.includes(id));
  const chips = (title, list, cls) => list.length ? `<div class="mono muted">${title}</div><div class="pchips">${list.map(id => `<span class="pchip ${cls}">${coalName(id)}</span>`).join("")}</div>` : "";
  const off = q.ids.split(" ").filter(id => CBY[id] && !MAP.shapes[id]).map(id => CBY[id].name); // membres sans tracé sur la carte
  g.view = view0();
  award(Math.round(unitOf(g) * coalShare(ids, sel)), {
    ans: `${ok.length} membre${ok.length > 1 ? "s" : ""} sur ${ids.length}${bad.length ? `, ${bad.length} pays en trop` : ""}.`,
    extra: chips("Trouvés", ok, "ok") + chips("Oubliés", miss, "miss") + chips("En trop", bad, "miss"),
    fact: off.length ? `${q.fact} Trop petit pour la carte, donc non demandé : ${off.join(", ")}.` : q.fact, stamps: ok,
    learn: miss.length ? [{ t: q.name, f: ids.map(id => CBY[id].name).join(", ") }] : []
  });
}

function coalTry() { // essai avant l'arrivée au calendrier : rien n'est compté (voir finishTry)
  if (!store.profile || !store.profile.pet || game) return;
  startGame(true, "coalition"); game.essai = true; renderGame();
}
if (/[?&]essai=coalition\b/.test(location.search)) window.addEventListener("load", () => setTimeout(() => { history.replaceState(null, "", location.pathname); coalTry(); }, 600));
