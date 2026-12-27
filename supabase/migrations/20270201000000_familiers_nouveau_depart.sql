-- Le nouveau départ des familiers : chaque compte repart avec un compagnon, une seule fois.
--
-- LANCER CE FICHIER NE CHANGE RIEN POUR LES JOUEURS : il ajoute des colonnes vides et des fonctions. L'interrupteur reste coupé.
--   Essai sur un seul compte  : select public.familiers_essayer('pseudo');        (retour : select public.familiers_essai_fin('pseudo');)
--                               À finir AVANT d'ouvrir à tous : ce compte vivra alors le vrai départ comme les autres.
--   Ouvrir à tous             : select public.familiers_ouvrir(date '2027-02-01');
--   Couper et revenir         : select public.familiers_arreter();                (chacun retrouve son ancien familier ; le nouveau est gardé de côté)
-- Rien n'est effacé : l'ancien familier (pet_v1) et l'ancien carnet (pet_book) restent en base, figés au moment du départ.
-- Points, scores, séries, saisons et groupes ne sont jamais touchés. Peut être relancé sans danger.
begin;

alter table public.app_config add column if not exists familiers_from date,          -- vide : jamais ouvert
  add column if not exists familiers_pause boolean not null default false; -- vrai : coupé, la date est gardée pour rouvrir
alter table public.profiles
  add column if not exists pet_v1        jsonb, -- l'ancien familier porté, au moment du départ
  add column if not exists pet_v2        jsonb check (pet_v2 is null or (jsonb_typeof(pet_v2) = 'object' and octet_length(pet_v2::text) < 400)),
  add column if not exists pet_book_v2   jsonb check (pet_book_v2 is null or pg_column_size(pet_book_v2) < 20000),
  add column if not exists fam_debut     timestamptz,
  add column if not exists fam_compagnon text,
  add column if not exists fam_dons      text[]; -- vide : cadeaux pas encore choisis (ou pas de cadeaux)

create table if not exists public.familiers_essai (
  user_id   uuid primary key references public.profiles (id) on delete cascade,
  from_day  date not null
);
alter table public.familiers_essai enable row level security;
revoke all on public.familiers_essai from anon, authenticated;

create or replace function public._fam_depart_liste() returns text[] language sql immutable set search_path = public as $$
  select array['renard', 'loutre', 'lapin', 'ours', 'tortue']
$$;
create or replace function public._fam_liste() returns text[] language sql immutable set search_path = public as $$
  select public._fam_depart_liste() || array['koala', 'aigle', 'panda', 'tigre', 'lion', 'fennec', 'tortueninja', 'paon', 'aigleair', 'chouette', 'faon',
    'dragonperle', 'colibri', 'singe', 'luciole', 'elephant', 'baleine', 'araignee', 'cigale']
$$;

-- le premier jour du nouveau chapitre pour ce compte ; vide : pas ouvert
create or replace function public._fam_from(p_user uuid) returns date
language sql stable security definer set search_path = public as $$
  select d from (select coalesce((select e.from_day from familiers_essai e where e.user_id = p_user), (select c.familiers_from from app_config c where c.id = 1 and not c.familiers_pause)) as d) x
  where d <= public.game_day()
$$;

-- a joué avant l'ouverture : deux familiers en cadeau
create or replace function public._fam_droit(p_user uuid, p_from date) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from attempts a where a.user_id = p_user and a.submitted_at is not null and a.day < p_from)
$$;

