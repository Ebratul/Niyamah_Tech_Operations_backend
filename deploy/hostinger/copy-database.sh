#!/usr/bin/env bash
# Copies every table and row from the current database (for example Prisma Postgres) into this server's PostgreSQL,
# replacing what is there. Run it once when moving to the server, as root:
#
#   bash copy-database.sh 'postgresql://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require'
#
# The source is only read. A copy of this server's database is saved first, so the step can be undone.
# Afterwards, set AI_SECRETS_KEY in backend/.env to the old server's value, or saved AI keys and the email password
# cannot be read, then restart the API: sudo -u niyamah_tech_operations pm2 restart niyamah-tech-operations-api

set -euo pipefail

SOURCE="${1:-}"
ROOT="${NIYAMAH_TECH_OPERATIONS_ROOT:-/var/www/niyamah-tech-operations}"
say() { printf '\n\033[1;35m==> %s\033[0m\n' "$*"; }
fail() { printf '\n\033[1;31mError: %s\033[0m\n' "$*" >&2; exit 1; }

[[ $EUID -eq 0 ]] || fail 'Run this as root'
[[ "$SOURCE" == postgres://* || "$SOURCE" == postgresql://* ]] || fail "Give the old database's address: bash copy-database.sh 'postgresql://user:password@host:port/database'"

TARGET="$(sed -n 's/^DATABASE_URL=//p' "$ROOT/backend/.env")"
[[ -n "$TARGET" ]] || fail "No DATABASE_URL in $ROOT/backend/.env"

# Addresses travel in environment variables, never on the command line where other users could see them
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
chmod 700 "$WORK"

say 'Reading the old database'
SRC="$SOURCE" bash -c 'pg_dump --dbname="$SRC" --no-owner --no-privileges --format=custom --file="$0"' "$WORK/source.dump"

BACKUP="/root/niyamah-tech-operations-before-copy-$(date +%Y%m%d-%H%M%S).dump"
say "Saving this server's database to $BACKUP"
DST="$TARGET" bash -c 'pg_dump --dbname="$DST" --no-owner --no-privileges --format=custom --file="$0"' "$BACKUP"
chmod 600 "$BACKUP"

say 'Replacing this server’s tables with the copy'
DST="$TARGET" bash -c 'psql "$DST" -v ON_ERROR_STOP=1 -q -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"'
DST="$TARGET" bash -c 'pg_restore --dbname="$DST" --no-owner --no-privileges --exit-on-error "$0"' "$WORK/source.dump"

say 'Applying any newer migrations from this code'
sudo -u niyamah_tech_operations -H bash -lc "cd $ROOT/backend && npx prisma migrate deploy"

say 'Checking'
for table in users projects testimonials inquiries site_settings; do
  printf '%-15s %s rows\n' "$table" "$(DST="$TARGET" bash -c 'psql "$DST" -qtA -c "SELECT COUNT(*) FROM \"$0\""' "$table" 2>/dev/null || echo '?')"
done

cat <<EOF

Copied. Next:
  1. Put the old server's AI_SECRETS_KEY in $ROOT/backend/.env
  2. sudo -u niyamah_tech_operations pm2 restart niyamah-tech-operations-api
  3. Sign in to the admin panel with the old server's admin account
  4. Pictures uploaded on the old server keep loading from where they are (Vercel Blob or Cloudinary)
To undo: pg_restore --clean --no-owner --dbname="\$DATABASE_URL" $BACKUP
EOF
