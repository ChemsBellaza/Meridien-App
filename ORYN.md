# Méridien — Oryn : consignes pour générer les images

## Référence
- Fiche de référence : `design/oryn/oryn-reference-fiche3.png`
- À joindre à chaque génération (paramètre `referenceImages`, chemin absolu).

## Personnage
Oryn, Gardien des Lueurs : esprit renard-lynx, petit et expressif.
- Pelage fauve-orangé chaud, poitrail et ventre crème
- Visage court et triangulaire, petites marques sur le front, moustaches
- Grandes oreilles à pinceaux brun foncé
- Yeux ambrés, pattes brun foncé
- Cape sarcelle et vert sauge, bords en plumes, fermoir feuille en laiton
- Queue en panache à pointe lumineuse ambrée, parfois avec une petite lanterne

## Style
Animation japonaise 2D, contours dessinés à la main, aquarelle et gouache chaudes,
expressions très marquées, poses dynamiques.
À éviter : rendu 3D, style vectoriel, museau long de renard réaliste, texte non demandé.

## Outil
- Modèle : `gemini-3-pro-image` (toujours le préciser)
- Format : 1:1 pour une illustration, 3:2 pour une planche
- Sortie Gemini en JPEG ; convertir en PNG seulement sur demande

## Règles
- Une image à la fois, à faire valider avant la suivante.
- Chaque appel est facturé : ne pas relancer en boucle après une erreur.
- Ne jamais écraser une image existante.
- Ne jamais écrire la clé API dans le projet, un script ou un commit.

## Modèle de prompt
> Using the attached reference sheet, draw the same character Oryn (same face, fur,
> ears, cloak, clasp and tail). Scene: [décrire la scène]. Expressive 2D Japanese
> animation style, hand-drawn linework, warm watercolor-gouache colors. A single
> full-bleed scene, no text, no border.
