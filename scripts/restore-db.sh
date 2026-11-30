#!/usr/bin/env bash
# =============================================================================
# Createen — PostgreSQL Restore Script (T-056)
# =============================================================================
# Usage:
#   ./scripts/restore-db.sh /var/backups/createen/createen-db-20260115T020000Z.sql.gz
#   ./scripts/restore-db.sh s3://my-bucket/createen/db-backups/createen-db-20260115T020000Z.sql.gz
# =============================================================================
set -euo pipefail

BACKUP_FILE="${1:-}"
DB_URL="${DATABASE_URL:-postgresql://postgres:postgres@localhost:5432/createen}"

if [[ -z "$BACKUP_FILE" ]]; then
  echo "Usage: $0 <backup-file-or-s3-uri>"
  exit 1
fi

echo "[$(date -u +%FT%TZ)] Restore starting from: ${BACKUP_FILE}"
echo "  Target: ${DB_URL}"

# ── Warn and confirm ─────────────────────────────────────────────────────────
read -rp "  ⚠  This will OVERWRITE the target database. Continue? [y/N] " CONFIRM
if [[ "${CONFIRM,,}" != "y" ]]; then
  echo "Aborted."
  exit 0
fi

# ── Fetch from S3 if needed ───────────────────────────────────────────────────
LOCAL_FILE="$BACKUP_FILE"
if [[ "$BACKUP_FILE" == s3://* ]]; then
  LOCAL_FILE="/tmp/createen-restore-$(date +%s).sql.gz"
  echo "[$(date -u +%FT%TZ)] Downloading from S3 …"
  aws s3 cp "$BACKUP_FILE" "$LOCAL_FILE"
fi

# ── Restore ───────────────────────────────────────────────────────────────────
echo "[$(date -u +%FT%TZ)] Decompressing and restoring …"
gunzip -c "$LOCAL_FILE" | psql "$DB_URL" --single-transaction

echo "[$(date -u +%FT%TZ)] Restore complete ✓"

# ── Cleanup temp file ─────────────────────────────────────────────────────────
if [[ "$BACKUP_FILE" == s3://* ]]; then
  rm -f "$LOCAL_FILE"
fi
