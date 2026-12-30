/* =================== BLOCS ET ALLIANCES : TROIS CATÉGORIES DE PLUS (v169) ===================
   Le jeu tournait sur environ 45 pays et trois questions. À partir de TIRAGE_FROM, six catégories dont trois jouées par jour.
   Listes vérifiées le 30 décembre 2026 : Commonwealth (56 États), Ligue arabe (22), G7, BRICS. L'Arabie saoudite n'est JAMAIS posée dans « G7 ou BRICS » :
   invitée, elle n'a pas confirmé son adhésion et les sources se contredisent. */
const COMMON = new Set("BWA CMR GAB GMB GHA KEN SWZ LSO MWI MUS MOZ NAM NGA RWA SYC SLE ZAF TGO UGA TZA ZMB BGD BRN IND MYS MDV PAK SGP LKA ATG BHS BRB BLZ CAN DMA GRD GUY JAM LCA KNA VCT TTO CYP MLT GBR AUS FJI KIR NRU NZL PNG WSM SLB TON TUV VUT".split(" "));
const LIGUE = new Set(/* la Palestine, membre elle aussi, ne fait pas partie des pays du jeu */ "DZA BHR COM DJI EGY IRQ JOR KWT LBN LBY MRT MAR OMN QAT SAU SOM SDN SYR TUN ARE YEM".split(" "));
const G7 = new Set("USA CAN FRA DEU ITA JPN GBR".split(" ")), BRICS = new Set("BRA RUS IND CHN ZAF EGY ETH IRN ARE IDN".split(" "));
Object.assign(FORMATS.blocs.kinds, {
  comm: { label: "Commonwealth ?", color: "#1E8A8A", btn: ["Membre", "Hors du Commonwealth"], from: TIRAGE_FROM },
  arabe: { label: "Ligue arabe ?", color: "#2E8B57", btn: ["Membre", "Hors de la Ligue"], from: TIRAGE_FROM },
  club: { label: "G7 ou BRICS ?", color: "#C25A2E", btn: ["G7", "BRICS", "Aucun des deux"], from: TIRAGE_FROM }
});
// autant de membres que de non-membres, mélangés : répondre toujours la même chose ne rapporte rien
function blocMoitie(oui, non, r) {
  const n = Math.min(oui.length, non.length); return shuffle([...shuffle(oui, r).slice(0, n), ...shuffle(non, r).slice(0, n)], r);
}
Object.assign(RAF_EXTRA, {
  comm: (g, d, r) => { const P = COUNTRIES.filter(c => tierOk(c, d)); return blocMoitie(P.filter(c => COMMON.has(c.id)), P.filter(c => !COMMON.has(c.id)), r).map(c => ({
    text: LeN(c), flag: flagOf(c), ans: COMMON.has(c.id) ? 0 : 1,
    info: { IRL: "Non : l'Irlande l'a quitté en 1949.", ZWE: "Non : le Zimbabwe l'a quitté en 2003.", RWA: "Oui, depuis 2009, sans avoir été une colonie britannique.", MOZ: "Oui, depuis 1995, sans avoir été une colonie britannique.", GAB: "Oui, depuis 2022.", TGO: "Oui, depuis 2022.", USA: "Non : les États-Unis n'en ont jamais fait partie." }[c.id] || (COMMON.has(c.id) ? "Oui, c'est l'un des 56 membres." : "Non, il n'en fait pas partie.") })); },
  arabe: (g, d, r) => { const P = COUNTRIES.filter(c => (LIGUE.has(c.id) || c.cont === "af" || contGroup(c) === "as") && tierOk(c, d)); return blocMoitie(P.filter(c => LIGUE.has(c.id)), P.filter(c => !LIGUE.has(c.id)), r).map(c => ({
    text: LeN(c), flag: flagOf(c), ans: LIGUE.has(c.id) ? 0 : 1,
    info: { IRN: "Non : on y parle surtout le persan.", TUR: "Non : on y parle surtout le turc.", COM: "Oui, depuis 1993.", SYR: "Oui : suspendue en 2011, elle a été réintégrée en 2023.", TCD: "Non, même si l'arabe est l'une de ses langues officielles." }[c.id] || (LIGUE.has(c.id) ? "Oui, c'est l'un des 22 membres." : "Non, il n'en fait pas partie.") })); },
  club: (g, d, r) => { const non = shuffle(COUNTRIES.filter(c => c.id !== "SAU" && !G7.has(c.id) && !BRICS.has(c.id) && c.tier <= 2 && (d > 0 || c.tier === 1)), r).slice(0, 9);
    return shuffle([...COUNTRIES.filter(c => G7.has(c.id) || BRICS.has(c.id)), ...non], r).map(c => ({ text: LeN(c), flag: flagOf(c), ans: G7.has(c.id) ? 0 : BRICS.has(c.id) ? 1 : 2,
      info: G7.has(c.id) ? "Membre du G7, avec six autres pays." : c.id === "IDN" ? "Membre des BRICS depuis 2025." : ["EGY", "ETH", "IRN", "ARE"].includes(c.id) ? "Membre des BRICS depuis 2024." : BRICS.has(c.id) ? "L'un des cinq pays qui ont donné leur nom aux BRICS." : "Ni l'un ni l'autre." })); }
});
