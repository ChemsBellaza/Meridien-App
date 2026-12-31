# Contenu : d'où viennent les questions, comment elles entrent dans le jeu (v169)

Règle : **rien n'entre dans le jeu sans être passé par les quatre étapes ci-dessous.** Un texte proposé par une IA reste une proposition tant que Chems n'a pas relu et validé la PR.

Israël n'est pas dans le jeu (décision de Chems) : ni question, ni réponse. `tests/retrait.test.js` le vérifie.

## Les fichiers
- `contenu/cap-*.txt` : Le Cap et La Mise. `question | valeur | unité | largeur de l'échelle | anecdote | page qui confirme` (page de Wikipédia en français, sauf préfixe `en:`).
- `contenu/quiz-remplacements.txt` : quiz et citations. `question | bonne | faux | faux | faux | anecdote | page`.
- `contenu/lot2-<jeu>.txt` : jeux de culture, 16 questions de plus par case. Même format que le quiz ; `=` en dernière colonne veut dire « la page de la bonne réponse », et `wikt:` une page du Wiktionnaire (Langues, Expressions).
- `contenu/lot3-sigles.txt` : `sigle | bonne | faux | faux | faux | anecdote | page`. `contenu/lot3-relier.txt` : une grille par ligne, `titre / titre | a = b ; …`, cinq paires.
- `contenu/lot4-quisuisje.txt`, `lot4-rebus.txt`, `lot4-intrus.txt`, `lot4-citations.txt` : le format est écrit en tête de chaque fichier. La bonne réponse vient toujours en premier.
- `contenu/lot5-carte.txt`, `lot5-top.txt`, `lot5-voisins.txt`, `lot5-connexions.txt`, `lot5-fleuve.txt` : le format est écrit en tête de chaque fichier.
- `contenu/retraits.txt` : questions qui ne sont plus posées, avec le double qui reste. Rien n'est effacé de `src/`.
- `src/pQ_lot1.js`, `src/pQ_lot2.js`, `src/pQ_lot3.js`, `src/pQ_lot4.js`, `src/pQ_lot5.js` : **générés**, ne pas modifier à la main.

## Les quatre étapes
1. **Écrire** dans `contenu/`, avec une page source par question. On vérifie un fait sur la page, on ne recopie jamais son texte.
2. **Contrôler** : `python3 scripts/contenu.py --verifier` (format, longueurs, nombre de questions, doublons, réponses distinctes, écarts de La Mise).
3. **Vérifier les faits** : chaque réponse est cherchée dans sa page ; ce qui n'est pas confirmé, ou que les sources donnent différemment, est remplacé.
4. **Faire relire** un échantillon par Chems, puis `python3 scripts/contenu.py`, construire, `node tests/run.js tirage clarte formats`.

## Le tirage (`src/pJ_tirage.js`)
- Chaque groupe a sa file par jeu, catégorie et difficulté : les questions neuves d'abord, puis celles qu'il n'a pas vues depuis le plus longtemps. Tout se recalcule à partir du groupe et de la date : même jeu pour tous, rien à enregistrer.
- Un lot a une **date d'entrée** (`lotNeuf(date, …)`) : avant elle, rien ne change, pour que deux téléphones pas encore à jour posent la même chose. La choisir au moins une semaine après la mise en ligne.
- Une réserve finie finit toujours par revenir. La file garantit le plus long écart possible, pas l'absence de retour.
- La file est par groupe : une personne qui joue dans deux groupes peut y croiser la même question.

## Limites connues
- Lot 1 : sept réponses ne figurent pas noir sur blanc dans leur page et restent à confirmer (chromosomes du chien et du chat, dents du chat, fusion de l'aluminium, vitesse de la Station spatiale, phalanges des deux mains, communautés autonomes d'Espagne).
- La difficulté est estimée à l'écriture ; seuls les scores des joueurs diront si elle est juste.
- À revoir quand l'actualité bouge : membres des BRICS, de la Ligue arabe, du Commonwealth, `src/pN_blocs.js` (listes vérifiées le 30 déc. 2026).
