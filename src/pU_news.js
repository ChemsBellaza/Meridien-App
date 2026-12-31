/* ============ « QUOI DE NEUF ? » et « LES INDISPENSABLES » (v44, réécrit en v45) ============
   Sur l'accueil, deux blocs séparés : « Les indispensables » (ce qu'il faut pour que le jeu se passe bien) ouvre sa propre fenêtre,
   « Quoi de neuf ? » ouvre la sienne. Un point « Nouveau » reste affiché tant que la dernière entrée n'a pas été ouverte (profile.newsSeen).
   À CHAQUE LOT VISIBLE PAR LES JOUEURS : ajouter une entrée EN TÊTE de NEWS (id unique, jamais réutilisé).
   Ton : tutoiement, phrases courtes et concrètes, pas d'emoji décoratif, pas de point d'exclamation, pas de liste de trois mots creux.
   Typographie : apostrophe courbe ’, guillemets « … » avec espaces insécables ( ).
   Uniquement des fonctions déclarées et des données : fichier chargé avant p5_ui. */
const MUST = [
  ["Relie ton e-mail.", "Moi, Réglages, puis Compte. Sans ça, un téléphone perdu, c’est un profil perdu."],
  ["Installe l’appli.", "Ajoute Méridien à l’écran d’accueil : plein écran, un geste pour l’ouvrir."],
  ["Active les notifications.", "Moi, Réglages, puis Notifications. Tu sauras quand le jeu change et quand ton groupe écrit."],
  ["Joue avant 14 h 30.", "Un jeu par jour, à l’heure de Barcelone. Raté ? Le jeu de la veille se rattrape, un seul essai."],
  ["Pas à jour ?", "Ferme l’appli et rouvre-la, deux fois."]
];
/* Ce qui arrive : une date = une ligne, dans l'ordre. Une ligne disparaît le lendemain de sa date.
   Une entrée de NEWS qui n'annonce que ces dates porte `cal` (sa dernière date) : elle reste dans le calendrier, pas en double dans la liste, jusqu'à ce jour-là.
   tests/interface.test.js compare ces dates à celles du jeu. */
