create role anon; create role authenticated; create role service_role;
create schema auth; create schema extensions; grant usage on schema auth, extensions to anon, authenticated;
create table auth.users(id uuid primary key, aud text, role text, email text, is_anonymous boolean default false, created_at timestamptz default now(), last_sign_in_at timestamptz, email_confirmed_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claims',true)::json->>'sub','')::uuid $$;
create function auth.role() returns text language sql stable as $$ select current_setting('request.jwt.claims',true)::json->>'role' $$;
grant execute on all functions in schema auth to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;
