-- CONTRÔLE DE SANTÉ (v93) : une seule requête, lecture seule. À lancer chaque semaine dans le SQL Editor.
-- Tableau vide = rien à signaler. Rubrique 5 : à partir de la migration 20261208000000 (v100), l'appliquer d'abord. Les barèmes ci-dessous sont ceux de l'appli : à mettre à jour quand un jeu est ajouté.
with app(key, max_points) as (values
('lamise',300),('damier',300),('diner',300),('interro',300),('grandtour',300),('echelle',300),('douanier',300),('standard',300),('carte',200),('frise',200),('quiz',300),('sprint',300),('capitales',300),('petitbac',300),('plusmoins',300),('drapeaux',300),('intrus',300),('quisuisje',200),('connexions',300),('motdujour',300),('top10',300),('silhouettes',300),('relier',300),('vraifaux',300),('rebus',300),('voisins',300),('citations',200),('classement',300),('blocs',300),('paysmystere',300),('neavant',300),('chaine',300),('anagrammes',300),('lecap',300),('comptebon',300),('sigles',300),('distance',300),('expressions',300),('inventions',300),('monuments',300),('corps',300),('popculture',300),('chanson',300),('mythes',300),('megaquiz',400),('histoirefr',300),('histoiremonde',300),('sports',300),('gastronomie',300),('nature',300),('langues',300)
),
refus as (
  select '1. score refusé' as rubrique, r.reason || ' · ' || coalesce(r.fmt, '?') as detail, count(*) as nombre, max(r.created_at) as derniere_fois
  from public.submit_rejects r where r.created_at > now() - interval '7 days' group by r.reason, r.fmt
),
erreurs as (
  select '2. erreur de l''appli' as rubrique, e.platform || ' · ' || e.version || ' · ' || e.message || coalesce(' · écran : ' || max(e.context), '') as detail,
         sum(e.hits) as nombre, max(e.last_at) as derniere_fois
  from public.client_errors e where e.day > current_date - 7 group by e.platform, e.version, e.message
),
sans_score as (
  select '3. essai sans score (abandon ou perte)' as rubrique, a.fmt as detail, count(*) as nombre, max(a.started_at) as derniere_fois
  from public.attempts a
  where a.submitted_at is null and a.started_at between now() - interval '7 days' and now() - interval '2 hours'
  group by a.fmt
),
signalements as (
  select '5. question signalée' as rubrique,
         q.fmt || ' · ' || case q.reason when 'faux' then 'réponse fausse' when 'double' then 'plusieurs réponses' when 'texte' then 'formulation' else 'autre' end
           || coalesce(' · « ' || q.note || ' »', '') || ' · ' || left(coalesce(q.shown, q.question), 200) as detail,
         1::bigint as nombre, q.created_at as derniere_fois
  from public.question_reports q where q.created_at > now() - interval '7 days'
),
baremes as (
  select '4. barème différent entre appli et serveur' as rubrique,
         app.key || ' : appli ' || app.max_points || ', serveur ' || coalesce(f.max_points::text, 'absent') as detail, 1::bigint as nombre, null::timestamptz as derniere_fois
  from app left join public.formats f on f.key = app.key
  where f.max_points is distinct from app.max_points
)
select rubrique, detail, nombre, to_char(derniere_fois at time zone 'Europe/Madrid', 'DD/MM HH24:MI') as derniere_fois
from (select * from refus union all select * from erreurs union all select * from sans_score union all select * from baremes union all select * from signalements) t
order by rubrique, nombre desc;
