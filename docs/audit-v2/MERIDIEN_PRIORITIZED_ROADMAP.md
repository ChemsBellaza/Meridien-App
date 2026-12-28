# Feuille de route

## Méthode

Chaque projet est noté de 0 à 10 sur neuf critères.

- **Valeur** = 25 % jeu + 25 % plaisir + 20 % rejouabilité + 10 % écran + 10 % cohérence + 10 % stratégie. Le jeu, le plaisir et l'envie de rejouer pèsent donc 70 %.
- **Coût** = 60 % effort + 25 % risque + 15 % dépendances.
- **Priorité** = valeur − 0,35 × coût. Le coût départage sans écraser la valeur.

La classe P0 dépend de l'urgence et du dommage actuel, pas seulement de la note. Un projet technique comme I9 a une note basse car il ne se voit pas en jeu ; il reste nécessaire.

Les notes sont des estimations de conception, à revoir après I10.

| Projet | Classe | Jeu | Plaisir | Rejeu | Écran | Cohér. | Strat. | Effort | Risque | Dép. | Priorité |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| I3. v152 en ligne | P0 | 8 | 7 | 6 | 9 | 6 | 8 | 2 | 3 | 2 | **6,5** |
| I2. Rotation alternée | P0 | 8 | 8 | 7 | 4 | 8 | 9 | 4 | 4 | 4 | **6,1** |
| I1. La Mise corrigée en ligne | P0 | 8 | 6 | 4 | 3 | 5 | 8 | 1 | 1 | 1 | **5,6** |
| I4. Six jeux du dimanche en semaine | P1 | 9 | 9 | 9 | 3 | 9 | 9 | 4 | 4 | 5 | **6,9** |
| I7. Encaisser ou continuer | P1 | 8 | 8 | 7 | 4 | 6 | 7 | 3 | 3 | 2 | **6,1** |
| I10. Vraies données et cinq joueurs | P1 | 6 | 7 | 5 | 6 | 4 | 10 | 2 | 1 | 2 | **5,6** |
| I5. Quinze QCM regroupés en cinq | P1 | 6 | 7 | 8 | 4 | 9 | 8 | 4 | 3 | 4 | **5,6** |
| I8. Rébus en réponse libre | P1 | 7 | 8 | 6 | 5 | 5 | 6 | 4 | 3 | 2 | **5,3** |
| I6. Contenu des jeux piliers | P1 | 6 | 7 | 9 | 2 | 6 | 8 | 6 | 2 | 1 | **5,2** |
| I15. Cartes plus confortables | P1 | 5 | 5 | 3 | 9 | 4 | 6 | 3 | 2 | 1 | **4,1** |
| I11. Doublons réécrits | P1 | 2 | 3 | 6 | 2 | 5 | 5 | 2 | 1 | 1 | **3,1** |
| I9. Tests avant publication | P1 | 3 | 2 | 2 | 4 | 5 | 8 | 4 | 2 | 1 | **2,3** |
| I12. L'Interrogatoire | P2 | 9 | 8 | 9 | 2 | 8 | 8 | 6 | 4 | 3 | **6,1** |
| I13. Carte des forces | P2 | 4 | 5 | 7 | 3 | 9 | 8 | 5 | 3 | 3 | **4,2** |
| I14. Prime d'originalité au Petit Bac | P2 | 6 | 7 | 6 | 2 | 7 | 6 | 7 | 6 | 6 | **3,6** |
| I17. Familier qui réagit au jeu | P3 | 1 | 4 | 2 | 2 | 6 | 3 | 2 | 1 | 1 | **2,2** |
| I16. Classement et Moi allégés | P3 | 1 | 2 | 1 | 7 | 5 | 4 | 3 | 2 | 1 | **1,7** |

## Ordre conseillé

1. **Avant dimanche 27 décembre, 14 h 30** : I1.
2. **Avant le 2 janvier** : I2.
3. **Avant le 11 janvier, début de saison** : I3 et, si tu valides les points, I7. I10 la même semaine.
4. **Janvier** : I9, I11, I15. I6 commence et ne s'arrête plus.
5. **Saison du 1er février** : I4 et I5 ensemble, dans une seule migration. Puis I8.
6. **Ensuite** : I12 en pilote un dimanche, puis I13. I14, I16 et I17 seulement si le reste tient.

**Gains rapides** : I1, I11, I17, le bloc 7 de `stats.sql` (I10).

**Règle fixe** : les points ne changent qu'au début d'une saison, sauf défaut qui fausse les scores.

## Projets

### I3. v152 en ligne (P0, 6,5)

