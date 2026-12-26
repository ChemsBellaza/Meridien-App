-- Rotation alternée (v149c) : moins de QCM à la suite, à partir du jour de jeu du 2 janvier 2027.
--
-- Avant : les quinze derniers jeux ajoutés se suivaient dans la liste. Pour les groupes d'origine, tous les jeux de semaine du 2 au 14 janvier
--         auraient été des QCM.
-- Après : mêmes 41 jeux, autre ordre. Deux QCM ne se suivent plus pour les groupes d'origine, trois au plus pour les autres.
--
-- Rien ne change avant le 2 janvier : les jours passés, le rattrapage et la journée en cours gardent leur jeu.
-- L'ordre des jeux vit dans la table « rotations » ; l'appli le lit ici. Tant que ce fichier n'est pas lancé, l'appli garde l'ancien ordre.
--
-- À LANCER APRÈS la publication de l'appli v149c et AVANT le 2 janvier 2027 à 14 h 30 (heure de Barcelone). Peut être relancé sans danger.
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
  if exists (select 1 from public.rotations where from_day = date '2027-01-02') then return; end if; -- déjà fait
  if public.game_day() >= date '2027-01-02' then
    raise exception 'Trop tard : le jeu du 2 janvier 2027 a commencé. Rien n''a été modifié. Demande une nouvelle date.';
  end if;
  insert into public.rotations (from_day, position, format)
  select date '2027-01-02', v.p, v.f from (values
    (0, 'frise'),
    (1, 'quiz'),
    (2, 'lecap'),
    (3, 'monuments'),
    (4, 'top10'),
    (5, 'langues'),
    (6, 'quisuisje'),
    (7, 'inventions'),
    (8, 'anagrammes'),
    (9, 'rebus'),
    (10, 'capitales'),
    (11, 'neavant'),
    (12, 'intrus'),
    (13, 'plusmoins'),
    (14, 'sports'),
    (15, 'voisins'),
    (16, 'citations'),
    (17, 'distance'),
    (18, 'silhouettes'),
    (19, 'relier'),
    (20, 'sigles'),
    (21, 'vraifaux'),
    (22, 'corps'),
    (23, 'chaine'),
    (24, 'chanson'),
    (25, 'classement'),
    (26, 'histoirefr'),
    (27, 'blocs'),
    (28, 'expressions'),
    (29, 'sprint'),
    (30, 'nature'),
    (31, 'motdujour'),
    (32, 'popculture'),
    (33, 'petitbac'),
    (34, 'mythes'),
    (35, 'carte'),
    (36, 'histoiremonde'),
    (37, 'paysmystere'),
    (38, 'gastronomie'),
    (39, 'connexions'),
    (40, 'drapeaux')
  ) as v (p, f);
end $$;

-- le jeu d'un jour : 1) celui déjà joué ce jour-là dans le groupe ; 2) l'expédition le dimanche ; 3) la rotation datée la plus récente ;
-- 4) sinon l'ancienne rotation (table formats), comme avant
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
      join rotations ro on ro.from_day = t.from_day
        and ro.position = (((coalesce(g.fmt_offset, 0)::bigint + coalesce(g.fmt_stride, 1)::bigint * (p_day - c.format_anchor)) % t.n) + t.n) % t.n
      where c.id = 1
    ),
    (
      select f.key
      from app_config c
      cross join lateral (select case when p_day < c.rot_from then least(c.rot_old_n, x.n) else x.n end as n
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

-- Contrôle : 41 jeux doivent s'afficher pour la date du 2 janvier 2027.
select from_day as a_partir_du, count(*) as jeux from public.rotations group by from_day order by from_day;