const AGENDA = [
  { d: "2027-01-03", t: "Le Convoi", s: "Nouveau mini-jeu du dimanche", f: ["convoi"] },
  { d: "2027-01-10", t: "La Boussole folle et La Frise vivante", s: "Nouveaux mini-jeux du dimanche", f: ["boussole", "frisev"] },
  { d: "2027-01-11", t: "Le Cap et La Mise", s: "De 72 à 576 questions chacun", from: "TIRAGE_FROM" },
  { d: "2027-01-17", t: "La Dérive et Le Fleuve", s: "Nouveaux mini-jeux du dimanche", f: ["derive", "fleuve"] },
  { d: "2027-01-18", t: "Treize jeux de culture deux fois plus riches", s: "1 872 nouvelles questions", from: "LOT2_FROM" },
  { d: "2027-01-25", t: "Le Damier", s: "Nouveau jeu, le même jour pour tous les groupes", sem: "damier" },
  { d: "2027-02-01", t: "Le Dîner des ambassadeurs", s: "Nouveau jeu, le même jour pour tous les groupes", sem: "diner" },
  { d: "2027-02-21", t: "Dézoom", s: "Nouveau mini-jeu du dimanche", f: ["dezoom"] }
];
const NEWS = [
  { id: "v175", date: "31 déc.", title: "Tout ce qui arrive, dans l’ordre", text: "Les prochains jeux sont réunis dans un calendrier, en haut de cette page. Les réglages tiennent en une liste, et le raccourci du chat ne cache plus le podium." },
  { id: "v174", date: "30 déc.", title: "Tout est plus facile à trouver", text: "Ton boost ×1,5 est posé juste au-dessus de « Jouer ». Chaque groupe a son emblème, son historique et son palmarès : touche son nom. Dans le temps, la flèche de droite va toujours vers le plus récent." },
  { id: "v173", date: "30 déc.", title: "Chaque manche a son horizon", text: "En haut de l’écran, le dessin du jeu se pose sur la courbe du globe et une ligne dorée relie les trois manches. Pendant la partie, tout se resserre pour laisser la place au jeu." },
  { id: "v172", cal: "2027-02-21", date: "30 déc.", title: "Trois nouveaux jeux arrivent", text: "Le Damier le lundi 25 janvier, Le Dîner des ambassadeurs le lundi 1er février, et Dézoom dans l’expédition du dimanche 21 février. Le même jour pour tous les groupes." },
  { id: "v170", cal: "2027-01-18", date: "30 déc.", title: "Treize jeux de culture deux fois plus riches", text: "À partir du lundi 18 janvier : 1 872 nouvelles questions, de Monuments à Sports, de Chanson à Expressions. Autant en Facile, en Moyen et en Difficile." },
  { id: "v169", cal: "2027-01-11", date: "30 déc.", title: "Beaucoup plus de questions", text: "À partir du lundi 11 janvier, Le Cap et La Mise passent de 72 à 576 questions. Dans tous les jeux de questions, celles que ton groupe vient de voir passent en dernier." },
  { id: "v168", date: "29 déc.", title: "Ton familier a sa page à lui", text: "Dans Moi, touche ton familier : il est là en grand, avec vos souvenirs, son chemin et toute ta collection. Les couleurs chromatiques y ont enfin leur place, et le pinceau change son style." },
  { id: "v167", date: "29 déc.", title: "Ton familier joue ses émotions", text: "Dans le chat, chaque mimique devient une petite scène : il est surpris, puis il saute de joie, et une couronne lui tombe sur la tête. Tes réactions montrent aussi son visage." },
  { id: "v166", date: "29 déc.", title: "Ton score grimpe sur le podium", text: "À la fin d’une partie, ton familier saute de marche en marche jusqu’à ta place. Une barre par manche montre où tu peux gagner des points, et la saison s’ouvre d’un toucher." },
  { id: "v165", date: "29 déc.", title: "Le podium entre dans ton groupe", text: "Le jeu en grand, le podium juste dessous, le chat au bout de la page. Au-dessus du podium, passe du jour à la saison : la course dit qui a doublé qui. Ton familier a douze mimiques, un toucher suffit." },
  { id: "v164", date: "29 déc.", title: "Le monde s’ouvre sur ton jeu", text: "Entre dans un groupe : le globe tourne, les familiers de tes amis arrivent, et le méridien ouvre le monde sur le jeu du jour. Un toucher passe la scène. Les entrées suivantes sont presque immédiates." },
  { id: "v162", date: "28 déc.", title: "Un nouveau chapitre avec tes familiers", text: "Les familiers recommencent au stade 1. Tes points, tes succès et ton historique restent. Pour te remercier du chemin déjà fait, tu choisis un compagnon parmi cinq, puis deux familiers en cadeau, n’importe lesquels. Les autres se rencontrent en jouant. Tu peux aussi revoir toutes tes cinématiques depuis la fiche de ton familier." },
  { id: "v158", date: "28 déc.", title: "Tes familiers, entièrement redessinés", text: "Les 24 familiers ont un nouveau dessin, dans l’esprit d’un carnet de voyage, du stade 1 au stade 3. Ils ont chacun plusieurs expressions : touche le tien sur sa fiche, il réagit." },
  { id: "v157", date: "28 déc.", title: "Les couleurs chromatiques, redessinées", text: "Cinq jours de suite, et ton familier change d’identité. Le renard devient une aurore boréale, l’ours une pierre réparée à l’or, la loutre une rivière de Colombie. Chacun des 24 a ses couleurs, toutes ses expressions et ses évolutions. Sa fiche te dit de quel phénomène réel elles viennent." },
  { id: "v156r", date: "28 déc.", title: "La rencontre", text: "Un familier débloqué ne s’ajoute plus à une liste : il vient te trouver, juste après ton score, dans une scène rien qu’à lui. Ses évolutions et ses couleurs chromatiques partent aussi toutes seules, avec ce que tu as appris en jouant. Tu peux tout passer, et revoir votre rencontre depuis la fiche du familier." },
  { id: "v156", date: "28 déc.", title: "Tes points te mènent au podium", text: "Pendant la partie, ton familier avance vers le prochain joueur à chaque réponse. À la fin, ton score monte dans le classement du jour, rang par rang, jusqu’à ta place. Un toucher passe l’animation. « Voir le classement » ouvre maintenant le classement du jour, et l’écart avec tes voisins est écrit. Le calcul des points ne change pas." },
  { id: "v155", date: "28 déc.", title: "Une nouvelle entrée en jeu", text: "Quand tu touches « Jouer », une ligne dorée s’ouvre sur le jeu du jour. La croix te ramène à l’accueil sans utiliser d’essai. Difficulté, essais et chrono sont rangés derrière le bouton « Règles ». Le dimanche, chaque mini-jeu arrive avec son dessin." },
  { id: "v154b", date: "28 déc.", title: "La Mise devient un quitte ou double", text: "Avant ou après cette date ? Plus ou moins que ce nombre ? Si tu as raison, tu encaisses tes points, ou tu les remets en jeu avec un nombre plus proche de la réponse. Une seule erreur, et la question ne rapporte rien. C’est le jeu de tous les groupes ce lundi 28 décembre. La Piste, elle, s’arrête." },
  { id: "v154", date: "26 déc.", title: "Cinq jeux inédits", text: "Démasquer un pays, tracer une boucle, remettre un pays à sa vraie taille, contrôler des passeports, appeler des proches à la bonne heure : cinq nouveaux jeux arrivent en semaine dès le lundi 28 décembre, et aussi le dimanche. Chacun explique sa règle avant de commencer. Le Convoi, prévu le 27, passe au 3 janvier." },
  { id: "v149c", date: "26 déc.", title: "Des jeux mieux mélangés", text: "À partir du 28 décembre, les jeux de la semaine changent d’ordre : deux quiz à quatre réponses ne se suivent plus jamais. Tes jours déjà joués ne bougent pas." },
  { id: "v149b", date: "26 déc.", title: "La Mise, corrigée", text: "Dans ce mini-jeu du dimanche, comparer les trois seuils donnait la réponse. Tu poses maintenant ta mise d’abord, puis le seuil apparaît. La mise prudente rapporte 65 % des points, l’équilibrée 80 %, et tu as 25 secondes par question." },
  { id: "v149", date: "21 déc.", title: "Des souvenirs pour ton Veilleur", text: "Six souvenirs de voyage à gagner en jouant, jamais à acheter : écharpe, boussole de cou, plume, ruban, médaille, couronne de laurier. Ton Veilleur en porte un à la fois, sur la tête ou au cou, et ton groupe le voit. Fiche du familier, onglet « Souvenirs »." },
  { id: "v148", date: "21 déc.", title: "Une appli plus simple à parcourir", text: "Le nom de ton groupe est le titre de l’écran, et tes autres groupes sont juste à côté, à un toucher. Dès que tu as joué, ton score et le podium du jour s’affichent sous le jeu. Dans Classement, « Jour » remonte le temps avec ‹ ›. La Course s’anime pour de vrai, et l’accueil tient tous tes groupes sur un écran." },
  { id: "v147", date: "20 déc.", title: "Une cérémonie plus courte, un titre à toi", text: "La fin de saison passe de onze à dix escales : la courbe de route et l’équipage disparaissent. Ton titre de la saison est tamponné sur un sceau, ton Veilleur sourit partout, et « Passer au résultat » t’amène directement au podium. Les flèches du clavier font avancer et reculer. L’image à partager reprend ton visa d’arrivée avec ton Veilleur." },
  { id: "v146", date: "20 déc.", title: "Une nouvelle fin de saison", text: "Le fil de la saison se déroule, le podium se révèle de la 3e à la 1re place, puis ton rang est tamponné sur ton visa d’arrivée. Tu tends enfin le fil : il vibre une fois, et la saison suivante commence. Un toucher passe chaque animation." },
  { id: "v145", date: "20 déc.", title: "Dimanche : les bons mini-jeux affichés", text: "Sur l’écran Aujourd’hui, la liste des trois manches du dimanche montrait les anciennes catégories du méga-quiz au lieu des vrais mini-jeux. C’est corrigé, la partie elle-même n’était pas touchée." },
  { id: "v144", date: "17 déc.", title: "Retouches des Veilleurs", text: "Le Colibri et l’Araignée ont un nouveau stade 1, Carapin devient un vrai ninja de l’ombre avec sa capuche et ses shurikens, et le Renard gagne des sourcils au stade 3. Les couleurs chromatiques sont refaites : tout le familier change de teinte, pas seulement son pelage." },
  { id: "v143", date: "17 déc.", title: "Tes familiers changent de visage", text: "Les 24 Veilleurs ont un nouveau dessin, plus rond et plus lisible, du stade 1 au stade 3. Même espèce, même nom, même évolution : seul le trait change. Ton familier garde ses couleurs, son fond et son stade." },
  { id: "v142", cal: "2027-01-17", date: "17 déc.", title: "Le Fleuve, nouveau mini-jeu du dimanche", text: "On te donne le pays où naît un fleuve. Tu touches, dans l’ordre, les pays qu’il traverse : le bateau avance à chaque bon pays, et le nombre d’erreurs permises est limité. Dès le 17 janvier." },
  { id: "v141", cal: "2027-01-17", date: "17 déc.", title: "La Dérive, nouveau mini-jeu du dimanche", text: "Un pays a quitté sa place : sa silhouette dérive en mer. Tu la fais glisser jusqu’à sa vraie place sur une carte du continent, plus tu es près, plus tu gagnes. En Difficile, le nom n’est pas donné. Dès le 17 janvier." },
  { id: "v140", cal: "2027-01-10", date: "17 déc.", title: "La Boussole folle, nouveau mini-jeu du dimanche", text: "Une ville de départ, une ville d’arrivée, pas de carte : tu fais tourner l’aiguille pour donner le cap, puis tu estimes la distance. Le cadran est décalé : il faut lire ses lettres, pas le haut de l’écran. Dès le 10 janvier." },
  { id: "v138b", cal: "2027-01-10", date: "17 déc.", title: "La Frise vivante, nouveau mini-jeu du dimanche", text: "Cinq événements, une seule frise : le premier est posé avec sa date, tu places les quatre autres un par un, sans voir leur date. Chaque bon placement rapporte plus que le précédent, une erreur fait s’effondrer la frise. Elle rejoint les mini-jeux du dimanche, dès le 10 janvier." },
  { id: "v138", date: "17 déc.", title: "La Mise, nouveau mini-jeu du dimanche", text: "Un nombre à deviner, mais tu paries : trois seuils plus ou moins proches de la vraie valeur, trois mises. Tu choisis, puis tu dis si la réponse est au-dessus ou au-dessous. Plus le seuil est proche, plus ça rapporte. Dès le 27 décembre." },
  { id: "v137", cal: "2027-01-03", date: "17 déc.", title: "Le Convoi, nouveau mini-jeu du dimanche", text: "Un convoi doit rejoindre un pays d'arrivée de frontière en frontière. Après ta première étape, une tempête ferme un pays qui était sur le chemin le plus court : il faut contourner. Le convoi laisse une piste sur la carte. Dès le 3 janvier." },
  { id: "v136", date: "17 déc.", title: "La Piste, nouveau mini-jeu du dimanche", text: "Un lieu mystère dont on ne donne pas le nom : trois indices arrivent un par un, la zone où il se cache se resserre, et tu poses ton repère quand tu veux. Plus tu le poses tôt, plus ça rapporte. Elle rejoint les mini-jeux du dimanche, dès le 27 décembre." },
  { id: "v134", date: "17 déc.", title: "Kazakhstan et mer Caspienne", text: "Une joueuse nous a signalé une erreur : le Kazakhstan borde bien la mer Caspienne. La question dit maintenant « aucun accès à l'océan », ce qui est exact, et l'explication précise que la Caspienne est une mer fermée. Même correction pour l'Azerbaïdjan et le Turkménistan." },
  { id: "v133", date: "17 déc.", title: "Le dimanche : trois mini-jeux", text: "Dès le 20 décembre, le dimanche devient La Grande Expédition : trois mini-jeux différents au lieu d'un quiz, et ce ne sont pas les mêmes d'un dimanche à l'autre. Toujours un seul essai, boussoles ×2." },
  { id: "v132", date: "17 déc.", title: "Le dimanche change de visage", text: "Le jeu du dimanche prend un décor doré, un bandeau « La Grande Expédition » et une frise des trois étapes pendant la partie. Les règles ne changent pas : un seul essai, boussoles ×2." },
  { id: "v131", date: "17 déc.", title: "Score en attente envoyé plus vite", text: "Si le réseau coupe à la fin d'une partie, ton score part dès que la connexion revient, sans attendre que tu rouvres l'appli." },
  { id: "v130", date: "9 déc.", title: "Fin de liste et retour du téléphone", text: "Quand tu trouves le dernier mot d'une liste ou d'un anagramme, le résultat attend un instant au lieu d'apparaître d'un coup, et ton chrono s'arrête. À la première ouverture, le bouton retour du téléphone remonte d'une étape au lieu de fermer l'appli." },
  { id: "v129", date: "8 déc.", title: "Premier lancement plus simple", text: "Sur les écrans de bienvenue, de choix du familier et de création du profil, le bouton pour continuer reste affiché en bas de l'écran : plus besoin de défiler pour le trouver." },
  { id: "v128", date: "8 déc.", title: "Boutons plus faciles à toucher", text: "Les réactions du chat et les puces de choix ont une zone de toucher plus grande, pour ne plus rater ta cible du pouce." },
  { id: "v127", date: "8 déc.", title: "Passages d'écran plus doux", text: "Les écrans apparaissent maintenant en fondu léger au lieu de changer d'un coup, dans les jeux comme dans l'appli." },
  { id: "v126", date: "8 déc.", title: "Clavier mieux géré", text: "Au Petit bac, le champ que tu remplis reste visible au-dessus du clavier et du bouton « J'ai fini », même sur les dernières catégories." },
  { id: "v125", date: "8 déc.", title: "Fin de partie plus courte", text: "Le bouton pour quitter l'écran de fin est plus facile à atteindre, les animations de nouveaux familiers se passent d'un seul appui, et ta prochaine évolution s'affiche directement." },
  { id: "v124", date: "8 déc.", title: "Plus de temps pour lire la réponse", text: "Dans Qui est né avant ?, Vrai ou faux et Plus ou moins, la bonne réponse reste affichée un peu plus longtemps, et ton chrono s'arrête pendant ce temps : tu ne perds aucune seconde de jeu." },
  { id: "v123", date: "6 déc.", title: "Méga-quiz : plus de questions", text: "Le méga-quiz du dimanche pioche dans une banque bien plus large, pour ne plus retrouver les mêmes questions d'une semaine à l'autre. Dès le dimanche 13 décembre." },
  { id: "v122", date: "6 déc.", title: "Trois jeux à rattraper, plus de joker", text: "Tu peux maintenant rattraper les trois derniers jeux manqués, un seul essai chacun. Les jokers sont retirés. Le compte est bon quitte la rotation : Le Cap prend sa place." },
  { id: "v121", date: "3 déc.", title: "Jeux à rattraper plus visibles", text: "La carte des jeux à rattraper est maintenant juste sous le bouton Jouer, sans avoir à défiler." },
  { id: "v120", date: "2 déc.", title: "Questions revues", text: "Plusieurs questions ont été reformulées pour n'avoir qu'une seule bonne réponse (par exemple « le plus lourd » plutôt que « le plus grand »), et le record de buts en Coupe du monde tient compte de l'édition 2026." },
  { id: "v119", date: "2 déc.", title: "Le fil de la saison", text: "À la fin de chaque saison, un nouvel écran montre ton fil : un nœud par jour, doré les jours où tu as joué. Son texte change à chaque saison." },
  { id: "v118", date: "2 déc.", title: "Les Planches des Veilleurs", text: "Dans « Mon profil », une nouvelle page montre tous les familiers : ceux que tu peux choisir, avec les chapitres de leur histoire déjà lus, et ceux qui restent à débloquer, avec leur condition." },
  { id: "v117", date: "2 déc.", title: "Ton familier te souhaite un bon retour", text: "Si tu reviens après trois jours ou plus, il te le dit en haut de l’écran d’accueil, sans reproche. Ta série et tes points ne changent pas." },
  { id: "v116", date: "2 déc.", title: "Deux chapitres de plus pour ton familier", text: "Après 120 puis 200 parties avec lui, il te confie ce qu’il taisait, puis ce qu’il espère à deux. De temps en temps, il te glisse aussi une phrase d’un autre Veilleur. Dans cette page, un bouton Retour est en haut à gauche, et les anciennes nouveautés sont repliées." },
  { id: "v115", date: "2 déc.", title: "Un fil doré sous le compte à rebours", text: "Il avance au fil de la journée jusqu’au prochain jeu, et revient dans les derniers jours de la saison. À 14 h 30, la révélation du jeu du jour s’appelle désormais l’Appel." },
  { id: "v114", date: "2 déc.", title: "Cinq nouveaux familiers à découvrir", text: "Ils apparaissent en silhouette dans le choix du familier, avec la condition pour les débloquer : une série de 7 ou de 17 jours, 100 pays au carnet, 20 jeux différents ou 3 000 boussoles. Chacun a son histoire, ses répliques et ses liens avec les autres familiers." },
  { id: "v112", date: "2 déc.", title: "Ton familier a plus à dire", text: "Il a de nouvelles répliques, se souvient de vos jours de jeu, des pays tamponnés et des parties faites ensemble, et réagit aux familiers de ton groupe, selon qui il connaît et qui mène la journée. Une fois ton familier évolué au 3e stade et une saison traversée, un chapitre 6 s’ajoute à son histoire." },
  { id: "v111", date: "2 déc.", title: "Plus lisible, surtout en thème clair", text: "On a passé tous les écrans et les 45 jeux en revue sur petit écran. La course de saison se lit enfin en thème clair, les bandeaux de manche et les badges de familier ont des textes plus nets, et les boutons de zoom, les curseurs de La Frise et de Distance sont plus grands à toucher. Dis-nous si un texte te paraît encore trop pâle." },
  { id: "v109", date: "1er déc.", title: "Classement\u00a0: du nord au sud", text: "Nouveau critère dans Le Classement\u00a0: range des capitales du nord au sud. Le jeu pioche aussi dans plus de sommets, de fleuves et de dates, et Plus ou moins profite des nouveaux sommets et fleuves. Tout arrive avec le jeu du 2 décembre, à 14 h 30." },
  { id: "v108", date: "1er déc.", title: "Plus de géographie et de géopolitique", text: "96 nouvelles questions pour Le Quiz éclair, aussi tirées par le Méga-quiz du dimanche, et 47 événements pour La Frise. Ils arrivent avec le jeu du 2 décembre, à 14 h 30. Une erreur\u00a0? Signale-la depuis l’écran de correction." },
  { id: "v105", date: "1er déc.", title: "La Carte s’agrandit", text: "96 nouveaux lieux de géographie et de géopolitique, soit trois fois plus dans ces deux thèmes. Ils arrivent avec le jeu du 1er décembre, à 14 h 30. Si un lieu ou une explication te paraît faux, signale-le depuis l’écran de correction." },
  { id: "v104", date: "30 nov.", title: "Ton familier ne s’efface plus", text: "Neuf familiers s’effaçaient à chaque ouverture, et l’appli redemandait d’en choisir un. C’est corrigé\u00a0: si ça t’est arrivé, vérifie sur sa fiche que c’est le bon, avec ses couleurs. La fin de cérémonie affiche mieux le podium et les noms sur la courbe, et le bouton boost a la taille du bouton Jouer." },
  { id: "v103", date: "30 nov.", title: "La cérémonie de fin de saison", text: "Elle arrive dès la fin de la saison, à 14 h 30, heure de Barcelone. Si une partie lancée juste avant est encore en cours, elle attend son score, au plus tard jusqu’à 15 h 30. Garde l’appli ouverte, elle se lance toute seule. On a corrigé un défaut\u00a0: une simple erreur du serveur pouvait la faire disparaître pour toujours." },
  { id: "v102", date: "30 nov.", title: "Le chat revient dans le groupe", text: "L’onglet Discussion disparaît\u00a0: Chat et Scores sont de nouveau sous le jeu du jour, comme avant. Un point jaune signale un message à lire. On a aussi corrigé deux défauts\u00a0: la barre de message passait derrière les onglets, et la grille du Mot du jour s’affichait en minuscule." },
  { id: "v101", date: "30 nov.", title: "La Frise s’agrandit", text: "144 événements de plus dans La Frise, soit le double. Ils arrivent avec le jeu du 1er décembre, à 14 h 30. Si une date te paraît fausse, signale-la depuis l’écran de correction." },
  { id: "v100", date: "30 nov.", title: "Signaler une question", text: "Une réponse te paraît fausse, ou deux réponses se défendent\u00a0? Sur l’écran de correction, touche Signaler cette question et choisis la raison. Le signalement garde la question jouée et ton compte, et sert seulement à la corriger. Les points ne changent pas." },
  { id: "v99", date: "30 nov.", title: "L’accueil est de retour", text: "Un onglet Accueil, à gauche de la barre du bas, retrouve tes groupes en cartes\u00a0: le jeu du jour, qui joue et ton rang. L’appli s’ouvre dessus\u00a0: touche une carte pour ouvrir le groupe." },
  { id: "v97", date: "30 nov.", title: "La suite de leurs histoires", text: "Chaque familier a deux nouveaux chapitres\u00a0: La rencontre, après 50 parties avec lui, et Le morceau de carte, après 80. Les chapitres que tu as déjà lus ne changent pas. Ouvre sa fiche, puis Histoire." },
  { id: "v95", date: "30 nov.", title: "Tout est dans la barre du bas", text: "Quatre onglets : Aujourd’hui, Classement, Discussion et Moi. Le menu ☰ a disparu. Si tu as plusieurs groupes, tu en changes en haut de l’écran, et un point jaune montre un jeu qui t’attend. Le bouton Jouer est juste sous l’image du jeu. Dans Moi, tu retrouves ton familier, tes jeux joués, tes groupes et les réglages." },
  { id: "v94", date: "30 nov.", title: "Plus de questions", text: "Le Mot du jour passe de 10 à 60 mots par niveau, et L’intrus gagne près de 100 questions. Ces ajouts arrivent à partir du jeu du 1er décembre. Ferme l’appli et rouvre-la pour avoir les mêmes questions que ton groupe." },
  { id: "v93", date: "30 nov.", title: "Des bugs repérés plus vite", text: "Quand une erreur se produit ou qu’un score est refusé, l’appli le signale maintenant au serveur : message technique, version, type d’appareil et écran concerné, sans ton pseudo, ton e-mail ni tes messages (un score refusé reste rattaché à ta partie, pour pouvoir la corriger). Pendant la saison 3, les règles de points ne changent pas, sauf bug qui fausse un score." },
  { id: "v92", date: "30 nov.", title: "Scores perdus et petit bac", text: "On a corrigé un défaut : une manche presque parfaite pouvait dépasser d’un point le maximum, et toute la partie était alors refusée. Au petit bac, les joueurs fictifs disparaissent des groupes : chaque réponse valide vaut maintenant tous les points de sa case. Beaucoup plus de prénoms et de personnalités sont reconnus." },
  { id: "v91", date: "30 nov.", title: "Boost, classement et petit bac", text: "Le boost est maintenant disponible une fois par saison dans chaque groupe, et son bouton se voit mieux. Le classement reste visible jusqu’au dernier jour. Au petit bac, beaucoup plus de marques sont reconnues, ainsi que d’autres sports, plats, fruits, légumes et chanteurs ; « L’Oréal » compte bien pour la lettre L. La notification « Tu ripostes ? » n’arrive que s’il te reste un essai." },
  { id: "v87", date: "26 nov.", title: "Pourquoi le classement a changé", text: "Un rattrapage pouvait rapporter plus de boussoles que le gagnant du jour, sans que personne n’en perde. Ce n’était pas juste, on a corrigé. Il n’y a plus qu’un classement par jour : si un rattrapage fait mieux que toi, tu recules. Le calcul change aussi : jusqu’à 200 boussoles par jeu, la moitié selon ta place, la moitié selon ton score, quel que soit le nombre de joueurs. Le bonus de saison et le dimanche doublé restent. Toute la saison en cours est recalculée avec ces règles, pour tout le monde : des totaux, des places et des victoires du jour changent, à la hausse comme à la baisse. Les scores que tu as joués ne changent pas, et les familiers, couleurs et fonds déjà débloqués restent à toi. La règle complète, avec un exemple, est dans Réglages, «\u00a0Comment sont comptés les points\u00a0?\u00a0»." },
  { id: "v90", date: "26 nov.", title: "Connexions et Sprint Capitales", text: "Dans Connexions, les cases choisies s’éclairent en doré avec une coche. Dans Sprint Capitales, l’orthographe est plus souple : une ou deux fautes passent, mais pas la capitale d’un autre pays." },
  { id: "v89",date: "26 nov.", title: "Notifications", text: "La ligne « Active les notifications » dit maintenant ce qui se passe : en attente de ta réponse, bloquées sur l’appareil, ou à réessayer. Si tu avais refusé, touche-la pour voir comment les rouvrir." },
  { id: "v85",date: "24 nov.", title: "Une saison par groupe", text: "Chaque groupe a sa propre saison de 21 jours, qui commence le jour de son lancement. Les groupes déjà créés gardent leur saison en cours. Une victoire du jour ne compte pour débloquer un familier qu’une fois le jour terminé." },
  { id: "v84", date: "23 nov.", title: "Difficulté : gros risque, grosse récompense", text: "À partir du 30 novembre, début de la saison 3, Moyen vaut ×1,5 et Difficile ×2 (Facile reste ×1). Un bon score en Difficile rapporte beaucoup plus, mais rater coûte plus cher que de rester en Facile." },
  { id: "v83", date: "23 nov.", title: "Récap de saison", text: "À la fin de la saison, ton récap s’ouvre en plein écran : ton classement, la route face à tes rivaux, ta carte postale, les médailles du groupe, l’évolution de ton familier et l’équipage de tous. Tu peux le revoir depuis le palmarès." },
  { id: "v82", date: "23 nov.", title: "Boussoles plus justes", text: "Les boussoles d’un jeu dépendent maintenant de ta place en pourcentage et de ton score, plus du nombre de joueurs : finir premier rapporte autant dans un petit groupe que dans un grand. Les jours déjà passés de la saison sont recalculés." },
  { id: "v81", date: "23 nov.", title: "Historique par groupe", text: "Dans Mes jeux joués, choisis un groupe : les jeux et les classements ne se mélangent plus. Le bouton Tous les réunit si tu préfères." },
  { id: "v78", date: "22 nov.", title: "Ton familier te suit", text: "Ton familier et son expérience sont enregistrés sur ton compte : tu les retrouves sur ton autre téléphone ou sur l’ordinateur. Tes amis voient aussi le familier que tu joues vraiment." },
  { id: "v77", date: "22 nov.", title: "Un familier, sa progression", text: "Chaque familier gagne son expérience tout seul : évolution, couleurs chromatiques et fonds se débloquent avec celui que tu joues. Change de familier quand tu veux, chacun garde son niveau." },
  { id: "v54", date: "20 nov.", title: "Graphique de saison", text: "Deux affichages : Course, avec une barre par joueur et un curseur pour revoir chaque jour, ou Courbes. Touche un joueur dans la liste pour l’afficher ou le masquer." },
  { id: "v52", date: "20 nov.", title: "Graphique de saison", text: "Les familiers avancent au bout de leur ligne, jour après jour. Une étincelle marque chaque jour gagné. Un bouton Classement mène au détail de la saison." },
  { id: "v48", date: "20 nov.", title: "Classement et jeux précédents", text: "Le classement d’un jeu affiche un podium, puis une ligne simple par joueur. Les jeux précédents se parcourent jour par jour, avec ton rang sur chaque jour. Le graphique de saison a plus de dates." },
  { id: "v47", date: "19 nov.", title: "Accueil plus rapide", text: "Le bouton Jouer remonte en haut de l’écran. Un seul bandeau s’affiche à la fois. Dans Réglages, l’essentiel passe en premier. Le classement montre le top 5 et ta ligne, et la fiche de ton familier est plus courte." },
  { id: "v44", date: "19 nov.", title: "Notifications", text: "Chaque message de ton groupe te notifie. Un GIF reçu s’annonce clairement : « Naïs a envoyé un GIF »." },
  { id: "v43", date: "19 nov.", title: "Neuf nouveaux familiers", text: "Fennec, tortue ninja, singe Wukong, paon, aigle des vents, chouette, faon, dragon-perle et colibri. Chacun a son histoire, en trois chapitres qui se débloquent à l’évolution. Le panda fait du kung-fu, le lion s’habille d’or." },
  { id: "v41", date: "19 nov.", title: "GIF et autocollants", text: "Les GIF sont là : le bouton GIF est à côté du 😀. Il y a aussi 71 autocollants, rangés par thème." },
  { id: "v39", date: "19 nov.", title: "Six jeux de plus", text: "Histoire de France, histoire du monde, sports, gastronomie, sciences et nature, langues : 41 jeux en tout, à partir du 20 novembre. Tu as raté un jour ? Rejoue le jeu de la veille." },
  { id: "v37", date: "19 nov.", title: "Fin de partie et classement", text: "Le bouton Classement reste en haut de l’écran de fin. Le 👥 sous un message montre qui a réagi. Le graphique de saison ne garde que toi et le top 3." }
];
const newsFresh = () => !!(store.profile && NEWS.length && store.profile.newsSeen !== NEWS[0].id);

