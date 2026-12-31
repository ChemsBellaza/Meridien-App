-- =====================================================================================
-- LA MÉMOIRE DES QUESTIONS (v178, lot 4 des réserves)
--   questions_vues : quelles questions chaque joueur a reçues, et quand. Une empreinte (un nombre), jamais le texte ni la réponse.
--   tirages        : au premier départ du jour dans un groupe, le serveur fige UNE liste pour tout le groupe. Tous les membres ont donc les mêmes questions.
--   ouvrir_essai   : ouvre l'essai avec start_try, INCHANGÉE, puis ajoute cette liste. Si la mémoire a un souci, l'essai s'ouvre quand même.
-- Rien d'existant n'est modifié : essais, scores, classements, saisons, rotations et historique restent tels quels.
-- La liste sert à partir du 1er février 2027 ; d'ici là le serveur note seulement ce qui est vu.
-- Tout arrêter : select public.memoire_arreter();   Reprendre : select public.memoire_ouvrir('2027-02-01');
-- À coller en entier dans le SQL Editor. Peut être relancé sans risque.
-- =====================================================================================
begin;
create table if not exists public.memoire_reglage (id int primary key default 1 check (id = 1), depuis date);
insert into public.memoire_reglage (id, depuis) values (1, '2027-02-01') on conflict (id) do nothing;

create table if not exists public.questions_vues (
  user_id  uuid not null references public.profiles (id) on delete cascade,
  fam      text not null,
  q        bigint not null,
  day      date not null,
  primary key (user_id, fam, q)
);
create table if not exists public.tirages (
  group_id    uuid not null references public.groups (id) on delete cascade,
  day         date not null,
  liste       jsonb not null,
  created_at  timestamptz not null default now(),
  primary key (group_id, day)
);
alter table public.memoire_reglage enable row level security;
alter table public.questions_vues enable row level security;
alter table public.tirages enable row level security;
revoke all on public.memoire_reglage, public.questions_vues, public.tirages from public, anon, authenticated;

-- Le Cap et La Mise partagent leurs questions
create or replace function public._memoire_fam(p_fmt text) returns text language sql immutable set search_path = public as $$
  select case when p_fmt in ('lecap', 'lamise') then 'cap' else p_fmt end
$$;

-- la liste du groupe pour ce jour : { empreinte : poids }. Plus le poids est petit, plus la question est fraîche ; absente = jamais vue par personne.
-- 1) ce qu'un membre a vu il y a moins de 30 jours passe en dernier ; 2) sinon, d'abord ce que le moins de membres ont vu ; 3) à égalité, le plus ancien.
create or replace function public._tirage_du_jour(p_group uuid, p_day date, p_fmt text, p_attempt uuid) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare l jsonb; dep date; auj date := game_day();
begin
  if p_group is null then return null; end if;
  select liste into l from tirages where group_id = p_group and day = p_day;
  if found then return l; end if;
  select depuis into dep from memoire_reglage where id = 1;
  if dep is null or p_day < dep then
    -- mémoire coupée : pas de liste ; si elle est rouverte dans la journée, la règle « quelqu'un a déjà joué » protège le groupe
    return null;
  end if;
  if p_fmt = 'megaquiz' or exists (select 1 from attempts a where a.group_id = p_group and a.day = p_day and a.id <> p_attempt) then
    l := '{}'::jsonb; -- dimanche, ou quelqu'un a déjà joué sans liste : tirage habituel pour tous
  else
    select coalesce(jsonb_object_agg(x.q, case when auj - x.dernier < 30 then 1000000 + (30 - greatest(0, auj - x.dernier)) * 1000 + x.n
                                               else x.n * 1000 + greatest(0, 400 - (auj - x.dernier)) end), '{}'::jsonb) into l
    from (select v.q, count(*)::int as n, max(v.day) as dernier
          from questions_vues v join group_members m on m.user_id = v.user_id and m.group_id = p_group
          where v.fam = _memoire_fam(p_fmt) and v.day > auj - 400 group by v.q) x;
  end if;
  insert into tirages (group_id, day, liste) values (p_group, p_day, l) on conflict do nothing; -- deux départs au même instant : le premier gagne, le second attend
  select liste into l from tirages where group_id = p_group and day = p_day;
  delete from tirages where group_id = p_group and day < auj - 40;
  return l;
end $$;

create or replace function public.ouvrir_essai(p_group uuid default null, p_day date default null) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare r jsonb; l jsonb;
begin
  r := public.start_try(p_group, p_day);
  if not coalesce((r ->> 'ok')::boolean, false) then return r; end if;
  begin
    l := public._tirage_du_jour((r ->> 'group_id')::uuid, (r ->> 'day')::date, r ->> 'fmt', (r ->> 'attempt_id')::uuid);
  exception when others then l := null; -- l'essai est ouvert, la partie se joue avec le tirage habituel
  end;
  return r || jsonb_build_object('tirage', l);
end $$;

-- l'appli envoie les empreintes d'une manche dès qu'elle est tirée, pour un essai du joueur seulement
create or replace function public.noter_questions(p_attempt uuid, p_fmt text, p_q text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); a attempts; auj date := game_day(); qs bigint[];
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  select * into a from attempts where id = p_attempt and user_id = uid;
  if not found or a.started_at < now() - interval '3 days' or p_fmt is null or not exists (select 1 from formats where key = p_fmt)
     or (a.fmt <> p_fmt and a.fmt <> 'megaquiz') or coalesce(p_q, '') !~ '^[0-9]{1,10}(,[0-9]{1,10}){0,59}$' then
    return jsonb_build_object('ok', false, 'error', 'bad_note');
  end if;
  qs := string_to_array(p_q, ',')::bigint[];
  if (select count(*) from questions_vues where user_id = uid and day = auj) >= 600 then return jsonb_build_object('ok', false, 'error', 'rate_limited'); end if;
  insert into questions_vues (user_id, fam, q, day) select distinct uid, _memoire_fam(p_fmt), x, auj from unnest(qs) x
    on conflict (user_id, fam, q) do update set day = excluded.day;
  delete from questions_vues where user_id = uid and day < auj - 400;
  return jsonb_build_object('ok', true);
end $$;

-- réservé au SQL Editor
create or replace function public.memoire_ouvrir(p_day date) returns text language plpgsql security definer set search_path = public as $$
begin update memoire_reglage set depuis = p_day where id = 1; return 'La mémoire sert à partir du ' || to_char(p_day, 'DD/MM/YYYY'); end $$;
create or replace function public.memoire_arreter() returns text language plpgsql security definer set search_path = public as $$
begin update memoire_reglage set depuis = null where id = 1; return 'Mémoire coupée : tirage habituel. Les groupes déjà partis aujourd''hui gardent leurs questions.'; end $$;

revoke execute on function public._memoire_fam(text), public._tirage_du_jour(uuid, date, text, uuid), public.memoire_ouvrir(date), public.memoire_arreter() from public, anon, authenticated;
revoke execute on function public.ouvrir_essai(uuid, date), public.noter_questions(uuid, text, text) from public, anon;
grant execute on function public.ouvrir_essai(uuid, date), public.noter_questions(uuid, text, text) to authenticated;
commit;

-- Contrôle : doit afficher « 01/02/2027 » et 2 fonctions.
select to_char(depuis, 'DD/MM/YYYY') as memoire_a_partir_du, (select count(*) from pg_proc where proname in ('ouvrir_essai', 'noter_questions')) as fonctions from public.memoire_reglage;
