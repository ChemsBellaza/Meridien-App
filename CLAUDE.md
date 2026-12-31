# Méridien — contexte pour Claude Code

Méridien est un jeu communautaire quotidien de culture générale (inspiré de Playus) : **un jeu par jour** en rotation parmi 32 formats, 3 manches avec choix de difficulté (×1 / ×1,25 / ×1,5), 2 essais par jour, pseudo + code de groupe, classement de saison, carnet de voyage, jokers (boussoles), succès et familiers collectionnables à évoluer.
Le propriétaire (Chems) parle **français** : toute l'interface, les messages, les commits et les échanges sont en français. Fuseau Europe/Madrid.

## Mémoire du projet (à tenir à jour, c'est une règle)
Quatre documents dans `docs/` gardent TOUT en mémoire : `HISTORIQUE.md` (journal, décisions du propriétaire, incidents), `ETAT-DES-LIEUX.md` (ce qui est en ligne et configuré), `A-FAIRE.md` (ce qui reste), `SAUVEGARDE.md` (sauvegardes et reconstruction), en plus de `CHANGELOG.md` (détail technique). **À la fin de chaque lot** : ligne dans `CHANGELOG.md`, entrée dans `HISTORIQUE.md` si étape marquante, `ETAT-DES-LIEUX.md` si l'infrastructure change, `A-FAIRE.md` (cocher / ajouter). **Au début d'une session** : lire `A-FAIRE.md` et `ETAT-DES-LIEUX.md`. Ne jamais y mettre de clé secrète. **Sauvegarde tous les 3 jours** (décision du propriétaire) : en début de session, lire `Documents\Meridien App\Sauvegardes\journal-sauvegardes.txt` et rappeler à Chems si la dernière date de plus de 3 jours. **« Quoi de neuf ? »** : à chaque lot visible par les joueurs, ajouter une entrée EN TÊTE de `NEWS` dans `src/pU_news.js` (et un « indispensable » dans `MUST` seulement s'il conditionne le bon déroulement du jeu). Ton : court, concret, tutoiement, sans emoji décoratif ni point d'exclamation.

## Commandes
- **Construire** (aucune installation requise) : `build.cmd` (double-clic) ou `powershell -ExecutionPolicy Bypass -File scripts\build.ps1` ou `python scripts/build.py` ; avec Node : `npm run build`. Les quatre donnent les mêmes fichiers : `dist/index.html` + `dist/banque-<empreinte>.js` (la version en ligne) et `dist/meridien.html` (le même code en un seul fichier).
- Fichiers assemblés : liste ordonnée dans `scripts/order.json` ; tout nouveau `src/*.js` doit y être ajouté (sinon le build échoue volontairement). Un fichier de questions va aussi dans `scripts/banque.json` : `donnees` (déclare ses listes, sans rien appeler du programme) ou `paquets` (ajoute à des listes existantes, **aucune déclaration en début de ligne** ; exécuté à sa place dans l'ordre).
- **Tests automatiques** (nécessitent Node.js) : `npm test` (fumée + a11y + cartes, ~1 min), `npm run test:full` (+ évolution + 28 formats, ~8 min). `npm install` une fois ; `BROWSER_CHANNEL=msedge` ou `CHROME_PATH` pour utiliser un navigateur déjà installé.
- **Poste sans Node.js** (cas du propriétaire : pas de droits administrateur) : construire avec `build.ps1`/`build.py`, puis vérifier avec le navigateur intégré ou à la main (liste dans `docs/SANS-INSTALLATION.md`) : console sans erreur, parcours onboarding → partie d'entraînement → menu/Échap, clair et sombre. Ne jamais demander d'installer Node avec des droits administrateur ; proposer Node portable (zip) si des tests automatiques sont utiles.
- Pas de bundler, pas de framework : JavaScript « classique » en un seul scope global.

## Règles à respecter
- **Un seul fichier de sortie, aucune dépendance réseau à l'exécution** (polices embarquées dans `public/fonts/`, vérifié : zéro requête externe). Pas de CDN, pas de `fetch`.
- Texte de l'interface en français correct (accents, espaces insécables avant `: ; ? !` via `fr()` quand le texte vient de données).
- **Accessibilité WCAG 2.1 AA** : vrais `<button>`, `aria-label` sur les boutons-icônes, focus visible, contrastes ≥ 4,5:1, textes ≥ 12 px, annonces via `announce()`, fenêtres via le gestionnaire de `pA_core.js` (focus piégé, Échap). Un test (`tests/a11y.test.js`) le vérifie : ne pas le casser.
- Rendu : `render()` / `renderGame()` remplacent le DOM via `setAppHTML()` (qui conserve le focus). Ne jamais écrire `$app.innerHTML =` directement.
- Minuteries : `later(fn, ms)` (annulées à chaque changement d'écran) ; chrono de manche via `startTimer`.
- Sauvegarde : `save()` (localStorage `meridien.v1`, schéma `SCHEMA` + `MIGRATIONS` dans `pA_core.js`). **Tout changement de structure du `store` exige une migration** pour ne jamais effacer le profil d'un joueur.
- Petit bac : un mot inventé vaut 0 point (jamais de néologisme accepté) ; un mot d'une autre catégorie est refusé avec la raison ; flou uniquement sur les entrées « curated » (`x` absent).
- Les familiers sont des **créations originales** inspirées du style Pokémon, sans reprendre de vraie créature ni de nom protégé (pas de « Pokédex » dans l'UI publique).
- Données de contenu (questions, dictionnaires) : ne jamais copier du texte de sources soumises à droits (Larousse refusé : réservation TDM). Sources autorisées : Wiktionnaire (CC BY-SA, crédit dans le menu), contenu rédigé à la main.

## Architecture (voir docs/ARCHITECTURE.md)
Tout est dans `src/` : `p*` = programme, `d*` = données. Moteurs de jeux = objet `ENG` (`build/start/view/act/type/onTap/after/joker`) ; formats déclarés dans `FORMATS` (`p1_config.js`).

## Fiabilité (v93, voir docs/FIABILITE.md)
- Avant chaque envoi qui touche aux jeux ou aux points : `tests/formats.navigateur.js` (les 42 jeux) doit rendre `ok: true`.
- Toute nouvelle migration s'essaie d'abord sur la base `meridien-test` (quand le propriétaire l'aura créée), puis en production ; contrôle hebdomadaire : `supabase/sante.sql` (ses barèmes sont à tenir à jour).
- **Règles gelées pendant la saison 3 (30 novembre au 20 décembre 2026)** : ni points, ni boussoles, ni boost, ni classements, sauf bug qui fausse ou perd des scores.

## Avant de dire « c'est fini »
1. le build sans erreur ; 2. `npm test` vert **ou**, sans Node, la vérification manuelle (console sans erreur JavaScript, clair et sombre) ; 3. si l'interface a changé, regarder une capture (`tests/out/`) ; 4. commit en français, un lot = un commit.

## Piège : fichier autonome
`src/head.html` doit rester un document complet (doctype, `lang`, charset, viewport) : l'artefact claude.ai les ajoutait avant, mais pas un serveur, une PWA ni un store. Aperçu local : `.claude/launch.json` (serveur Python sur `dist/`, port 8000). Pour republier l'artefact, vérifier d'abord que le wrapper accepte un document complet.

## PWA
Fichiers statiques dans `public/` (manifeste, `sw.js`, `icons/`), copiés dans `dist/` par les builds ; `dist/` entier est à publier (GitHub Pages), pas seulement le HTML. Le service worker (seule exception à « pas de fetch », uniquement pour les fichiers de l'appli) est « réseau d'abord » , sauf la banque de questions, gardée tant que son nom ne change pas ; une page n'est jamais servie sans sa banque (test `banque`) ; changer `CACHE` dans `sw.js` pour vider les caches. Les icônes se régénèrent avec `python scripts/make-icons.py` (Pillow).

## Lot 3 : multijoueur (Supabase) — état et règles
- Maquette et état dans `docs/LOT3-MAQUETTE.md`, base dans `supabase/` (migration, seed généré par `scripts/gen-supabase-seed.py`, `apply_all.sql` = tout en un à coller dans le SQL Editor, tests `smoke.sql` et `e2e.ps1`). **Appliquée et vérifiée (43/43) sur le projet de test `objfbehephvvaogmblhj`** ; l'application n'est pas encore branchée dessus (étape 2). Le connecteur Supabase de la session ne voit pas ce projet (autre organisation) : l'accès passe par l'API publique et le SQL Editor de Chems.
- **Étape 2 faite (v19)** : `src/pS_server.js` (placé après `pM_mobile.js`) gère session, profil, groupes et récupération. Règle : le profil local garde `store.profile.srv = { uid }` quand il est lié au compte en ligne ; la session est dans `localStorage` (`meridien.auth`), à part. Tout appel serveur passe par `srvRpc` / `srvGet` / `srvFetch` (messages d'erreur : `SRV_MSG`).
- **Étapes 4-5 (v20)** : `srvOn()` (profil lié à un compte) fait basculer `players`, `dayResults`, `progress`, `wallet`, `feed` (pA_core.js) sur les données du serveur (`onlineX()` dans pS_server.js) ; `today()` / `minutesNow()` utilisent l'horloge du serveur. Règles : en ligne, ne jamais lire `store.plays` pour les essais (utiliser `playsOf(k)`), ne jamais écrire un score en local (`persistScore` l'ignore), démarrer le défi par `playToday()` (jamais `startGame(false)` direct), terminer par `srvSubmit(g)`. Toute migration de base doit être appliquée AVANT de publier le code qui en dépend.
- **Étape 6 (v22, chat)** : tout dans `pS_server.js` (section « CHAT DES AMIS »). Les événements du fil ont `rid` / `rtype` (cible de réaction : message ou clé de score) ; les messages d'autrui passent par le serveur qui masque les bloqués. Ne jamais afficher un message sans `esc()`. Les profils locaux gardent le fil simulé (bots) : ne pas y mélanger de données serveur.
- Le client utilise l'URL du projet et la clé **publishable** (publique par conception ; elle peut figurer dans le code). Les appels réseau se limitent à ce projet : la règle « pas de `fetch` » vaut pour tout le reste.
- Règle d'or : le serveur décide (jour, essais, score, boussoles) ; le téléphone n'écrit jamais dans `attempts`, `groups`, `group_members`, `gem_*` : il appelle les fonctions (`start_try`, `submit_score`…). Toute nouvelle règle de jeu qui se compare passe côté serveur.
- **Secrets** : jamais de clé `service_role`, de mot de passe de base ni de jeton dans le dépôt (public) ni dans une conversation. Le client n'a besoin que de l'URL du projet et de la clé `anon`. Je ne crée pas de compte à la place de Chems.
- Les règles du jeu (`CONFIG`, `FORMATS`) restent la source de vérité dans le code ; après toute modification, relancer `python scripts/gen-supabase-seed.py` et réappliquer le seed.

## Plusieurs groupes et bonus de saison (v24)
- Un joueur peut être dans 5 groupes ; **chaque groupe a son jeu du jour** (rotation propre : `fmt_offset` + `fmt_stride` × jour, modulo le nombre de formats). Côté client, `fmtOf(k)` suit le groupe actif (`srvGroupNow()`), jamais de rotation globale en ligne. Groupe actif = `SRV.gid` (mémorisé `meridien.gid`), liste = `SRV.groups`. Toute requête de lecture est filtrée par `group_id=eq.<gid>` ; `start_try` / `season_overview` reçoivent `p_group`. Changer de groupe : `srvSwitchGroup` (réinitialise les caches du groupe).
- Saison de 21 jours ; bonus de boussoles +5 % par jour (`dayBonusPct`, côté serveur dans `_group_scores`). Le serveur reste seul juge ; les deux formules (JS pour les profils locaux, SQL) doivent rester identiques.
- Les anciennes signatures sans `p_group` sont conservées en comportement (plus ancien groupe) : migration appliquée avant le code, comme toujours.

## Jeux ajoutés (v26)
- 4 jeux QCM dans `src/pQ_more.js` (données `NEWQ[format][catégorie][niveau]`, 8 questions par case, bonne réponse en premier) ; ajouter un jeu = entrée `FORMATS` + `formatOrder.push` + illustration `ART2` + ligne dans `formats` côté serveur (migration) + `python scripts/gen-supabase-seed.py`. Les pas de rotation des groupes (1, 3, 5, 9, 11…) doivent rester premiers avec le nombre de jeux : 41 (premier) convient à tous ; avec 35, les pas 5, 15 et 25 bouclaient sur 7 jeux. Si le nombre de jeux change, le vérifier. `format_of` rend d'abord le jeu réellement joué ce jour-là (table attempts), donc ajouter un jeu ne change pas l'historique.
- `fromPool` : ordre fixe par réserve, avance d'un bloc à chaque passage du jeu ; ne pas y remettre la date.

## Notifications push (v36)
- Client : `src/pP_push.js` (état `PUSH`, `pushEnable/Disable/Pref`, bloc Réglages `pushBlock()`, carte `pushNotice()`), service worker `public/sw.js` (`push`, `notificationclick`). Serveur : migration `20261126000000_push.sql` + fonction Edge `supabase/functions/push/index.ts` (déployée sous le slug `dynamic-handler`, nom affiché « push notification » ; à déployer dans Supabase > Edge Functions avec « Verify JWT » désactivé ; elle crée elle-même les clés VAPID dans `push_keys` : aucune clé à copier). `app_config.push_url` = adresse de la fonction (propre au projet : à changer sur un autre projet).
- Chaque notification doit s'afficher (obligatoire sur iPhone) : ne jamais supprimer la notification dans le service worker. Les envois sont idempotents (`push_log`).
- Les erreurs d'envoi ne doivent jamais empêcher d'écrire un message (déclencheur sous `exception when others`).

## Reconstruire la base
- `supabase/apply_all.sql` (généré par `scripts/gen-apply-all.ps1` : toutes les migrations dans l'ordre + réglages) recrée une base VIDE ; à régénérer après chaque nouvelle migration. Jamais sur une base qui contient des données. Non testé sur un projet neuf à ce jour. Pas de sauvegarde automatique sur l'offre gratuite : exporter régulièrement.

## Smartphone d'abord (le jeu se joue au doigt)
- Toute zone tapable fait **au moins 44 × 44 px** (hauteur minimale ou zone invisible `::after` élargie). Champs de saisie ≥ 16 px (sinon iOS zoome).
- Écran de jeu : `.game` est `position: fixed` et s'arrête à `bottom: var(--kb)` (hauteur du clavier, `pM_mobile.js`) ; un bouton d'action sous des champs de saisie reçoit `.stickybtn`.
- Bouton retour : `syncBack()` est appelé à la fin de `render()` et `renderGame()`. Tout nouvel « écran » ou fenêtre doit faire partie de `backDepth()` et être refermable par le bouton retour dans le gestionnaire `popstate`.
- Retour tactile : `buzz(ms)` (Android seulement, réglable). Pas de survol (`:hover`) comme seule indication.
- `pM_mobile.js` est placé juste après `pA_core.js` dans `order.json` (même raison que `pT_tuto.js`).
- **Navigation (v102, `pO_nav.js`)** : onglets Accueil (`ui.view "hub"`, profils en ligne), Aujourd'hui (`ui.view "group"`, `ui.tab "today"` : jeu du jour puis « Chat | Scores », `ui.seg`), Classement (`ui.tab "scores"`, `ui.rsub`) et Moi. Pas d'onglet Discussion ni de menu ☰ : le chat reste dans le groupe (demande du propriétaire). La classe `hastabs` place la barre de message au-dessus des onglets ; la tester en compte EN LIGNE. Avant d'ajouter une classe CSS, vérifier qu'elle n'existe pas déjà dans `head.html`.
- **Questions (v169)** : on écrit dans `contenu/`, `scripts/contenu.py` génère `src/pQ_lot1.js` et `src/pQ_lot2.js`, `src/pJ_tirage.js` choisit. Tout lot a une date d'entrée. Lire `docs/CONTENU.md` avant d'ajouter une question.
- **Moi et mon familier (v168, `pO_moi.js`)** : `vMe`, puis `vPet` en trois onglets (`ui.ft` : "ens", "che", "col" ; `ui.fchro` pour les chromatiques). « Son style » est la fenêtre `ui.sheet "style"`. Affichage seulement : les règles restent dans `p2_pets_data.js`, `pH7_lien.js`, `pV_depart.js` et `pP7_chroma.js`.

## Accessibilité : acquis à ne pas casser
- Texte violet : `var(--purple-t)` (≥ 4,5:1 clair et sombre), jamais `var(--purple)` pour du texte.
- Une carte avec toucher (`E().onTap`) est focusable (`#mapwrap`) et pilotable au clavier via `bindMapKeys` : tout nouveau jeu à carte doit passer par `bindMap(svg)`.
- L'en-tête de jeu est unique : `vEntete(g)` (`src/pG_entete.js`), alimenté par `FORMATS` et `ART2`. Un nouveau jeu n'écrit jamais le sien ; un libellé de manche long se vérifie avec `node tests/run.js entete`.
- Les chronos passent par `startTimer` ; tout bonus de rapidité se calcule sur `g.T.ms + g.T.bonus`, jamais sur `FORMATS[..].secs`. **Chaque jeu a un chrono** : un jeu sans minuteur propre reçoit celui de `CHRONO` (pJ_game.js) avec sa fin de chrono dans `chronoTimeout` ; tout nouveau jeu doit y figurer. Le réglage « temps de réflexion » est **annulé** (décision du propriétaire) : ne pas le rétablir.
- Un état ne se signale jamais par la couleur seule : ajouter symbole ou mot (✓/✗, « Brûlant »…).
- Le familier se décrit avec `petDesc(pet)` dans les `aria-label`.

## Tutoriel et déblocage progressif
`src/pT_tuto.js` (placé juste après `pA_core.js` dans `order.json` : `render()` l'appelle dès le chargement). `profile.tuto = { done, seen, legacy? }` ; `featureOn("joker"|"carnet"|"trophees")` selon les jours depuis `profile.created` (`TUTO_UNLOCK`). Toute nouvelle fonctionnalité à introduire progressivement : l'ajouter à `TUTO_UNLOCK` et `TUTO_NEWS`. La partie guidée a `game.tuto = true` (1 manche, `practice` vrai) : ne jamais l'enregistrer dans stats/carnet. Dans les textes d'interface, écrire les espaces insécables en ` ` (jamais copiés-collés : ils se transforment en espaces normaux).

## Familiers (v43) : 19 espèces
- `src/pP2_newpets.js` ajoute les 9 nouvelles espèces (DRAW, PAL, SHINY, SPECIES, types) et applique les refontes du Panda et du Lion sous leurs anciennes clés ; `src/pH_story.js` contient l'histoire (3 chapitres + sens) et `petStory()`. Ajouter un familier : entrée `DRAW` + `PAL` + `SHINY` + `SPECIES` (via `NP(...)`), type dans `TYPES`/`TYPE_ICO`/`EVO_PAL`/`EVO_EXTRA`, histoire dans `STORY`. Page de présentation : adresse `?galerie` (ou `docs/familiers-galerie.html`).

## Évolutions des familiers
Chaque espèce garde son dessin (`DRAW[espèce]`) ; `evoFX()` (p4_draw.js) ajoute par-dessus aura, rayons, anneaux, éléments du type (`EVO_PAL`) et étincelles selon le stade. Nouvelle espèce : ajouter son type dans `EVO_PAL` et le `case` correspondant. Les silhouettes verrouillées (`opt.sil`) n'ont pas d'effets. L'animation (`pV_evo.js`) s'ouvre par `openEvo(pet, from, to)` ; son CSS est écrit pour que l'état de base soit l'état final (règle « réduire les animations »).

## Chat : photos et autocollants
Les photos de profil se partagent via `profiles.photo` / `photo_v` (téléchargées seulement quand la version change, cache `meridien.photos`). Les autocollants sont des messages `::s:<id>` dessinés avec le familier de l'auteur (`pK_stickers.js`, placé avant `p5_ui.js` dans `order.json` à cause de l'initialisation). Une bibliothèque de GIF externe (Giphy/Tenor) demanderait une clé au nom du propriétaire : non faite.

## Drapeaux
Les données gardent des emojis (`flagOf`) ; `src/pF_flags.js` les remplace à l'écran par `public/flags/*.svg` (Twemoji, CC BY 4.0 : mention obligatoire, déjà dans le menu et `CREDITS.md`). Ne pas écrire `<img>` à la main dans les moteurs. Le texte partagé (messageries) garde l'emoji.

## Logo
Source : `public/logo.svg` (globe + ombre + étincelle ; couleurs `#6B5BE2`, `#4C3EBE`, `#FFF6EC`, `#2A2333`, `#FFC24A`). Le même tracé est dans `logoMark()` (`p5_ui.js`) et dans `scripts/make-icons.py` : modifier les trois ensemble. Pas de texte dans le logo (nom provisoire) ; le mot « Méridien » s'écrit en Unbounded à côté.

## Publication
- **Version en ligne (PWA)** : https://chemsbellaza.github.io/Meridien-App/ — dépôt public https://github.com/ChemsBellaza/Meridien-App ; chaque envoi sur `main` déclenche `.github/workflows/pages.yml` (build Python + déploiement, ~25 s). Je committe en local ; **c'est Chems qui envoie (Push) depuis GitHub Desktop**. Git est celui de GitHub Desktop (`%LOCALAPPDATA%\GitHubDesktop\app-*\resources\app\git\cmd\git.exe`, pas dans le PATH).
- Version de test en ligne : artefact claude.ai https://claude.ai/artifact/N8GkW6nxPUin8HEqqo37wL (republier `dist/meridien.html` au même lien ; dernière version publiée : v12).
- Publication mobile : voir `docs/ROADMAP.md` (PWA puis Capacitor).

## État et décisions
- Dernière version : **v12** (lot 1 terminé : accessibilité, sauvegarde fiable, carte embarquée).
- **Décision (12 nov. 2026, comme Playus) : un seul jeu jouable par jour, c'est la surprise.** Pas d'entraînement libre ni de liste des 28 jeux dans l'interface ; l'historique (« Jeux précédents ») se consulte en lecture seule (classement, ton score) sans jamais rejouer. Le jeu du jour n'apparaît dans l'historique qu'une fois joué. `startGame(true, fmt)` reste un outil interne (tutoriel, développement), jamais exposé à un bouton. Conséquence : l'évolution du familier (8 puis 30 parties) se gagne au rythme de 1 à 2 parties par jour.
- **Tests automatiques (`tests/`) : en retard depuis le lot 3** (la création de profil passe par le serveur ; les tests bloquent le réseau). À réparer avec un profil local injecté (`store.profile = …`) quand Node portable sera disponible. Vérification actuelle : navigateur intégré + `supabase/tests/e2e.ps1`.
- Décisions du propriétaire : pas de « duel entre amis » ; **multijoueur réel reporté** (les groupes sont aujourd'hui simulés par des « bots ») ; nom de l'application **non décidé** (« Méridien » est provisoire).
- Limites connues : voir `docs/ROADMAP.md`.
