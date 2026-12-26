# Cahier des charges

## Vision

Un rendez-vous quotidien entre amis : un jeu de culture et de géographie, le même pour tous, différent chaque jour, où l'on devient vraiment meilleur.

## Principes

1. Le jeu passe avant tout. Un ajout qui ne sert ni le jeu, ni les points, ni la clarté attend.
2. Un seul jeu par jour, deux essais, aucune série punitive, rien à acheter.
3. Les familiers et l'histoire sont des bonus. Ils ne donnent aucun point et ne bloquent rien.
4. On retire ou on regroupe avant d'ajouter.

## Boucle du jour

| N° | Exigence | Validé quand |
|---|---|---|
| B1 | Première question en 4 touches depuis l'accueil | Test automatique |
| B2 | Le bouton principal est visible sans défiler | Les 52 formats à 375 × 667 et 390 × 760 |
| B3 | Points à gagner affichés avant de choisir la difficulté | Visible à chaque manche |
| B4 | À la fin : score, rang, détail par manche, record. Rien devant | Aucune fenêtre ouverte seule |
| B5 | Le second essai a un contenu différent | Aucun contenu commun aux deux essais |
| B6 | Une partie interrompue ne donne pas d'essai de plus | Rechargement en pleine manche |

## Points

| N° | Exigence | Validé quand |
|---|---|---|
| P1 | Le maximum d'une manche est vérifié par le serveur | Envoi truqué refusé |
| P2 | Hasard : 30 % au plus en QCM, 20 % ailleurs, 15 % pour un pilier. Exception : La Mise, dimanche seulement | Robot, 40 manches par niveau |
| P3 | Un barème ne change qu'au premier jour d'une saison, sauf défaut | Date dans le code, test avant et après |
| P4 | Les points annoncés sont les points gagnés | Test, dimanche compris |
| P5 | Toute règle de points tient en une phrase à l'écran | Relecture |

## Rotation

| N° | Exigence | Validé quand |
|---|---|---|
| R1 | Trois QCM de suite au plus | Simulation des 12 pas du serveur |
| R2 | Nombre de jeux sans diviseur commun avec ces pas : 37 ou 41 | Calcul |
| R3 | Un changement de rotation ne modifie aucun jour passé | Comparaison des 60 derniers jours |
| R4 | Appli et serveur donnent le même jeu chaque jour | Comparaison sur 100 jours |

## Jeux

Seuils d'entrée : voir la stratégie. Chaque jeu gardé a une exigence prioritaire.

| Jeu | Exigence prioritaire | Seuil |
|---|---|---|
| La Dérive | Taille minimale de la silhouette | Plaisir et prise en main à 7 |
| Pays mystère | Afficher les pays déjà éliminés en grisé | Plaisir et prise en main à 7 |
| Le Convoi | Prime quand on trouve le meilleur détour | Plaisir et prise en main à 7 |
| La Grande Expédition | Rappeler la règle avec un exemple avant chaque manche | Plaisir et prise en main à 6 |
| Connexions | Atteindre 100 grilles | Plaisir et prise en main à 7 |
| Le Cap | Atteindre 200 questions | Plaisir et prise en main à 7 |
| La Piste | Des lieux propres | Plaisir et prise en main à 7 |
| La Carte | Passer à 3 lieux et montrer l'écart en kilomètres comparé à son record | Plaisir et prise en main à 7 |
| La Frise vivante | Pouvoir s'arrêter et garder ses points | Plaisir et prise en main à 7 |
| La Boussole folle | Une manche d'essai guidée la première fois | Plaisir et prise en main à 6 |
| Classement | Compter les inversions (dès le 11 janvier) | Plaisir et prise en main à 6 |
| Sprint Carte | Tolérance portée à 22 px pour tous les petits pays | Plaisir et prise en main à 6 |
| Qui est né avant ? | Alterner personnes, événements et œuvres dans une même manche | Plaisir et prise en main à 6 |
| Vrai ou faux | Absorber Blocs et alliances comme thème | Plaisir et prise en main à 6 |
| Le Mot du jour | Relier le mot à une anecdote de voyage | Plaisir et prise en main à 6 |
| Qui suis-je ? | 3 énigmes par manche et plus de contenu | Plaisir et prise en main à 6 |
| Plus ou moins | Une seconde chance | Plaisir et prise en main à 6 |
| La Frise | 3 dates par manche | Plaisir et prise en main à 6 |
| Coalition | Essai un dimanche, puis la semaine | Plaisir et prise en main à 6 |
| Distance | Afficher une distance de référence | Plaisir et prise en main à 6 |
| Chaîne de mots | Prime aux lettres rares plutôt qu'à la quantité | Plaisir et prise en main à 6 |
| Top 10 | Atteindre 100 listes | Plaisir et prise en main à 6 |
| Anagrammes | Toucher les tuiles pour écrire | Plaisir et prise en main à 6 |
| Drapeaux | Alterner : du pays vers le drapeau | Plaisir et prise en main à 6 |
| Voisins | Pas de pays à moins de 3 voisins, et montrer la carte à la correction | Plaisir et prise en main à 6 |
| L'intrus | Après la réponse, faire choisir le lien pour une prime | Plaisir et prise en main à 6 |
| Silhouettes | Réduire la forme sur petit écran | Plaisir et prise en main à 6 |
| Le Quiz éclair | Trois premières secondes sans perte de points | Plaisir et prise en main à 6 |
| Le Petit Bac | Prime quand personne d'autre dans le groupe n'a la même réponse | Plaisir et prise en main à 6 |
| Le Fleuve | 30 fleuves | Plaisir et prise en main à 6 |
| Sprint Capitales | Atteindre le maximum avec 15 réponses au lieu de 20 | Plaisir et prise en main à 6 |
| Relier | Trois erreurs maximum, puis plus de paires à droite que de solutions | Plaisir et prise en main à 6 |
| La Mise | Mettre la correction en ligne, puis surveiller | Plaisir et prise en main à 6 |
| Rébus emoji | Réponse libre, puis 4 choix pour la moitié des points | Plaisir et prise en main à 6 |

