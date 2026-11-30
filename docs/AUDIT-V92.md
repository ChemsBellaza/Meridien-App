# Audit Méridien (version v92, 30 novembre 2026)

## 1. Le verdict

Méridien a une base que beaucoup de jeux n'ont pas : **un rendez-vous quotidien, un vrai groupe d'amis, et des compagnons dessinés à la main**. Sur BCN Gang, les jours 17 à 24 comptent entre 10 et 16 participations par jour (rattrapages compris).

Il n'est pas encore au niveau d'une application mondiale. Le frein principal **n'est pas le manque de jeux, mais la fiabilité**, puis la profondeur du contenu.

| Domaine | Ma note | En une ligne |
|---|---|---|
| Concept et boucle quotidienne | 8/10 | Surprise du jour, groupe, saison : très bon |
| Identité visuelle | 7/10 | Familiers, globe et récap « carnet de voyage » sont reconnaissables |
| Variété ressentie des jeux | 5/10 | 42 formats, mais 21 se jouent de la même façon |
| Profondeur du contenu | 4/10 | Redites attendues après 2 ou 3 passages d'un jeu |
| Navigation | 5/10 | Plusieurs systèmes se superposent |
| Fiabilité et qualité | 3/10 | Des parties ont été perdues sans que personne ne le voie |
| Prêt pour le grand public | 2/10 | Ni mentions légales, ni anti-triche, ni autre langue |

Les notes sont mon jugement, pas une mesure.

**Méthode.** Mesures sur le code et les banques de questions, vos retours et vos résultats SQL, parcours en local. Les captures de mon navigateur de test étaient recadrées : je ne juge donc pas la mise en page au pixel. Je n'ai pas fait d'étude des concurrents ni de test avec de nouveaux joueurs.

---

## 2. Fiabilité : à régler avant tout

Le bug des parties refusées a probablement existé pendant des semaines. Nous l'avons découvert parce que DaDo s'est plaint.

| Constat | Risque | Correction |
|---|---|---|
| Aucune capture des erreurs dans l'appli | Un plantage chez un joueur est invisible | Journal d'erreurs envoyé au serveur (sans donnée personnelle) |
| Le serveur ne garde pas les envois refusés | Impossible de prouver ou de réparer | Enregistrer chaque refus : raison, jeu, points |
| Tests automatiques non mis à jour (8 fichiers, le plus récent du 11 novembre) | Chaque lot peut casser un autre | Test qui joue tous les formats en score parfait et vérifie que le serveur accepte |
| Pas de base de test : le SQL est collé directement en production | Une migration non testée touche les vrais scores | Second projet Supabase, essayé avant la production |
| Règles de points modifiées plusieurs fois en une semaine, avec recalcul | Perte de confiance | **Geler les règles pendant toute la saison 3** |
| Export des données manuel | Perte possible | Export à date fixe, et une restauration essayée une fois |

---

## 3. Les jeux

### 3.1 La variété est moins grande qu'elle n'en a l'air
**21 des 42 formats utilisent le même moteur QCM** : Quiz éclair, Drapeaux, L'intrus, Silhouettes, Rébus, Citations, Sigles, Méga-quiz et les 13 jeux de culture. Le thème change, le geste reste le même : lire, toucher une réponse sur quatre.

Je ne conseille pas d'ajouter des QCM. Je conseille de **donner une règle propre** à certains :

| Jeu | Idée de règle propre |
|---|---|
| Histoire de France, Histoire du monde | Après la réponse, placer l'événement sur une mini-frise pour un bonus |
| Monuments | Placer le monument sur la carte après l'avoir reconnu |
| Gastronomie | Composer le plat : choisir les 3 bons ingrédients parmi 8 |
| Musique et chanson | Reconstituer un duo ou une discographie (sans extraits sonores ni paroles : droits) |
| Langues du monde | Relier un mot, sa langue et son pays |
| Sciences et nature | « Plus ou moins » sur des grandeurs réelles |
| Méga-quiz | Mise avant chaque question : sûr, hésitant, au hasard |

### 3.2 Points injustes dans les jeux de rapidité
Chaque manche a un maximum. Avec des points fixes par réponse, il est atteint tôt :

| Jeu | Maximum atteint à | Ensuite |
|---|---|---|
| Sprint Carte, Sprint Capitales | 20 réponses | Les réponses suivantes ne rapportent rien |
| Qui est né avant ?, Vrai ou faux, Blocs | 15 | idem |
| Chaîne de mots | 12 mots | idem |

Depuis v92, ces parties ne sont plus refusées. Mais **les meilleurs sont à égalité**. Il faut un barème dégressif, ou un nombre de points par réponse calculé pour que le maximum soit rare. À décider avant la saison 4, à partir des vrais résultats.

### 3.3 Profondeur du contenu
Estimation prudente : un joueur garde le même thème et la même difficulté sur ses 3 manches et ses 2 essais. Un jeu revient environ tous les 41 jours.

