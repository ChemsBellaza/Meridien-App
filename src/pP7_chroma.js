/* ============ COULEURS CHROMATIQUES (palettes validées par le propriétaire, 27 déc. 2026) ============
   Une seconde identité par Veilleur, tirée d'un phénomène réel. Les 504 dessins : public/chroma/<image>.webp, mêmes noms et mêmes tailles que public/veilleurs/
   (peints par scripts/veilleurs/28-chroma.py), donc même cadrage ILLUS. Ils ne sont pas mis en cache d'avance (sw.js) : ils se chargent quand on les voit.
   Une image introuvable laisse la place au dessin aux couleurs normales (pP6_illustres.js).
   CHROMA[espèce] = [nom, fait réel, corrections]    corrections : [[mots, remplacement], …] pour les textes qui nomment une couleur du dessin normal.
   Placé après pP6_illustres.js. Uniquement des données et des fonctions déclarées. */
const CHROMA = {
  renard: ["Aurore boréale", "En Finlande, l'aurore boréale s'appelle « revontulet » : les feux du renard.", [["rougeoie", "luit"]]],
  loutre: ["Rivière aux cinq couleurs", "En Colombie, la rivière Caño Cristales devient magenta quand sa plante d'eau est en saison."],
  koala: ["Mimosa d'or", "Le mimosa doré est la fleur emblème de l'Australie. Le vert et l'or sont les couleurs du pays."],
  lapin: ["Cuivre et vert-de-gris", "La statue de la Liberté est en cuivre. Brune à l'origine, elle a verdi à l'air libre."],
  ours: ["Pierre réparée à l'or", "Au Japon, le kintsugi répare une céramique cassée avec de la laque et de l'or."],
  tortue: ["Soleil de minuit", "Au-delà du cercle polaire, il y a des nuits d'été où le soleil ne se couche pas."],
  aigle: ["Atlas des frontières", "Sur une carte, une courbe de niveau relie des points de même altitude."],
  panda: ["Jade et thé", "Confucius comparait les qualités du sage à celles du jade.", [["bandeau rouge", "bandeau doré"]]],
  tigre: ["Lune d'éclipse", "Pendant une éclipse totale, la Lune devient souvent rouge sombre."],
  lion: ["Rubis offert", "Le rubis et le saphir sont le même minéral. Un peu de chrome donne le rouge."],
  fennec: ["Nuit des caravanes", "Beaucoup d'étoiles portent un nom venu de l'arabe : Aldébaran, Altaïr, Véga.", [["foulard corail", "foulard safran"], ["écharpe rouge", "écharpe safran"]]],
  tortueninja: ["Laque d'or et clair de lune", "Au Japon, la technique du maki-e sème de la poudre d'or sur la laque encore humide."],
  paon: ["Couronne solaire", "On ne voit la couronne du Soleil à l'œil nu que pendant une éclipse totale."],
  aigleair: ["Vent de mousson", "La mousson est un vent qui change de sens avec les saisons."],
  chouette: ["Dernière étoile de l'aube", "La dernière « étoile » à s'effacer à l'aube est souvent une planète : Vénus."],
  faon: ["Braises et renouveau", "Certaines plantes ont besoin du passage du feu pour que leurs graines germent."],
  dragonperle: ["Perle rose des Caraïbes", "Dans les Caraïbes, un grand coquillage, la conque, produit de rares perles roses."],
  colibri: ["Nectar d'améthyste", "Les reflets d'un colibri viennent de la structure de ses plumes, qui joue avec la lumière."],
  singe: ["Lapis et or", "Les points dorés du lapis-lazuli ne sont pas de l'or, mais un minéral : la pyrite."],
  luciole: ["Fantôme bleu", "Dans des forêts d'Amérique du Nord, une luciole appelée « blue ghost » brille d'une lueur bleutée."],
  elephant: ["Terre rouge de Tsavo", "Au Kenya, les éléphants de Tsavo se couvrent de poussière rouge."],
  baleine: ["Plancton lumineux", "La nuit, certains planctons font briller la mer dès qu'on la remue."],
  araignee: ["Soie d'or", "À Madagascar, une cape a été tissée avec la soie dorée de plus d'un million d'araignées."],
  cigale: ["Cigale de dix-sept ans", "Aux États-Unis, des cigales passent dix-sept ans sous terre, puis sortent toutes ensemble."]
};
const chOn = pet => pet.shiny === "shiny" && pet.species in CHROMA;
// un texte du familier, avec les couleurs qu'il porte
const chDit = (pet, txt) => (chOn(pet) && CHROMA[pet.species][2] || []).reduce((t, [a, b]) => t.split(a).join(b), txt);
const chFiche = pet => chOn(pet) ? `<div class="chro"><b>✦ ${fr(CHROMA[pet.species][0])}</b><p>${fr(CHROMA[pet.species][1])}</p></div>` : "";
