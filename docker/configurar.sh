#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
umask 077
if [ ! -e .env ]; then
  password=$(openssl rand -hex 32)
  secret=$(openssl rand -hex 48)
  set -C
  printf 'NUVIZION_DB_PASSWORD=%s\nNUVIZION_JWT_SECRET=%s\nNUVIZION_PORT=3001\n' "$password" "$secret" > .env
  echo 'Configuração local criada em .env'
fi
docker compose config --quiet
