-- Le Damier et Le Dîner des ambassadeurs en semaine (v172) : des journées communes à TOUS les groupes, comme La Mise.
-- À lancer APRÈS la mise en ligne de la v172 et AVANT le lundi 25 janvier 2027 à 14 h 30 (heure de Barcelone). Peut être relancé sans danger.
--
-- 1. Les deux jeux rejoignent la liste des jeux (49), avec 300 points au plus par manche.
-- 2. Le Damier : 25/01, 13/03, 29/04, 15/06, 02/08 et 18/09/2027. Le Dîner : 01/02, 20/03, 06/05, 22/06, 09/08 et 25/09/2027.
-- 3. Tous les autres jours sont inchangés : l'ordre des 46 jeux reprend dès le lendemain, avec les mêmes jeux aux mêmes dates pour chaque groupe.
--    Les dates sont choisies pour ne jamais prendre deux fois la place du même jeu (La Mise comprise), et jamais un dimanche.
-- Aucune fonction ne change. Aucun score, aucun essai, aucun point n'est touché.
begin;

do $$
declare
  damier date[] := array[date '2027-01-25', date '2027-03-13', date '2027-04-29', date '2027-06-15', date '2027-08-02', date '2027-09-18'];
  diner date[] := array[date '2027-02-01', date '2027-03-20', date '2027-05-06', date '2027-06-22', date '2027-08-09', date '2027-09-25'];
  j date;
begin
  if (select count(*) from public.rotations where from_day = date '2026-12-29') <> 46 then
    raise exception 'Lance d''abord 20261228000000_la_mise_semaine.sql, puis ce fichier. Rien n''a été modifié.';
  end if;
  if exists (select 1 from public.rotations where from_day = date '2027-01-25' and format = 'damier') then return; end if; -- déjà en place
  if public.game_day() >= date '2027-01-25' then
    raise exception 'Trop tard : le jeu du 25 janvier 2027 a commencé. Rien n''a été modifié. Demande une nouvelle date.';
  end if;
  insert into public.formats (position, key, max_points, special) values (47, 'damier', 300, false), (48, 'diner', 300, false)
  on conflict (position) do update set key = excluded.key, max_points = excluded.max_points, special = excluded.special;
  foreach j in array damier || diner loop
    insert into public.rotations (from_day, position, format) values (j, 0, case when j = any (damier) then 'damier' else 'diner' end);
    insert into public.rotations (from_day, position, format)
    select j + 1, r.position, r.format from public.rotations r where r.from_day = date '2026-12-29'; -- le lendemain : l'ordre en cours, recopié tel quel
  end loop;
end $$;

commit;

-- Contrôle : 20 lignes. Six affichent « damier », six « diner », huit « lamise » ; la première est « 2026-12-28 · lamise ».
select from_day as jour, min(format) as jeu_commun from public.rotations group by from_day having count(*) = 1 order by from_day;
