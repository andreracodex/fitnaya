#!/usr/bin/env bash
set -euo pipefail

# Daily PostgreSQL backup script to S3/MinIO
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="/tmp/fitnaya_backup_${TIMESTAMP}.sql.gz"

: "${DATABASE_URL:?DATABASE_URL is required}"
: "${S3_BUCKET:?S3_BUCKET is required}"

pg_dump "$DATABASE_URL" | gzip > "$BACKUP_FILE"

if command -v aws >/dev/null 2>&1; then
  aws s3 cp "$BACKUP_FILE" "s3://${S3_BUCKET}/backups/fitnaya_backup_${TIMESTAMP}.sql.gz" \
    ${S3_ENDPOINT:+--endpoint-url "$S3_ENDPOINT"}
  rm -f "$BACKUP_FILE"
  echo "Backup uploaded to s3://${S3_BUCKET}/backups/fitnaya_backup_${TIMESTAMP}.sql.gz"
else
  echo "Backup saved locally at ${BACKUP_FILE} (install aws-cli to upload to S3/MinIO)"
fi
