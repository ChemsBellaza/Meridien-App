-- Test du nouveau départ des familiers (20270201000000). À exécuter sur une base DE TEST, jamais sur les vraies données. Tout est annulé à la fin.
-- psql -v ON_ERROR_STOP=1 -f supabase/tests/familiers_nouveau_depart.sql : « OK » à chaque contrôle, arrêt au premier « ÉCHEC ».
begin;
create function pg_temp.ok(t text, c boolean, v text default '') returns void language plpgsql as $$ begin if c is not true then raise exception 'ÉCHEC % %', t, v; end if; raise notice 'OK %', t; end $$;
create function pg_temp.qui(c text) returns void language sql as $$ select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000' || c, 'role', 'authenticated')::text, true) $$;
create function pg_temp.id(c text) returns uuid language sql as $$ select ('00000000-0000-0000-0000-0000000000' || c)::uuid $$;

-- a1 : ancienne joueuse ; b2 : inscrit avant, n'a jamais fini de partie ; c3 : arrivée après ; d4 : ancien, sans cadeaux au départ
insert into auth.users (id, aud, role) select pg_temp.id(x), 'authenticated', 'authenticated' from unnest(array['a1', 'b2', 'c3', 'd4']) x;
insert into public.profiles (id, pseudo, pet, pet_book, created_at) values
  (pg_temp.id('a1'), 'Alice', '{"species":"ours","stage":"3","shiny":"shiny","bg":"type","acc":"echarpe"}', '{"ours":{"games":40},"_kept":"species:tigre"}', now() - interval '60 days'),
  (pg_temp.id('b2'), 'Bob', '{"species":"renard","stage":"1","shiny":"normal","bg":"type"}', null, now() - interval '60 days'),
  (pg_temp.id('d4'), 'Dan', '{"species":"lapin","stage":"2","shiny":"normal","bg":"type"}', '{"lapin":{"games":13}}', now() - interval '60 days');
insert into public.groups (id, code, name, owner_id) values (pg_temp.id('99'), 'ABCDEF', 'Test', pg_temp.id('a1'));
insert into public.group_members (group_id, user_id, role) values (pg_temp.id('99'), pg_temp.id('a1'), 'owner'), (pg_temp.id('99'), pg_temp.id('b2'), 'member'), (pg_temp.id('99'), pg_temp.id('d4'), 'member');
insert into public.attempts (user_id, group_id, day, try_idx, fmt, started_at, submitted_at, score)
  select pg_temp.id(u), pg_temp.id('99'), public.game_day() - n, 0, 'quiz', now() - n * interval '1 day', now() - n * interval '1 day', s
  from (values ('a1', 200), ('d4', 150)) v(u, s), generate_series(1, 5) n;
-- une partie commencée mais jamais envoyée ne compte pas
insert into public.attempts (user_id, group_id, day, try_idx, fmt) values (pg_temp.id('b2'), pg_temp.id('99'), public.game_day() - 2, 0, 'quiz');
create temp table avant as select * from public.profiles; create temp table av_att as select * from public.attempts; grant all on avant, av_att to authenticated;

-- ---------- interrupteur coupé : rien ne bouge ----------
select pg_temp.qui('a1'); set local role authenticated;
select pg_temp.ok('coupé : rien à faire', public.familiers_etat() = '{"actif": false}');
select pg_temp.ok('coupé : départ refusé', public.familiers_depart('ours') ->> 'error' = 'ferme');
update public.profiles set pet_v2 = '{"species":"lion"}', fam_dons = array['lion','paon'], fam_debut = now() where id = auth.uid();
select pg_temp.ok('le téléphone ne peut pas se donner un départ', (select fam_debut is null and pet_v2 is null and fam_dons is null from public.profiles where id = auth.uid()));
update public.profiles set pet = '{"species":"ours","stage":"3","shiny":"normal","bg":"type","acc":"echarpe"}' where id = auth.uid();
select pg_temp.ok('coupé : le familier se change comme avant', (select pet ->> 'shiny' = 'normal' from public.profiles where id = auth.uid()));
do $$ begin perform public.familiers_ouvrir(date '2020-01-01'); raise exception 'ÉCHEC un joueur a pu ouvrir'; exception when insufficient_privilege then raise notice 'OK un joueur ne peut pas ouvrir'; end $$;
do $$ begin perform public.familiers_essayer('Alice'); raise exception 'ÉCHEC un joueur a pu lancer un essai'; exception when insufficient_privilege then raise notice 'OK un joueur ne peut pas lancer un essai'; end $$;
do $$ begin perform * from public.familiers_essai; raise exception 'ÉCHEC liste d''essai lisible'; exception when insufficient_privilege then raise notice 'OK la liste d''essai est fermée'; end $$;
reset role;