function vNewsCard() {
  if (!store.profile || !store.profile.pet || !tutoState().done) return "";
  const n = NEWS[0], fresh = newsFresh();
  return `<button class="newscard ${fresh ? "fresh" : ""}" data-act="news" aria-label="Quoi de neuf ? ${esc(n.title)}${fresh ? ", nouveau" : ""}"><span class="ntx"><b>Quoi de neuf ?</b><small>${esc(n.title)}</small></span>${fresh ? `<i class="ndot">Nouveau</i>` : `<span class="nchev" aria-hidden="true">›</span>`}</button>`;
}
function vAgenda(k) {
  const A = AGENDA.filter(a => a.d >= k); if (!A.length) return "";
  return `<section class="agd"><h4 class="sht">Ce qui arrive</h4><ol>${A.map(a => { const D = parseKey(a.d); return `<li><time datetime="${a.d}"><small>${esc(D.toLocaleDateString("fr-FR", { weekday: "short" }))}</small><b>${D.getDate() === 1 ? "1er" : D.getDate()}</b><small>${esc(D.toLocaleDateString("fr-FR", { month: "short" }))}</small></time><span><b>${esc(a.t)}</b><small>${a.d === k ? "Aujourd’hui · " : ""}${esc(a.s)}</small></span></li>`; }).join("")}</ol></section>`;
}
function vNewsSheet() { // « Quoi de neuf ? » : uniquement les nouveautés
  const seen = (ui.newsBefore !== undefined ? ui.newsBefore : (store.profile && store.profile.newsSeen)) || "";
  const idx = NEWS.findIndex(n => n.id === seen), unseen = idx < 0 ? NEWS.length : idx; // les entrées au-dessus de la dernière vue sont « nouvelles »
  const entry = (n, i) => `<li class="nentry ${i < unseen ? "new" : ""}"><div class="nh"><b>${esc(n.title)}</b><span>${esc(n.date)}${i < unseen ? ` · <em>nouveau</em>` : ""}</span></div><p>${esc(n.text.replace(/« /g, "«\u00a0").replace(/ »/g, "\u00a0»"))}</p></li>`;
  // les 5 plus récentes (et toutes les nouvelles) ; le reste est replié pour alléger la page
  const k = today(), L = NEWS.map((n, i) => ({ n, i })).filter(x => !x.n.cal || x.n.cal < k), rec = L.filter((x, j) => j < 5 || x.i < unseen), anc = L.slice(rec.length), recent = rec.map(x => entry(x.n, x.i)).join(""), older = anc.map(x => entry(x.n, x.i)).join("");
  return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Quoi de neuf\u00a0?" data-stop>
    ${shTop("Quoi de neuf\u00a0?")}
    ${vAgenda(k)}<h4 class="sht">Déjà là</h4><ul class="nlist">${recent}</ul>
    ${older ? `<details class="nolder"><summary>Nouveaut\u00e9s plus anciennes (${anc.length})</summary><ul class="nlist">${older}</ul></details>` : ""}</div></div>`;
}
function vMustSheet() { // « Les indispensables » : uniquement ce qu'il faut pour que le jeu se passe bien
  const must = MUST.map(([t, d], i) => `<li><span class="in num">${i + 1}</span><span class="tx"><span><b>${esc(t)}</b></span><small>${esc(d)}</small></span></li>`).join("");
  return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Les indispensables" data-stop>
    ${shTop("Les indispensables", "Pour que le jeu se passe bien.")}
    <ol class="isteps">${must}</ol></div></div>`;
}function openNews() {
  if (!store.profile) return;
  ui.newsBefore = store.profile.newsSeen || ""; // pour garder le repère « nouveau » le temps de la lecture
  store.profile.newsSeen = NEWS[0].id; save(); ui.sheet = "news"; render();
}

