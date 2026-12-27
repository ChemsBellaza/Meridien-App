-- Bilan des familiers avant la refonte : LECTURE SEULE, rien n'est modifié, aucun nom affiché.
-- À coller dans Supabase > SQL Editor > Run. Donne des totaux, pas des joueurs.
with p as (
  select pet, pet_book as b, pg_column_size(pet_book) as taille from public.profiles
), e as (
  select p.ctid_ as id, x.key as espece, x.value as v
  from (select row_number() over () as ctid_, b from p where jsonb_typeof(b) = 'object') p, jsonb_each(p.b) x
  where x.key !~ '^_' and jsonb_typeof(x.value) = 'object'
), j as (
  select id, sum(coalesce((v->>'games')::numeric, 0)) as parties, count(*) filter (where coalesce((v->>'games')::numeric, 0) > 0) as joues,
         max(coalesce(nullif(v->>'stage', '')::int, 1)) as stade, bool_or(v->>'shiny' = 'shiny') as chroma
  from e group by id
)
select 1 as n, 'comptes' as mesure, count(*)::text as valeur from p
union all select 2, 'comptes sans carnet de familiers', count(*)::text from p where b is null
union all select 3, 'comptes avec au moins une partie', count(*)::text from j where parties > 0
union all select 4, 'parties par joueur : médiane / maximum', coalesce(percentile_cont(0.5) within group (order by parties)::int::text, '0') || ' / ' || coalesce(max(parties)::text, '0') from j where parties > 0
union all select 5, 'familiers joués par joueur : moyenne / maximum', coalesce(round(avg(joues), 1)::text, '0') || ' / ' || coalesce(max(joues)::text, '0') from j where parties > 0
union all select 6, 'joueurs avec un stade 2', count(*)::text from j where stade = 2
union all select 7, 'joueurs avec un stade 3', count(*)::text from j where stade = 3
union all select 8, 'joueurs avec un chromatique', count(*)::text from j where chroma
union all select 9, 'plus gros carnet, en octets (limite 20000)', coalesce(max(taille), 0)::text from p
union all select 10, 'familiers équipés : ' || coalesce(pet->>'species', 'aucun'), count(*)::text from p group by 2
order by 1, 3 desc;