-- ---------- essai sur un seul compte ----------
select public.familiers_essayer('dan');
select pg_temp.qui('d4'); set local role authenticated;
select pg_temp.ok('essai : ouvert pour ce compte', (public.familiers_etat() ->> 'actif')::boolean);
select pg_temp.ok('essai : départ', (public.familiers_depart('loutre', array['lion', 'paon']) ->> 'ok')::boolean);
reset role; select pg_temp.qui('a1'); set local role authenticated;
select pg_temp.ok('essai : fermé pour les autres', not (public.familiers_etat() ->> 'actif')::boolean); reset role;
select public.familiers_essai_fin('Dan');
select pg_temp.ok('fin d''essai : le compte est comme avant', (select row(p.*)::text = row(a.*)::text from public.profiles p join avant a using (id) where p.pseudo = 'Dan'));

-- ---------- ouverture ----------
select public.familiers_ouvrir(public.game_day() + 1);
select pg_temp.qui('a1'); set local role authenticated;
select pg_temp.ok('date à venir : pas encore ouvert', not (public.familiers_etat() ->> 'actif')::boolean); reset role;
select public.familiers_ouvrir(public.game_day());
insert into auth.users (id, aud, role) values (pg_temp.id('c3'), 'authenticated', 'authenticated') on conflict do nothing;
select pg_temp.qui('a1'); set local role authenticated;
select pg_temp.ok('ancienne joueuse : droit aux cadeaux, pas encore partie', public.familiers_etat() @> '{"actif":true,"droit":true,"commence":false}');
select pg_temp.ok('ses compteurs partent de zéro', public.familiers_etat() -> 'stats' = '{"gems":0,"wins":0,"plays":0,"games":0,"jeux":[],"jours":[],"champ":0,"podium":0}', public.familiers_etat()::text);
select pg_temp.ok('ses points restent', (public.my_summary() ->> 'days')::int = 5, public.my_summary()::text);
select pg_temp.ok('refus : ' || t, public.familiers_depart(c, d) ->> 'error' = e) from (values
  ('compagnon hors des cinq', 'lion', null::text[], 'compagnon'), ('compagnon vide', null, null, 'compagnon'), ('un seul cadeau', 'ours', array['lion'], 'cadeaux'),
  ('deux fois le même', 'ours', array['lion', 'lion'], 'cadeaux'), ('son compagnon en cadeau', 'ours', array['ours', 'lion'], 'cadeaux'),
  ('familier inconnu', 'ours', array['lion', 'chat'], 'cadeaux'), ('trois cadeaux', 'ours', array['lion', 'paon', 'tigre'], 'cadeaux'), ('cadeau vide', 'ours', array['lion', null], 'cadeaux')) v(t, c, d, e);
