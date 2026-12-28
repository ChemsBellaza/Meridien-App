# Lancement du 28 décembre 2026 : audit et déroulé

Branche `claude/lancement` : familiers redessinés et leurs scènes, nouveau départ, éveil (ouverture), entrée en jeu, La ligne (podium), annonce vocale corrigée.

## Décision : GO SOUS CONDITIONS
1. Lancer les étapes dans l'ordre ci-dessous (la base d'abord, l'appli ensuite, l'ouverture en dernier).
2. Ne lancer le bloc 3 qu'après avoir vu la nouvelle version sur un vrai téléphone. Sinon, on publie sans ouvrir : le nouveau départ peut attendre un autre jour.

## Déroulé
| | Quoi | Où | Attendu |
|---|---|---|---|
| 1 | Bloc 1 de `supabase/lancement-28-decembre.sql` (sauvegarde) | SQL Editor | les nombres sont égaux deux à deux |
| 2 | Tout `supabase/migrations/20270201000000_familiers_nouveau_depart.sql` | SQL Editor | « coupé », 0 |
| 3 | Fusionner la PR, attendre la coche verte (onglet Actions) | GitHub | environ 2 minutes |
| 4 | Fermer et rouvrir l'appli deux fois sur ton téléphone | téléphone | le nouveau dessin de ton familier |
| 5 | Bloc 3 | SQL Editor | « Ouvert à tous à partir du 28/12/2026 » |
| 6 | À 14 h 30, ouvrir l'appli | téléphone | l'ouverture, les choix, puis le jeu du jour |

Le nom du fichier SQL garde l'ancienne date (1er février) : c'est normal, la date réelle est celle du bloc 3.

## Défauts trouvés par l'audit, corrigés et revérifiés
| Gravité | Défaut | Correction |
|---|---|---|
| Critique | L'Appel s'ouvrait par-dessus l'écran des cadeaux, juste après le choix du compagnon | l'Appel attend la fin des choix |
| Élevée | Avec le serveur, la synchronisation coupait la montée du score vers le podium | elle attend la fin de la montée |
| Élevée | Une scène de familier pouvait partir pendant la montée du score | elle attend 1,5 s après la fin |
| Élevée | Les choix en cours étaient perdus si l'appli se fermait | ils sont gardés |
| Moyenne | « Nouveau record à ce jeu » et « Nouveau chapitre » absents du nouvel écran de fin | remis |
| Moyenne | L'écran de fin d'entraînement dévoilait l'évolution à venir | caché |
| Moyenne | « Quoi de neuf ? » annonçait le 1er février | date corrigée |

## Risques connus, non bloquants
- **Moyen, déjà là avant** : le stade, les couleurs et le compteur de parties d'un familier sont envoyés par le téléphone. Un joueur qui bricole l'appli pourrait se les donner. Compagnon, cadeaux et droit au départ sont décidés par le serveur. Aucun effet sur les points.
- **Moyen** : le premier chargement garde environ 18 Mo de dessins sur le téléphone, en arrière-plan. Mieux vaut le Wi-Fi.
- **Moyen** : un téléphone resté sur l'ancienne version montre l'ancien familier jusqu'à ce qu'on rouvre l'appli. Le serveur protège le nouveau.
- **Faible** : entre la fusion et 14 h 30, les nouveaux dessins sont visibles avant l'ouverture.
- **Faible, une fois sur deux passages** : si le même compte valide deux compagnons différents sur deux téléphones au même instant, le serveur n'en garde qu'un, mais une ligne vide (0 partie) de l'autre peut rester dans le carnet. Il n'est pas débloqué pour autant.
- **Faible** : les anciens tests de Connexions et du Mot du jour cherchent un bouton joker retiré ; ces jeux vont bien jusqu'au bout.

## Non vérifié
Le vrai serveur, un vrai téléphone (fluidité, iPhone), les notifications, un très grand groupe. Il n'y a ni contrôle de types ni lint dans ce projet.

## Données
- **Gardé tel quel** : compte, points, scores, essais, séries, saisons, groupes, succès, carnet, souvenirs.
- **Repart** : familiers, stades, couleurs, chapitres. L'ancien familier et l'ancien carnet restent dans la base.
- **Une seule fois par compte** : le départ et les deux cadeaux, décidés par le serveur.

## Revenir en arrière
`select public.familiers_arreter();` : chacun retrouve son ancien familier, le nouveau est gardé de côté. L'ancienne appli fonctionne avec la base mise à jour : on peut aussi annuler la PR (bouton Revert). Une fois un joueur parti, la date d'ouverture ne peut plus changer.
**Arrêter tout de suite si** : un joueur ne peut pas lancer le jeu du jour, des points changent, la colonne « anomalies » du contrôle n'est pas 0, ou l'ouverture revient en boucle.
