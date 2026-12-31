/* FICHIER FABRIQUÉ par scripts/contenu.py à partir de contenu/lot5-*.txt : ne pas le modifier à la main.
   Lot 5 des contenus (v181) : La Carte, Top 10, Voisins, Connexions, Le Fleuve. Rien n'existe avant LOT5_FROM (défini dans pJ_tirage.js). */
["hist", "sport", "cine"].forEach(t => { CARTE_MORE[t] = CARTE_MORE[t] || [[], [], []]; });
CARTE_MORE.hist[0].push(...lotNeuf(LOT5_FROM, [
  ["Stonehenge","Le grand cercle de pierres du sud de l’Angleterre",51.18,-1.83,"europe","Ses plus grosses pierres pèsent autour de 25 tonnes."],
  ["Carcassonne","La cité fortifiée du Languedoc",43.21,2.36,"france","Viollet-le-Duc l’a restaurée au XIXe siècle."],
  ["La Bastille","La prison prise le 14 juillet 1789",48.85,2.37,"france","Elle ne gardait plus que sept prisonniers ce jour-là."],
  ["Le Taj Mahal","Le mausolée de marbre blanc d’un empereur moghol",27.18,78.04,"asia","Chah Jahan l’a fait bâtir pour son épouse Mumtaz Mahal."],
  ["Auschwitz","Le plus grand camp de concentration et d’extermination nazi",50.04,19.18,"europe","Le camp a été libéré le 27 janvier 1945 par l’Armée rouge."],
  ["Pearl Harbor","La base américaine attaquée le 7 décembre 1941",21.37,-157.95,"world","L’attaque japonaise fit entrer les États-Unis dans la guerre."],
  ["Le mont Rushmore","Les visages de quatre présidents américains dans la roche",43.88,-103.46,"americas","On y voit Washington, Jefferson, Theodore Roosevelt et Lincoln."],
  ["Le World Trade Center","Les tours jumelles détruites le 11 septembre 2001",40.71,-74.01,"americas","Deux grands bassins marquent aujourd’hui leur emplacement."],
  ["Abou Simbel","Les temples de Ramsès II au bord du lac Nasser",22.34,31.63,"africa","On les a démontés et remontés plus haut pour les sauver des eaux."],
  ["Tchernobyl","La centrale nucléaire qui explosa en 1986",51.39,30.1,"europe","La ville voisine de Pripiat est restée abandonnée."],
  ["Le château de Chambord","Le grand château voulu par François Ier",47.62,1.52,"france","Son escalier à double hélice permet de monter sans se croiser."],
  ["La Cité interdite","Le palais des empereurs de Chine",39.91,116.39,"asia","Vingt-quatre empereurs y ont vécu."]
]));
CARTE_MORE.hist[1].push(...lotNeuf(LOT5_FROM, [
  ["Delphes","L’oracle le plus célèbre de la Grèce antique",38.48,22.5,"europe","Les Grecs y plaçaient le nombril du monde."],
  ["Chichén Itzá","La pyramide maya du Yucatán",20.68,-88.57,"americas","Aux équinoxes, l’ombre dessine un serpent sur l’escalier."],
  ["Teotihuacan","La cité des pyramides du Soleil et de la Lune",19.69,-98.84,"americas","La ville était déjà en ruine quand les Aztèques l’ont découverte."],
  ["Domrémy-la-Pucelle","Le village natal de Jeanne d’Arc",48.44,5.68,"france","Sa maison natale se visite encore."],
  ["Guernica","La ville basque bombardée en 1937",43.32,-2.68,"europe","Picasso en a tiré l’un de ses tableaux les plus célèbres."],
  ["Sarajevo","L’attentat qui déclencha la Première Guerre mondiale",43.85,18.36,"europe","L’archiduc François-Ferdinand y fut tué le 28 juin 1914."],
  ["Dunkerque","L’évacuation des soldats alliés en mai et juin 1940",51.04,2.38,"france","Plus de 330 000 hommes ont pu rejoindre l’Angleterre."],
  ["Ajaccio","La ville natale de Napoléon",41.93,8.74,"france","Sa maison natale est aujourd’hui un musée."],
  ["Sainte-Hélène","L’île du dernier exil de Napoléon",-15.95,-5.7,"world","Il y meurt le 5 mai 1821."],
  ["L’île de Gorée","Un lieu de mémoire de la traite des esclaves",14.67,-17.4,"africa","Elle se trouve en face de Dakar."],
  ["Persépolis","La capitale de cérémonie de l’Empire perse",29.93,52.89,"asia","Alexandre le Grand la fit incendier en 330 av. J.-C."],
  ["Nagasaki","La seconde ville frappée par une bombe atomique",32.77,129.86,"asia","La bombe est tombée le 9 août 1945."]
]));
CARTE_MORE.hist[2].push(...lotNeuf(LOT5_FROM, [
  ["Azincourt","La défaite de la chevalerie française en 1415",50.46,2.13,"france","Les archers anglais y ont joué un rôle décisif."],
  ["Poltava","La victoire de Pierre le Grand sur les Suédois",49.57,34.57,"europe","La bataille eut lieu en 1709."],
  ["Palmyre","La cité de la reine Zénobie, dans le désert syrien",34.55,38.27,"africa","Plusieurs de ses temples ont été détruits en 2015."],
  ["Le Grand Zimbabwe","La cité de pierre qui a donné son nom à un pays",-20.27,30.93,"africa","Ses murs ont été montés sans mortier."],
  ["Lalibela","Les églises taillées dans la roche en Éthiopie",12.03,39.04,"africa","Onze églises y ont été creusées d’un seul bloc."],
  ["Karakorum","L’ancienne capitale de l’Empire mongol",47.2,102.82,"asia","Le voyageur Guillaume de Rubrouck la visita en 1254."],
  ["Cnossos","Le palais du légendaire roi Minos",35.3,25.16,"europe","La légende y place le labyrinthe du Minotaure."],
  ["El-Alamein","La victoire de Montgomery sur Rommel en 1942",30.83,28.95,"africa","Elle a mis fin à l’avancée allemande vers le canal de Suez."],
  ["Xi’an","L’armée de terre cuite du premier empereur",34.25,108.95,"asia","Des paysans ont découvert les statues en 1974."],
  ["Borobudur","Le plus grand temple bouddhiste du monde",-7.61,110.2,"asia","Il se dresse sur l’île de Java."],
  ["Tikal","La grande cité maya du Guatemala",17.22,-89.62,"americas","Ses temples dépassent la cime des arbres de la jungle."],
  ["Cluny","L’abbaye qui rayonna sur l’Europe médiévale",46.43,4.66,"france","Son église resta longtemps la plus grande de la chrétienté."]
]));
CARTE_MORE.sport[0].push(...lotNeuf(LOT5_FROM, [
  ["L’Alpe d’Huez","La montée aux 21 virages du Tour de France",45.08,6.06,"france","Chaque virage porte le nom d’un vainqueur de l’étape."],
  ["San Siro","Le stade de l’Inter et de l’AC Milan",45.48,9.12,"europe","Son autre nom est Giuseppe-Meazza."],
  ["Le stade Santiago-Bernabéu","Le stade du Real Madrid",40.45,-3.69,"europe","Il porte le nom d’un ancien président du club."],
  ["Le stade Vélodrome","Le stade de l’Olympique de Marseille",43.27,5.4,"france","On y a longtemps couru à vélo, d’où son nom."],
  ["Le Madison Square Garden","La salle de New York où l’on joue au basket et où l’on boxe",40.75,-73.99,"americas","Ali et Frazier s’y sont affrontés en 1971."],
  ["Twickenham","Le temple du rugby anglais",51.46,-0.34,"europe","On y cultivait autrefois des choux."],
  ["L’Allianz Arena","Le stade du Bayern Munich",48.22,11.62,"europe","Sa façade change de couleur."],
  ["Clairefontaine","Le centre d’entraînement des Bleus",48.61,1.91,"france","Kylian Mbappé et Thierry Henry y ont été formés."],
  ["Les Sables-d’Olonne","Le départ et l’arrivée du Vendée Globe",46.51,-1.78,"france","Les marins y partent seuls faire le tour du monde."],
  ["Les Champs-Élysées","L’arrivée habituelle du Tour de France",48.87,2.31,"france","Le Tour y arrive depuis 1975, sauf en 2024, à Nice."],
  ["Albertville","Les Jeux d’hiver de 1992",45.68,6.39,"france","Philippe Decouflé a mis en scène la cérémonie d’ouverture."],
  ["Anfield","Le stade du Liverpool FC",53.43,-2.96,"europe","Ses supporters y chantent You’ll Never Walk Alone."]
]));
CARTE_MORE.sport[1].push(...lotNeuf(LOT5_FROM, [
  ["Monza","Le Grand Prix d’Italie de Formule 1",45.62,9.29,"europe","On surnomme ce circuit le temple de la vitesse."],
  ["Spa-Francorchamps","Le Grand Prix de Belgique de Formule 1",50.44,5.97,"europe","Le Raidillon de l’Eau Rouge est son passage le plus célèbre."],
  ["Le Nürburgring","Le circuit allemand surnommé l’Enfer vert",50.33,6.94,"europe","Niki Lauda y a eu un terrible accident en 1976."],
  ["Lake Placid","Les Jeux d’hiver de 1932 et de 1980",44.28,-73.98,"americas","En 1980, les hockeyeurs américains y ont battu l’URSS."],
  ["Le col du Tourmalet","Le géant pyrénéen du Tour de France",42.91,0.14,"france","Le Tour l’a franchi pour la première fois en 1910."],
  ["Roubaix","L’arrivée de l’Enfer du Nord",50.68,3.21,"france","Le vainqueur reçoit un pavé en trophée."],
  ["Croke Park","Le stade des sports gaéliques, à Dublin",53.36,-6.25,"europe","On y joue au hurling et au football gaélique."],
  ["L’Ellis Park","Le stade où l’Afrique du Sud devint championne du monde en 1995",-26.2,28.06,"africa","Nelson Mandela y remit la coupe avec le maillot des Springboks."],
  ["Calgary","Les Jeux d’hiver de 1988",51.05,-114.06,"americas","L’équipe jamaïcaine de bobsleigh y a fait ses débuts."],
  ["L’Eden Park","Le stade des All Blacks à Auckland",-36.88,174.75,"world","Il a accueilli la première finale de Coupe du monde de rugby, en 1987."],
  ["La Bombonera","Le stade de Boca Juniors",-34.64,-58.36,"americas","Son nom veut dire « la bonbonnière »."],
  ["Le Celtic Park","Le stade du Celtic, à Glasgow",55.85,-4.21,"europe","Le Celtic a gagné la Coupe d’Europe des clubs en 1967."]
]));
CARTE_MORE.sport[2].push(...lotNeuf(LOT5_FROM, [
  ["Holmenkollen","Le tremplin de saut à ski d’Oslo",59.96,10.67,"europe","On y organise des concours depuis 1892."],
  ["Pebble Beach","Le parcours de golf au bord du Pacifique",36.56,-121.94,"americas","L’US Open de golf y a été joué plusieurs fois."],
  ["Iten","Le village d’entraînement des coureurs kényans",0.67,35.51,"africa","Il est situé à environ 2 400 m d’altitude."],
  ["Teahupoo","La vague de Tahiti des Jeux de 2024",-17.85,-149.27,"world","L’épreuve de surf s’est tenue à plus de 15 000 km de Paris."],
  ["Zandvoort","Le Grand Prix des Pays-Bas de Formule 1",52.39,4.54,"europe","Le circuit est tracé dans les dunes."],
  ["Churchill Downs","L’hippodrome du Kentucky Derby",38.2,-85.77,"americas","La course y a lieu depuis 1875."],
  ["Le stade Azteca","Le stade de deux finales de Coupe du monde, en 1970 et 1986",19.3,-99.15,"americas","Maradona y a marqué son but « de la main de Dieu »."],
  ["Le Ryōgoku Kokugikan","La grande salle de sumo de Tokyo",35.7,139.79,"asia","Elle peut accueillir plus de 10 000 personnes."],
  ["Nazaré","Les vagues géantes du Portugal",39.61,-9.07,"europe","Un canyon sous-marin y fait grossir la houle."],
  ["Daytona","Les 500 miles les plus célèbres de la NASCAR",29.19,-81.07,"americas","Le circuit a ouvert en 1959."],
  ["Cowes","Le berceau de la Coupe de l’America, sur l’île de Wight",50.76,-1.3,"europe","La première course a fait le tour de l’île en 1851."],
  ["Lillehammer","Les Jeux d’hiver de 1994",61.13,10.49,"europe","Pour la première fois, ils n’avaient pas lieu la même année que ceux d’été."]
]));
CARTE_MORE.cine[0].push(...lotNeuf(LOT5_FROM, [
  ["Bergues","Le village de Bienvenue chez les Ch’tis",50.97,2.43,"france","On peut y visiter le beffroi que l’on voit dans le film."],
  ["Saint-Tropez","La ville du gendarme joué par Louis de Funès",43.27,6.64,"france","L’ancienne gendarmerie est devenue un musée."],
  ["Montmartre","Le quartier d’Amélie Poulain",48.89,2.34,"france","Le Café des Deux Moulins existe vraiment."],
  ["Philadelphie","La ville de Rocky",39.95,-75.16,"americas","Les marches qu’il grimpe mènent au musée d’Art."],
  ["Alcatraz","L’île prison de San Francisco",37.83,-122.42,"americas","Clint Eastwood tente de s’en évader dans un film de 1979."],
  ["La gare de King’s Cross","Le quai du Poudlard Express",51.53,-0.12,"europe","Un chariot à moitié entré dans un mur y attend les visiteurs."],
  ["Las Vegas","La ville de Casino et d’Ocean’s Eleven",36.17,-115.15,"americas","Les scènes de Very Bad Trip s’y déroulent aussi."],
  ["La Ciotat","L’arrivée d’un train filmée par les frères Lumière",43.17,5.61,"france","L’Eden, l’un des plus vieux cinémas du monde, s’y trouve."],
  ["L’Empire State Building","Le gratte-ciel escaladé par King Kong",40.75,-73.99,"americas","Le bâtiment n’avait que deux ans à la sortie du film."],
  ["Rochefort","La ville des Demoiselles de Jacques Demy",45.94,-0.97,"france","Le film est sorti en 1967."],
  ["Annecy","Le festival du film d’animation",45.92,6.13,"france","Le festival existe depuis 1960."],
  ["Deauville","Le festival du cinéma américain",49.36,0.07,"france","Les cabines des Planches portent des noms de stars."]
]));
CARTE_MORE.cine[1].push(...lotNeuf(LOT5_FROM, [
  ["Casablanca","La ville du Rick’s Café, avec Humphrey Bogart",33.58,-7.61,"africa","Le film a été tourné en studio, en Californie."],
  ["Cherbourg","La ville des Parapluies de Jacques Demy",49.64,-1.62,"france","Tous les dialogues du film sont chantés."],
  ["Salzbourg","La ville de La Mélodie du bonheur",47.8,13.05,"europe","C’est aussi la ville natale de Mozart."],
  ["L’Institut Lumière","Le lieu du premier film des frères Lumière",45.75,4.87,"france","La sortie de leur usine y a été filmée en 1895, à Lyon."],
  ["Bruges","La ville où se cachent deux tueurs dans un film de 2008",51.2,3.22,"europe","Colin Farrell et Brendan Gleeson y jouent les tueurs."],
  ["La fontaine de Trevi","Le bain d’Anita Ekberg dans La dolce vita",41.9,12.48,"europe","Le film de Fellini a reçu la Palme d’or en 1960."],
  ["Roswell","La ville américaine des soucoupes volantes",33.39,-104.52,"americas","Un ballon militaire serait à l’origine de la légende, en 1947."],
  ["La Devils Tower","Le rocher de Rencontres du troisième type",44.59,-104.71,"americas","Ce fut le premier monument national des États-Unis, en 1906."],
  ["Étretat","Les falaises de l’Aiguille creuse d’Arsène Lupin",49.71,0.21,"france","La série Lupin y a tourné des scènes."],
  ["Martha’s Vineyard","L’île où furent tournées Les Dents de la mer",41.4,-70.62,"americas","Le requin mécanique y tombait souvent en panne."],
  ["Locarno","Le festival qui remet un Léopard d’or",46.17,8.8,"europe","On y projette des films en plein air sur la Piazza Grande."],
  ["Karlovy Vary","Le grand festival de cinéma tchèque",50.23,12.87,"europe","La ville est aussi une célèbre station thermale."]
]));
CARTE_MORE.cine[2].push(...lotNeuf(LOT5_FROM, [
  ["Le désert de Tabernas","Le décor espagnol des westerns de Sergio Leone",37.0,-2.45,"europe","On y visite encore des villages de western."],
  ["Le Timberline Lodge","La façade de l’hôtel de Shining",45.33,-121.71,"americas","L’hôtel est sur les pentes du mont Hood, en Oregon."],
  ["Ko Phi Phi","Les îles de La Plage, avec Leonardo DiCaprio",7.73,98.77,"asia","La baie de Maya a dû fermer pour laisser la nature se refaire."],
  ["Kauai","L’île verte de Jurassic Park",22.07,-159.5,"world","Un ouragan a frappé l’île pendant le tournage."],
  ["Savannah","Le banc de Forrest Gump",32.08,-81.09,"americas","Le banc du film est aujourd’hui dans un musée de la ville."],
  ["Matera","La ville troglodyte de La Passion du Christ",40.67,16.6,"europe","James Bond y roule aussi dans Mourir peut attendre."],
  ["Le Preikestolen","La falaise norvégienne de Mission impossible : Fallout",58.99,6.19,"europe","Elle domine un fjord, à 604 mètres de haut."],
  ["Park City","La ville du festival de Sundance pendant plus de quarante ans",40.66,-111.5,"americas","Robert Redford a fait connaître ce festival de films indépendants."],
  ["L’escalier du Potemkine","La scène du landau filmée par Eisenstein",46.49,30.74,"europe","Cet escalier d’Odessa compte 192 marches."],
  ["Busan","Le grand festival de cinéma de Corée du Sud",35.1,129.03,"asia","Un film de zombies raconte un train qui roule vers cette ville."],
  ["Ouagadougou","Le grand festival du cinéma africain",12.37,-1.52,"africa","Le Fespaco remet l’Étalon de Yennenga."],
  ["Fårö","L’île suédoise d’Ingmar Bergman",57.93,19.15,"europe","Il y a vécu et il y est enterré."]
]));
TOPS[0].push(...lotNeuf(LOT5_FROM, [
  {"t":"Les 6 pièces du jeu d’échecs","items":["Roi","Dame|Reine","Tour","Fou","Cavalier|Cheval","Pion"],"f":"La dame est la pièce la plus puissante."},
  {"t":"Les 5 doigts de la main","items":["Pouce","Index","Majeur","Annulaire","Auriculaire|Petit doigt"],"f":"L’annulaire doit son nom à l’anneau que l’on y porte."},
  {"t":"Les 6 suspects du Cluedo","items":["Mademoiselle Rose|Rose","Colonel Moutarde|Moutarde","Madame Pervenche|Pervenche","Docteur Olive|Olive|Révérend Olive","Professeur Violet|Violet","Madame Leblanc|Leblanc|Blanche"],"f":"Le jeu a été inventé par un Anglais, Anthony Pratt, pendant la guerre."},
  {"t":"Les 6 amis de la série Friends","items":["Rachel","Monica","Phoebe","Joey","Chandler","Ross"],"f":"La série a duré dix saisons, de 1994 à 2004."},
  {"t":"Les 5 membres de la famille Simpson","items":["Homer","Marge","Bart","Lisa","Maggie"],"f":"Leur créateur leur a donné les prénoms de sa propre famille, sauf Bart."},
  {"t":"Les 6 équipes du Tournoi des Six Nations","items":["@FRA","Angleterre","Écosse","Pays de Galles","@IRL","@ITA"],"f":"L’Italie a rejoint le tournoi en 2000."},
  {"t":"Les 5 départements français d’outre-mer","items":["Guadeloupe","Martinique","Guyane|Guyane française","La Réunion","Mayotte"],"f":"Mayotte est devenue un département en 2011."},
  {"t":"Les 13 régions de France métropolitaine","items":["Auvergne-Rhône-Alpes","Bourgogne-Franche-Comté","Bretagne","Centre-Val de Loire|Centre","Corse","Grand Est","Hauts-de-France","Île-de-France","Normandie","Nouvelle-Aquitaine","Occitanie","Pays de la Loire","Provence-Alpes-Côte d’Azur|PACA"],"f":"Il y en avait 22 avant la réforme de 2016."},
  {"t":"Les 6 couleurs primaires et secondaires du peintre","items":["Rouge","Jaune","Bleu","Orange","Vert","Violet"],"f":"Chaque couleur secondaire mélange deux primaires."},
  {"t":"Les 5 planètes visibles à l’œil nu depuis la Terre","items":["Mercure","Vénus","Mars","Jupiter","Saturne"],"f":"Vénus est la plus brillante : on l’appelle l’étoile du berger."},
  {"t":"Les 5 pays africains au bord de la Méditerranée","items":["@MAR","@DZA","@TUN","@LBY","@EGY"],"f":"La Libye a la plus longue côte des cinq."},
  {"t":"Les 5 grands groupes classiques de vertébrés","items":["Mammifères","Oiseaux","Reptiles","Amphibiens|Batraciens","Poissons"],"f":"Les scientifiques d’aujourd’hui les classent autrement."}
]));
TOPS[1].push(...lotNeuf(LOT5_FROM, [
  {"t":"Les 9 rennes du père Noël","items":["Tornade","Danseuse|Danseur","Furie","Fringant","Comète","Cupidon","Éclair","Tonnerre","Rudolph|Rodolphe"],"f":"Rudolph et son nez rouge ne sont apparus qu’en 1939."},
  {"t":"Les 5 arrondissements de New York","items":["Manhattan","Brooklyn","Queens","Bronx|Le Bronx","Staten Island"],"f":"Brooklyn est le plus peuplé des cinq."},
  {"t":"Les 6 pays au bord de la mer Noire","items":["@TUR","@BGR","@ROU","@UKR","@RUS","@GEO"],"f":"La mer Noire communique avec la Méditerranée par le Bosphore."},
  {"t":"Les 7 pays au bord de la mer du Nord","items":["@GBR","@FRA","@BEL","@NLD","@DEU","@DNK","@NOR"],"f":"Autrefois, une plaine appelée Doggerland reliait l’Angleterre au continent."},
  {"t":"Les 6 républiques de l’ancienne Yougoslavie","items":["@SVN","@HRV","@BIH","@SRB","@MNE","@MKD"],"f":"La Slovénie et la Croatie ont proclamé leur indépendance en 1991."},
  {"t":"Les 7 unités de base du système international","items":["Mètre","Kilogramme|Kilo","Seconde","Ampère","Kelvin","Mole","Candela"],"f":"Le kilogramme a été redéfini en 2019."},
  {"t":"Les 8 départements d’Île-de-France","items":["Paris","Seine-et-Marne","Yvelines","Essonne","Hauts-de-Seine","Seine-Saint-Denis","Val-de-Marne","Val-d’Oise"],"f":"La Seine-et-Marne occupe près de la moitié de la région."},
  {"t":"Les 6 acteurs de la série officielle des James Bond (jusqu’en 2021)","items":["Sean Connery|Connery","George Lazenby|Lazenby","Roger Moore|Moore","Timothy Dalton|Dalton","Pierce Brosnan|Brosnan","Daniel Craig|Craig"],"f":"George Lazenby n’a joué le rôle qu’une seule fois."},
  {"t":"Les 5 premiers pays des BRICS","items":["@BRA","@RUS","@IND","@CHN","@ZAF"],"f":"L’Afrique du Sud a rejoint les quatre autres en 2011."},
  {"t":"Les 5 anciennes colonies portugaises d’Afrique","items":["@AGO","@MOZ","@CPV","@GNB","@STP"],"f":"Elles sont devenues indépendantes entre 1973 et 1975."},
  {"t":"Les 8 pays des Alpes","items":["@FRA","@MCO","@ITA","@CHE","@LIE","@AUT","@DEU","@SVN"],"f":"Tous ont signé la Convention alpine, qui protège ces montagnes."},
  {"t":"Les 5 piliers de l’islam","items":["Profession de foi|Chahada|Foi","Prière|Salat","Aumône|Zakat","Jeûne|Ramadan","Pèlerinage|Hajj|Pèlerinage à La Mecque"],"f":"Le pèlerinage à La Mecque se fait si on en a les moyens."}
]));
TOPS[2].push(...lotNeuf(LOT5_FROM, [
  {"t":"Les 10 pays de l’ASEAN en 2024","items":["@BRN","@KHM","@IDN","@LAO","@MYS","@MMR","@PHL","@SGP","@THA","@VNM"],"f":"Cette association d’Asie du Sud-Est est née à Bangkok en 1967."},
  {"t":"Les 6 épouses d’Henri VIII","items":["Catherine d’Aragon","Anne Boleyn|Boleyn","Jeanne Seymour|Jane Seymour|Seymour","Anne de Clèves","Catherine Howard|Howard","Catherine Parr|Parr"],"f":"Il en a fait exécuter deux : Anne Boleyn et Catherine Howard."},
  {"t":"Les 7 Émirats arabes unis","items":["Abou Dabi","Dubaï","Charjah|Sharjah","Ajman","Oumm al Qaïwaïn|Umm al Quwain","Ras el Khaïmah|Ras al Khaimah","Fujaïrah|Fujairah|Foujeyra"],"f":"Six se sont unis en 1971, le septième en 1972."},
  {"t":"Les 6 États d’Australie","items":["Nouvelle-Galles du Sud","Victoria","Queensland","Tasmanie","Australie-Méridionale|Australie du Sud","Australie-Occidentale|Australie de l’Ouest"],"f":"Canberra n’est dans aucun de ces États : elle a son propre territoire."},
  {"t":"Les 10 provinces du Canada","items":["Ontario","Québec","Colombie-Britannique","Alberta","Manitoba","Saskatchewan","Nouvelle-Écosse","Nouveau-Brunswick","Terre-Neuve-et-Labrador|Terre-Neuve","Île-du-Prince-Édouard"],"f":"Le pays compte aussi trois territoires, dans le Nord."},
  {"t":"Les 6 quarks","items":["Up|Haut","Down|Bas","Strange|Étrange","Charm|Charme","Top|Vérité","Bottom|Beauté"],"f":"Leur nom vient d’un roman de James Joyce."},
  {"t":"Les 5 solides de Platon","items":["Tétraèdre","Cube|Hexaèdre","Octaèdre","Dodécaèdre","Icosaèdre"],"f":"Platon associait chacun à un élément du monde."},
  {"t":"Les 6 gaz nobles naturels","items":["Hélium","Néon","Argon","Krypton","Xénon","Radon"],"f":"On les appelle nobles car ils réagissent très peu."},
  {"t":"Les 5 fleuves des Enfers grecs","items":["Styx","Achéron","Cocyte","Phlégéthon|Pyriphlégéthon","Léthé"],"f":"Boire l’eau du Léthé faisait tout oublier."},
  {"t":"Les 7 pays d’Afrique que traverse l’équateur","items":["@GAB","@COG","@COD","@UGA","@KEN","@SOM","@STP"],"f":"La Guinée équatoriale, malgré son nom, n’est pas dans la liste."},
  {"t":"Les 6 pays du franc CFA d’Afrique centrale","items":["@CMR","@CAF","@TCD","@COG","@GAB","@GNQ"],"f":"Leur banque centrale est à Yaoundé, au Cameroun."},
  {"t":"Les 8 pays du franc CFA d’Afrique de l’Ouest","items":["@BEN","@BFA","@CIV","@GNB","@MLI","@NER","@SEN","@TGO"],"f":"La Guinée-Bissau, ancienne colonie portugaise, les a rejoints en 1997."}
]));
NEIGHBORS[0].push(...lotNeuf(LOT5_FROM, [
  {"id":"CHL","n":["PER","BOL","ARG"],"f":"Le Chili s’étire sur plus de 4 000 km du nord au sud."},
  {"id":"SVK","n":["CZE","POL","UKR","HUN","AUT"],"f":"Bratislava, sa capitale, touche à la fois l’Autriche et la Hongrie."},
  {"id":"HRV","n":["SVN","HUN","SRB","BIH","MNE"],"f":"La Croatie compte plus de mille îles."},
  {"id":"KHM","n":["THA","LAO","VNM"],"f":"Les temples d’Angkor figurent sur son drapeau."},
  {"id":"MYS","n":["THA","IDN","BRN"],"f":"La Malaisie est coupée en deux par la mer de Chine méridionale."},
  {"id":"SEN","n":["MRT","MLI","GIN","GNB","GMB"],"f":"La Gambie est presque entièrement entourée par le Sénégal."},
  {"id":"KEN","n":["ETH","SOM","SSD","UGA","TZA"],"f":"Le Kenya partage le lac Victoria avec l’Ouganda et la Tanzanie."},
  {"id":"NGA","n":["BEN","NER","TCD","CMR"],"f":"Le Nigeria est le pays le plus peuplé d’Afrique."},
  {"id":"BGR","n":["ROU","SRB","MKD","GRC","TUR"],"f":"Le Danube forme presque toute sa frontière avec la Roumanie."},
  {"id":"BLR","n":["POL","LTU","LVA","RUS","UKR"],"f":"La Biélorussie n’a aucun accès à la mer."},
  {"id":"IDN","n":["MYS","PNG","TLS"],"f":"L’Indonésie partage trois îles avec ses voisins : Bornéo, la Nouvelle-Guinée et Timor."},
  {"id":"LTU","n":["LVA","BLR","POL","RUS"],"f":"Elle touche la Russie par l’enclave de Kaliningrad."}
]));
NEIGHBORS[1].push(...lotNeuf(LOT5_FROM, [
  {"id":"VEN","n":["COL","BRA","GUY"],"f":"Le Venezuela revendique une grande partie du Guyana."},
  {"id":"LBY","n":["TUN","DZA","NER","TCD","SDN","EGY"],"f":"La Libye est presque entièrement couverte par le Sahara."},
  {"id":"LAO","n":["CHN","VNM","KHM","THA","MMR"],"f":"C’est le seul pays d’Asie du Sud-Est sans accès à la mer."},
  {"id":"MMR","n":["BGD","IND","CHN","LAO","THA"],"f":"La Birmanie a déplacé sa capitale à Naypyidaw en 2005."},
  {"id":"CIV","n":["LBR","GIN","MLI","BFA","GHA"],"f":"La Côte d’Ivoire est le premier producteur mondial de cacao."},
  {"id":"GEO","n":["RUS","TUR","ARM","AZE"],"f":"Le Caucase la sépare de la Russie."},
  {"id":"GTM","n":["MEX","BLZ","HND","SLV"],"f":"Le Guatemala touche deux océans."},
  {"id":"LVA","n":["EST","LTU","BLR","RUS"],"f":"Riga, sa capitale, est connue pour son Art nouveau."},
  {"id":"SVN","n":["ITA","AUT","HUN","HRV"],"f":"Sa côte sur l’Adriatique mesure moins de 50 km."},
  {"id":"PRY","n":["BRA","ARG","BOL"],"f":"Le Paraguay n’a pas d’accès à la mer, mais il a une marine."},
  {"id":"GHA","n":["CIV","BFA","TGO"],"f":"Le Ghana s’appelait la Côte-de-l’Or avant 1957."},
  {"id":"MOZ","n":["TZA","MWI","ZMB","ZWE","ZAF","SWZ"],"f":"Une arme figure sur son drapeau."}
]));
NEIGHBORS[2].push(...lotNeuf(LOT5_FROM, [
  {"id":"ZMB","n":["COD","TZA","MWI","MOZ","ZWE","BWA","NAM","AGO"],"f":"Sa frontière avec le Botswana est l’une des plus courtes du monde."},
  {"id":"AGO","n":["COG","COD","ZMB","NAM"],"f":"L’enclave de Cabinda fait toucher l’Angola et le Congo."},
  {"id":"BFA","n":["MLI","NER","BEN","TGO","GHA","CIV"],"f":"Son nom veut dire « pays des hommes intègres »."},
  {"id":"TCD","n":["LBY","SDN","CAF","CMR","NGA","NER"],"f":"Il doit son nom à un lac qui a beaucoup rétréci."},
  {"id":"CAF","n":["TCD","SDN","SSD","COD","COG","CMR"],"f":"Bangui, sa capitale, est au bord de l’Oubangui."},
  {"id":"UGA","n":["SSD","KEN","TZA","RWA","COD"],"f":"Churchill l’a surnommé la perle de l’Afrique."},
  {"id":"SSD","n":["SDN","ETH","KEN","UGA","COD","CAF"],"f":"Il est indépendant depuis 2011."},
  {"id":"TJK","n":["KGZ","CHN","AFG","UZB"],"f":"Les montagnes couvrent plus de 90 % du pays."},
  {"id":"TKM","n":["KAZ","UZB","AFG","IRN"],"f":"Un cratère de gaz y brûle depuis des dizaines d’années."},
  {"id":"KGZ","n":["KAZ","UZB","TJK","CHN"],"f":"Le toit d’une yourte est dessiné sur son drapeau."},
  {"id":"GIN","n":["GNB","SEN","MLI","CIV","LBR","SLE"],"f":"Le Niger et la Gambie y prennent leur source."},
  {"id":"ZWE","n":["ZAF","BWA","ZMB","MOZ"],"f":"Les chutes Victoria sont à sa frontière avec la Zambie."}
]));
CONNEX[0].push(...lotNeuf(LOT5_FROM, [
  [["Fruits exotiques",["Mangue","Ananas","Papaye","Litchi"]],["Animaux du froid",["Manchot","Ours polaire","Phoque","Renne"]],["Pièces de vaisselle",["Assiette","Bol","Tasse","Saladier"]],["Danses",["Valse","Tango","Salsa","Hip-hop"]]],
  [["Pays d’Asie",["Japon","Inde","Chine","Népal"]],["Reptiles",["Serpent","Lézard","Tortue","Crocodile"]],["Fournitures scolaires",["Stylo","Gomme","Règle","Cahier"]],["Desserts",["Flan","Mousse","Crêpe","Tarte"]]],
  [["Pays d’Amérique",["Brésil","Canada","Cuba","Pérou"]],["Gâteaux",["Éclair","Mille-feuille","Paris-Brest","Opéra"]],["Astérix",["Obélix","Idéfix","Panoramix","Falbala"]],["Bijoux",["Bague","Collier","Bracelet","Broche"]]],
  [["Animaux d’Afrique",["Lion","Girafe","Zèbre","Éléphant"]],["Chaussures",["Botte","Sandale","Basket","Mocassin"]],["Fromages",["Brie","Comté","Camembert","Roquefort"]],["Meubles",["Lit","Armoire","Bureau","Commode"]]],
  [["Légumes",["Carotte","Poireau","Courgette","Brocoli"]],["Sports de balle",["Tennis","Handball","Baseball","Volley"]],["Métiers de bouche",["Boulanger","Boucher","Pâtissier","Cuisinier"]],["Météo",["Pluie","Neige","Vent","Orage"]]],
  [["Villes d’Italie",["Rome","Milan","Naples","Venise"]],["Bébés animaux",["Poulain","Veau","Agneau","Chaton"]],["Vêtements d’hiver",["Bonnet","Gants","Écharpe","Anorak"]],["Jeux de société",["Monopoly","Cluedo","Scrabble","Risk"]]],
  [["Capitales d’Europe",["Paris","Madrid","Berlin","Athènes"]],["Oiseaux",["Aigle","Pigeon","Hibou","Cygne"]],["Boissons",["Limonade","Café","Lait","Sirop"]],["Outils de jardin",["Râteau","Pelle","Bêche","Arrosoir"]]],
  [["Pokémon",["Pikachu","Salamèche","Carapuce","Ronflex"]],["Fleurs",["Rose","Tulipe","Lilas","Muguet"]],["Véhicules à deux roues",["Vélo","Scooter","Moto","Trottinette"]],["Sauces",["Ketchup","Mayonnaise","Moutarde","Béchamel"]]],
  [["Planètes",["Mars","Neptune","Uranus","Saturne"]],["Arbres fruitiers",["Pommier","Cerisier","Poirier","Prunier"]],["Instruments",["Piano","Guitare","Batterie","Harpe"]],["Châteaux français",["Versailles","Chambord","Chenonceau","Vincennes"]]],
  [["Sports de combat",["Judo","Karaté","Boxe","Lutte"]],["Viandes",["Bœuf","Porc","Poulet","Dinde"]],["Îles françaises",["Corse","Réunion","Martinique","Ré"]],["Fêtes",["Noël","Pâques","Halloween","Toussaint"]]],
  [["Famille",["Oncle","Tante","Cousin","Neveu"]],["Coiffures",["Chignon","Tresse","Frange","Queue-de-cheval"]],["Animaux de la mer",["Requin","Dauphin","Méduse","Pieuvre"]],["Pâtes",["Spaghetti","Macaroni","Tagliatelle","Ravioli"]]],
  [["Contes",["Cendrillon","Raiponce","Blanche-Neige","Pinocchio"]],["Villes de France",["Lyon","Nantes","Lille","Bordeaux"]],["Mesures",["Mètre","Litre","Gramme","Seconde"]],["Pièces d’un vélo",["Selle","Guidon","Pédale","Chaîne"]]],
  [["Moyens de paiement",["Billet","Chèque","Carte","Virement"]],["Insectes",["Fourmi","Abeille","Mouche","Coccinelle"]],["Parties du visage",["Nez","Bouche","Menton","Front"]],["Jeux vidéo",["Mario","Tetris","Fortnite","Minecraft"]]],
  [["Couleurs",["Rose","Violet","Vert","Marron"]],["Musiques",["Rap","Jazz","Rock","Reggae"]],["Poissons",["Saumon","Thon","Truite","Sardine"]],["Chiffres romains",["I","V","X","L"]]]
]));
CONNEX[1].push(...lotNeuf(LOT5_FROM, [
  [["Mots avec « porte » devant",["Clés","Monnaie","Manteau","Bonheur"]],["Capitales d’Afrique",["Dakar","Alger","Tunis","Nairobi"]],["Fables de La Fontaine",["Corbeau","Cigale","Lièvre","Grenouille"]],["Rois de France",["Clovis","Dagobert","Charlemagne","Philippe Auguste"]]],
  [["Planches",["Skate","Surf","Snowboard","Paddle"]],["Chefs étoilés",["Ducasse","Bocuse","Robuchon","Darroze"]],["Types de nœuds",["Papillon","Marin","Plat","Coulant"]],["Villes d’Espagne",["Séville","Valence","Grenade","Tolède"]]],
  [["Signes du zodiaque",["Lion","Bélier","Balance","Poissons"]],["Danse classique",["Pointe","Tutu","Entrechat","Pirouette"]],["Romans de Jules Verne",["L’Île mystérieuse","Michel Strogoff","Cinq semaines en ballon","Le Rayon vert"]],["Pains",["Baguette","Ficelle","Bâtard","Ciabatta"]]],
  [["Tableaux célèbres",["La Joconde","Le Cri","Guernica","Les Tournesols"]],["Monnaies",["Yen","Dollar","Peso","Dirham"]],["Os",["Tibia","Fémur","Rotule","Clavicule"]],["Tissus",["Soie","Coton","Lin","Velours"]]],
  [["Personnages de Molière",["Harpagon","Tartuffe","Scapin","Argan"]],["Sommets",["Everest","Cervin","Kilimandjaro","Aconcagua"]],["Coquillages",["Moule","Huître","Palourde","Coque"]],["Chapeaux",["Béret","Canotier","Melon","Haut-de-forme"]]],
  [["Villes d’Allemagne",["Munich","Hambourg","Cologne","Dresde"]],["Séries américaines",["Friends","Lost","Dallas","Breaking Bad"]],["Champignons",["Cèpe","Girolle","Morille","Bolet"]],["Nuages",["Cumulus","Stratus","Cirrus","Nimbus"]]],
  [["Dieux romains",["Jupiter","Mars","Vénus","Mercure"]],["Chocolats",["Twix","Snickers","Bounty","KitKat"]],["Compositeurs",["Ravel","Bizet","Verdi","Vivaldi"]],["Parties d’un livre",["Couverture","Page","Chapitre","Préface"]]],
  [["Marques de sport",["Nike","Adidas","Puma","Reebok"]],["Félins",["Tigre","Panthère","Lynx","Guépard"]],["Pays nordiques",["Suède","Norvège","Finlande","Islande"]],["Mousquetaires",["Athos","Porthos","Aramis","D’Artagnan"]]],
  [["Thés et tisanes",["Verveine","Camomille","Darjeeling","Tilleul"]],["Ponts célèbres",["Brooklyn","Avignon","Rialto","Golden Gate"]],["Mots du théâtre",["Coulisses","Rideau","Souffleur","Entracte"]],["Fleuves de France",["Seine","Loire","Garonne","Rhône"]]],
  [["Réalisateurs",["Spielberg","Tarantino","Truffaut","Hitchcock"]],["Départements",["Ain","Gers","Var","Lot"]],["Plats du monde",["Couscous","Sushi","Paella","Tacos"]],["Bateaux",["Voilier","Paquebot","Canoë","Chalutier"]]],
  [["Super-héroïnes",["Catwoman","Wonder Woman","Supergirl","Black Widow"]],["Affluents de la Loire",["Cher","Vienne","Allier","Maine"]],["Mots du tennis",["Set","Ace","Volée","Revers"]],["Contes de Perrault",["Barbe-Bleue","Le Chat botté","Peau d’âne","Le Petit Poucet"]]],
  [["Escrime",["Fleuret","Épée","Sabre","Assaut"]],["Villes du Maroc",["Rabat","Fès","Agadir","Tanger"]],["Charcuterie",["Jambon","Saucisson","Rillettes","Pâté"]],["Romans de Zola",["Germinal","Nana","L’Assommoir","La Terre"]]],
  [["Jeux de cartes",["Belote","Tarot","Rami","Bataille"]],["Couleurs de l’arc-en-ciel",["Indigo","Orange","Violet","Jaune"]],["Mythologie grecque",["Ulysse","Hercule","Persée","Œdipe"]],["Régions viticoles",["Bourgogne","Beaujolais","Champagne","Alsace"]]],
  [["Parfums de glace",["Vanille","Pistache","Fraise","Citron"]],["Volcans",["Etna","Vésuve","Fuji","Krakatoa"]],["Noms de papes",["François","Jean-Paul","Benoît","Pie"]],["Stations de métro de Paris",["Châtelet","Bastille","République","Nation"]]]
]));
CONNEX[2].push(...lotNeuf(LOT5_FROM, [
  [["Nouvelle Vague",["Godard","Truffaut","Rohmer","Rivette"]],["Lettres grecques",["Oméga","Delta","Sigma","Thêta"]],["Lacs d’Afrique",["Victoria","Tanganyika","Malawi","Tchad"]],["Coups d’échecs",["Roque","Gambit","Échec","Promotion"]]],
  [["Présidents américains",["Lincoln","Jefferson","Truman","Carter"]],["Unités portant un nom de savant",["Watt","Newton","Pascal","Joule"]],["Philosophes allemands",["Kant","Hegel","Nietzsche","Schopenhauer"]],["Universités",["Harvard","Yale","Oxford","Cambridge"]]],
  [["Capitales du Moyen-Orient",["Amman","Beyrouth","Bagdad","Doha"]],["Muscles",["Quadriceps","Trapèze","Deltoïde","Pectoral"]],["Romans de Balzac",["Eugénie Grandet","La Cousine Bette","Le Père Goriot","Ursule Mirouët"]],["Vents",["Mistral","Sirocco","Tramontane","Alizé"]]],
  [["Figures de style",["Métaphore","Oxymore","Anaphore","Litote"]],["Pierres et roches",["Granite","Basalte","Calcaire","Ardoise"]],["Traités",["Versailles","Maastricht","Westphalie","Tordesillas"]],["Architectes",["Gaudí","Le Corbusier","Nouvel","Niemeyer"]]],
  [["Hormones",["Insuline","Adrénaline","Mélatonine","Cortisol"]],["Peintres espagnols",["Goya","Vélasquez","Miró","Murillo"]],["Îles d’Indonésie",["Java","Sumatra","Bali","Lombok"]],["Pièces pour piano",["Nocturne","Prélude","Scherzo","Mazurka"]]],
  [["Batailles de 14-18",["Verdun","Somme","Marne","Ypres"]],["Affluents du Rhin",["Moselle","Main","Neckar","Aar"]],["Fromages italiens",["Gorgonzola","Mozzarella","Pecorino","Ricotta"]],["Missions spatiales",["Apollo","Soyouz","Voyager","Cassini"]]],
  [["Empereurs romains",["Néron","Trajan","Hadrien","Auguste"]],["Noms de papes",["Pie","Léon","Urbain","Clément"]],["Dents",["Incisive","Canine","Molaire","Prémolaire"]],["Capitales d’Amérique centrale",["Managua","San José","Panama","Tegucigalpa"]]],
  [["Poètes",["Verlaine","Rimbaud","Ronsard","Apollinaire"]],["Étude des langues",["Syntaxe","Phonétique","Lexique","Grammaire"]],["Villes de Suisse",["Berne","Zurich","Lausanne","Bâle"]],["Papillons",["Machaon","Monarque","Citron","Paon-du-jour"]]],
  [["Pièces de Shakespeare",["Hamlet","Macbeth","Othello","Le Roi Lear"]],["Déserts",["Gobi","Namib","Atacama","Kalahari"]],["Maisons de luxe",["Chanel","Hermès","Dior","Gucci"]],["Éléments chimiques",["Sodium","Calcium","Potassium","Magnésium"]]],
  [["Personnages de Hugo",["Cosette","Gavroche","Javert","Quasimodo"]],["Danses anciennes",["Menuet","Gavotte","Pavane","Gigue"]],["Langues d’Afrique",["Wolof","Swahili","Bambara","Zoulou"]],["Parties d’une fleur",["Pétale","Étamine","Pistil","Sépale"]]],
  [["Nobel de la paix",["Mandela","Walesa","Malala","Mère Teresa"]],["Cols du Tour",["Tourmalet","Galibier","Izoard","Aubisque"]],["Instruments anciens",["Luth","Viole","Clavecin","Épinette"]],["Mers",["Caspienne","Morte","Noire","Baltique"]]],
  [["Périodes géologiques",["Jurassique","Crétacé","Trias","Dévonien"]],["Couteaux et lames",["Opinel","Laguiole","Cutter","Scalpel"]],["Îles bretonnes",["Ouessant","Groix","Bréhat","Belle-Île"]],["Sculpteurs",["Rodin","Camille Claudel","Giacometti","Bernin"]]],
  [["Reines et régentes",["Aliénor","Blanche de Castille","Anne d’Autriche","Marie-Antoinette"]],["Affluents de la Garonne",["Lot","Tarn","Ariège","Gers"]],["Jeux olympiques d’été",["Séoul","Athènes","Sydney","Barcelone"]],["Papiers",["Calque","Kraft","Bristol","Crépon"]]],
  [["Symphonies et surnoms",["Héroïque","Pastorale","Inachevée","Pathétique"]],["Départements du Massif central",["Creuse","Corrèze","Cantal","Allier"]],["Maladies de l’œil",["Cataracte","Glaucome","Myopie","Astigmatisme"]],["Rois et prophètes de la Bible",["David","Salomon","Élie","Isaïe"]]]
]));
FLEUVES.eu.push(...lotNeuf(LOT5_FROM, [
  ["L’Escaut","FRA","BEL NLD","","L’Escaut naît dans l’Aisne, arrose Gand et Anvers en Belgique, puis se jette dans la mer du Nord aux Pays-Bas."],
  ["La Daugava","RUS","BLR LVA","","La Daugava naît en Russie, traverse la Biélorussie puis la Lettonie, et rejoint la Baltique près de Riga."],
  ["La Tisza","UKR","HUN SRB","ROU SVK","La Tisza naît dans les Carpates ukrainiennes, traverse la Hongrie du nord au sud, puis se jette dans le Danube en Serbie."],
  ["La Drave","ITA","AUT SVN HRV","HUN","La Drave naît dans les Alpes italiennes, traverse l’Autriche et la Slovénie, puis rejoint le Danube en Croatie."]
]));
FLEUVES.af.push(...lotNeuf(LOT5_FROM, [
  ["L’Okavango","AGO","NAM BWA","","L’Okavango naît en Angola, coupe une bande de Namibie, puis se perd dans un delta au Botswana, sans atteindre la mer."],
  ["La Gambie","GIN","SEN GMB","","La Gambie naît en Guinée, traverse le Sénégal, puis coupe en deux le petit pays qui porte son nom."]
]));
FLEUVES.as.push(...lotNeuf(LOT5_FROM, [
  ["L’Irtych","CHN","KAZ RUS","","L’Irtych naît dans l’Altaï chinois, traverse le Kazakhstan, puis se jette dans l’Ob en Sibérie."],
  ["Le Sutlej","CHN","IND PAK","","Le Sutlej naît au Tibet, traverse le nord de l’Inde, puis rejoint le bassin de l’Indus au Pakistan."]
]));
