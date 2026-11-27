#!/bin/sh
set -eu

cd "$(dirname "$0")/.."
set -a
. ./.env
set +a

mkdir -p backups
backup_file="backups/postgres-$(date +%F-%H%M%S).sql.gz"
docker compose -f docker-compose.production.yml exec -T db \
  pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" | gzip > "$backup_file"
find backups -type f -name 'postgres-*.sql.gz' -mtime +14 -delete
