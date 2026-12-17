# Plan : le dimanche devient « La Grande Expédition » (phase 2)

Rédigé le 17 décembre 2026. **À valider par Chems avant tout code.** La phase 1 (habillage doré, frise Départ / Traversée / Sommet) est dans la PR v132.

## 1. Le principe (validé par Chems le 17 décembre 2026)
Le dimanche garde l'ossature du Méga-quiz (3 manches, un seul essai, boussoles ×2, difficulté choisie avant chaque manche), mais chaque manche devient **un acte, un vrai mini-jeu travaillé** dans l'esprit Méridien (cartes, voyage, temps, risque). Pas de thème imposé (pas de « dimanche Afrique » ni de « dimanche Europe ») : les lieux et les époques varient librement.

**Règle ajoutée par Chems : d'un dimanche à l'autre, ce ne sont PAS les mêmes mini-jeux.**

### La rotation des actes
- Une **réserve d'au moins 9 actes** (3 par emplacement : Départ, Traversée, Sommet), pour qu'un acte ne revienne que rarement.
- Chaque dimanche, le trio est tiré par une graine fixée par la date : **tous les joueurs ont le même dimanche**, comme aujourd'hui.
- Règle de tirage : un acte joué lors des **2 derniers dimanches** n'est pas retiré, et deux dimanches de suite n'ont jamais le même trio. Avec 3 actes par emplacement, un acte revient au plus tous les 3 dimanches ; on en ajoute avec le temps.
- Les noms Départ, Traversée, Sommet sont des **emplacements** (rythme de la partie : on explore, on avance, on mise), pas des jeux.

| Emplacement | Acte | Principe | Base existante |
|---|---|---|---|
| Départ | La Piste | Lieu mystère : les indices rétrécissent la zone, on pose son repère quand on veut (plus tôt = plus de points) | La Carte, Distance |
| Départ | Le Pays caché | Silhouette qui se dévoile par morceaux ; deviner avant la fin | Pays mystère, Silhouettes |
| Départ | Le Cliché | Détails d'un lieu qui s'élargissent (zoom arrière), le trouver sur la carte | à créer |
| Traversée | Le Convoi | Pays A vers pays B par les frontières, avec obstacles qui ferment des frontières, route animée | Itinéraire |
| Traversée | Le Télégraphe | Messages à ordonner pour reconstituer un trajet d'explorateur | Classement, Frise |
| Traversée | La Boussole folle | Retrouver la direction (cap) et la distance vers une ville depuis le point de départ | Distance |
| Sommet | La Mise | Estimations chiffrées ou datées, avec mise et fourchette | Le Cap |
| Sommet | La Frise vivante | Événements à insérer un à un dans sa ligne du temps, marches qui s'effondrent si faux | La Frise |
| Sommet | Le Tout ou rien | Série de questions, on peut doubler ou tout perdre à chaque palier | Méga-quiz, mise |

Les neuf actes sont des **propositions** : on en prototype d'abord trois (un par emplacement) pour juger l'esprit, puis on complète la réserve.

## 2. Ce que ça ne change pas (règles gelées : saison 3 jusqu'au 20 décembre)
- Un seul essai, boussoles ×2, serveur seul juge.
- Même total maximum qu'aujourd'hui : chaque acte est ramené à 400 points maximum avant difficulté, comme une manche du Méga-quiz actuel. **Le serveur accepte déjà ces scores** (il vérifie seulement `points ≤ max du format × coefficient` par manche) : **aucune migration pour la phase 2**, le format reste `megaquiz` côté serveur.
- Activation par date (`EXPED_FROM = "2027-01-03"`, comme `MEGA_FROM` en v123) : les dimanches passés, dont les 20 et 27 décembre, ne changent pas.

## 3. Ce qu'il faut construire (côté appli)
1. **Un moteur « Expédition »** qui, à chaque manche, délègue au moteur de l'acte (`carte`, `itin`, `frise`). Point délicat : ces moteurs lisent `FORMATS[g.fmt]` (thèmes, nombre de questions, maximum). Approche retenue : pendant un acte, `g.fmt` prend le format de l'acte et revient à `megaquiz` en fin d'acte ; à vérifier pour ne rien casser : carnet, statistiques, chrono (`CHRONO`), jokers, bouton retour, historique.
2. **Contenu** : un jeu de données par acte (lieux, indices, frontières, événements, estimations). Les moteurs de base filtrent déjà par continent ou par thème, mais les actes tirent sur **toute la planète**, sans thème imposé.
3. **Tirage des actes** : fonction qui choisit le trio du dimanche depuis la date, sans répéter les deux derniers dimanches (voir rotation).
3. **Normalisation des points** : score de l'acte ramené à 400 pour que la difficulté d'un acte ne pèse pas plus que celle d'un autre.
4. **Écrans** : intro (les 3 actes du jour), transition entre actes (carte qui avance), finale (récap des 3 actes). Réutilise v132.
5. **Tests** : `tests/formats.navigateur.js` couvre déjà `megaquiz` ; l'étendre aux 3 actes × 3 difficultés ; test à la main sur téléphone : retour, clavier, chrono.

## 4. Durée et risques
- **Durée de partie** : trois mécaniques de 3 à 4 minutes chacune, soit 10 à 12 minutes, contre environ 6 aujourd'hui pour le Méga-quiz. À mesurer sur prototype ; réduire le nombre de questions par acte si trop long.
- **Risque principal** : le changement temporaire de `g.fmt` (statistiques, carnet). Parade : tests sur les 42 jeux + un parcours complet du dimanche en simulation.
- **Rien n'est vérifié sur iPhone réel** : à faire avant le premier dimanche.

## 5. Les phases suivantes (hors de ce plan)
- **Phase 3** : carte du groupe dévoilée ensemble (migration SQL : bonnes réponses agrégées par groupe).
- **La Frise vivante** : nouveau jeu de la semaine (migration + rotation), à activer après le 20 décembre.

## 6. Décisions à prendre
1. Premier dimanche avec les actes : **3 janvier 2027 recommandé** (le 27 décembre garde le Méga-quiz habillé en v132 : le temps de prototyper et tester sur un vrai téléphone).
2. Les 3 actes à prototyper en premier (recommandation : La Piste, Le Convoi, La Mise).
