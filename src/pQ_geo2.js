/* =================== GÉOGRAPHIE ET GÉOPOLITIQUE, suite (v108) : Le Quiz éclair et La Frise ===================
   Quiz : 16 questions de plus par difficulté (aussi tirées par le Méga-quiz du dimanche). Frise : 8 événements de plus.
   Comptent à partir du jour de jeu GEO2_FROM. Politique : des faits stables, pas de dirigeants en poste. */
const GEO2_FROM = "2026-12-02";
// [question, bonne réponse, fausse, fausse, fausse, le saviez-vous] ; niveaux Facile, Moyen, Difficile
const QUIZ_GEO2 = {
  geo: [
    [
      ["Quelle est la capitale de l’Italie ?", "Rome", "Milan", "Venise", "Naples", "La tradition la dit fondée en 753 avant notre ère."],
      ["Quelle est la capitale de l’Allemagne ?", "Berlin", "Munich", "Hambourg", "Francfort", "La ville a été coupée en deux pendant la guerre froide."],
      ["Quelle est la capitale du Royaume-Uni ?", "Londres", "Manchester", "Édimbourg", "Dublin", "La Tamise la traverse."],
      ["Quelle est la capitale du Japon ?", "Tokyo", "Kyoto", "Osaka", "Séoul", "La ville s’appelait autrefois Edo."],
      ["Quelle est la capitale de l’Égypte ?", "Le Caire", "Alexandrie", "Louxor", "Rabat", "C’est l’une des plus grandes villes d’Afrique."],
      ["Quel fleuve traverse Paris ?", "La Seine", "La Loire", "Le Rhône", "La Garonne", "Elle se jette dans la Manche."],
      ["Quel pays a pour capitale Athènes ?", "La Grèce", "La Turquie", "Chypre", "La Bulgarie", "Athènes a accueilli les premiers Jeux olympiques modernes."],
      ["Dans quel pays se trouve la grande pyramide de Gizeh ?", "L’Égypte", "Le Mexique", "Le Soudan", "L’Irak", "C’est la seule des Sept Merveilles du monde antique encore debout."],
      ["Quel pays occupe à lui seul presque tout un continent ?", "L’Australie", "Le Brésil", "Le Canada", "L’Inde", "On parle parfois d’île-continent."],
      ["Quelle est la plus grande île de la Méditerranée ?", "La Sicile", "La Sardaigne", "La Corse", "La Crète", "Elle appartient à l’Italie."],
      ["Avec quel pays les États-Unis partagent-ils leur plus longue frontière ?", "Le Canada", "Le Mexique", "La Russie", "Cuba", "C’est la plus longue frontière terrestre entre deux pays."],
      ["Quelle mer borde la ville de Marseille ?", "La Méditerranée", "La mer du Nord", "La Manche", "La mer Noire", "Marseille est depuis l’Antiquité un grand port."],
      ["Dans quel pays se trouve la ville de Rio de Janeiro ?", "Le Brésil", "L’Argentine", "Le Portugal", "La Colombie", "Rio a été la capitale du Brésil avant Brasília."],
      ["Quel continent est presque entièrement recouvert de glace ?", "L’Antarctique", "L’Europe", "L’Asie", "L’Amérique du Nord", "C’est le continent le plus froid."],
      ["Dans quelle chaîne de montagnes se trouve l’Everest ?", "L’Himalaya", "Les Andes", "Les Alpes", "Le Caucase", "L’Everest se dresse à la frontière du Népal et de la Chine."],
      ["Quelle chaîne de montagnes longe l’ouest de l’Amérique du Sud ?", "La cordillère des Andes", "Les Rocheuses", "L’Atlas", "L’Oural", "C’est la plus longue chaîne de montagnes continentale."]
    ],
    [
      ["Quelle est la capitale du Pérou ?", "Lima", "Cuzco", "Quito", "La Paz", "La ville borde l’océan Pacifique."],
      ["Quelle est la capitale de la Thaïlande ?", "Bangkok", "Hanoï", "Phnom Penh", "Vientiane", "Le fleuve Chao Phraya la traverse."],
      ["Quel détroit sépare la France de l’Angleterre à l’endroit le plus resserré ?", "Le pas de Calais", "Le détroit de Gibraltar", "Le Bosphore", "Le détroit de Messine", "Il relie la Manche à la mer du Nord."],
      ["Quel pays a pour capitale Nairobi ?", "Le Kenya", "La Tanzanie", "L’Ouganda", "L’Éthiopie", "Un parc national touche la ville."],
      ["Quel canal relie la Méditerranée à la mer Rouge ?", "Le canal de Suez", "Le canal de Panama", "Le canal de Corinthe", "Le canal de Kiel", "Il a été ouvert en 1869."],
      ["Quelle est la capitale de la Norvège ?", "Oslo", "Bergen", "Stockholm", "Copenhague", "La ville se trouve au fond d’un fjord."],
      ["Quel fleuve traverse Rome ?", "Le Tibre", "Le Pô", "L’Arno", "L’Adige", "La légende y fait dériver Romulus et Rémus."],
      ["Quel pays est surnommé le « pays aux mille lacs » ?", "La Finlande", "La Suisse", "L’Irlande", "La Hongrie", "Il en compte en réalité bien davantage."],
      ["Dans quel pays se trouve le Machu Picchu ?", "Le Pérou", "La Bolivie", "L’Équateur", "Le Mexique", "C’est une cité inca."],
      ["Quel est le plus haut sommet d’Amérique du Sud ?", "L’Aconcagua", "Le Chimborazo", "Le Cotopaxi", "Le Kilimandjaro", "Il se trouve en Argentine."],
      ["Quelle est la plus grande étendue d’eau fermée du monde ?", "La mer Caspienne", "Le lac Supérieur", "Le lac Victoria", "La mer Morte", "On l’appelle mer, mais c’est un lac."],
      ["Quelle est la capitale de l’Argentine ?", "Buenos Aires", "Córdoba", "Montevideo", "Santiago", "La ville borde le Río de la Plata."],
      ["Quel pays est formé de plus de 13 000 îles ?", "L’Indonésie", "Les Philippines", "Le Japon", "La Grèce", "C’est le plus grand archipel du monde."],
      ["Quelle rivière traverse Prague ?", "La Vltava", "Le Danube", "L’Elbe", "La Vistule", "En allemand, on l’appelle la Moldau."],
      ["Quelle est la ville la plus peuplée des États-Unis ?", "New York", "Los Angeles", "Chicago", "Washington", "Washington est pourtant la capitale."],
      ["Quel désert couvre une grande partie du Botswana ?", "Le Kalahari", "Le Namib", "Le Sahara", "Le Gobi", "Le delta de l’Okavango s’y perd dans les sables."]
    ],
    [
      ["Quelle est la capitale de la Mongolie ?", "Oulan-Bator", "Astana", "Bichkek", "Tachkent", "En hiver, il y fait très froid."],
      ["Quelle est la capitale du Bhoutan ?", "Thimphou", "Katmandou", "Dacca", "Naypyidaw", "Le pays se trouve dans l’Himalaya."],
      ["Quel détroit sépare la Malaisie de l’île de Sumatra ?", "Le détroit de Malacca", "Le détroit de la Sonde", "Le détroit de Torres", "Le détroit d’Ormuz", "C’est l’une des routes maritimes les plus fréquentées."],
      ["Dans quelle fosse se trouve le point le plus profond des océans ?", "La fosse des Mariannes", "La fosse de Porto Rico", "La fosse du Japon", "La fosse de Java", "Elle se trouve dans l’océan Pacifique."],
      ["Quelle est la capitale du Burkina Faso ?", "Ouagadougou", "Bamako", "Niamey", "Lomé", "Bobo-Dioulasso est la deuxième ville du pays."],
      ["Quel fleuve traverse Bagdad ?", "Le Tigre", "L’Euphrate", "Le Jourdain", "L’Oronte", "Avec l’Euphrate, il encadre la Mésopotamie."],
      ["Quelle ville est la capitale de la Birmanie ?", "Naypyidaw", "Rangoun", "Mandalay", "Vientiane", "Elle a remplacé Rangoun au milieu des années 2000."],
      ["Quel est le principal grand fleuve du sud-est de l’Australie ?", "Le Murray", "Le Yukon", "Le Waikato", "Le Sepik", "Avec la Darling, il forme un vaste bassin."],
      ["Quelle est la capitale de la Géorgie, dans le Caucase ?", "Tbilissi", "Erevan", "Bakou", "Batoumi", "La ville est réputée pour ses bains chauds."],
      ["Quelle est la capitale de l’Uruguay ?", "Montevideo", "Asunción", "Buenos Aires", "Sucre", "La ville accueille le siège du Mercosur."],
      ["Quel détroit sépare la Sicile du reste de l’Italie ?", "Le détroit de Messine", "Le détroit de Bonifacio", "Le détroit d’Otrante", "Le détroit de Gibraltar", "La légende y plaçait Charybde et Scylla."],
      ["Dans quel pays se trouve le salar d’Uyuni ?", "La Bolivie", "Le Chili", "Le Pérou", "L’Argentine", "C’est le plus vaste désert de sel du monde."],
      ["Quel est le plus grand pays sans accès à l’océan ?", "Le Kazakhstan", "La Mongolie", "Le Tchad", "La Bolivie", "Il borde la mer Caspienne, qui est fermée."],
      ["Quelle est la capitale de Madagascar ?", "Antananarivo", "Toamasina", "Port-Louis", "Moroni", "On l’appelle souvent Tana."],
      ["Sur quel fleuve se trouvent les chutes Victoria ?", "Le Zambèze", "Le Congo", "Le Niger", "Le Limpopo", "Le fleuve marque là la frontière entre la Zambie et le Zimbabwe."],
      ["Quelle est la capitale du Suriname ?", "Paramaribo", "Georgetown", "Cayenne", "Caracas", "Son centre historique est inscrit au patrimoine mondial."]
    ]
  ],
  geopo: [
    [
      ["Quelle est la monnaie du Royaume-Uni ?", "La livre sterling", "L’euro", "Le dollar", "Le franc", "C’est l’une des plus anciennes monnaies encore utilisées."],
      ["Quelle monnaie utilisent la plupart des pays de l’Union européenne ?", "L’euro", "La livre", "La couronne", "Le franc", "Les pièces et billets sont arrivés en 2002."],
      ["Comment s’appelle la résidence officielle du président des États-Unis ?", "La Maison-Blanche", "Le Capitole", "Le Pentagone", "Camp David", "Elle se trouve à Washington."],
      ["Dans quel palais travaille le président de la République française ?", "L’Élysée", "Matignon", "Le Louvre", "Le Luxembourg", "Matignon est la résidence du Premier ministre."],
      ["Quelle organisation a été créée en 1945 pour maintenir la paix dans le monde ?", "L’ONU", "L’OTAN", "L’Union européenne", "L’OPEP", "Son siège est à New York."],
      ["De quelle couleur est le fond du drapeau européen ?", "Bleu", "Blanc", "Vert", "Rouge", "Les étoiles y sont dorées."],
      ["Combien d’étoiles compte le drapeau européen ?", "12", "27", "15", "10", "Leur nombre ne dépend pas du nombre d’États membres."],
      ["Combien d’étoiles compte le drapeau des États-Unis ?", "50", "13", "48", "52", "Chaque étoile représente un État."],
      ["Quelle assemblée française est élue directement par les citoyens et vote les lois avec le Sénat ?", "L’Assemblée nationale", "Le Conseil d’État", "Le Conseil constitutionnel", "La Cour des comptes", "Ses membres sont les députés."],
      ["Combien d’années dure un mandat de président de la République en France ?", "5", "7", "4", "6", "Il durait sept ans avant la réforme de 2000."],
      ["Qui dirige l’État du Vatican ?", "Le pape", "Un roi", "Un président élu", "Un Premier ministre italien", "Le pape est élu par les cardinaux."],
      ["Lequel de ces pays est une monarchie ?", "L’Espagne", "L’Italie", "L’Allemagne", "Le Portugal", "L’Espagne est une monarchie parlementaire."],
      ["Quelle est la capitale de la Russie ?", "Moscou", "Saint-Pétersbourg", "Kiev", "Minsk", "Saint-Pétersbourg a longtemps été la capitale."],
      ["Quelle est la monnaie des États-Unis ?", "Le dollar", "Le peso", "La livre", "L’euro", "D’autres pays utilisent aussi une monnaie appelée dollar."],
      ["Quel mur, ouvert en 1989, séparait une grande ville d’Europe en deux ?", "Le mur de Berlin", "Le mur d’Hadrien", "Le mur de l’Atlantique", "Le mur des Fédérés", "Il avait été dressé en 1961."],
      ["Quel âge faut-il avoir au moins pour voter à une élection en France ?", "18 ans", "16 ans", "21 ans", "25 ans", "La majorité est passée de 21 à 18 ans en 1974."]
    ],
    [
      ["Dans quelle ville siège la Cour internationale de justice ?", "La Haye", "Genève", "New York", "Bruxelles", "C’est l’organe judiciaire principal de l’ONU."],
      ["Dans quelle ville se trouve le siège de l’UNESCO ?", "Paris", "Genève", "Rome", "Vienne", "L’UNESCO s’occupe d’éducation, de science et de culture."],
      ["Quelle ville accueille le siège de la Banque centrale européenne ?", "Francfort", "Bruxelles", "Luxembourg", "Strasbourg", "La BCE gère la monnaie de la zone euro."],
      ["Comment s’appelle la seconde chambre du Parlement français, à côté de l’Assemblée nationale ?", "Le Sénat", "Le Congrès", "Le Conseil d’État", "La Chambre des pairs", "Les sénateurs sont élus au suffrage indirect."],
      ["Quel pays a adopté l’euro le 1er janvier 2023 ?", "La Croatie", "La Pologne", "La Hongrie", "La Suède", "Il est aussi entré dans l’espace Schengen le même jour."],
      ["Comment s’appelle la chambre basse du Parlement russe ?", "La Douma", "La Diète", "La Rada", "La Knesset", "La Rada est le parlement de l’Ukraine."],
      ["Quel espace permet de circuler sans contrôle aux frontières entre de nombreux pays d’Europe ?", "L’espace Schengen", "La zone euro", "L’AELE", "Le Benelux", "Tous ses membres ne font pas partie de l’Union européenne."],
      ["Dans quelle ville siège le Conseil de l’Europe ?", "Strasbourg", "Bruxelles", "La Haye", "Vienne", "Ce n’est pas une institution de l’Union européenne."],
      ["Quel pays est devenu en 2024 le 32e membre de l’OTAN ?", "La Suède", "La Finlande", "L’Ukraine", "L’Autriche", "La Finlande l’avait rejointe l’année précédente."],
      ["Dans quelle ville se trouve le siège d’Interpol ?", "Lyon", "La Haye", "Vienne", "Londres", "Europol, lui, a son siège à La Haye."],
      ["Dans quelle ville siège le gouvernement de l’Afrique du Sud ?", "Pretoria", "Le Cap", "Johannesburg", "Durban", "Le pays répartit ses institutions entre plusieurs villes."],
      ["Comment appelle-t-on le pouvoir de bloquer une résolution au Conseil de sécurité de l’ONU ?", "Le droit de veto", "La motion de censure", "Le droit de grâce", "La dissolution", "Seuls les cinq membres permanents l’ont."],
      ["Quel traité signé en 1957 a créé la Communauté économique européenne ?", "Le traité de Rome", "Le traité de Paris", "Le traité de Maastricht", "Le traité de Lisbonne", "Six pays l’ont signé."],
      ["Quel pays est une fédération divisée en cantons ?", "La Suisse", "L’Autriche", "La Belgique", "L’Allemagne", "Elle compte 26 cantons."],
      ["Après le vote des citoyens, qui élit officiellement le président des États-Unis ?", "Le collège électoral", "Le Sénat", "La Cour suprême", "La Chambre des représentants", "Les membres de ce collège s’appellent les grands électeurs."],
      ["Quelle agence de l’ONU s’occupe de l’enfance ?", "L’UNICEF", "L’UNESCO", "L’OMS", "La FAO", "Elle a été créée en 1946."]
    ],
    [
      ["Quel traité, signé en 1968, vise à empêcher la diffusion des armes nucléaires ?", "Le traité de non-prolifération", "Le traité de l’Antarctique", "Le traité de Rome", "Le traité d’Ottawa", "On le désigne souvent par le sigle TNP."],
      ["Dans quelle ville siège l’Organisation mondiale du commerce ?", "Genève", "Washington", "Bruxelles", "Vienne", "L’OMC est née en 1995."],
      ["Quelle conférence de 1955 réunit des pays d’Asie et d’Afrique ?", "La conférence de Bandung", "La conférence de Yalta", "La conférence de Berlin", "La conférence de Potsdam", "Elle se tient en Indonésie."],
      ["Quels accords de 1916 prévoient le partage du Proche-Orient entre Français et Britanniques ?", "Les accords Sykes-Picot", "Les accords d’Oslo", "Les accords de Camp David", "Les accords de Munich", "Ils restent secrets au moment de leur signature."],
      ["Quelle alliance militaire du bloc de l’Est est dissoute en 1991 ?", "Le pacte de Varsovie", "L’OTAN", "Le pacte de Bagdad", "Le COMECON", "Elle avait été créée en 1955."],
      ["En 1966, quel pays quitte le commandement militaire intégré de l’OTAN ?", "La France", "La Grèce", "Le Royaume-Uni", "La Norvège", "Il le réintègre en 2009."],
      ["Dans quelle ville se trouve le secrétariat de l’ASEAN ?", "Jakarta", "Bangkok", "Singapour", "Manille", "L’ASEAN réunit des pays d’Asie du Sud-Est."],
      ["Combien de membres non permanents compte le Conseil de sécurité de l’ONU ?", "10", "5", "15", "6", "Ils sont élus pour deux ans."],
      ["Comment s’appelle le Parlement du Japon ?", "La Diète", "La Douma", "Le Majlis", "Le Yuan", "Il compte deux chambres."],
      ["Comment s’appelle le Parlement d’Israël ?", "La Knesset", "Le Sanhédrin", "Le Majlis", "La Diète", "Il compte 120 membres."],
      ["Quel plan américain aide à reconstruire l’Europe après 1945 ?", "Le plan Marshall", "Le plan Schuman", "Le plan Dawes", "Le plan Beveridge", "Il porte le nom du secrétaire d’État de l’époque."],
      ["Quelle doctrine de 1823 s’oppose aux interventions européennes en Amérique ?", "La doctrine Monroe", "La doctrine Truman", "La doctrine Brejnev", "La doctrine Hallstein", "Elle porte le nom d’un président des États-Unis."],
      ["Quel petit État a deux coprinces, dont le président français ?", "L’Andorre", "Monaco", "Le Liechtenstein", "Saint-Marin", "L’autre coprince est l’évêque d’Urgell."],
      ["Dans quelle ville siège la Cour africaine des droits de l’homme et des peuples ?", "Arusha", "Addis-Abeba", "Nairobi", "Banjul", "La ville se trouve en Tanzanie."],
      ["Quel pays devient indépendant en 2011 en se séparant du Soudan ?", "Le Soudan du Sud", "L’Érythrée", "Le Tchad", "Le Somaliland", "Sa capitale est Djouba."],
      ["Comment s’appelle le Parlement de l’Islande, l’un des plus anciens du monde ?", "L’Althing", "Le Storting", "Le Folketing", "Le Riksdag", "On fait remonter son origine à l’an 930."]
    ]
  ]
};
const quizRow = a => [a[0], [a[1], a[2], a[3], a[4]], a[5]];
const quizPool = (key, d, k) => (k >= GEO2_FROM && QUIZ_GEO2[key] ? DATA.quiz[key][d].concat(QUIZ_GEO2[key][d].map(quizRow)) : DATA.quiz[key][d]);

