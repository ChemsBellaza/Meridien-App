# Audit du produit Méridien, version 2

26 décembre 2026. Version étudiée : 152, branche `claude/veilleurs-illustres`. La version en ligne diffère sur trois points signalés dans le texte.

## Verdict

**6,4 / 10.** Méridien a une excellente boucle du jour et de très bons jeux. Mais il joue ses meilleures cartes le dimanche, et des quiz semblables la moitié du reste de la semaine.

## Méthode et limites

**Vérifié** : lecture du code et des migrations ; les 52 formats lancés jusqu'au bout par robot (4 × 78 parties) ; part des points obtenue au hasard ; comptage des contenus et des doublons ; boutons visibles à 375 × 667 et 390 × 760 ; captures de 40 jeux et des quatre onglets.

**Pas vérifié** :
- le plaisir réel : aucun joueur observé, les notes de plaisir sont des jugements ;
- la fréquentation, la durée réelle d'une partie, la réussite par difficulté : la base en ligne n'est pas accessible d'ici ;
- l'exactitude des questions, au-delà de leur forme ;
- le jeu sur un vrai téléphone et avec un vrai compte.

## Ce qui existe

| Élément | Constat |
|---|---|
| Jeux | 52 formats : 41 en semaine, la Grande Expédition du dimanche, 8 mini-jeux réservés au dimanche, Coalition jamais programmé, Le compte est bon retiré |
| Mécaniques | 29, dont 19 en semaine |
| Partie | 3 manches, difficulté ×1, ×1,5 ou ×2 avant chacune, 2 essais, le meilleur compte. Le dimanche : 1 essai, boussoles doublées |
| Accès | Accueil, Jouer, C'est parti, difficulté : 4 touches |
| Points | Boussoles : moitié place, moitié score, sur 200, avec un bonus qui monte de 0 à 100 % sur les 21 jours |
| Contenu | 4 882 contenus différents, sans compter les jeux générés |
| Familiers | 24, trois stades, 192 chapitres |
| Code | 75 fichiers assemblés en une page de 2,7 Mo, serveur Supabase, 29 migrations |

## Ce qui est réellement bon

1. **Un jeu par jour, le même pour tout le groupe.** C'est simple, juste et sans corvée.
2. **La difficulté choisie avant chaque manche.** Une vraie décision.
3. **Des jeux qu'on ne trouve pas ailleurs sous cette forme** : La Dérive (7,9), Le Convoi (7,8), Le Cap (7,4), La Piste (7,2).
4. **Les anecdotes**, présentes après presque chaque réponse.
5. **L'absence de pièges** : pas de série punitive, rien à acheter.

## Ce qui est faible

1. **La semaine se répète.** 20 jeux sur 41 sont le même QCM. Pour les groupes d'origine, les 11 jours de semaine du 2 au 14 janvier en sont tous.
2. **Les meilleurs jeux manquent de contenu.** 42 grilles pour Connexions, 72 questions pour Le Cap, 11 fleuves. Les treize quiz à thème en ont 1 872.
3. **Deux barèmes se contournent en ligne** : La Mise (70 % sans rien savoir) et Relier (75 %). Corrigés dans la v152.
4. **La progression ne parle pas du jeu.** On voit son rang et son familier, pas ce qu'on sait mieux qu'avant.
5. **Le site se publie sans aucun test**, et trois suites de tests sont cassées.

## Fonctions inachevées ou isolées

- **Coalition** : terminé, jamais programmé.
- **Le Fleuve** : terminé, mais trop peu de fleuves pour revenir souvent.
- **Carnet** : compte des lieux, sans dire ce qu'on a appris.
- **Histoire du monde** : bien écrite, presque absente des parties.
- **État des lieux** (`docs/ETAT-DES-LIEUX.md`) : resté à la version 43.

## Les vingt questions

1. **Méridien est-il amusant aujourd'hui ?** Oui, mais pas tous les jours. Environ un jour sur deux, le plaisir vient du groupe plus que du jeu. C'est un jugement, à vérifier.
2. **Meilleure expérience ?** La Dérive pour le geste, Connexions pour la réflexion, la Grande Expédition pour la journée entière.
3. **La plus faible ?** Sigles (4,7) parmi les jeux. La suite de QCM de janvier pour l'expérience.
4. **La boucle du jour suffit-elle ?** Oui. Il faut améliorer ce qu'on y joue, pas la boucle.
5. **Les points ont-ils un sens ?** Oui : ils récompensent le score et la place. Deux exceptions à corriger en ligne.
6. **Les jeux sont-ils assez variés ?** Au total, oui. En semaine, non.
7. **Assez profonds pour progresser ?** Une douzaine, oui. Les quiz, non, et ce n'est pas leur rôle.
8. **Trop de répétition ?** De gestes, oui. De questions, peu : 82 jours en général avant un retour.
9. **La navigation invite-t-elle à explorer ?** Peu, et c'est voulu : le jeu du jour est une surprise.
10. **Les familiers sont-ils assez intégrés ?** Assez pour un bonus. Il manque des réactions liées à ce qu'on vient de réussir.
11. **L'histoire aide-t-elle ou distrait-elle ?** Ni l'un ni l'autre : elle est à côté du jeu.
12. **Trop de fonctions trop peu profondes ?** Oui pour les quiz à thème. Pas pour le reste.
13. **Qu'est-ce qui freine le plus Méridien ?** Sa rotation : elle cache ses meilleurs jeux.
14. **Simplifier ?** Les quiz, l'écran Classement, l'écran Moi, les mots points, boussoles et bonus.
15. **Développer ?** Le contenu de Connexions, Le Cap, Top 10, Qui suis-je et Le Fleuve.
16. **Repenser ?** Rébus emoji et Le Petit Bac.
17. **Retirer ?** Le compte est bon, définitivement. Itinéraire, Blocs, Citations et Sigles comme jeux séparés, sans perdre leur contenu.
18. **L'amélioration la plus forte ?** Faire entrer en semaine les six jeux originaux, à la place de quiz regroupés.
19. **Les trois changements les plus importants ?** Alterner la rotation ; regrouper les quiz et ouvrir les six jeux ; écrire du contenu pour les piliers.
20. **Si tout était à refaire ?** Je garderais la boucle, les points, la carte et le groupe. Je bâtirais autour de huit jeux piliers, avec des quiz en soutien. Les familiers viendraient ensuite.

## Correction d'un audit précédent

`docs/AUDIT-GAMEPLAY.md` classait Itinéraire hors calendrier. C'est faux : il fait partie des mini-jeux du dimanche. Il proposait aussi de ne garder que quatre ou cinq quiz ; ce rapport fixe cinq.
