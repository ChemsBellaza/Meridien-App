# Veilleurs illustrés : proposition d'intégration et état

> 22 décembre 2026. Collection de référence approuvée par Chems (21 planches produites avec Gemini). Les dessins sont découpés, jamais redessinés.

## 1. Inventaire des planches
| Veilleur | Évolution (3 stades) | Humeurs (6) | Poses | Portrait | Vues et palette |
|---|---|---|---|---|---|
| Renard | oui | oui | oui | oui | manque |
| Loutre | oui | oui | oui | oui | manque |
| Lapin | oui | oui | manque | oui | manque |
| Ours | oui | oui | oui | oui | oui |
| Tortue | oui | oui | oui | oui | oui |

Toutes sont sur papier crème, sans transparence. Les humeurs ne montrent que le stade 1.

## 2. Correspondance avec le jeu
Aucun nouveau Veilleur : les cinq existent déjà et leurs stades correspondent un pour un.

| Clé | Stades 1, 2, 3 | État |
|---|---|---|
| `renard` | Braisille, Flamérou, Pyrénard | intégré |
| `loutre` | Ondelou, Vaguelou, Marélou | intégré |
| `lapin` | Zapin, Voltalapin, Fulgurine | intégré |
| `ours` | Caillourson, Rocours, Montourse | intégré |
| `tortue` | Givrette, Glacortue, Banquisa | intégré |

« Bonne réponse » devient l'humeur `joy`, « mauvaise réponse » l'humeur `sad`. Les quatre autres humeurs, les poses, les portraits et les vues restent des références. Exception : le stade 1 de la tortue vient de son portrait, car il a le plastron crème et la neige de ses humeurs (la planche d'évolution montre un plastron bleu pâle).

## 3. Architecture : avant, et ce qui change
- Avant : dessin vectoriel produit par `creatureSVG` ; `petSVG` l'affiche sur tous les écrans (fiche, choix, avatars, réactions, autocollants, évolution, cérémonie).
- `src/pP6_illustres.js` enveloppe `creatureSVG`, comme les souvenirs : aucun écran n'est modifié.
- La tête d'une illustration n'est pas toujours au milieu : `hx` s'ajoute à `hr` et `hy` (`p4_draw.js`, `pP5_souvenirs.js`).
- Images : `public/veilleurs/*.webp`, 25 fichiers, 1,4 Mo au total, hors du fichier HTML, mises en cache hors ligne par `sw.js`.
- Rien ne change dans la sauvegarde, la progression ou le serveur.

## 4. Stratégie
- Une espèce absente de `ILLUS` garde son dessin vectoriel : on avance espèce par espèce.
- Image introuvable : le dessin vectoriel la remplace, bien cadré.
- Chargement : dès qu'un Veilleur est montré en entier, ses autres images se chargent d'avance.
- Silhouette verrouillée : tirée de l'illustration.
- Effets d'évolution : l'aura reste, les éléments vectoriels par-dessus disparaissent (l'illustration a déjà les siens).
- Chromatique : dessin vectoriel conservé, faute d'illustration approuvée.
- Stades 2 et 3 : pas encore d'humeur illustrée, le Veilleur garde son illustration de repos après une bonne ou une mauvaise réponse.

## 5. Images manquantes
1. Renard, loutre, lapin, ours, tortue : joie et tristesse aux stades 2 et 3 (20 images).
2. Les mêmes en chromatique, au moins au repos (15 images).
3. Les 19 autres espèces : 3 stades, puis joie et tristesse.

Format idéal : un personnage entier par image, fond uni très différent de ses couleurs, sans ombre au sol, 1 000 px de haut ou plus.

## 6. Plan
1. Fait : découpe, intégration de cinq espèces, secours, hors ligne, contrôle des écrans.
2. Décider la sortie (dès maintenant avec deux styles côte à côte, ou collection complète).
3. Compléter les humeurs, puis le chromatique, puis les autres espèces par lots.
4. À la sortie : entrée dans `NEWS` et essai sur un vrai téléphone.

**Ajouter une espèce** : déposer `<espèce>-<stade>.webp` (et `-joie`, `-triste`) dans `public/veilleurs/`, compléter `list.json`, puis la table `ILLUS` (position dans la vignette, centre et rayon de la tête).
