# Audit du gameplay et du lien avec le familier (25 décembre 2026)

Branche `claude/veilleurs-illustres`, version 151, pas encore sur `main`.

## 1. Audit

Fait dans l'application ouverte dans un navigateur, en local et en ligne simulé, avant et après avoir joué.

| Gravité | Constat | État |
|---|---|---|
| Haute | L'histoire et les évolutions étaient repliées tout en bas de la fiche, sous le catalogue d'espèces | Corrigé |
| Haute | Les chapitres 4 à 8 s'ouvraient sans que rien ne le dise | Corrigé |
| Haute | Le joueur ne voyait pas combien de parties il lui restait avant la prochaine évolution | Corrigé |
| Haute | Ce que le joueur apprend était gardé, puis ne servait jamais | Corrigé (carte à deux) |
| Moyenne | Toucher le familier ne faisait rien ; ses 18 expressions se voyaient très peu | Corrigé |
| Moyenne | Mon profil : 4 chiffres avaient l'air de boutons et ne faisaient rien | Corrigé (simples chiffres) |
| Moyenne | Réactions du chat plus petites que 44 px | Corrigé |
| Basse | Lion : « mèche d'or » au chapitre 4, contraire au nouveau récit | Corrigé |
| Moyenne | `npm test` : smoke, a11y et maps échouent, déjà le cas sur `main` | Ouvert |
| Basse | Paon, stade 3 verrouillé : la vignette ronde est une ombre pleine, sans forme reconnaissable | Ouvert |

Aucune erreur, aucun écran vide, aucune impasse et aucun retour sans effet dans les parcours automatiques.

### Idées de jeux évaluées

| Idée | Décision | Pourquoi |
|---|---|---|
| Se souvenir ensemble | Retenu | Naît des parties déjà jouées, change chaque jour, colle à l'histoire du monde |
| Nourrir ou soigner le familier | Écarté | Corvée quotidienne, sans rapport avec apprendre |
| Exploration ou expéditions | Écarté | Double le dimanche et demande beaucoup de contenu |
| Duel entre familiers | Écarté | Contraire à la règle « pas de duel entre amis » |
| Memory, réflexes | Écarté | Génériques, sans lien avec l'univers |

## 2. Réalisation

- **Fiche** : le familier, la prochaine étape avec le nombre de parties restantes, son histoire, votre carte, ses évolutions. Changer de familier ou de style est replié en dessous.
- **Toucher le familier** : il change d'expression et répond, au doigt comme au clavier.
- **Son histoire** : lecteur illustré, un chapitre à la fois, badge « Nouveau », annonce en fin de partie. Les textes sont ceux qui existaient.
- **Votre carte** : après le jeu du jour, 3 questions sur ce que tu as appris. Un souvenir retrouvé redessine un point ; 12 points font une carte.

Choix faits :
- La carte ne donne ni points, ni boussoles, ni évolution, ni place au classement. La règle « un seul jeu jouable par jour » porte sur le jeu qui compte : la carte rejoue le passé, elle n'ouvre aucun jeu.
- Pas de pénalité si on se trompe ou si on saute un jour.
- Aucune migration, ni locale ni serveur : les nouveaux champs sont facultatifs. Le nombre de souvenirs et les chapitres lus passent par `pet_book`, déjà synchronisé ; la séance du jour et les souvenirs restent sur l'appareil.

### Tests

- `tests/lien.test.js` : 30 vérifications, toutes bonnes (partie jouée jusqu'au bout, chapitre annoncé et lu, reprise après rechargement, double appui, une fois par jour, carte terminée, fusion entre appareils, anciens souvenirs, 24 familiers et leurs 8 chapitres à 360 px).
- Parcours automatique : 1 069 appuis, aucune erreur ni impasse.
- Tous les formats rejoués : 4 × 78 parties, aucun échec.
- Captures relues en clair (renard, paon) et en sombre (loutre).

### Limites

- Pas testé sur un vrai téléphone, ni avec un vrai compte en ligne (serveur simulé).
- Les anciens souvenirs sont en partie réutilisables ; le jeu est plus riche après quelques nouvelles parties.
- Certains jeux ne produisent pas de questions (Le compte est bon, Anagrammes, Petit Bac, distances) : la carte puise alors dans les jours passés, ou attend.
- Deux appareils le même jour permettent deux séances ; sans effet sur le classement.

## 3. Feuille de route

1. Essai sur un iPhone et un Android, avec un vrai compte.
2. Réparer `npm test`.
3. Après deux semaines, regarder si la carte est utilisée ; sinon la simplifier ou la retirer.
4. Relire ses cartes terminées, avec les souvenirs qui les composent.
5. Illustrations propres aux chapitres (aujourd'hui, ce sont les images existantes mises en scène).

## 4. Avis honnête

La fiche et les chapitres améliorent nettement l'application : tout existait déjà, mais restait caché. C'est surtout du rangement, donc peu de risque.

La carte à deux est un pari. Elle donne un but à ce qu'on apprend et ajoute une trentaine de secondes par jour, mais c'est une chose de plus dans l'application. Seul l'usage dira si elle mérite sa place. Son bouton sur « Aujourd'hui » n'apparaît que lorsqu'il y a quelque chose à faire.

Les réactions du familier sont un plaisir de quelques jours ; elles ne feront pas revenir quelqu'un à elles seules.
