-- Lancement du nouveau chapitre, lundi 28 décembre 2026. À coller dans le SQL Editor de Supabase, bloc par bloc, dans cet ordre.
-- Déroulé complet : docs/LANCEMENT-28-DECEMBRE.md

-- BLOC 1. Sauvegarde, dans un endroit que l'appli ne peut pas lire. Ne change rien pour les joueurs.
create schema if not exists sauvegarde;
revoke all on schema sauvegarde from public;
create table if not exists sauvegarde.profiles_20261228 as table public.profiles;
create table if not exists sauvegarde.attempts_20261228 as table public.attempts;
create table if not exists sauvegarde.app_config_20261228 as table public.app_config;
select (select count(*) from public.profiles) as joueurs, (select count(*) from sauvegarde.profiles_20261228) as joueurs_sauvegardes,
       (select count(*) from public.attempts) as parties, (select count(*) from sauvegarde.attempts_20261228) as parties_sauvegardees;

-- BLOC 2. Coller et lancer tout le fichier supabase/migrations/20270201000000_familiers_nouveau_depart.sql
--         Résultat attendu : interrupteur « coupé », comptes_partis 0.

-- BLOC 3. Seulement une fois la nouvelle version en ligne. Ouvre à tous à 14 h 30, avec le jeu du jour.
select public.familiers_ouvrir(date '2026-12-28');

-- CONTRÔLE, à relancer quand tu veux après 14 h 30.
select count(*) filter (where fam_debut is not null) as partis, count(*) filter (where fam_dons is not null) as cadeaux_choisis,
       count(*) filter (where fam_debut is not null and pet_v1 is null) as anomalies from public.profiles;

-- RETOUR EN ARRIÈRE : chacun retrouve son ancien familier, rien n'est effacé.
-- select public.familiers_arreter();
