# Veilleurs illustrés : proposition d'intégration et état

> 22 décembre 2026. Collection de référence approuvée par Chems (21 planches produites avec Gemini). Les dessins sont découpés, jamais redessinés.

## 1. Inventaire des planches
| Veilleur | Évolution (3 stades) | Humeurs (6) | Poses | Portrait | Vues et palette |
|---|---|---|---|---|---|
| Renard | oui | oui | oui | oui | manque |
| Loutre | oui | oui | oui | oui | manque |
| Lapin | oui | oui | manque | oui | manque |
| Ours (24 déc. : stades 2 et 3 refaits) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Tortue | oui | oui | oui | oui | oui |

Toutes sont sur papier crème, sans transparence. Les humeurs ne montrent que le stade 1.

## 2. Correspondance avec le jeu
Aucun nouveau Veilleur : tous existent déjà et leurs stades correspondent un pour un. Le second lot (douze espèces) suit la même correspondance, avec joie, tristesse, surprise et boude au stade 1.

| Clé | Stades 1, 2, 3 | État |
|---|---|---|
| `renard` | Braisille, Flamérou, Pyrénard | intégré |
| `loutre` | Ondelou, Vaguelou, Marélou | intégré |
| `lapin` | Zapin, Voltalapin, Fulgurine | intégré |
| `ours` | Caillourson, Rocours, Montourse | intégré |
| `tortue` | Givrette, Glacortue, Banquisa | intégré |
| `paon` | Paonnet, Solipaon, Héliopaon | intégré |
| `faon` | Pétalou, Floribiche, Édencerf | intégré |
| `chouette` | Hibouton, Chouplume, Athénuit | intégré |
| `aigleair` | Brisaiglon, Aquilon, Tornaigle | intégré |
| `dragonperle` | Écaillon, Dracolong, Perlodragon | intégré |
| `elephant` | Ivoirin, Mémivoire, Mammouthéon | intégré |
| `singe` | Ouki, Sunwu, Wukong | intégré |
| `colibri` | Colibrin, Colibrillant, Vibracolibri | intégré |
| `baleine` | Écumette, Sonalène, Abyssonge | intégré |
| `araignee` | Filine, Tisseline, Arachnelle | intégré |
| `cigale` | Larvette, Stridora, Chronigale | intégré |
| `koala` | Feuillon, Eucalou, Sylvoala | intégré |
| `aigle` | Plumet, Rapaçon, Altaïgle | intégré |
| `panda` | Pandoux, Pandojo, Grandmaîtrao | intégré |
| `tigre` | Ombrigre, Noctigre, Éclipsigre | intégré (avec leurs ombres) |
| `lion` | Orceau, Dorlion, Rugior | intégré |
| `fennec` | Dunette, Mirafennec, Saharaja | intégré |
| `tortueninja` | Carapin, Shinotortue, Kagetortue | intégré |
| `luciole` | Lueurette, Luminelle, Aurélume | intégré (pas de boude) |

