# Fiabilité

## 1. Chaque semaine : le contrôle de santé
Dans Supabase > SQL Editor, coller `supabase/sante.sql` et lancer. La requête ne modifie rien.

| Rubrique | Que faire |
|---|---|
| 1. score refusé | **À traiter tout de suite.** La raison et les points envoyés sont dans la table `submit_rejects`. `too_fast` : partie finie en moins de 20 s. `expired` : plus de 60 min. `bad_rounds` : points au-delà du maximum, donc un bug. |
| 2. erreur de l'appli | Regarder le message, l'écran et la version. Une version ancienne veut dire que le joueur n'a pas rouvert l'appli. |
| 3. essai sans score | Quelques abandons sont normaux. Un même jeu qui revient souvent est suspect. |
| 4. barème différent | **À traiter tout de suite** : des scores seraient refusés. |

Un tableau vide veut dire qu'il n'y a rien à signaler.

Détail d'un refus récent :
```sql
select r.created_at, p.pseudo, r.fmt, r.day, r.reason, r.elapsed_s, r.rounds
from public.submit_rejects r join public.attempts a on a.id = r.attempt_id join public.profiles p on p.id = a.user_id
order by r.created_at desc limit 20;
```

Ce que le journal d'erreurs contient : le message technique, la version, le type d'appareil (ios, android, ordinateur) et l'écran. Pas de pseudo, pas d'e-mail, pas de message du chat. Les refus sont liés à l'essai du joueur, pour pouvoir le corriger ; ils sont effacés après 90 jours, les erreurs après 60 jours.

### Les questions signalées
Elles apparaissent dans la rubrique 5 du contrôle de santé. Détail complet, avec la question telle qu'elle a été jouée :
```sql
select q.created_at, p.pseudo, q.fmt, q.day, q.diff, q.reason, q.note, q.shown, q.question
from public.question_reports q left join public.profiles p on p.id = q.user_id
order by q.created_at desc limit 30;
```

## 2. Avant chaque envoi : le test de tous les jeux
Il joue les 42 jeux aux 3 difficultés et vérifie qu'aucune manche ne dépasse le maximum accepté.

1. Construire l'appli, puis copier `tests/formats.navigateur.js` en `dist/_test.js`.
2. Ouvrir l'aperçu local, puis, dans la console du navigateur :
```js
await new Promise(ok => { const s = document.createElement("script"); s.src = "/_test.js"; s.onload = ok; document.head.appendChild(s); });
await testerFormats({ jours: 1 });
```
3. Le résultat doit afficher `ok: true`. Pour aller plus vite, tester par groupes : `testerFormats({ formats: Object.keys(FORMATS).slice(0, 14) })`.
4. **Supprimer `dist/_test.js`** après le test.

## 2 bis. Audit visuel (v111)
Les tests ci-dessus vérifient qu'une partie va au bout, pas ce qu'on voit : deux défauts d'affichage (chat caché, Mot du jour écrasé) n'ont été vus que par le propriétaire. `tests/audit-visuel.navigateur.js` (mode d'emploi en tête du fichier) parcourt les écrans hors jeu et les 45 jeux (intro, difficulté, question, correction, fin), en clair et en sombre, et signale : débordements, zones tactiles sous 44 px, textes sous 12 px, textes coupés, contrastes sous 4,5:1. À relancer après tout changement de mise en page, en format téléphone ; recharger la page avant une capture d'écran (le panneau d'aperçu doit être affiché).

Premier passage (30 novembre 2026, v93) : 252 parties sur 42 jeux, toutes terminées, 378 manches au maximum, aucun dépassement.

Ce que le test ne couvre pas : la justesse des questions, le serveur, le réseau, le clavier d'un vrai téléphone.

## 3. La base de test
But : essayer chaque script SQL **avant** de le coller dans la base des joueurs.

### Création, une seule fois (à faire par le propriétaire)
1. Sur supabase.com, créer un nouveau projet gratuit nommé `meridien-test`. Garder son mot de passe pour soi : ne le mettre ni dans le dépôt ni dans une conversation.
2. Dans le SQL Editor de **ce projet**, coller `supabase/apply_all.sql` (toutes les migrations et les réglages), lancer.
3. Coller `supabase/sante.sql` : la rubrique « barème » doit être vide.

`apply_all.sql` n'a **jamais** été essayé sur un projet neuf. Une erreur à l'étape 2 est possible : elle sera utile à corriger, et sans risque pour les joueurs. Certaines parties (tâches planifiées, notifications) peuvent demander une activation propre au projet.

### Ensuite, pour chaque nouvelle migration
1. La coller dans `meridien-test`. Elle doit passer sans erreur.
2. Seulement alors, la coller dans la base des joueurs.
3. Vérifier avec `supabase/sante.sql`.

Vérifier le **nom du projet** en haut de l'écran avant de cliquer sur Run. L'appli, elle, reste branchée sur la base des joueurs : la base de test sert à vérifier le SQL, pas à jouer.

## 4. Règles gelées pendant la saison 3
Du 30 novembre au 20 décembre 2026, **on ne change ni les points, ni les boussoles, ni le boost, ni les classements**. Seule exception : un bug qui fausse ou fait perdre des scores. Les idées de barème sont notées dans `A-FAIRE.md` et décidées avant la saison 4.