// La Frise : [événement, année, le saviez-vous]
const FRISE_GEO2 = {
  geo: [
    [["Inauguration de la pyramide du Louvre", 1989, "L’architecte Ieoh Ming Pei l’a dessinée."], ["Premier vol commercial du Concorde", 1976, "L’avion volait plus vite que le son."], ["Premier vol de l’Airbus A380", 2005, "Il décolle de Toulouse."], ["Grand incendie de Notre-Dame de Paris", 2019, "La flèche de la cathédrale s’effondre."], ["Un volcan d’Islande, l’Eyjafjöll, paralyse le trafic aérien", 2010, "Son nuage de cendres gagne une grande partie de l’Europe."], ["Construction de l’Atomium pour l’Exposition universelle de Bruxelles", 1958, "Il représente un cristal de fer agrandi."], ["Inauguration du Christ Rédempteur à Rio de Janeiro", 1931, "La statue domine la ville depuis le Corcovado."]],
    [["Inauguration du canal de Kiel", 1895, "Il relie la mer du Nord à la mer Baltique."], ["Inauguration du haut barrage d’Assouan", 1971, "Il retient les eaux du Nil."], ["Premier tour du monde en ballon sans escale", 1999, "Bertrand Piccard et Brian Jones le réussissent."], ["La montagne Pelée détruit la ville de Saint-Pierre", 1902, "La catastrophe frappe la Martinique."], ["Grand tremblement de terre de San Francisco", 1906, "Les incendies qui suivent ravagent la ville."], ["Ouverture du pont-tunnel de l’Øresund", 2000, "Il relie le Danemark à la Suède."], ["Ouverture du canal de Corinthe", 1893, "Il coupe l’isthme qui relie le Péloponnèse au reste de la Grèce."], ["Reinhold Messner achève les quatorze sommets de plus de 8 000 mètres", 1986, "Il est le premier à les avoir tous gravis."]],
    [["Marco Polo part de Venise pour la Chine", 1271, "Son récit fera rêver les voyageurs pendant des siècles."], ["Willem Barents découvre le Spitzberg", 1596, "La mer de Barents porte son nom."], ["Pierre le Grand fonde Saint-Pétersbourg", 1703, "La ville devient ensuite la capitale de la Russie."], ["Mungo Park atteint le fleuve Niger", 1796, "L’explorateur écossais constate qu’il coule vers l’est."], ["Alexander von Humboldt part explorer l’Amérique", 1799, "Un courant marin du Pacifique porte son nom."], ["Stanley retrouve Livingstone en Afrique", 1871, "La rencontre a lieu près du lac Tanganyika."], ["Amundsen achève la traversée du passage du Nord-Ouest", 1906, "Il navigue au nord du Canada."], ["Première traversée terrestre de l’Antarctique", 1958, "L’expédition est dirigée par Vivian Fuchs."]]
  ],
  geopo: [
    [["Adoption de l’accord de Paris sur le climat", 2015, "Il vise à limiter le réchauffement."], ["Élection de Nicolas Sarkozy à la présidence", 2007, "Il l’emporte face à Ségolène Royal."], ["Première élection de François Hollande à la présidence", 2012, "Il l’emporte face à Nicolas Sarkozy."], ["Élection du pape François", 2013, "C’est le premier pape venu d’Amérique."], ["Angela Merkel devient chancelière d’Allemagne", 2005, "C’est la première femme à occuper ce poste."], ["Mort de la reine Élisabeth II", 2022, "Son fils Charles III lui succède."], ["La majorité passe à 18 ans en France", 1974, "Elle était auparavant fixée à 21 ans."], ["Couronnement d’Élisabeth II", 1953, "La cérémonie est retransmise à la télévision."]],
    [["Fondation de l’OPEP", 1960, "Elle naît à Bagdad."], ["Les troupes du pacte de Varsovie envahissent la Tchécoslovaquie", 1968, "L’intervention met fin au printemps de Prague."], ["Visite du président Nixon en Chine", 1972, "Elle marque un rapprochement entre les deux pays."], ["Accords de Camp David entre l’Égypte et Israël", 1978, "Un traité de paix suit l’année suivante."], ["Libération de Nelson Mandela", 1990, "Il a passé vingt-sept ans en prison."], ["Naissance de l’Organisation mondiale du commerce", 1995, "Elle prend la suite d’un accord de 1947, le GATT."], ["Indépendance du Ghana", 1957, "Kwame Nkrumah en est la grande figure."], ["Entrée de la Chine à l’Organisation mondiale du commerce", 2001, "Elle devient membre en décembre."]],
    [["Traité de Nankin, qui cède Hong Kong aux Britanniques", 1842, "Il met fin à la première guerre de l’opium."], ["Traité de Brest-Litovsk", 1918, "La Russie des bolcheviks sort de la guerre."], ["Traité de Lausanne sur la Turquie", 1923, "Il fixe l’essentiel de ses frontières."], ["Accords de Munich", 1938, "La France et le Royaume-Uni cèdent aux exigences de Hitler."], ["Pacte germano-soviétique", 1939, "Il est signé à Moscou."], ["Accords de Genève sur l’Indochine", 1954, "Le Viêt Nam est partagé en deux."], ["Accords d’Évian sur l’Algérie", 1962, "Un cessez-le-feu suit leur signature."], ["Signature de l’Acte unique européen", 1986, "Il prépare le grand marché européen."]]
  ]
};
