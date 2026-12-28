# Organisation du projet

**Conclusion : pas de réécriture.** L'architecture actuelle porte toute la feuille de route. Il faut protéger la publication, contrôler le contenu et garder les moteurs de jeu séparés.

## État des parties

| Partie | Constat | Décision |
|---|---|---|
| Moteurs de jeu | Un objet par jeu, mêmes fonctions (construire, afficher, agir). Les jeux récents ont leur fichier `pN_` | **Garder**, c'est la meilleure partie |
| Anciens moteurs | `pE_engines.js` (890 lignes) et `pN_engines.js` (457) en réunissent beaucoup | Sortir un jeu quand on le modifie, pas avant |
| Points | Un seul point de passage, `award()`, borné au maximum | Garder |
| Rotation | Calculée côté appli et côté serveur | Garder, avec un test qui compare les deux |
| Contenu | Une quinzaine de fichiers, formats différents, rangés par date d'ajout | Ne pas déplacer ; ajouter un contrôle commun |
| Données du joueur | `store`, cité 330 fois, avec un numéro de version | Garder ; champs nouveaux facultatifs |
| Serveur | `pS_server.js` (809 lignes), 29 migrations lancées à la main | Garder ; noter ce qui est appliqué |
| Familiers et histoire | Une vingtaine de fichiers | Indépendants du jeu, à garder ainsi |
| Écrans | `p5_ui.js`, `pO_nav.js`, `pZ_season.js` | Alléger Classement et Moi |
| Images | 18 Mo hors de la page, chargées à la demande | Garder |
| Tests | Formats, barèmes et lien passent ; smoke, a11y et maps échouent sur des écrans qui ont changé | **Réparer d'abord** |
| Publication | Construction et mise en ligne à chaque envoi sur `main`, sans test | **Ajouter les tests** |
| Documentation | 24 documents, plusieurs audits anciens | Mettre à jour l'état des lieux, archiver |

## Dette technique, par ordre

1. Aucun test avant publication, trois suites cassées.
2. Rotation écrite à deux endroits, sans comparaison automatique.
3. Aucun contrôle du contenu : doublons, explications, volumes.
4. 256 lignes de plus de 400 caractères, difficiles à relire.
5. `docs/ETAT-DES-LIEUX.md` resté à la v43.

## Changements minimaux

| Changement | Sert à | Risque |
|---|---|---|
| Étape de tests dans `pages.yml`, avant la mise en ligne | Tout | Faible : prévoir Chromium |
| `scripts/controle-contenu` : doublons, volumes, explications | I6, I11 | Très faible |
| Test qui compare la rotation de l'appli et celle du SQL | I2, I4, I5 | Très faible |
| Table des anciens noms de jeux | I5 : garder l'historique lisible | Moyen |
| Dossier `docs/archives/` pour les audits remplacés | Clarté | Très faible |

## À partager entre les jeux

- **Encaisser ou continuer** : un bloc pour Plus ou moins et La Frise vivante.
- **Aide payante** : un bloc pour Rébus, Sprint Capitales et Anagrammes.
- **Carte** : hauteur et tolérance de toucher réglées à un seul endroit.

## À garder séparé

Familiers, histoire, cérémonie de saison, discussion : une panne chez eux ne doit jamais empêcher de jouer.

## Risques de rupture

- **Fusion des quiz** : les anciennes parties citent les anciens noms. Ne jamais supprimer un format, seulement le retirer de la rotation.
- **Rotation** : changer l'ordre sans date modifierait les jours passés et le rattrapage de trois jours. Le serveur a déjà connu une bascule datée (`rot_from`), à reprendre.
- **Nombre de jeux** : 36 ou 39 casseraient la rotation de certains groupes, dont le pas est un multiple de 3. Choisir 37 ou 41.
- **Joueurs avec une ancienne version** : un changement de rotation demande que l'appli soit à jour avant la date choisie.

## Façon de travailler

1. Un lot, une branche, un essai par Chems, puis `main`.
2. Migration d'abord, appli ensuite.
3. Points : seulement au premier jour d'une saison.
4. Chaque nouveau jeu passe un dimanche avant la semaine.