Les deux jeux repensés :
- **Rébus emoji** : réponse libre d'abord ; une faute de frappe acceptée ; « Voir les choix » divise les points par deux ; réponse refusée signalable.
- **Le Petit Bac** : huit champs au plus ; prime d'originalité calculée à la clôture du jour ; jamais au-dessus du maximum de la manche.

## Contenu

| N° | Exigence | Validé quand |
|---|---|---|
| C1 | Deux passages au moins par jeu, quatre pour un pilier | Comptage à la construction |
| C2 | Aucun énoncé identique entre deux jeux | Comptage à la construction |
| C3 | Paires très proches acceptées une par une | Liste d'exceptions |
| C4 | Une explication utile par question | 252 QCM à compléter : explication absente ou de moins de 26 caractères |
| C5 | Deux sources pour un fait nouveau | Relecture |
| C6 | La Carte : aucun continent au-dessus de 25 % des lieux | Comptage |
| C7 | Réussite réelle : Facile > Moyen > Difficile | Bloc 7 de `stats.sql`, chaque saison |

**Objectifs de volume** : Connexions 100 grilles, Top 10 100 listes, Le Cap 200 questions, Qui suis-je 220 énigmes, Relier 300 paires, Le Fleuve 30, La Carte 316 lieux.

## Familiers

- F1 : une réaction par partie, après le score, en une phrase.
- F2 : aucune fenêtre du familier ne s'ouvre seule pendant ou juste après une partie.
- F3 : aucun effet sur les points, la difficulté ou le classement.
- F4 : l'évolution dépend des parties jouées, pas du temps passé.

## Histoire

- H1 : jamais nécessaire pour comprendre un jeu.
- H2 : une phrase au plus dans une partie, le dimanche de préférence.
- H3 : aucun texte public ne révèle les secrets du monde.
- H4 : tout texte nouveau respecte l'Atlas.

## Écran et accessibilité

- E1 : cibles de 44 × 44 au moins ; tolérance de 22 px autour des petits pays.
- E2 : contraste de 4,5 pour 1, texte de 12 px au moins, rien par la couleur seule.
- E3 : le bouton Retour ferme toujours l'écran ouvert.
- E4 : Classement a une seule rangée d'onglets ; le podium se voit sans défiler.

## Technique

- T1 : une seule page, sans dépendance extérieure, jouable hors ligne.
- T2 : la publication s'arrête si un test échoue.
- T3 : migration du serveur avant la publication de l'appli, jamais après.
- T4 : les parties passées restent lisibles après toute fusion de jeux.
- T5 : un nouveau jeu tient dans son fichier et déclare son format, sa durée et son moteur.

## Contrôle avant mise en ligne

1. Toutes les suites de tests passent.
2. Le jeu du jour et celui du dimanche suivant sont joués en entier.
3. Deux essais, rechargement, historique et classement vérifiés.
4. Essai sur un iPhone et un Android.
5. Journal d'erreurs relu 48 heures après.

## Hors du projet

Entraînement libre et liste des jeux, duel entre amis, achats, notifications en plus, jeux de pur réflexe, niveau de familier qui donne des points, réécriture de l'application, nouveaux familiers avant la fin de la P1.