- **Problème** : Boutons cachés dans 52 jeux, points faciles à Relier, familier devant le score.
- **Solution** : Publier la branche après un essai sur téléphone.
- **Effet attendu** : Parcours clair, points mérités dès le 11 janvier.
- **Dépend de** : Essai de Chems sur iPhone et Android
- **Risque** : Moyen : lot large, nouveaux familiers inclus
- **Terminé quand** : Une partie complète sur deux téléphones ; aucune erreur nouvelle au journal en 48 h
- **Quand** : Avant le 11 janvier
- **Effort** : 2 / 10

### I2. Rotation alternée (P0, 6,1)

- **Problème** : 11 QCM de suite en semaine du 2 au 14 janvier.
- **Solution** : Nouvel ordre à partir d'une date, côté serveur et côté appli.
- **Effet attendu** : Deux QCM de suite au plus pour les groupes d'origine, trois pour les autres.
- **Dépend de** : Migration lancée par Chems, puis publication
- **Risque** : Moyen : les jours passés doivent garder leur jeu
- **Terminé quand** : Simulation des 12 pas de rotation utilisés par le serveur : 3 QCM de suite au plus ; jeux passés inchangés
- **Quand** : Avant le 2 janvier
- **Effort** : 4 / 10

### I1. La Mise corrigée en ligne (P0, 5,6)

- **Problème** : En ligne, comparer les seuils donne la réponse.
- **Solution** : Publier seulement la correction, déjà prête.
- **Effet attendu** : Aucun point sans décision réelle ce dimanche.
- **Dépend de** : Accord de Chems
- **Risque** : Très faible : un fichier et sa version de cache
- **Terminé quand** : Aucun seuil dans la page avant la mise ; 65, 80 et 100 % ; `bareme.test.js` passe
- **Quand** : Avant dimanche 27 décembre, 14 h 30
- **Effort** : 1 / 10

### I4. Six jeux du dimanche en semaine (P1, 6,9)

- **Problème** : Les jeux les plus originaux ne servent qu'un jour par semaine, ou jamais.
- **Solution** : Ajouter La Piste, Le Convoi, La Frise vivante, La Dérive, La Boussole folle et Coalition.
- **Effet attendu** : Jeux de carte et de choix bien plus fréquents.
- **Dépend de** : I2, I5, migration `formats`
- **Risque** : Moyen : le dimanche perd un peu d'exclusivité
- **Terminé quand** : Deux essais, second essai différent, réserve d'au moins deux passages, serveur à jour
- **Quand** : Avec I5, au début d'une saison
- **Effort** : 4 / 10

### I7. Encaisser ou continuer (P1, 6,1)

- **Problème** : Une erreur annule tout à Plus ou moins.
- **Solution** : Seconde chance, puis choix d'arrêter avec ses points. Même idée pour La Frise vivante.
- **Effet attendu** : Moins de zéros, une vraie décision.
- **Dépend de** : Accord sur les points, début de saison
- **Risque** : Faible
- **Terminé quand** : Un joueur à 80 % obtient 55 à 70 % en simulation ; maximum inchangé
- **Quand** : 11 janvier si décidé à temps
- **Effort** : 3 / 10

### I10. Vraies données et cinq joueurs (P1, 5,6)

- **Problème** : Le plaisir et la difficulté n'ont jamais été mesurés.
- **Solution** : Lancer `stats.sql` (blocs 1, 2, 4 et 7) et regarder cinq personnes jouer.
- **Effet attendu** : Décisions fondées, notes de plaisir vérifiées.
- **Dépend de** : Chems, accès à la base
- **Risque** : Faible : petit nombre de joueurs
- **Terminé quand** : Tableau rempli ; dix observations écrites ; notes revues
- **Quand** : Première semaine de janvier
- **Effort** : 2 / 10

### I5. Quinze QCM regroupés en cinq (P1, 5,6)

- **Problème** : 13 quiz à thème, Citations et Sigles jouent tous pareil.
- **Solution** : Quiz des mots, des sciences, des lieux, de la culture, de l'histoire. Aucune question perdue.
- **Effet attendu** : QCM : 27 % de la rotation au lieu de 49 %.
- **Dépend de** : I2, migration, historique et carnet
- **Risque** : Moyen : garder l'affichage des anciennes parties
- **Terminé quand** : Anciennes parties lisibles ; plus de questions par thème ; 10 QCM sur 37 jeux ; 37 est premier, ce que les pas de rotation exigent
- **Quand** : Avec I4
- **Effort** : 4 / 10

### I8. Rébus en réponse libre (P1, 5,3)

- **Problème** : Les quatre choix donnent la réponse.
- **Solution** : Écrire sa réponse ; demander les choix coûte la moitié des points.
- **Effet attendu** : Un vrai déclic.
- **Dépend de** : Variantes acceptées pour 108 rébus
- **Risque** : Moyen : réponses justes refusées
- **Terminé quand** : Fautes de frappe tolérées ; réponse refusée signalable
- **Quand** : Après I5
- **Effort** : 4 / 10

