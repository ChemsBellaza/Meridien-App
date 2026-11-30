-- =====================================================================================
-- « Signaler cette question » (v100) : depuis l'écran de correction, un joueur signale une erreur.
--   question_reports : lisible seulement depuis le SQL Editor (aucun droit pour les téléphones).
--   report_question  : seule porte d'entrée. 20 signalements au plus par joueur et par jour ; re-signaler la même question remplace.
-- Un compte supprimé emporte ses signalements. Ménage automatique après 180 jours.
-- Aucune règle de jeu, de points ou de classement n'est touchée. À appliquer avant de publier le code v100.
-- Peut être relancé sans risque.
-- =====================================================================================
create table if not exists public.question_reports (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  fmt         text not null,
  day         date,
  diff        int,
  qkey        text not null,
  question    text not null,
  shown       text,
  reason      text not null check (reason in ('faux', 'double', 'texte', 'autre')),
  note        text,
  version     text,
  created_at  timestamptz not null default now(),
  unique (user_id, qkey)
);
alter table public.question_reports enable row level security;
revoke all on public.question_reports from anon, authenticated;

create or replace function public.report_question(
  p_fmt text, p_day date, p_diff int, p_question text, p_shown text, p_reason text, p_note text default null, p_version text default null
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); q text := left(p_question, 2000); k text;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  if coalesce(q, '') = '' or coalesce(p_fmt, '') = '' or p_reason is null or p_reason not in ('faux', 'double', 'texte', 'autre') then
    return jsonb_build_object('ok', false, 'error', 'bad_report');
  end if;
  k := md5(left(p_fmt, 30) || '|' || q);
  if not exists (select 1 from question_reports where user_id = uid and qkey = k)
     and (select count(*) from question_reports where user_id = uid and created_at > now() - interval '1 day') >= 20 then
    return jsonb_build_object('ok', false, 'error', 'rate_limited');
  end if;
  insert into question_reports (user_id, fmt, day, diff, qkey, question, shown, reason, note, version)
  values (uid, left(p_fmt, 30), p_day, p_diff, k, q, left(p_shown, 600), p_reason, nullif(left(btrim(coalesce(p_note, '')), 200), ''), left(p_version, 20))
  on conflict (user_id, qkey) do update set reason = excluded.reason, note = excluded.note, shown = excluded.shown, created_at = now();
  delete from question_reports where created_at < now() - interval '180 days';
  return jsonb_build_object('ok', true);
end $$;
revoke execute on function public.report_question(text, date, int, text, text, text, text, text) from public, anon;
grant execute on function public.report_question(text, date, int, text, text, text, text, text) to authenticated;
