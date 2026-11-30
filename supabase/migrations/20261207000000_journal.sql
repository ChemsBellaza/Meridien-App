-- =====================================================================================
-- Journal de fiabilité (v93) : on ne découvre plus un bug parce qu'un joueur se plaint.
--   submit_rejects : chaque score REFUSÉ par le serveur est gardé (raison, jeu, points envoyés) : on peut prouver et comprendre.
--   client_errors  : erreurs de l'appli, regroupées par jour / version / type de téléphone, SANS identité du joueur.
-- Les deux tables ne sont lisibles que depuis le SQL Editor (aucun droit pour les téléphones). Ménage automatique : 90 jours (refus), 60 jours (erreurs).
-- Les règles du jeu ne changent pas : mêmes contrôles, mêmes réponses du serveur. À appliquer avant de publier le code v93.
-- =====================================================================================
create table if not exists public.submit_rejects (
  id          bigint generated always as identity primary key,
  attempt_id  uuid references public.attempts (id) on delete cascade,
  reason      text not null,
  fmt         text,
  day         date,
  rounds      jsonb,
  slow        numeric,
  elapsed_s   int,
  created_at  timestamptz not null default now()
);
alter table public.submit_rejects enable row level security;
revoke all on public.submit_rejects from anon, authenticated;

create table if not exists public.client_errors (
  day      date not null,
  version  text not null,
  platform text not null,
  kind     text not null,
  message  text not null,
  context  text,
  hits     int not null default 1,
  last_at  timestamptz not null default now(),
  primary key (day, version, platform, kind, message)
);
alter table public.client_errors enable row level security;
revoke all on public.client_errors from anon, authenticated;

-- note un refus (interne). Ne doit jamais faire échouer l'envoi : toute erreur d'écriture est ignorée.
create or replace function public._reject(p_attempt attempts, p_reason text, p_rounds jsonb, p_slow numeric) returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into submit_rejects (attempt_id, reason, fmt, day, rounds, slow, elapsed_s)
  values (p_attempt.id, p_reason, p_attempt.fmt, p_attempt.day, case when pg_column_size(p_rounds) < 4000 then p_rounds end, p_slow,
          extract(epoch from now() - p_attempt.started_at)::int);
  delete from submit_rejects where created_at < now() - interval '90 days';
exception when others then null;
end $$;
revoke execute on function public._reject(attempts, text, jsonb, numeric) from public, anon, authenticated;

-- erreur de l'appli : 500 messages différents au plus par jour (au-delà, seuls les compteurs des messages connus montent)
create or replace function public.log_client_error(p_version text, p_platform text, p_kind text, p_message text, p_context text default null) returns void
language plpgsql security definer set search_path = public as $$
declare v text := left(coalesce(p_version, '?'), 20); pf text := left(coalesce(p_platform, '?'), 20); k text := left(coalesce(p_kind, '?'), 20);
        m text := left(coalesce(p_message, '?'), 300); c text := left(p_context, 120);
begin
  if auth.uid() is null then return; end if;
  if (select count(*) from client_errors where day = current_date) >= 500 then
    update client_errors set hits = hits + 1, last_at = now() where day = current_date and version = v and platform = pf and kind = k and message = m;
    return;
  end if;
  insert into client_errors (day, version, platform, kind, message, context) values (current_date, v, pf, k, m, c)
  on conflict (day, version, platform, kind, message) do update set hits = client_errors.hits + 1, last_at = now(), context = excluded.context;
  delete from client_errors where day < current_date - 60;
end $$;
revoke execute on function public.log_client_error(text, text, text, text, text) from public, anon;
grant execute on function public.log_client_error(text, text, text, text, text) to authenticated;

-- envoi d'un score : identique à v86, avec en plus la trace de chaque refus
create or replace function public.submit_score(p_attempt uuid, p_rounds jsonb, p_slow numeric default 1) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  a attempts; mx int; mults numeric[]; r jsonb; d int; p int; total int := 0; elapsed interval; fl text[] := '{}';
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  select * into a from attempts where id = p_attempt and user_id = uid for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'unknown_attempt'); end if;
  if a.submitted_at is not null then return jsonb_build_object('ok', false, 'error', 'already_submitted'); end if;
  if p_slow not in (1, 1.5, 2) then perform public._reject(a, 'bad_slow', p_rounds, p_slow); return jsonb_build_object('ok', false, 'error', 'bad_slow'); end if;
  elapsed := now() - a.started_at;
  if elapsed > interval '60 minutes' then perform public._reject(a, 'expired', p_rounds, p_slow); return jsonb_build_object('ok', false, 'error', 'expired'); end if;
  if elapsed < interval '20 seconds' then perform public._reject(a, 'too_fast', p_rounds, p_slow); return jsonb_build_object('ok', false, 'error', 'too_fast'); end if;
  if jsonb_typeof(p_rounds) <> 'array' or jsonb_array_length(p_rounds) <> 3 then perform public._reject(a, 'bad_rounds', p_rounds, p_slow); return jsonb_build_object('ok', false, 'error', 'bad_rounds'); end if;
  select max_points into mx from formats where key = a.fmt;
  mults := public._mult_at(a.day); -- coefficients du jour de jeu (v84)
  begin
    for r in select * from jsonb_array_elements(p_rounds) loop
      d := (r ->> 'diff')::int; p := (r ->> 'pts')::int;
      if d is null or d not between 0 and 2 or p is null or p < 0 or p > ceil(mx * mults[d + 1]) then
        perform public._reject(a, 'bad_rounds', p_rounds, p_slow);
        return jsonb_build_object('ok', false, 'error', 'bad_rounds');
      end if;
      total := total + p;
    end loop;
  exception when invalid_text_representation or numeric_value_out_of_range then
    perform public._reject(a, 'bad_rounds', p_rounds, p_slow);
    return jsonb_build_object('ok', false, 'error', 'bad_rounds');
  end;
  if elapsed < interval '45 seconds' then fl := array_append(fl, 'fast'); end if;
  update attempts set submitted_at = now(), score = total, rounds = p_rounds, slow = p_slow, flags = fl where id = a.id;
  -- un rattrapage (ou un score envoyé après le règlement du jour) change la place de tout le monde : on réécrit les boussoles de TOUS les joueurs du jour
  if a.group_id is not null and (a.catchup or exists (select 1 from settled_days sd where sd.day = a.day)) then
    insert into gem_ledger (user_id, day, group_id, amount)
    select s.user_id, a.day, a.group_id, s.gems from public._group_scores(a.group_id, a.day, a.day) s
    on conflict (user_id, day, (coalesce(group_id, '00000000-0000-0000-0000-000000000000'::uuid))) do update set amount = excluded.amount;
  end if;
  return jsonb_build_object('ok', true, 'score', total);
end $$;
