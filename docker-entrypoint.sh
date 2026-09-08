#!/bin/sh
set -eu

: "${AUTH_SECRET:?AUTH_SECRET is required}"
: "${CONTACT_ENCRYPTION_KEY:?CONTACT_ENCRYPTION_KEY is required}"
: "${CONTACT_HASH_KEY:?CONTACT_HASH_KEY is required}"

npx prisma migrate deploy
exec "$@"