-- Le téléphone ne décide ni du départ ni des cadeaux. Une fois parti, l'ancien carnet est figé, et le familier montré aux amis est le nouveau,
-- même si une ancienne version de l'appli, sur un autre appareil, renvoie l'ancien.
create or replace function public._fam_garde() returns trigger
language plpgsql set search_path = public as $$
begin
  if current_user not in ('authenticated', 'anon') then return new; end if;
  if tg_op = 'INSERT' then
    new.pet_v1 := null; new.pet_v2 := null; new.pet_book_v2 := null; new.fam_debut := null; new.fam_compagnon := null; new.fam_dons := null;
    return new;
  end if;
  new.pet_v1 := old.pet_v1; new.fam_debut := old.fam_debut; new.fam_compagnon := old.fam_compagnon; new.fam_dons := old.fam_dons;
  if old.fam_debut is null then
    new.pet_v2 := null; new.pet_book_v2 := null;
  elsif public._fam_from(old.id) is not null then
    new.pet_v2 := coalesce(new.pet_v2, old.pet_v2); new.pet := new.pet_v2; new.pet_book := old.pet_book;
  else -- interrupteur coupé : le nouveau chapitre attend, intact
    new.pet_v2 := old.pet_v2; new.pet_book_v2 := old.pet_book_v2;
  end if;
  return new;
end $$;
drop trigger if exists profiles_fam_garde on public.profiles;
create trigger profiles_fam_garde before insert or update on public.profiles for each row execute function public._fam_garde();

-- tout ce que l'appli doit savoir. Les compteurs partent du premier jour du chapitre.
create or replace function public.familiers_etat() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); d0 date; p profiles; st jsonb; an jsonb; vo jsonb;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  d0 := public._fam_from(uid);
  if d0 is null then return jsonb_build_object('actif', false); end if;
  select * into p from profiles where id = uid;
  with sc as (
    select s.* from group_members gm cross join lateral public._group_scores(gm.group_id, d0, public.game_day() + 1) s
    where gm.user_id = uid and s.user_id = uid
  ), es as (
    select count(*) as n, coalesce(jsonb_agg(distinct fmt), '[]'::jsonb) as f, count(distinct day) as j,
           coalesce(jsonb_agg(distinct day) filter (where day > public.game_day() - 6), '[]'::jsonb) as r from attempts where user_id = uid and submitted_at is not null and day >= d0
  ),
  tr as (
    select t.rk from group_members gm cross join lateral public._season_totals(gm.group_id) t cross join app_config c
    where c.id = 1 and gm.user_id = uid and t.user_id = uid and t.rk <= 3 and t.total > 0
      and public._season_anchor(gm.group_id) + t.season * c.season_days - 1 >= d0
  )
  select jsonb_build_object('gems', coalesce((select sum(gems) from sc where play_day < public.game_day()), 0),
    'wins', (select count(*) from sc where pos = 1 and n >= 2 and play_day < public.game_day()),
    'plays', es.j, 'games', es.n, 'jeux', es.f, 'jours', es.r,
    'champ', (select count(*) from tr where rk = 1), 'podium', (select count(*) from tr)) into st from es;
  -- la cérémonie de la saison d'avant montre les familiers de l'époque
  if public.game_day() < d0 + 21 then
    select jsonb_object_agg(o.id, o.pet_v1) into an from profiles o
    where o.pet_v1 is not null and exists (select 1 from group_members a join group_members b on b.group_id = a.group_id where a.user_id = uid and b.user_id = o.id);
  end if;
  -- « Premier voyage » : l'ancien familier et les parties d'avant, lus dans l'ancien carnet
  if p.fam_debut is not null and jsonb_typeof(p.pet_book) = 'object' then
    select jsonb_build_object('parties', coalesce(sum(x.g), 0), 'ensemble', coalesce(max(x.g) filter (where x.key = p.pet_v1 ->> 'species'), 0)) into vo
    from (select b.key, (b.value ->> 'games')::int as g from jsonb_each(p.pet_book) b where jsonb_typeof(b.value) = 'object' and jsonb_typeof(b.value -> 'games') = 'number') x;
  end if;
  return jsonb_build_object('actif', true, 'depart', d0, 'commence', p.fam_debut is not null, 'compagnon', p.fam_compagnon, 'dons', to_jsonb(p.fam_dons),
    'droit', public._fam_droit(uid, d0), 'ancien', p.pet_v1, 'voyage', vo, 'stats', st, 'anciens', coalesce(an, '{}'::jsonb));
end $$;

