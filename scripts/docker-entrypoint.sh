#!/usr/bin/env sh
set -e

echo "Entrypoint: verificando database..."
if [ ! -f ./database/marketplace.db ]; then
  echo "Database não encontrada. Executando 'npm run db:init'..."
  npm run db:init
else
  echo "Database encontrada. Pulando inicialização."
fi

exec "$@"