| Priorité | Jeu | Réserve actuelle | Redite possible après | Objectif |
|---|---|---|---|---|
| 1 | Le Mot du jour | 10 mots par difficulté | environ 2 passages | 60 par difficulté |
| 1 | L'intrus | 10 à 12 par thème et difficulté | environ 2 passages | 40 |
| 2 | La Carte, La Frise, Qui suis-je ? | 8 par thème et difficulté | environ 2 passages | 24 |
| 2 | Qui a dit ça ? | 8 à 10 | 2 à 3 passages | 24 |
| 3 | Rébus | 12 | environ 2 passages | 30 |
| 3 | Connexions, Top 10, Voisins | 14 grilles ou listes par difficulté | 2 à 3 passages | 40 |
| 4 | 13 jeux de culture | 16 | 2 à 3 passages | 40 |

Il faut surtout un **circuit de contenu** : questions hors du code, avec source, date de vérification et bouton « Signaler cette question » sur l'écran de correction. Mes derniers ajouts en masse (petit bac, culture) n'ont pas tous été relus un à un ni recoupés en ligne.

### 3.4 Autres jeux à améliorer
- **Petit Bac** : une liste ne sera jamais complète. Ajouter « Contester » sur un mot refusé, enregistrer la demande, et valider chaque semaine. Les joueurs enrichissent alors le jeu.
- **Jeux à saisie** : appliquer la même tolérance d'orthographe partout (Capitales, Top 10, Voisins, Qui suis-je, Pays mystère).
- **Difficulté** : après la saison 3, comparer les taux de réussite de chaque joueur à ×1,5 et ×2.
- **Géographie** : environ un quart des formats. C'est une force de l'identité « Méridien », à condition de ne pas les enchaîner.

---

## 4. Idées de nouveaux jeux

Tous respectent vos décisions : un jeu par jour, pas de duel entre amis.

| Jeu | Principe | Pourquoi | Effort |
|---|---|---|---|
| **Le Faux Savoir** | Chaque ami écrit une fausse réponse crédible. Le lendemain, on cherche la vraie parmi les inventions du groupe | Le seul que seul un groupe d'amis rend drôle. C'est la signature à viser | Fort : textes des joueurs, serveur, modération |
| **Itinéraire** | Aller d'un pays à un autre par les frontières, en le moins d'escales possible | Très « Méridien », réutilise les données des voisins | Moyen |
| **Le Cap** | Estimer un nombre avec une fourchette : plus elle est étroite, plus elle rapporte | Récompense le risque, comme vos coefficients | Faible à moyen |
| **La Frise vivante** | Insérer les événements un à un dans sa propre ligne du temps | Réutilise la Frise, geste nouveau | Faible |
| **Devine ton groupe** | Prévoir quelle réponse sera la plus choisie par les amis | Fait parler le chat | Moyen |
| **Expédition du dimanche** | Les bonnes réponses de tout le groupe dévoilent ensemble une carte | Coopération, complète le classement | Moyen |

Mon ordre : **Le Cap** puis **Itinéraire** (peu risqués), puis **Le Faux Savoir** quand la fiabilité et la modération sont prêtes. À éviter pour l'instant : photos et extraits musicaux, à cause des droits.

---

## 5. Les familiers et leur histoire

### 5.1 Constat
19 espèces, 3 formes chacune, des textes avec un vrai ton. Mais chaque histoire fait **48 à 95 mots**, les familiers ne se connaissent pas, et tout est dit au bout de 30 parties avec le même compagnon. L'histoire de Braisille parle des « premiers cartographes » : c'est la graine d'un monde commun.

### 5.2 Proposition : « Les Gardiens du Méridien »
> Les premiers cartographes ont tracé le Méridien, la ligne d'où l'on mesure tout. Quand une connaissance se perd, un morceau de la carte s'efface. Chaque compagnon garde un morceau et ne peut le redessiner qu'avec quelqu'un qui apprend.

Chaque partie redessine alors la carte. Cela relie les familiers, le carnet de voyage, les boussoles et les saisons.

**La fiche garde exactement le même format.** On enrichit seulement la section « Histoire » :

| Ajout | Débloqué par (avec ce familier) |
|---|---|
| Chapitres 1 à 3 (actuels, allongés) | Les évolutions |
| Chapitre 4 « La rencontre » : un lien avec un autre familier | 50 parties |
| Chapitre 5 « Le morceau de carte » | 80 parties |
| Souvenirs de quelques lignes | Un jeu de son domaine réussi, une série de 7 jours, 25 pays tamponnés |
| Relations (ami, rival, mentor) | Quand les deux familiers sont dans le même groupe |
| Chapitre de saison, commun à tous | Une énigme collective sur les 21 jours |

### 5.3 Exemple d'écriture : Caillourson, chapitre 4
> **La rencontre.** Un soir, Braisille traversa la montagne en jurant connaître un raccourci. Caillourson ne répondit pas. Il posa une pierre au bord du chemin, puis une autre, à chaque fois que la flamme sur le front du renard restait éteinte. À la septième, Braisille s'assit. « Tu sais que je mens ? » Caillourson réfléchit trois jours. « Je sais où tu t'es perdu », dit-il enfin. Depuis, les sept pierres marquent le seul raccourci qui existe vraiment.