create or replace function public._fam_dons_ok(p_comp text, p_dons text[]) returns boolean language sql immutable set search_path = public as $$
  select coalesce(cardinality(p_dons) = 2 and p_dons[1] <> p_dons[2] and p_dons <@ public._fam_liste() and not p_comp = any (p_dons), false)
$$;

-- le départ, une seule fois par compte : un double toucher ou un second téléphone reçoit le choix déjà fait
create or replace function public.familiers_depart(p_comp text, p_dons text[] default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); d0 date; p profiles; droit boolean;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  d0 := public._fam_from(uid);
  if d0 is null then return jsonb_build_object('ok', false, 'error', 'ferme'); end if;
  select * into p from profiles where id = uid for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'no_profile'); end if;
  if p.fam_debut is null then
    droit := public._fam_droit(uid, d0);
    if p_comp is null or not p_comp = any (public._fam_depart_liste()) then return jsonb_build_object('ok', false, 'error', 'compagnon'); end if;
    if p_dons is not null and (not droit or not public._fam_dons_ok(p_comp, p_dons)) then return jsonb_build_object('ok', false, 'error', 'cadeaux'); end if;
    update profiles set fam_debut = now(), fam_compagnon = p_comp, fam_dons = p_dons, pet_v1 = p.pet,
      -- un ancien repart au stade 1 et garde le souvenir porté ; un nouveau joueur garde ce qu'il vient de commencer
      pet_v2 = case when droit or p.pet ->> 'species' is distinct from p_comp then jsonb_build_object('species', p_comp, 'stage', '1', 'shiny', 'normal', 'bg', 'type')
                    || case when p.pet ? 'acc' then jsonb_build_object('acc', p.pet -> 'acc') else '{}'::jsonb end else p.pet end,
      pet_book_v2 = null
    where id = uid;
    update profiles set pet = pet_v2 where id = uid;
  -- un nouveau joueur peut changer d'avis jusqu'à sa première partie terminée
  elsif p_comp = any (public._fam_depart_liste()) and p_comp <> p.fam_compagnon and p_dons is null
        and not exists (select 1 from attempts a where a.user_id = uid and a.submitted_at is not null) then
    update profiles set fam_compagnon = p_comp, pet_book_v2 = null, pet_v2 = jsonb_build_object('species', p_comp, 'stage', '1', 'shiny', 'normal', 'bg', 'type') where id = uid;
    update profiles set pet = pet_v2 where id = uid; return public.familiers_etat() || '{"ok":true,"deja":false}'::jsonb;
  end if;
  return public.familiers_etat() || jsonb_build_object('ok', true, 'deja', p.fam_debut is not null);
end $$;

-- « Choisir plus tard » : les deux cadeaux, une seule fois, sans date limite
create or replace function public.familiers_dons(p_dons text[]) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); d0 date; p profiles;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  d0 := public._fam_from(uid);
  if d0 is null then return jsonb_build_object('ok', false, 'error', 'ferme'); end if;
  select * into p from profiles where id = uid for update;
  if p.fam_debut is null then return jsonb_build_object('ok', false, 'error', 'depart'); end if;
  if p.fam_dons is null then
    if not public._fam_droit(uid, d0) or not public._fam_dons_ok(p.fam_compagnon, p_dons) then return jsonb_build_object('ok', false, 'error', 'cadeaux'); end if;
    update profiles set fam_dons = p_dons where id = uid;
  end if;
  return public.familiers_etat() || jsonb_build_object('ok', true, 'deja', p.fam_dons is not null);
end $$;

-- ---------- les commandes du propriétaire, depuis Supabase uniquement ----------
create or replace function public._fam_montrer(p_user uuid default null) returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update profiles set pet = case when public._fam_from(id) is null then pet_v1 else pet_v2 end
  where fam_debut is not null and (p_user is null or id = p_user) and pet is distinct from case when public._fam_from(id) is null then pet_v1 else pet_v2 end;
  get diagnostics n = row_count; return n;
