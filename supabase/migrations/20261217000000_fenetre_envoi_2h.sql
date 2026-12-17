-- =====================================================================================
-- Fenêtre d'envoi du score : 2 heures au lieu de 60 minutes (v135) — demande du propriétaire, 17 décembre 2026.
-- Problème : un score envoyé plus de 60 min après le départ de la partie était refusé (`expired`) : coupure de réseau, tunnel, batterie vide,
-- et l'essai était perdu.
-- Maintenant : accepté jusqu'à 2 h après le départ. GARDE-FOU : pour une partie normale (hors rattrapage), un envoi reçu APRÈS le règlement
-- du jour (fin de jour + 1 h) reste refusé s'il dépasse 60 min : les boussoles du jour et les prix de saison (distribués une seule fois)
-- ne changent donc jamais après coup ; `_season_final` et le règlement du jour restent à 1 h, inchangés.
-- Seule la fonction submit_score change (celle de 20261207000000_journal.sql, une seule ligne de contrôle remplacée). Peut être relancé sans risque.
-- Aucune règle de points ni de classement n'est modifiée. À appliquer APRÈS la cérémonie de la saison 3 (20 décembre, 14 h 30).
-- =====================================================================================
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
  -- v135 : un score est accepté jusqu'à 2 h après le départ de la partie (avant : 60 min). Une partie normale doit toutefois être reçue avant
  -- le règlement du jour (fin de jour + 1 h), comme avant : le règlement du jour et la cérémonie de saison attendent 1 h, ils ne bougent pas.
  -- Un rattrapage (jour passé) n'a pas cette butée : seule la limite de 2 h compte.
  if elapsed > interval '2 hours' or (not a.catchup and now() > public.day_end(a.day) + interval '1 hour' and elapsed > interval '60 minutes') then
    perform public._reject(a, 'expired', p_rounds, p_slow); return jsonb_build_object('ok', false, 'error', 'expired'); end if;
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

-- Contrôle après application (doit rendre true) :
-- select pg_get_functiondef('public.submit_score(uuid, jsonb, numeric)'::regprocedure) like '%interval ''2 hours''%' as fenetre_2h;
