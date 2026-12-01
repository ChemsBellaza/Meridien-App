/* =================== LA CARTE, géographie et géopolitique (v105) ===================
   16 lieux de plus par difficulté pour ces deux thèmes (8 → 24). Comptent à partir du jour de jeu CARTE_FROM
   (même raison que CONTENT_FROM, pQ_bank3.js : le tirage dépend de la taille de la réserve).
   Format : [lieu, indice, latitude, longitude, région de la carte, le saviez-vous]. Positions recoupées avec Wikipédia (voir CHANGELOG).
   Politique : des faits stables ; pour un territoire disputé, on dit qui l'administre et qui le revendique, sans prendre parti. */
const CARTE_FROM = "2026-12-01"; // demande du propriétaire (1er déc.) : sans attendre
const CARTE_MORE = {
  geo: [
    [
      ["Londres", "Capitale du Royaume-Uni", 51.51, -0.13, "europe", "La Tamise traverse la ville."],
      ["Rome", "Capitale de l’Italie", 41.89, 12.49, "europe", "La tradition la dit bâtie sur sept collines."],
      ["Tokyo", "Capitale du Japon", 35.69, 139.69, "asia", "Son agglomération compte parmi les plus peuplées du monde."],
      ["Istanbul", "La ville à cheval sur deux continents", 41.01, 28.96, "europe", "Le Bosphore sépare sa partie européenne de sa partie asiatique."],
      ["Athènes", "Capitale de la Grèce", 37.98, 23.73, "europe", "L’Acropole domine la ville."],
      ["Sydney", "La ville de l’opéra aux voiles blanches", -33.87, 151.21, "oceania", "Ce n’est pas la capitale de l’Australie : c’est Canberra."],
      ["Le mont Fuji", "Le sommet emblématique du Japon", 35.36, 138.73, "asia", "C’est un volcan, haut de 3 776 mètres."],
      ["La ville du Cap", "Au pied de la montagne de la Table", -33.92, 18.42, "africa", "Le Parlement d’Afrique du Sud y siège."],
      ["Buenos Aires", "Capitale de l’Argentine", -34.6, -58.38, "americas", "La ville borde le Río de la Plata."],
      ["Le Vésuve", "Le volcan qui a enseveli Pompéi", 40.82, 14.43, "europe", "Il domine la baie de Naples."],
      ["Dakar", "Capitale du Sénégal", 14.69, -17.45, "africa", "La ville occupe la presqu’île du Cap-Vert, tout à l’ouest de l’Afrique continentale."],
      ["Los Angeles", "La ville d’Hollywood", 34.05, -118.24, "americas", "C’est la deuxième ville la plus peuplée des États-Unis."],
      ["Lisbonne", "Capitale du Portugal", 38.71, -9.14, "europe", "La ville borde l’estuaire du Tage."],
      ["La Havane", "Capitale de Cuba", 23.13, -82.38, "americas", "Sa vieille ville est inscrite au patrimoine mondial."],
      ["Dubaï", "La ville de la plus haute tour du monde", 25.2, 55.27, "africa", "La tour Burj Khalifa dépasse 800 mètres."],
      ["Marseille", "Le grand port français de la Méditerranée", 43.3, 5.37, "france", "Des Grecs venus de Phocée l’ont fondée vers 600 avant notre ère."]
    ],
    [
      ["Les chutes Victoria", "Sur le fleuve Zambèze", -17.92, 25.86, "africa", "Elles se trouvent à la frontière entre la Zambie et le Zimbabwe."],
      ["Les chutes d’Iguazú", "De grandes cascades en Amérique du Sud", -25.69, -54.44, "americas", "Elles se trouvent à la frontière entre l’Argentine et le Brésil."],
      ["Le Machu Picchu", "Une cité inca perchée", -13.16, -72.55, "americas", "Il est inscrit au patrimoine mondial."],
      ["Le Bosphore", "Le détroit d’Istanbul", 41.12, 29.07, "europe", "Il relie la mer Noire à la mer de Marmara."],
      ["L’Etna", "Un grand volcan actif d’Europe", 37.75, 14.99, "europe", "Il se dresse sur l’est de la Sicile."],
      ["La baie d’Along", "Des milliers de rochers dans la mer", 20.9, 107.1, "asia", "Elle se trouve au nord du Viêt Nam."],
      ["Pétra", "La cité taillée dans la roche rose", 30.33, 35.44, "africa", "Les Nabatéens en avaient fait leur capitale, dans l’actuelle Jordanie."],
      ["La mer Morte", "Un lac très salé", 31.5, 35.5, "africa", "Ses rives sont les terres émergées les plus basses du globe."],
      ["Zanzibar", "L’île aux épices", -6.16, 39.2, "africa", "L’archipel appartient à la Tanzanie."],
      ["Katmandou", "Capitale du Népal", 27.71, 85.32, "asia", "La ville est installée dans une vallée de l’Himalaya."],
      ["Quito", "Capitale de l’Équateur", -0.22, -78.51, "americas", "Elle est située à plus de 2 800 mètres d’altitude."],
      ["La dune du Pilat", "Une montagne de sable au bord de l’Atlantique", 44.59, -1.21, "france", "C’est la plus haute dune d’Europe."],
      ["Les gorges du Verdon", "Un grand canyon français", 43.75, 6.37, "france", "L’eau du Verdon est connue pour sa couleur turquoise."],
      ["L’île de Pâques", "L’île des statues géantes", -27.12, -109.35, "americas", "Ses statues s’appellent les moaï."],
      ["Le Cervin", "Une montagne en forme de pyramide", 45.98, 7.66, "europe", "Il se dresse à la frontière entre la Suisse et l’Italie."],
      ["Vancouver", "Grand port de l’ouest du Canada", 49.26, -123.11, "americas", "La ville a accueilli les Jeux olympiques d’hiver de 2010."]
    ],
    [
      ["L’Aconcagua", "Le toit des Amériques", -32.65, -70.01, "americas", "En Argentine, il approche les 7 000 mètres."],
      ["Le salar d’Uyuni", "Un immense désert de sel", -20.13, -67.49, "americas", "En Bolivie, c’est le plus vaste désert de sel du monde."],
      ["Tombouctou", "La cité aux portes du Sahara", 16.77, -3.01, "africa", "Au Mali, elle fut un grand centre de savoir."],
      ["Le lac Tchad", "Un lac qui a beaucoup rétréci", 13.0, 14.0, "africa", "Le Tchad, le Niger, le Nigeria et le Cameroun se le partagent."],
      ["Le lac Assal", "Le point le plus bas d’Afrique", 11.66, 42.41, "africa", "Il se trouve à Djibouti, bien au-dessous du niveau de la mer."],
      ["Samarcande", "Une étape de la route de la soie", 39.65, 66.96, "asia", "En Ouzbékistan, la ville est célèbre pour la place du Registan."],
      ["Lhassa", "La ville du palais du Potala", 29.65, 91.13, "asia", "Elle est située à plus de 3 600 mètres d’altitude."],
      ["Thimphou", "Capitale du Bhoutan", 27.47, 89.64, "asia", "La ville est installée dans une vallée de l’Himalaya."],
      ["Le Chimborazo", "Un volcan d’Équateur", -1.47, -78.82, "americas", "Son sommet est le point le plus éloigné du centre de la Terre."],
      ["Le détroit de Magellan", "Un passage tout au sud de l’Amérique", -53.47, -70.8, "americas", "Il sépare le continent de la Terre de Feu."],
      ["Windhoek", "Capitale de la Namibie", -22.57, 17.08, "africa", "La ville est située sur les hauts plateaux du centre du pays."],
      ["Le puy de Sancy", "Le toit du Massif central", 45.53, 2.81, "france", "La Dordogne prend sa source sur ses pentes."],
      ["Le lac Issyk-Koul", "Un grand lac de montagne d’Asie centrale", 42.42, 77.27, "asia", "Au Kirghizistan, il ne gèle pas en hiver."],
      ["Paramaribo", "Capitale du Suriname", 5.85, -55.2, "americas", "Son centre historique est inscrit au patrimoine mondial."],
      ["Le Salto Ángel", "La plus haute chute d’eau du monde", 5.97, -62.54, "americas", "un’un kilomètre."],
      ["Port Moresby", "Capitale de la Papouasie-Nouvelle-Guinée", -9.48, 147.18, "oceania", "La ville borde le golfe de Papouasie."]
    ]
  ],
  geopo: [
    [
      ["Le palais de l’Élysée", "La résidence du président français", 48.87, 2.32, "france", "Il se trouve à Paris, près des Champs-Élysées."],
      ["Le Capitole de Washington", "Le siège du Congrès américain", 38.89, -77.01, "americas", "La Chambre des représentants et le Sénat y siègent."],
      ["Le Vatican", "L’État du pape", 41.9, 12.45, "europe", "C’est le plus petit État du monde."],
      ["Jérusalem", "Ville sainte pour trois religions", 31.78, 35.22, "africa", "Juifs, chrétiens et musulmans y ont des lieux saints."],
      ["Ottawa", "Capitale du Canada", 45.42, -75.7, "americas", "Le Parlement canadien y siège."],
      ["Brasília", "Capitale du Brésil", -15.79, -47.88, "americas", "La ville a été inaugurée en 1960."],
      ["Canberra", "Capitale de l’Australie", -35.28, 149.13, "oceania", "Elle a été créée pour départager Sydney et Melbourne."],
      ["Séoul", "Capitale de la Corée du Sud", 37.57, 126.98, "asia", "Le fleuve Han traverse la ville."],
      ["Hong Kong", "Rétrocédé à la Chine en 1997", 22.3, 114.17, "asia", "C’est une région administrative spéciale de la Chine."],
      ["Pyongyang", "Capitale de la Corée du Nord", 39.02, 125.75, "asia", "Le fleuve Taedong traverse la ville."],
      ["Kiev", "Capitale de l’Ukraine", 50.45, 30.52, "europe", "Le Dniepr traverse la ville."],
      ["Ankara", "Capitale de la Turquie", 39.93, 32.86, "europe", "Atatürk en a fait la capitale en 1923."],
      ["Téhéran", "Capitale de l’Iran", 35.69, 51.39, "africa", "La ville s’étend au pied des monts Elbourz."],
      ["Monaco", "Une principauté sur la Méditerranée", 43.73, 7.42, "europe", "C’est le deuxième plus petit État du monde."],
      ["Singapour", "Une cité-État d’Asie", 1.29, 103.85, "asia", "Le pays est devenu indépendant en 1965."],
      ["Mexico", "Capitale du Mexique", 19.43, -99.13, "americas", "Elle est bâtie sur l’ancienne cité aztèque de Tenochtitlan."]
    ],
    [
      ["Francfort", "Le siège de la Banque centrale européenne", 50.11, 8.68, "europe", "La BCE fixe la politique monétaire de la zone euro."],
      ["Luxembourg-ville", "Le siège de la Cour de justice de l’Union européenne", 49.61, 6.13, "europe", "C’est la capitale du grand-duché."],
      ["Vienne", "Le siège de l’OPEP et de l’agence atomique de l’ONU", 48.21, 16.37, "europe", "L’agence atomique s’appelle l’AIEA."],
      ["Addis-Abeba", "Le siège de l’Union africaine", 9.03, 38.74, "africa", "C’est la capitale de l’Éthiopie."],
      ["Nairobi", "Le siège du programme de l’ONU pour l’environnement", -1.29, 36.82, "africa", "C’est la capitale du Kenya."],
      ["Lyon", "Le siège d’Interpol", 45.76, 4.84, "france", "Interpol aide les polices de différents pays à coopérer."],
      ["Davos", "La station du Forum économique mondial", 46.8, 9.83, "europe", "Elle se trouve dans les Alpes suisses."],
      ["Lausanne", "Le siège du Comité international olympique", 46.52, 6.63, "europe", "La ville abrite aussi le Musée olympique."],
      ["Guantánamo", "Une base américaine à Cuba", 19.9, -75.15, "americas", "Les États-Unis y ont ouvert un centre de détention en 2002."],
      ["Hiroshima", "La première ville frappée par une bombe atomique", 34.39, 132.46, "asia", "La bombe est larguée le 6 août 1945."],
      ["Yalta", "La conférence de février 1945", 44.5, 34.17, "europe", "Roosevelt, Churchill et Staline s’y réunissent en Crimée."],
      ["Les îles Malouines", "L’enjeu d’une guerre en 1982", -51.73, -59.22, "americas", "Administrées par le Royaume-Uni, elles sont revendiquées par l’Argentine."],
      ["Montevideo", "Le siège du Mercosur", -34.9, -56.19, "americas", "C’est la capitale de l’Uruguay."],
      ["Jakarta", "Le siège de l’association des nations d’Asie du Sud-Est", -6.18, 106.83, "asia", "Cette association s’appelle l’ASEAN."],
      ["Djeddah", "Le siège de l’Organisation de la coopération islamique", 21.49, 39.19, "africa", "C’est un grand port d’Arabie saoudite sur la mer Rouge."],
      ["Montréal", "Le siège de l’organisation de l’aviation civile", 45.51, -73.57, "americas", "Cette agence de l’ONU s’appelle l’OACI."]
    ],
    [
      ["Les îles Spratleys", "Un archipel disputé en mer de Chine méridionale", 10.35, 114.77, "asia", "Plusieurs États riverains les revendiquent en tout ou en partie."],
      ["Les îles Senkaku", "Des îlots inhabités en mer de Chine orientale", 25.75, 123.47, "asia", "Administrées par le Japon, elles sont revendiquées par la Chine et Taïwan."],
      ["L’île d’Itouroup", "La plus grande des Kouriles du Sud", 45.22, 147.88, "asia", "Administrée par la Russie, elle est revendiquée par le Japon."],
      ["Ceuta", "Une ville espagnole en Afrique, près de Gibraltar", 35.89, -5.31, "europe", "Le Maroc la revendique."],
      ["Melilla", "Une ville espagnole sur la côte marocaine", 35.29, -2.94, "europe", "Avec Ceuta, elle forme une frontière terrestre entre l’Union européenne et l’Afrique."],
      ["Le Cabinda", "Une exclave de l’Angola", -5.55, 12.19, "africa", "Un territoire de la République démocratique du Congo la sépare du reste du pays."],
      ["Le Nakhitchevan", "Une exclave de l’Azerbaïdjan", 39.33, 45.5, "asia", "L’Arménie la sépare du reste du pays."],
      ["Soukhoumi", "La principale ville de l’Abkhazie", 43.0, 41.02, "europe", "L’Abkhazie s’est séparée de la Géorgie, avec l’appui de la Russie."],
      ["Le détroit des Dardanelles", "Un passage entre la mer Égée et la mer de Marmara", 40.2, 26.4, "europe", "Une grande bataille s’y est jouée en 1915."],
      ["La passe de Khyber", "Un col entre l’Afghanistan et le Pakistan", 34.09, 71.15, "asia", "Depuis l’Antiquité, armées et marchands l’empruntent."],
      ["Le glacier de Siachen", "Un front militaire en très haute montagne", 35.42, 77.1, "asia", "L’Inde et le Pakistan s’y font face depuis 1984."],
      ["Diego Garcia", "Une base militaire au milieu de l’océan Indien", -7.31, 72.42, "asia", "L’île abrite une importante base utilisée par les États-Unis et le Royaume-Uni."],
      ["Panmunjeom", "Le lieu des rencontres entre les deux Corées", 37.96, 126.68, "asia", "Le village se trouve dans la zone démilitarisée."],
      ["Le triangle de Halaïb", "Un territoire disputé au bord de la mer Rouge", 22.47, 35.52, "africa", "Administré par l’Égypte, il est revendiqué par le Soudan."],
      ["L’Oecusse", "Une exclave du Timor oriental", -9.2, 124.38, "asia", "La partie indonésienne de l’île de Timor la sépare du reste du pays."],
      ["Saint-Pierre-et-Miquelon", "Un territoire français près du Canada", 46.9, -56.3, "americas", "Cet archipel se trouve au sud de Terre-Neuve."]
    ]
  ]
};
const cartePool = (key, d, k) => (k >= CARTE_FROM && CARTE_MORE[key] ? DATA.carte[key][d].concat(CARTE_MORE[key][d]) : DATA.carte[key][d]);