select pg_temp.ok('après les refus, rien n''est parti', not (public.familiers_etat() ->> 'commence')::boolean);
select pg_temp.ok('départ de l''ours avec Dragon et Paon', public.familiers_depart('ours', array['dragonperle', 'paon']) @> '{"ok":true,"deja":false,"compagnon":"ours","dons":["dragonperle","paon"]}');
select pg_temp.ok('stade 1, couleurs normales, souvenir gardé', (select pet = '{"species":"ours","stage":"1","shiny":"normal","bg":"type","acc":"echarpe"}' and pet = pet_v2 from public.profiles where id = auth.uid()));
select pg_temp.ok('premier voyage : 40 parties avec son ours', public.familiers_etat() -> 'voyage' = '{"parties":40,"ensemble":40}', public.familiers_etat() ->> 'voyage');
select pg_temp.ok('second téléphone : le premier choix reste', public.familiers_depart('renard', array['lion', 'tigre']) @> '{"ok":true,"deja":true,"compagnon":"ours","dons":["dragonperle","paon"]}');
select pg_temp.ok('les cadeaux ne se changent pas', public.familiers_dons(array['lion', 'tigre']) @> '{"ok":true,"deja":true,"dons":["dragonperle","paon"]}');
-- une ancienne version de l'appli renvoie l'ancien familier et l'ancien carnet
update public.profiles set pet = '{"species":"ours","stage":"3","shiny":"shiny","bg":"type"}', pet_book = '{"ours":{"games":99}}' where id = auth.uid();
select pg_temp.ok('l''ancienne version ne ramène rien', (select p.pet ->> 'stage' = '1' and p.pet_book = a.pet_book from public.profiles p join avant a using (id) where id = auth.uid()));
update public.profiles set pet_v2 = '{"species":"ours","stage":"2","shiny":"normal","bg":"type"}', pet_book_v2 = '{"ours":{"games":12}}' where id = auth.uid();
select pg_temp.ok('la nouvelle version avance, les amis le voient', (select pet ->> 'stage' = '2' and pet_book_v2 #>> '{ours,games}' = '12' from public.profiles where id = auth.uid()));
update public.profiles set fam_dons = array['tigre', 'lion'], pet_v1 = null, fam_compagnon = 'lapin', fam_debut = null where id = auth.uid();
select pg_temp.ok('le téléphone ne change ni départ ni cadeaux', (select fam_dons = array['dragonperle', 'paon'] and pet_v1 is not null and fam_compagnon = 'ours' and fam_debut is not null from public.profiles where id = auth.uid()));
reset role;

-- « choisir plus tard »
select pg_temp.qui('d4'); set local role authenticated;
select pg_temp.ok('cadeaux avant le départ : refusés', public.familiers_dons(array['lion', 'paon']) ->> 'error' = 'depart');
select pg_temp.ok('départ sans cadeaux', public.familiers_depart('lapin') @> '{"ok":true,"droit":true,"dons":null}');
select pg_temp.ok('plus tard : le compagnon n''est pas un cadeau', public.familiers_dons(array['lapin', 'paon']) ->> 'error' = 'cadeaux');
select pg_temp.ok('plus tard : deux cadeaux', public.familiers_dons(array['ours', 'cigale']) @> '{"ok":true,"deja":false,"dons":["ours","cigale"]}');
reset role;

-- jamais joué avant : départ normal
select pg_temp.qui('b2'); set local role authenticated;
select pg_temp.ok('jamais joué : pas de cadeaux', public.familiers_etat() @> '{"droit":false}' and public.familiers_depart('renard', array['lion', 'paon']) ->> 'error' = 'cadeaux');
select pg_temp.ok('jamais joué : départ normal', public.familiers_depart('renard') @> '{"ok":true,"droit":false}' and public.familiers_dons(array['lion', 'paon']) ->> 'error' = 'cadeaux');
reset role;

-- nouvelle joueuse
select pg_temp.qui('c3'); set local role authenticated;
insert into public.profiles (id, pseudo, pet, pet_book_v2, fam_dons) values (auth.uid(), 'Carol', '{"species":"tortue","stage":"1","shiny":"normal","bg":"type"}', '{"tortue":{"games":500}}', array['lion', 'paon']);
select pg_temp.ok('inscription : aucun cadeau glissé', (select fam_dons is null and pet_book_v2 is null from public.profiles where id = auth.uid()));
select pg_temp.ok('nouvelle : départ avec la tortue', public.familiers_depart('tortue') @> '{"ok":true,"droit":false,"compagnon":"tortue"}');
select pg_temp.ok('nouvelle : change d''avis avant sa première partie', public.familiers_depart('lapin') @> '{"ok":true,"deja":false,"compagnon":"lapin"}');
select pg_temp.ok('son nouveau choix est porté', (select pet ->> 'species' = 'lapin' from public.profiles where id = auth.uid()));
reset role;

-- les compteurs avancent avec les parties d'après
insert into public.group_members (group_id, user_id, role) values (pg_temp.id('99'), pg_temp.id('c3'), 'member');
insert into public.attempts (user_id, group_id, day, try_idx, fmt, submitted_at, score) values
  (pg_temp.id('c3'), pg_temp.id('99'), public.game_day(), 0, 'quiz', now(), 100), (pg_temp.id('c3'), pg_temp.id('99'), public.game_day(), 1, 'sprint', now(), 120);
select pg_temp.qui('c3'); set local role authenticated;
select pg_temp.ok('compteurs : 1 jour, 2 parties, 2 jeux', public.familiers_etat() -> 'stats' @> '{"plays":1,"games":2,"jeux":["quiz","sprint"]}', public.familiers_etat()::text);
select pg_temp.ok('nouvelle : le choix est fixé après la première partie', public.familiers_depart('ours') @> '{"deja":true,"compagnon":"lapin"}');
select pg_temp.ok('la cérémonie peut montrer l''ancien familier d''Alice', public.familiers_etat() #>> array['anciens', pg_temp.id('a1')::text, 'stage'] = '3');
reset role;

-- ---------- couper, puis rouvrir ----------
do $$ begin perform public.familiers_ouvrir(date '2030-01-01'); raise exception 'ÉCHEC date changée'; exception when raise_exception then if sqlerrm like 'ÉCHEC%' then raise; end if; raise notice 'OK la date ne change plus après le premier départ'; end $$;
select public.familiers_arreter();
select pg_temp.ok('coupé : Alice retrouve son ours, stade 3', (select pet = pet_v1 and pet ->> 'stage' = '3' from public.profiles where pseudo = 'Alice'));
select pg_temp.qui('a1'); set local role authenticated;
update public.profiles set pet_book = '{"ours":{"games":41}}', pet_v2 = null, pet_book_v2 = null where id = auth.uid();
select pg_temp.ok('coupé : l''ancien carnet reprend, le nouveau est gardé', (select pet_book #>> '{ours,games}' = '41' and pet_book_v2 #>> '{ours,games}' = '12' and pet_v2 ->> 'stage' = '2' from public.profiles where id = auth.uid()));
reset role; select public.familiers_ouvrir(public.game_day());
select pg_temp.ok('rouvert : chacun reprend son nouveau chapitre', (select pet ->> 'stage' = '2' from public.profiles where pseudo = 'Alice'));
select pg_temp.ok('aucune partie touchée', not exists (select row(b.*)::text from av_att b except select row(a.*)::text from public.attempts a));
rollback;