Écrire les 19 ensemble : une page de règles du monde, puis les liens, puis les textes.

---

## 6. Navigation, interface et expérience

### 6.1 À corriger vite
- **L'accueil dit « une surprise chaque matin »** alors que le jeu change à 14 h 30, heure de Barcelone (`p5_ui.js`, écran de bienvenue). Un nouveau joueur sera perdu dès le premier jour.
- **Joueur en dehors de ce fuseau** : afficher l'heure locale.

### 6.2 La structure
On trouve aujourd'hui une barre d'onglets sur « Mes groupes », un menu ☰ dans le groupe, des boutons Retour et de nombreuses fenêtres. La même chose est accessible par des chemins différents, et le chemin dépend de l'écran.

**Proposition : une seule barre, partout.**

| Onglet | Contenu |
|---|---|
| **Aujourd'hui** | Le jeu du jour, le boost, le rattrapage, la série |
| **Classement** | Jour, saison, historique, palmarès |
| **Discussion** | Le chat, avec une pastille de messages non lus |
| **Moi** | Familier, carnet, succès, réglages |

Le nom du groupe en haut sert à changer de groupe. Le menu ☰ disparaît. À maquetter et valider avant de coder.

### 6.3 L'écran d'accueil du groupe
Il mesure environ 1,6 écran de téléphone en local, davantage avec les bandeaux et le rattrapage. Règle proposée : **le bouton Jouer visible sans défiler**, un seul bandeau, le reste dans les onglets.

### 6.4 Entrée d'un nouveau joueur
- Lien d'invitation qui remplit le code tout seul.
- **Jouer d'abord, créer le compte ensuite.**
- Demander les notifications après la première partie réussie, jamais avant.
- Carte de résultat en image à partager, sans dévoiler les réponses (le partage en texte existe déjà).

### 6.5 Finitions
- Chat sur iPhone : plusieurs bugs de clavier. Le tester sur un vrai iPhone à chaque changement.
- Écrans de chargement et messages d'erreur utiles (« réessayer ») quand le réseau manque.
- Sons courts et désactivables, vibrations cohérentes.
- Vérifier en thème clair : mes derniers contrôles ont surtout porté sur le thème sombre.

---

## 7. Ce qui manque pour viser le niveau mondial

| Chantier | Pourquoi c'est indispensable |
|---|---|
| **Confidentialité et mentions légales** (aucune trouvée dans l'appli) | Vous gérez e-mails, photos et messages : obligatoire en Europe avant d'ouvrir au public. À faire relire par une personne compétente |
| **Suppression de compte et modération** | Vérifier le parcours complet, et définir qui traite les signalements, sous quel délai |
| **Anti-triche** | Les réponses sont dans l'appli et le téléphone calcule le score ; le serveur ne fait que plafonner. Acceptable entre amis, pas pour un classement public |
| **Contenu hors du code** | Corriger une question sans republier, préparer d'autres langues. L'appli pèse 2,1 Mo (environ 790 Ko compressés) dans un seul fichier |
| **Langues** | Tout est en français. L'espagnol et l'anglais demandent du contenu adapté, pas seulement traduit |
| **Nom et marque** | « Méridien » est provisoire : vérifier sa disponibilité avant d'investir |
| **Magasins d'applications** | Après la fiabilité : visibilité et notifications plus simples |
| **Mesure** | Suivre chaque semaine : retour à J+1, J+7, J+30 ; part du groupe qui joue chaque jour ; parties commencées sans score ; invitations réussies |

La part de « parties commencées sans score » aurait révélé le bug dès les premiers jours.

---

## 8. Feuille de route proposée

| Étape | Contenu | On passe à la suite quand |
|---|---|---|
| **1. Solide** | Journal d'erreurs et des refus, test de tous les formats, base de test, texte « chaque matin », règles gelées | Deux semaines sans partie perdue inexpliquée |
| **2. Durable** | Mot du jour et L'intrus enrichis, bouton « Signaler », « Contester » au petit bac, barème des jeux de rapidité | Aucune redite signalée sur une saison |
| **3. Fluide** | Maquette puis barre unique, accueil allégé, invitation par lien | Un nouveau joueur joue en moins de 2 minutes, sans aide |
| **4. Unique** | Monde des Gardiens, Le Cap, Itinéraire, puis Le Faux Savoir | Les groupes en parlent dans le chat |
| **5. Public** | Légal, anti-triche, contenu hors du code, deuxième langue, magasins | Retour à J+7 stable avec des groupes que tu ne connais pas |

## 9. Ce que je ne ferais pas maintenant
- Ajouter dix nouveaux jeux : plus de formats veut dire plus de bugs et moins de contenu par jeu.
- Refaire tout le design : les familiers et l'identité sont des forces.
- Ouvrir au grand public avant les étapes 1 et le légal.
- Changer encore les règles de points pendant la saison 3.