/* ---------- « Les indispensables » sur l'accueil : les 3 réglages qui comptent, cochés quand c'est fait ---------- */
// la ligne « notifications » dit toujours ce qui se passe : sans ça, un toucher sans résultat ressemblait à un bouton mort (v89)
function pushRowText(base) {
  if (PUSH.on || pushNeedsInstall()) return base;
  if (PUSH.busy) return "Activation… réponds à la question du navigateur (parfois une cloche près de l’adresse).";
  if (pushSupported() && Notification.permission === "denied") return "Bloquées sur cet appareil : touche pour voir comment les rouvrir.";
  return PUSH.msg || base;
}
function mustState() { // [{ ok, title, small, act }] : seulement ce qui s'applique à cet appareil
  const rows = [];
  if (srvOn()) rows.push({ ok: !!(SRV.sess && SRV.sess.user && SRV.sess.user.email), title: "Relie ton e-mail", small: "Sans ça, un téléphone perdu, c’est un profil perdu.", act: "acct" });
  if (typeof installWanted === "function" && isMobileDev()) rows.push({ ok: isStandalone(), title: "Installe l’appli", small: "Sur l’écran d’accueil, en plein écran.", act: "installpage" });
  if (srvOn() && typeof pushSupported === "function" && PUSH.checked && (pushSupported() || pushNeedsInstall())) rows.push({ ok: !!PUSH.on, title: "Active les notifications", small: pushRowText("Jeu à 14\u00a0h\u00a030, messages du groupe."), act: pushNeedsInstall() ? "installpage" : "pushon" });
  return rows;
}
function vMust() {
  if (!store.profile || !store.profile.pet || !tutoState().done) return "";
  const rows = mustState(), todo = rows.filter(r => !r.ok);
  if (!todo.length) return `<button class="newscard mustok" data-act="must" aria-label="Les indispensables : tout est en ordre"><span class="ntx"><b>Les indispensables</b><small>Tout est en ordre.</small></span><span class="nchev" aria-hidden="true">›</span></button>`;
  return `<section class="must" aria-label="Les indispensables"><div class="musttop"><b>Les indispensables</b><button class="linkbtn" data-act="must">Tout voir</button></div>${rows.map(r => `<button class="mrow ${r.ok ? "ok" : ""}" data-act="${r.act}"><span class="mchk" aria-hidden="true">${r.ok ? "✓" : ""}</span><span class="ntx"><b>${esc(r.title)}</b><small>${esc(r.small)}</small></span>${r.ok ? "" : `<span class="nchev" aria-hidden="true">›</span>`}</button>`).join("")}</section>`;
}
/* ---------- un seul bandeau à la fois dans le groupe (priorité : fin de saison, nouveauté débloquée, récap, installation, notifications, accueil en ligne, nouveautés) ---------- */
function groupNotice() {
  return [seasonBanner(), tutoNotice(), recapCard(), installNotice(), pushNotice(), onlineNotice(), vNewsCard()].find(Boolean) || "";
}
/* ---------- fenêtre « Sauvegarde du compte » : relier son e-mail en un toucher ---------- */
function vAcctSheet() {
  return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Sauvegarde du compte" data-stop>
    ${shTop("Relie ton e-mail", "Pour retrouver ton profil sur un autre téléphone.")}
    ${accountSheetBlock()}</div></div>`;
}
/* ---------- Réglages : l'essentiel d'abord, avec l'état de chaque point ---------- */
function vEtat() { // Compte, Notifications, Application : une seule ligne chacun, l'état dessous et la page derrière (pO_interface.js)
  const online = srvOn(), email = online && SRV.sess && SRV.sess.user && SRV.sess.user.email, rows = [], app = mobileSheetBlocks();
  rows.push({ ok: !!email, t: "Compte", v: email ? `E-mail relié · ${maskEmail(email)}` : online ? "E-mail à relier" : "Hors ligne", pg: "set:compte" });
  if (online) rows.push({ ok: !!PUSH.on, t: "Notifications", v: PUSH.on ? "Activées" : pushSupported() || pushNeedsInstall() ? pushRowText("À activer") : "Pas disponibles sur cet appareil", non: !pushSupported() && !pushNeedsInstall(), pg: "set:push" });
  if (isMobileDev() || app) rows.push({ ok: !isMobileDev() || isStandalone(), t: "Application", v: !isMobileDev() ? "Vibrations et installation" : isStandalone() ? "Installée" : "À installer sur l’écran d’accueil", pg: app ? "set:app" : "" });
  return rows.map(r => ({ t: esc(r.t), s: esc(r.v), act: r.pg ? "setpg" : "", dv: r.pg, ic: r.ok ? "✓" : r.non ? "–" : "!", cls: r.ok ? "ok" : r.non ? "neu" : "todo" }));
}