end $$;
create or replace function public.familiers_ouvrir(p_day date) returns text language plpgsql security definer set search_path = public as $$
declare d date;
begin
  if p_day is null then raise exception 'Donne une date, par exemple : select public.familiers_ouvrir(date ''2027-02-01'');'; end if;
  select familiers_from into d from app_config where id = 1;
  -- changer la date après le premier départ changerait les droits et les compteurs déjà donnés
  if d is distinct from p_day and exists (select 1 from profiles p where p.fam_debut is not null and not exists (select 1 from familiers_essai e where e.user_id = p.id)) then
    raise exception 'Des joueurs sont déjà partis. Garde la date de la première ouverture. Rien n''a été modifié.';
  end if;
  update app_config set familiers_from = p_day, familiers_pause = false where id = 1; perform public._fam_montrer();
  return 'Ouvert à tous à partir du ' || to_char(p_day, 'DD/MM/YYYY');
end $$;
create or replace function public.familiers_arreter() returns text language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update app_config set familiers_pause = true where id = 1; n := public._fam_montrer();
  return 'Coupé. Comptes revenus à leur ancien familier : ' || n;
end $$;
create or replace function public.familiers_essayer(p_pseudo text) returns text language plpgsql security definer set search_path = public as $$
declare ids uuid[];
begin
  select array_agg(id) into ids from profiles where lower(pseudo) = lower(p_pseudo);
  if coalesce(cardinality(ids), 0) <> 1 then raise exception '% compte(s) portent ce pseudo : il en faut un seul. Rien n''a été modifié.', coalesce(cardinality(ids), 0); end if;
  insert into familiers_essai (user_id, from_day) select ids[1], coalesce((select familiers_from from app_config where id = 1 and familiers_from <= public.game_day()), public.game_day()) on conflict do nothing; perform public._fam_montrer(ids[1]);
  return 'Essai ouvert pour ' || p_pseudo || ' seulement.';
end $$;
-- fin de l'essai : ce compte redevient comme avant, et vivra le vrai départ comme les autres
create or replace function public.familiers_essai_fin(p_pseudo text) returns text language plpgsql security definer set search_path = public as $$
declare u uuid;
begin
  select e.user_id into u from familiers_essai e join profiles p on p.id = e.user_id where lower(p.pseudo) = lower(p_pseudo);
  if u is null then raise exception 'Aucun essai en cours pour ce pseudo. Rien n''a été modifié.'; end if;
  delete from familiers_essai where user_id = u;
  if exists (select 1 from app_config where id = 1 and familiers_from <= public.game_day()) then -- déjà ouvert à tous : son départ compte, on le garde
    perform public._fam_montrer(u); return 'Essai terminé pour ' || p_pseudo || ', son départ est gardé.';
  end if;
  update profiles set pet = coalesce(pet_v1, pet), pet_v1 = null, pet_v2 = null, pet_book_v2 = null, fam_debut = null, fam_compagnon = null, fam_dons = null where id = u;
  return 'Essai terminé pour ' || p_pseudo || '.';
end $$;

revoke execute on function public._fam_depart_liste(), public._fam_liste(), public._fam_droit(uuid, date), public._fam_dons_ok(text, text[]), public._fam_montrer(uuid),
  public.familiers_ouvrir(date), public.familiers_arreter(), public.familiers_essayer(text), public.familiers_essai_fin(text) from public, anon, authenticated;
revoke execute on function public._fam_from(uuid), public.familiers_etat(), public.familiers_depart(text, text[]), public.familiers_dons(text[]) from public, anon;
grant execute on function public._fam_from(uuid), public.familiers_etat(), public.familiers_depart(text, text[]), public.familiers_dons(text[]) to authenticated;
commit;

-- Contrôle : « coupé », et 0 compte parti.
select case when familiers_pause then 'coupé' else coalesce(to_char(familiers_from, 'DD/MM/YYYY'), 'coupé') end as interrupteur, (select count(*) from public.profiles where fam_debut is not null) as comptes_partis from public.app_config where id = 1;
