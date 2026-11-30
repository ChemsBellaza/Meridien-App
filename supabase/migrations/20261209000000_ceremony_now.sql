-- =====================================================================================
-- Cérémonie de fin de saison dès 14 h 30 (v103) — demande du propriétaire, 30 novembre 2026.
-- Avant : le serveur attendait toujours 1 h après la fin du dernier jour (15 h 30).
-- Maintenant : la saison est finale dès la fin du dernier jour (14 h 30, heure de Barcelone), SAUF si une partie de cette saison,
-- lancée dans les 60 dernières minutes, n'a pas encore envoyé son score (un envoi reste accepté 60 min). Les prix de saison étant
-- distribués une seule fois, on attend alors ce score, au plus tard jusqu'à 15 h 30.
-- _season_totals et season_recap sont ceux de 20261204000000 avec cette seule condition changée. Peut être relancé sans risque.
-- Aucune règle de points ni de classement n'est modifiée.
-- =====================================================================================
create or replace function public._season_final(gid uuid, d_last date) returns boolean
language sql stable security definer set search_path = public as $$
  select now() >= public.day_end(d_last) and (
    now() >= public.day_end(d_last) + interval '1 hour'
    or not exists (
      select 1 from attempts a, app_config c
      where c.id = 1 and a.group_id = gid and a.day between d_last - (c.season_days - 1) and d_last
        and a.submitted_at is null and a.started_at > now() - interval '60 minutes'
    )
  )
$$;
revoke execute on function public._season_final(uuid, date) from public, anon, authenticated;
create or replace function public._season_totals(gid uuid)
returns table (season int, user_id uuid, total int, days int, rk int)
language sql stable security definer set search_path = public as $$
  with c as (select public._season_anchor(gid) as a, season_days as n from app_config where id = 1),
  d as (select c.a, c.n, greatest(0, (public.game_day() - c.a) / c.n) as done from c),
  e as (
    select a, n, case when done > 0 and not public._season_final(gid, a + done * n - 1) then done - 1 else done end as done
    from d
  )
  select (((g.play_day - e.a) / e.n) + 1)::int, g.user_id, sum(g.gems)::int, count(*)::int,
         (rank() over (partition by ((g.play_day - e.a) / e.n) order by sum(g.gems) desc))::int
  from e
  cross join lateral public._group_scores(gid, e.a, e.a + e.done * e.n - 1) g
  group by ((g.play_day - e.a) / e.n), g.user_id
$$;

create or replace function public.season_recap(p_group uuid default null, p_season int default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  gid uuid; cfg app_config; cur int; s int; d1 date; d2 date; pl jsonb; rw jsonb; gname text;
begin
  if auth.uid() is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  gid := public._pick_group(p_group);
  if gid is null then return jsonb_build_object('ok', false, 'error', 'no_group'); end if;
  select * into cfg from app_config where id = 1;
  cfg.season_anchor := public._season_anchor(gid); -- saison propre au groupe (v85)
  cur := ((public.game_day() - cfg.season_anchor) / cfg.season_days) + 1;
  s := coalesce(p_season, cur - 1);
  if s < 1 or s >= cur then return jsonb_build_object('ok', false, 'error', 'no_season'); end if;
  d1 := cfg.season_anchor + (s - 1) * cfg.season_days; d2 := d1 + cfg.season_days - 1;
  if not public._season_final(gid, d2) then return jsonb_build_object('ok', false, 'error', 'not_final'); end if;
  perform public._settle_group_season(gid, s);
  select name into gname from groups where id = gid;

  with sc as (select * from public._group_scores(gid, d1, d2)),
  tm as (
    select a.user_id, avg(extract(epoch from a.submitted_at - a.started_at)) as secs
    from attempts a
    where a.group_id = gid and a.day between d1 and d2 and a.submitted_at is not null and not a.catchup
    group by a.user_id
  ),
  ag as (
    select user_id, count(*)::int as days, (count(*) filter (where pos = 1 and n >= 2))::int as wins,
           round(avg(best))::int as avg, max(best) as top, coalesce(sum(beaten), 0)::int as beaten,
           avg((pos - 1)::numeric / greatest(n - 1, 1)) filter (where play_day < d1 + 10) as early,
           avg((pos - 1)::numeric / greatest(n - 1, 1)) filter (where play_day >= d1 + 11) as late
    from sc group by user_id
  )
  select jsonb_agg(jsonb_build_object(
           'id', pr.id, 'name', pr.pseudo, 'pet', pr.pet, 'total', t.total, 'rank', t.rk, 'days', ag.days, 'wins', ag.wins,
           'avg', ag.avg, 'top', ag.top, 'beaten', ag.beaten, 'early', round(ag.early, 3), 'late', round(ag.late, 3),
           'secs', round(tm.secs), 'award', coalesce(aw.gems, 0)) order by t.rk, pr.pseudo)
  into pl
  from public._season_totals(gid) t
  join ag on ag.user_id = t.user_id
  join profiles pr on pr.id = t.user_id
  left join tm on tm.user_id = t.user_id
  left join season_awards aw on aw.group_id = gid and aw.season = s and aw.user_id = t.user_id
  where t.season = s;

  select jsonb_agg(jsonb_build_object('u', x.user_id, 'd', x.play_day, 'b', x.best, 'p', x.pos, 'n', x.n, 'g', x.gems, 'f', x.fmt) order by x.play_day, x.pos)
  into rw from public._group_scores(gid, d1, d2) x;

  return jsonb_build_object('ok', true, 'group_id', gid, 'group', gname, 'season', s, 'd1', d1, 'd2', d2,
                            'players', coalesce(pl, '[]'::jsonb), 'rows', coalesce(rw, '[]'::jsonb));
end $$;

-- Contrôle : une ligne par groupe. « prete » = true : la cérémonie se lance dans la minute sur les téléphones ouverts.
-- Sinon, « parties_en_cours » dit qui l'on attend et jusqu'à quelle heure au plus.
select g.name as groupe,
       public._season_final(g.id, x.d_last) as prete,
       (select string_agg(p.pseudo || ' (au plus tard ' || to_char((a.started_at + interval '60 minutes') at time zone 'Europe/Madrid', 'HH24:MI') || ')', ', ')
          from attempts a join profiles p on p.id = a.user_id
          where a.group_id = g.id and a.day <= x.d_last and a.submitted_at is null and a.started_at > now() - interval '60 minutes') as parties_en_cours
from groups g
cross join lateral (select public._season_start(g.id, public.game_day()) - 1 as d_last) x
where x.d_last >= public._season_anchor(g.id)
order by g.name;
