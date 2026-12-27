#!/bin/bash
# Base JETABLE pour les tests : schéma complet rejoué migration par migration, puis sept joueurs. Usage : bash tests/base/base.sh nom [sans : sans la migration des familiers]
# Demande un Postgres LOCAL (PGHOST, PGPORT, PGUSER). La base « nom » est effacée puis recréée : ne jamais viser une vraie base.
set -e; case "${PGHOST:-}" in /*|localhost|127.0.0.1) ;; *) echo "PGHOST doit être local"; exit 1;; esac
R="$(cd "$(dirname "$0")/../.." && pwd)"; Q="psql -qX -d $1"
psql -qX -d postgres -c "drop database if exists \"$1\"" -c "create database \"$1\"" 2>/dev/null
$Q -f "$R/tests/base/supabase-local.sql" >/dev/null 2>&1 || true; n=0
for f in "$R"/supabase/migrations/*.sql; do
  case "$f" in *20270201*) [ "$2" = sans ] || $Q -v ON_ERROR_STOP=1 -f "$f" >/dev/null 2>&1; continue;; esac
  $Q -f "$f" >/dev/null 2>&1 || true; n=$((n+1)); [ $n = 1 ] && $Q -f "$R/supabase/seed.sql" >/dev/null
done; $Q -v ON_ERROR_STOP=1 -f "$R/tests/base/joueurs.sql"
