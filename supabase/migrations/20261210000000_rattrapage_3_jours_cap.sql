-- =====================================================================================
-- v122 (demande du propriétaire, 6 décembre 2026)
--   1. Rattrapage : un membre peut rattraper les TROIS derniers jeux manqués (hier, avant-hier, avant-avant-hier), pas seulement celui
--      de la veille. Toujours : 1 seul essai chacun, dans la saison en cours, pas avant la création du groupe, classé sans bousculer
--      les autres, ignoré par la série. Les jours avant l'arrivée dans le groupe (3 au plus) restent rattrapables comme avant.
--   2. « Le compte est bon » sort de la rotation : « Le Cap » prend sa place (même position 14, donc 41 jeux, nombre premier :
--      aucune autre journée ne change). Le jeu déjà joué prime sur la rotation (format_of lit d'abord la table attempts) : les
--      parties passées en « Le compte est bon » restent intactes ; seules les journées pas encore jouées changent.
-- À appliquer AVANT de publier le code v122 (SQL Editor, 1 fois ; peut être relancé sans risque).
-- Aucune règle de points, de boussoles ou de classement n'est modifiée.
-- =====================================================================================

-- ---------- 2. le jeu ----------
-- « comptebon » doit rester dans la table (des parties passées y renvoient : attempts.fmt) : il quitte la rotation en devenant
-- « spécial » (comme le méga-quiz), à une position hors rotation ; « lecap » prend la position 14.
update public.formats set position = 101, special = true where key = 'comptebon' and position = 14;
insert into public.formats (position, key, max_points, special) values (14, 'lecap', 300, false)
  on conflict (position) do update set key = excluded.key, max_points = excluded.max_points, special = excluded.special;

-- ---------- 1. le rattrapage : trois jours ----------
update public.app_config set catchup_days = 3 where id = 1;

create or replace function public._catchup_days(p_user uuid, p_group uuid)
returns table (day date)
language sql stable security definer set search_path = public as $$
  with c as (select public._season_anchor(p_group) as season_anchor, season_days, timezone, day_start_min, catchup_days from app_config where id = 1),
  t as (select public.game_day() as today, c.* from c),
  j as (
    select t.*,
           (select ((gm.joined_at at time zone t.timezone) - make_interval(mins => t.day_start_min))::date
              from group_members gm where gm.group_id = p_group and gm.user_id = p_user) as join_day,
           (select ((g.created_at at time zone t.timezone) - make_interval(mins => t.day_start_min))::date from groups g where g.id = p_group) as created_day
    from t
  ),
  b as (
    select j.*,
           j.season_anchor + (((j.today - j.season_anchor) / j.season_days) * j.season_days) as season_start
    from j
    where j.join_day is not null
  ),
  cand as (
    -- les jours juste avant l'arrivée dans le groupe (comme avant)
    select d::date as day
    from b, generate_series(greatest(b.season_start, b.created_day, b.join_day - b.catchup_days)::timestamp,
                            least(b.today - 1, b.join_day - 1)::timestamp, interval '1 day') d
    union
    -- les N derniers jours de jeu (hier, avant-hier…), dans la saison et après la création du groupe
    select d::date
    from b, generate_series(greatest(b.season_start, b.created_day, b.today - b.catchup_days)::timestamp,
                            (b.today - 1)::timestamp, interval '1 day') d
  )
  select cand.day from cand
  where not exists (select 1 from attempts a where a.user_id = p_user and a.group_id = p_group and a.day = cand.day)
$$;

revoke execute on function public._catchup_days(uuid, uuid) from public, anon, authenticated;
