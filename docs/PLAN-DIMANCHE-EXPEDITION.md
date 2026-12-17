# Plan : le dimanche devient « La Grande Expédition » (phase 2)

Rédigé le 17 décembre 2026. **À valider par Chems avant tout code.** La phase 1 (habillage doré, frise Départ / Traversée / Sommet) est dans la PR v132.

## 1. Le principe
Aujourd'hui le dimanche est un Méga-quiz : 3 manches de questions à choix. Demain il garde la même ossature (3 manches, un seul essai, boussoles ×2, difficulté choisie avant chaque manche) mais chaque manche devient **un acte avec sa propre mécanique**, dans l'esprit Méridien (cartes, voyage, temps) :

| Acte | Nom | Mécanique | Moteur existant | Ce que le joueur fait |
|---|---|---|---|---|
| 1 | Départ | La Carte | `carte` | Placer des lieux sur la carte |
| 2 | Traversée | Itinéraire | `itin` | Aller d'un pays à un autre par les frontières, en un minimum d'escales |
| 3 | Sommet | La Frise (puis La Frise vivante) | `frise` | Replacer des événements dans le temps |

Option pour l'acte 3 : Le Cap (estimer un nombre avec une fourchette), à choisir selon l'ambiance voulue : Frise = mémoire, Cap = audace.

**Un fil par dimanche** : chaque semaine une destination (Afrique, Europe, Asie, Amériques, puis Océanie / Pôles). Les trois actes partagent le thème, ce qui raconte « une expédition » au lieu de trois jeux collés. La destination s'affiche à l'intro et dans la révélation de 14 h 30.

## 2. Ce que ça ne change pas (règles gelées : saison 3 jusqu'au 20 décembre)
- Un seul essai, boussoles ×2, serveur seul juge.
- Même total maximum qu'aujourd'hui : chaque acte est ramené à 400 points maximum avant difficulté, comme une manche du Méga-quiz actuel. **Le serveur accepte déjà ces scores** (il vérifie seulement `points ≤ max du format × coefficient` par manche) : **aucune migration pour la phase 2**, le format reste `megaquiz` côté serveur.
- Activation par date (`EXPED_FROM = "2026-12-27"`, comme `MEGA_FROM` en v123) : les dimanches passés, dont le 20 décembre, ne changent pas.

## 3. Ce qu'il faut construire (côté appli)
1. **Un moteur « Expédition »** qui, à chaque manche, délègue au moteur de l'acte (`carte`, `itin`, `frise`). Point délicat : ces moteurs lisent `FORMATS[g.fmt]` (thèmes, nombre de questions, maximum). Approche retenue : pendant un acte, `g.fmt` prend le format de l'acte et revient à `megaquiz` en fin d'acte ; à vérifier pour ne rien casser : carnet, statistiques, chrono (`CHRONO`), jokers, bouton retour, historique.
2. **Contenu** : 5 destinations × 3 actes. Les moteurs filtrent déjà par continent (Itinéraire, Pays mystère) ; à vérifier pour La Carte et La Frise (thèmes, pas continents).
3. **Normalisation des points** : score de l'acte ramené à 400 pour que la difficulté d'un acte ne pèse pas plus que celle d'un autre.
4. **Écrans** : intro (destination, 3 actes), transition entre actes (carte qui avance), finale (récap des 3 actes). Réutilise v132.
5. **Tests** : `tests/formats.navigateur.js` couvre déjà `megaquiz` ; l'étendre aux 3 actes × 3 difficultés ; test à la main sur téléphone : retour, clavier, chrono.

## 4. Durée et risques
- **Durée de partie** : trois mécaniques de 3 à 4 minutes chacune, soit 10 à 12 minutes, contre environ 6 aujourd'hui pour le Méga-quiz. À mesurer sur prototype ; réduire le nombre de questions par acte si trop long.
- **Risque principal** : le changement temporaire de `g.fmt` (statistiques, carnet). Parade : tests sur les 42 jeux + un parcours complet du dimanche en simulation.
- **Rien n'est vérifié sur iPhone réel** : à faire avant le premier dimanche.

## 5. Les phases suivantes (hors de ce plan)
- **Phase 3** : carte du groupe dévoilée ensemble (migration SQL : bonnes réponses agrégées par groupe).
- **La Frise vivante** : nouveau jeu de la semaine (migration + rotation), à activer après le 20 décembre.

## 6. Décisions à prendre
1. Acte 3 : La Frise, ou Le Cap ?
2. Durée cible : environ 10 minutes, ou plus court (7 minutes, moins de questions) ?
3. Date de départ : dimanche 27 décembre, ou 3 janvier (plus de temps pour tester) ?
