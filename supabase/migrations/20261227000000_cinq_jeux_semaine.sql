-- Cinq nouveaux jeux dans la rotation de la semaine (v154), à partir du jour de jeu du lundi 28 décembre 2026.
-- REMPLACE 20261226000000_rotation_alternee.sql : un seul fichier à lancer, que l'ancien ait été lancé ou non.
--
-- 1. L'Interrogatoire, Le Grand Tour, À l'échelle, Le Douanier et Le Standard rejoignent la liste des jeux (46 au lieu de 41).
-- 2. Nouvel ordre : jamais deux QCM de suite, dans aucun groupe.
-- 3. 46 n'est pas premier : un groupe dont le pas partage un diviseur avec 46 (pas 23) ne verrait que deux jeux. Son pas avance alors de 2
--    (l'appli fait le même calcul : rotFmt, src/pA_core.js). Sans effet sur les jours d'avant.
--
-- Rien ne change avant le 28 décembre : les jours passés, le rattrapage et la journée en cours gardent leur jeu.
-- À LANCER APRÈS la publication de l'appli v154 et AVANT le lundi 28 décembre 2026 à 14 h 30 (heure de Barcelone). Peut être relancé sans danger.
begin;

create table if not exists public.rotations (
  from_day  date not null,
  position  smallint not null check (position >= 0),
  format    text not null references public.formats (key),
  primary key (from_day, position),
  unique (from_day, format)
);
alter table public.rotations enable row level security;
drop policy if exists rotations_read on public.rotations;
create policy rotations_read on public.rotations for select to authenticated using (true);
revoke all on public.rotations from anon, authenticated;
grant select on public.rotations to authenticated;

do $$
begin
  if public.game_day() >= date '2026-12-28' and exists (select 1 from public.groups) then
    if exists (select 1 from public.rotations where from_day = date '2026-12-28') then return; end if; -- déjà en cours : on n'y touche plus
    raise exception 'Trop tard : le jeu du 28 décembre 2026 a commencé. Rien n''a été modifié. Demande une nouvelle date.';
  end if;
  insert into public.formats (position, key, max_points, special) values
    (41, 'interro', 300, false),
    (42, 'grandtour', 300, false),
    (43, 'echelle', 300, false),
    (44, 'douanier', 300, false),
    (45, 'standard', 300, false)
  on conflict (position) do update set key = excluded.key, max_points = excluded.max_points, special = excluded.special;
  delete from public.rotations where from_day in (date '2026-12-28', date '2027-01-02'); -- ordre déjà lancé mais pas encore joué : remplacé
  insert into public.rotations (from_day, position, format)
  select date '2026-12-28', v.p, v.f from (values
    (0, 'lecap'),
    (1, 'monuments'),
    (2, 'neavant'),
    (3, 'intrus'),
    (4, 'blocs'),
    (5, 'sports'),
    (6, 'chaine'),
    (7, 'top10'),
    (8, 'distance'),
    (9, 'silhouettes'),
    (10, 'relier'),
    (11, 'sigles'),
    (12, 'voisins'),
    (13, 'histoiremonde'),
    (14, 'vraifaux'),
    (15, 'drapeaux'),
    (16, 'connexions'),
    (17, 'classement'),
    (18, 'douanier'),
    (19, 'popculture'),
    (20, 'interro'),
    (21, 'gastronomie'),
    (22, 'standard'),
    (23, 'langues'),
    (24, 'quisuisje'),
    (25, 'mythes'),
    (26, 'grandtour'),
    (27, 'corps'),
    (28, 'echelle'),
    (29, 'chanson'),
    (30, 'anagrammes'),
    (31, 'histoirefr'),
    (32, 'sprint'),
    (33, 'quiz'),
    (34, 'motdujour'),
    (35, 'nature'),
    (36, 'frise'),
    (37, 'paysmystere'),
    (38, 'petitbac'),
    (39, 'rebus'),
    (40, 'carte'),
    (41, 'inventions'),
    (42, 'plusmoins'),
    (43, 'citations'),
    (44, 'capitales'),
    (45, 'expressions')
  ) as v (p, f);
end $$;

-- le jeu d'un jour : 1) celui déjà joué ce jour-là dans le groupe ; 2) l'expédition le dimanche ; 3) la rotation datée la plus récente ;
-- 4) sinon l'ancienne rotation (table formats, ses 41 premiers jeux), comme avant
create or replace function public.format_of(p_day date, p_group uuid) returns text
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select a.fmt from attempts a where a.group_id = p_group and a.day = p_day and a.fmt is not null order by a.started_at limit 1),
    case when extract(dow from p_day) = 0 then 'megaquiz' end,
    (
      select ro.format
      from app_config c
      cross join lateral (select r.from_day, count(*)::int as n from rotations r
                          where r.from_day = (select max(x.from_day) from rotations x where x.from_day <= p_day) group by r.from_day) t
      left join groups g on g.id = p_group
      cross join lateral (select coalesce(g.fmt_stride, 1)::int + case when gcd(coalesce(g.fmt_stride, 1)::int, t.n) > 1 then 2 else 0 end as pas) s
      join rotations ro on ro.from_day = t.from_day
        and ro.position = (((coalesce(g.fmt_offset, 0)::bigint + s.pas::bigint * (p_day - c.format_anchor)) % t.n) + t.n) % t.n
      where c.id = 1
    ),
    (
      select f.key
      from app_config c
      cross join lateral (select least(case when p_day < c.rot_from then c.rot_old_n else 41 end, x.n) as n
                          from (select count(*)::int as n from formats where not special) x) t
      left join groups g on g.id = p_group
      join formats f on not f.special
        and f.position = (((coalesce(g.fmt_offset, 0)::bigint + coalesce(g.fmt_stride, 1)::bigint * (p_day - c.format_anchor)) % t.n) + t.n) % t.n
      where c.id = 1
    )
  )
$$;

commit;
notify pgrst, 'reload schema'; -- l'appli voit la nouvelle table tout de suite

-- Contrôle : une seule ligne, « 2026-12-28 » et « 46 ».
select from_day as a_partir_du, count(*) as jeux from public.rotations group by from_day order by from_day;
