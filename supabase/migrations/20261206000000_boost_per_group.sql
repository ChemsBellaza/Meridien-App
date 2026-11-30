-- Boost : une fois par saison ET par groupe (v91).
-- Avant : un seul boost par saison pour le joueur, tous groupes confondus (clé : joueur + début de saison).
-- Maintenant : un boost par saison dans CHAQUE groupe (clé : joueur + groupe + début de saison).
-- Les boosts déjà utilisés restent comptés dans leur groupe : aucune donnée n'est effacée. À appliquer avant de publier le code v91.
alter table public.boosts drop constraint if exists boosts_pkey;
alter table public.boosts add constraint boosts_pkey primary key (user_id, group_id, season_start);

create or replace function public.my_boost(p_group uuid default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  uid uuid := auth.uid(); gid uuid := public._pick_group(p_group); d date := game_day(); c record; s0 date; b record; started boolean;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  select public._season_anchor(gid) as season_anchor, season_days into c from app_config where id = 1;
  s0 := c.season_anchor + (((d - c.season_anchor) / c.season_days) * c.season_days);
  select * into b from boosts where user_id = uid and group_id = gid and season_start = s0;
  select exists (select 1 from attempts a where a.user_id = uid and a.group_id is not distinct from gid and a.day = d) into started;
  return jsonb_build_object('season_start', s0, 'season_end', s0 + c.season_days - 1,
    'used', b.user_id is not null, 'used_day', b.day, 'used_group', b.group_id,
    'active_today', b.user_id is not null and b.day = d,
    'can_use', gid is not null and b.user_id is null and not started);
end $$;

create or replace function public.use_boost(p_group uuid default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid(); gid uuid := public._pick_group(p_group); d date := game_day(); c record; s0 date;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  if gid is null then return jsonb_build_object('ok', false, 'error', 'not_in_group'); end if;
  perform pg_advisory_xact_lock(hashtext('boost:' || uid::text));
  select public._season_anchor(gid) as season_anchor, season_days into c from app_config where id = 1;
  s0 := c.season_anchor + (((d - c.season_anchor) / c.season_days) * c.season_days);
  if exists (select 1 from boosts where user_id = uid and group_id = gid and season_start = s0) then return jsonb_build_object('ok', false, 'error', 'boost_already_used'); end if;
  if exists (select 1 from attempts a where a.user_id = uid and a.group_id = gid and a.day = d) then return jsonb_build_object('ok', false, 'error', 'already_started'); end if;
  insert into boosts (user_id, group_id, day, season_start) values (uid, gid, d, s0);
  return jsonb_build_object('ok', true, 'day', d, 'group_id', gid);
end $$;