« Bonne réponse » devient l'humeur `joy`, « mauvaise réponse » l'humeur `sad`. Pour le renard, quatre humeurs de plus servent aux autocollants du chat (malin, surprise, boude, dodo). Les autres humeurs, les poses, les portraits et les vues restent des références. Exception : le stade 1 de la tortue vient de son portrait, car il a le plastron crème et la neige de ses humeurs (la planche d'évolution montre un plastron bleu pâle).

## 3. Architecture : avant, et ce qui change
- Avant : dessin vectoriel produit par `creatureSVG` ; `petSVG` l'affiche sur tous les écrans (fiche, choix, avatars, réactions, autocollants, évolution, cérémonie).
- `src/pP6_illustres.js` enveloppe `creatureSVG`, comme les souvenirs : aucun écran n'est modifié.
- La tête d'une illustration n'est pas toujours au milieu : `hx` s'ajoute à `hr` et `hy` (`p4_draw.js`, `pP5_souvenirs.js`).
- Images : `public/veilleurs/*.webp`, 29 fichiers, 1,6 Mo au total, hors du fichier HTML, mises en cache hors ligne par `sw.js`.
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
3. Fait : les 24 espèces ont leurs trois stades et les humeurs du stade 1. L'aile droite d'Altaïgle est coupée par le bord de la planche fournie.

Format idéal : un personnage entier par image, fond uni très différent de ses couleurs, sans ombre au sol, 1 000 px de haut ou plus.

## 6. Plan
1. Fait : découpe, intégration de cinq espèces, secours, hors ligne, contrôle des écrans.
2. Décider la sortie (dès maintenant avec deux styles côte à côte, ou collection complète).
3. Compléter les humeurs, puis le chromatique, puis les autres espèces par lots.
4. À la sortie : entrée dans `NEWS` et essai sur un vrai téléphone.

**Ajouter une espèce** : déposer `<espèce>-<stade>.webp` (et `-joie`, `-triste`) dans `public/veilleurs/`, compléter `list.json`, puis la table `ILLUS` (position dans la vignette, centre et rayon de la tête).

## 7. Méthode : un Veilleur à la fois (décision de Chems, 22 décembre 2026)
Chems fournit et valide les dessins d'un Veilleur ; il est intégré, contrôlé partout, puis seulement on passe au suivant.

**Où un Veilleur apparaît** (tout passe par `petSVG`, il n'existe aucun GIF ni sprite de Veilleur dans le dépôt) : fiche, choix, évolutions, histoire et chromatique, planches, avatars (classement, chat, groupe, barre d'onglets), début et fin de partie, tutoriel, autocollants animés, animation d'évolution et de déblocage, cérémonie de saison, carte de saison à partager (image). Les GIF du chat viennent de Giphy et ne montrent pas les Veilleurs.

**Contrôle** : `scripts/veilleurs/qa.js <espèce>`, puis lecture des captures. Terminé quand : trois stades justes, joie et tristesse aux trois stades, chromatique illustrée, silhouettes, avatars, souvenirs, carte à partager, secours hors ligne, textes en accord avec le dessin.

| Veilleur | Stades | Humeurs stade 1 | Autocollants fins | Humeurs stades 2 et 3 | Chromatique |
|---|---|---|---|---|---|
| Renard (24 déc. : Pyrénard refait) | fait | fait | les six humeurs aux stades 2 et 3 | fait | images à fournir |
| Tortue des glaces (24 déc. : refaite) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Loutre (24 déc. : refaite) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Lapin (24 déc. : stade 3 refait) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Ours | fait | fait | à faire (planches déjà reçues) | images à fournir | images à fournir |
| Paon (25 déc. : refait, roue dorée au stade 3) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Faon (25 déc. : stade 3 refait) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Chouette (25 déc. : étoile, croissant et lunettes aux trois stades) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Aigle des vents (25 déc. : casque, sandales et sacoche ; stade 3 en vol) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Dragon à la perle (25 déc. : perle rayonnante au stade 3) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Colibri (25 déc. : fleur, couronnes, stade 3 épuré) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Éléphant (25 déc. : ficelle à nœuds, lecture ; Mammouthéon à quatre pattes) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Roi Singe (25 déc. : pêche, bâton et nuage ; Wukong souriant) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Baleine (25 déc. : casquette aux stades 2 et 3, bulles du chant) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Araignée (25 déc. : dessins conservés, humeurs au fil et au tricot) | dessins conservés | fait | les six humeurs aux trois stades | fait | images à fournir |
| Cigale (25 déc. : dessins conservés, sans le sablier envisagé) | dessins conservés | fait | les six humeurs aux trois stades | fait | images à fournir |
| Koala (24 déc. : stade 3 refait) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Tigre (24 déc. : refait, chacun avec son ombre) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Aigle (25 déc. : stade 3 refait avec les lunettes d'aviateur) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Panda (25 déc. : stade 3 refait, emblème d'or à la ceinture) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Fennec (25 déc. : stade 3 refait, gourde ornée d'or) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Tortue ninja (25 déc. : stade 3 refait, il fait « chut ») | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Lion (25 déc. : stade 3 refait, mèches dorées, étoile et rubis réunis) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |
| Luciole (25 déc. : portraits d'origine gardés par Chems) | fait | fait | les six humeurs aux trois stades | fait | images à fournir |

Renard, tortue, tigre, loutre, lapin, ours, koala, paon, faon, chouette, aigle des vents, dragon, colibri, éléphant, singe, baleine, araignée, cigale, aigle, panda, lion, fennec, tortue ninja et luciole V5 : `scripts/veilleurs/4-renard-v5.py`, `5-tortue-v5.py`, `6-tigre-v5.py`, `7-loutre-v5.py`, `8-lapin-v5.py`, `9-ours-v5.py`, `10-koala-v5.py`, `11-paon-v5.py`, `12-faon-v5.py`, `13-chouette-v5.py`, `14-aigleair-v5.py`, `15-dragonperle-v5.py`, `16-colibri-v5.py`, `17-elephant-v5.py`, `18-singe-v5.py`, `19-baleine-v5.py`, `20-araignee-v5.py`, `21-cigale-v5.py`, `22-aigle-v5.py`, `23-panda-v5.py`, `24-lion-v5.py`, `25-fennec-v5.py`, `26-tortueninja-v5.py` et `27-luciole-v5.py` (outils communs `v5_commun.py`), à lancer après `3-export.py`, qui réécrit sinon les anciens dessins.

**Textes du jeu à réaligner sur les dessins (à valider par Chems)** : descriptions de tortue ninja (masque rouge, deux katanas), chouette stade 2 (points de lumière sur les ailes), fennec stades 2 et 3 (écharpe, cercle d'or), panda stade 1 (poings bandés), koala stade 2 (feuilles aux oreilles, toujours absentes des nouveaux dessins), baleine stade 2 (points de lumière sur le dos, visibles seulement au stade 3), cigale stade 3 (sablier de cuivre, absent du dessin).

Tant que les humeurs des stades 2 et 3 manquent, 12 autocollants tristes et l'écran d'une mauvaise partie montrent un Veilleur souriant : à ne pas mettre en ligne en l'état.
