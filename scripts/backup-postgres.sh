#!/usr/bin/env bash
set -euo pipefail
: "${DATABASE_URL:?DATABASE_URL is required}"
backup_dir="${BACKUP_DIR:-./backups/postgres}"
retention_days="${BACKUP_RETENTION_DAYS:-30}"
case "$retention_days" in *[!0-9]*|"") echo "BACKUP_RETENTION_DAYS must be a non-negative integer" >&2; exit 2;; esac
mkdir -p "$backup_dir"
timestamp="$(date -u +%Y%m%dT%H%M%SZ)"
target="$backup_dir/leadflow-${timestamp}.dump"
pg_dump --format=custom --no-owner --no-privileges --file="$target" "$DATABASE_URL"
test -s "$target"
find "$backup_dir" -maxdepth 1 -type f -name 'leadflow-*.dump' -mtime "+$retention_days" -delete
echo "Created $target"
