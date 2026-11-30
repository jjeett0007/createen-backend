#!/usr/bin/env bash
# =============================================================================
# Createen — PostgreSQL Backup Script (T-056)
# =============================================================================
# Schedule with cron (daily at 02:00):
#   0 2 * * * /path/to/createen/scripts/backup-db.sh >> /var/log/createen-backup.log 2>&1
#
# Requires:
#   pg_dump   — PostgreSQL client tools
#   aws CLI   — only if BACKUP_S3_BUCKET is set (S3 upload)
#   DATABASE_URL env var or the variables below
# =============================================================================
set -euo pipefail

# ── Config (override via env) ─────────────────────────────────────────────────
DB_URL="${DATABASE_URL:-postgresql://postgres:postgres@localhost:5432/createen}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/createen}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"
BACKUP_S3_BUCKET="${BACKUP_S3_BUCKET:-}"          # leave empty to skip S3 upload
BACKUP_S3_PREFIX="${BACKUP_S3_PREFIX:-createen/db-backups}"

TIMESTAMP=$(date +%Y%m%dT%H%M%SZ)
FILENAME="createen-db-${TIMESTAMP}.sql.gz"
FILEPATH="${BACKUP_DIR}/${FILENAME}"

# ── Create backup directory ───────────────────────────────────────────────────
mkdir -p "$BACKUP_DIR"

echo "[$(date -u +%FT%TZ)] Starting backup → ${FILEPATH}"

# ── Dump + compress ───────────────────────────────────────────────────────────
pg_dump "$DB_URL" \
  --format=plain \
  --no-owner \
  --no-acl \
  | gzip -9 > "$FILEPATH"

SIZE=$(du -sh "$FILEPATH" | cut -f1)
echo "[$(date -u +%FT%TZ)] Backup complete (${SIZE})"

# ── Upload to S3 (optional) ───────────────────────────────────────────────────
if [[ -n "$BACKUP_S3_BUCKET" ]]; then
  S3_KEY="${BACKUP_S3_PREFIX}/${FILENAME}"
  echo "[$(date -u +%FT%TZ)] Uploading to s3://${BACKUP_S3_BUCKET}/${S3_KEY} …"
  aws s3 cp "$FILEPATH" "s3://${BACKUP_S3_BUCKET}/${S3_KEY}" \
    --storage-class STANDARD_IA \
    --metadata "created=${TIMESTAMP}"
  echo "[$(date -u +%FT%TZ)] Upload complete"
fi

# ── Prune old local backups ───────────────────────────────────────────────────
echo "[$(date -u +%FT%TZ)] Pruning backups older than ${RETENTION_DAYS} days …"
find "$BACKUP_DIR" -name "createen-db-*.sql.gz" -mtime "+${RETENTION_DAYS}" -delete
echo "[$(date -u +%FT%TZ)] Prune done"

echo "[$(date -u +%FT%TZ)] Backup job finished successfully"