### I6. Contenu des jeux piliers (P1, 5,2)

- **Problème** : Les meilleurs jeux ont les plus petites réserves.
- **Solution** : 100 grilles, 100 listes, 200 questions pour Le Cap, 220 énigmes, 30 fleuves, 300 paires.
- **Effet attendu** : Plus de six mois sans répétition.
- **Dépend de** : Relecture de Chems
- **Risque** : Faible : erreurs de fait
- **Terminé quand** : Deux sources par fait ; contrôle des doublons ; relecture
- **Quand** : En continu, 20 contenus par jeu et par semaine
- **Effort** : 6 / 10

### I15. Cartes plus confortables (P1, 4,1)

- **Problème** : Carte trop petite et petits pays durs à toucher.
- **Solution** : Carte plus haute, tolérance de 22 px pour tous les petits pays.
- **Effet attendu** : Moins d'erreurs injustes.
- **Dépend de** : Aucune
- **Risque** : Faible
- **Terminé quand** : Tolérance de 22 px autour de chaque petit pays ; contrôle à 375 × 667
- **Quand** : Janvier
- **Effort** : 3 / 10

### I11. Doublons réécrits (P1, 3,1)

- **Problème** : 37 énoncés dans plusieurs jeux, 58 paires proches.
- **Solution** : Réécrire, puis contrôler à chaque construction.
- **Effet attendu** : Moins de déjà-vu.
- **Dépend de** : Aucune
- **Risque** : Très faible
- **Terminé quand** : Aucun énoncé identique ; paires proches acceptées une par une
- **Quand** : N'importe quand
- **Effort** : 2 / 10

### I9. Tests avant publication (P1, 2,3)

- **Problème** : Le site se publie sans aucun test, et trois suites sont cassées.
- **Solution** : Réparer les suites, puis bloquer la publication si elles échouent.
- **Effet attendu** : Moins de défauts visibles par les joueurs.
- **Dépend de** : Aucune
- **Risque** : Faible
- **Terminé quand** : Toutes les suites passent ; un échec empêche la mise en ligne
- **Quand** : Dès que I1 à I3 sont en ligne
- **Effort** : 4 / 10

### I12. L'Interrogatoire (P2, 6,1)

- **Problème** : Aucun jeu de pure déduction par questions.
- **Solution** : Un pays caché parmi 12 : choisir ses questions, éliminer, accuser.
- **Effet attendu** : Un jeu profond de plus, propre au Méridien.
- **Dépend de** : Données des pays fiables ; I10
- **Risque** : Moyen : équilibre à trouver
- **Terminé quand** : Note de plaisir d'au moins 7 avec cinq joueurs ; hasard sous 15 %
- **Quand** : Un dimanche de février
- **Effort** : 6 / 10

### I13. Carte des forces (P2, 4,2)

- **Problème** : Aucune trace de ce qu'on sait mieux qu'avant.
- **Solution** : Régions et thèmes qui se colorent selon ses réussites, dans Moi.
- **Effet attendu** : Un but long lié au jeu, pas à la répétition.
- **Dépend de** : Enregistrer le résultat par thème
- **Risque** : Moyen : charge d'un écran de plus
- **Terminé quand** : Remplace le carnet au lieu de s'ajouter ; aucune récompense en points
- **Quand** : Après I4 et I5
- **Effort** : 5 / 10

### I14. Prime d'originalité au Petit Bac (P2, 3,6)

- **Problème** : Une réponse rare ne vaut pas plus.
- **Solution** : Prime quand personne du groupe n'a la même réponse, calculée à la fin du jour.
- **Effet attendu** : Le jeu de groupe retrouve son sel.
- **Dépend de** : Serveur, réponses enregistrées
- **Risque** : Élevé : points modifiés après coup
- **Terminé quand** : Calcul à la clôture ; maximum respecté ; expliqué au joueur
- **Quand** : Printemps
- **Effort** : 7 / 10

### I17. Familier qui réagit au jeu (P3, 2,2)

- **Problème** : Réactions générales.
- **Solution** : Une phrase au record, une pour un pari réussi. Aucun écran.
- **Effet attendu** : Lien plus fort.
- **Dépend de** : v152 en ligne
- **Risque** : Très faible
- **Terminé quand** : Jamais plus d'une phrase ; jamais avant le score
- **Quand** : Quand on veut
- **Effort** : 2 / 10

### I16. Classement et Moi allégés (P3, 1,7)

- **Problème** : Deux rangées d'onglets, neuf lignes dans Moi.
- **Solution** : Une rangée d'onglets ; Récap et Mes jeux joués regroupés.
- **Effet attendu** : Lecture plus rapide.
- **Dépend de** : Accord de Chems
- **Risque** : Faible
- **Terminé quand** : Podium visible sans défiler
- **Quand** : Après janvier
- **Effort** : 3 / 10
