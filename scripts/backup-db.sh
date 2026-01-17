#!/usr/bin/env sh
set -e

DB_PATH="$(pwd)/database/marketplace.db"
BACKUP_DIR="$(pwd)/database/backups"
TS=$(date +%F_%H%M%S)

if [ ! -f "$DB_PATH" ]; then
  echo "Database não encontrada em $DB_PATH"
  exit 1
fi

mkdir -p "$BACKUP_DIR"
cp "$DB_PATH" "$BACKUP_DIR/marketplace.db.$TS"
echo "Backup criado: $BACKUP_DIR/marketplace.db.$TS"

# Opcional: enviar para S3 se variáveis estiverem configuradas
if [ ! -z "$S3_BUCKET" ] && [ ! -z "$AWS_ACCESS_KEY_ID" ]; then
  echo "Enviando backup para S3..."
  if command -v aws >/dev/null 2>&1; then
    aws s3 cp "$BACKUP_DIR/marketplace.db.$TS" s3://$S3_BUCKET/backups/ --acl public-read
    echo "Backup enviado para s3://$S3_BUCKET/backups/"
  else
    echo "CLI AWS não disponível — pule o upload para S3"
  fi
fi
