-- La Mise en semaine (v154b) : une journée commune à TOUS les groupes, dès le jour de jeu du lundi 28 décembre 2026.
-- À lancer après 20261227000000_cinq_jeux_semaine.sql (déjà lancé), AVANT le lundi 28 décembre 2026 à 14 h 30 (heure de Barcelone).
-- Peut être relancé sans danger.
--
-- 1. La Mise rejoint la liste des jeux (47), avec 300 points au plus par manche.
-- 2. Ses journées : 28/12/2026, 13/02/2027, 01/04/2027, 18/05/2027, 05/07/2027, 21/08/2027, 07/10/2027, 23/11/2027. Ces jours-là, une rotation d'un seul jeu : tous les groupes ont La Mise.
-- 3. Dès le lendemain, l'ordre des 46 autres jeux reprend, identique : mêmes jeux, mêmes dates qu'avant pour chaque groupe.
--    L'écart (47 jours, un de plus que les 46 jeux) évite que La Mise prenne toujours la place du même jeu.
-- Pourquoi pas un 47e jeu dans l'ordre : avec 47 places, deux quiz à quatre réponses se suivraient dans certains groupes.
-- Aucune fonction ne change : format_of sait déjà lire une rotation d'un seul jeu.
begin;

do $$
declare
  jours date[] := array[date '2026-12-28', date '2027-02-13', date '2027-04-01', date '2027-05-18', date '2027-07-05', date '2027-08-21', date '2027-10-07', date '2027-11-23'];
  j date;
begin
  if to_regclass('public.rotations') is null then
    raise exception 'Lance d''abord 20261227000000_cinq_jeux_semaine.sql, puis ce fichier. Rien n''a été modifié.';
  end if;
  if public.game_day() >= date '2026-12-28' and exists (select 1 from public.groups) then
    if exists (select 1 from public.rotations where from_day = date '2026-12-28' and format = 'lamise' and position = 0) then return; end if; -- déjà en place
    raise exception 'Trop tard : le jeu du 28 décembre 2026 a commencé. Rien n''a été modifié. Demande une nouvelle date.';
  end if;
  insert into public.formats (position, key, max_points, special) values (46, 'lamise', 300, false)
  on conflict (position) do update set key = excluded.key, max_points = excluded.max_points, special = excluded.special;
  delete from public.rotations where from_day >= date '2026-12-28'; -- pas encore joué : réécrit juste après
  foreach j in array jours loop
    insert into public.rotations (from_day, position, format) values (j, 0, 'lamise');
    insert into public.rotations (from_day, position, format)
    select j + 1, v.p, v.f from (values
      (0, 'lecap'), (1, 'monuments'), (2, 'neavant'), (3, 'intrus'), (4, 'blocs'), (5, 'sports'),
      (6, 'chaine'), (7, 'top10'), (8, 'distance'), (9, 'silhouettes'), (10, 'relier'), (11, 'sigles'),
      (12, 'voisins'), (13, 'histoiremonde'), (14, 'vraifaux'), (15, 'drapeaux'), (16, 'connexions'), (17, 'classement'),
      (18, 'douanier'), (19, 'popculture'), (20, 'interro'), (21, 'gastronomie'), (22, 'standard'), (23, 'langues'),
      (24, 'quisuisje'), (25, 'mythes'), (26, 'grandtour'), (27, 'corps'), (28, 'echelle'), (29, 'chanson'),
      (30, 'anagrammes'), (31, 'histoirefr'), (32, 'sprint'), (33, 'quiz'), (34, 'motdujour'), (35, 'nature'),
      (36, 'frise'), (37, 'paysmystere'), (38, 'petitbac'), (39, 'rebus'), (40, 'carte'), (41, 'inventions'),
      (42, 'plusmoins'), (43, 'citations'), (44, 'capitales'), (45, 'expressions')
    ) as v (p, f);
  end loop;
end $$;

commit;

-- Contrôle : la première ligne doit afficher « 2026-12-28 · 1 · lamise », la deuxième « 2026-12-29 · 46 ».
select from_day as a_partir_du, count(*) as jeux, case when count(*) = 1 then min(format) end as jeu_commun from public.rotations group by from_day order by from_day;
