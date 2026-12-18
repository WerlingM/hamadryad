#!/bin/sh
# Back up the production stack: the database (pg_dump custom format) and the uploaded
# photos, taken together into one timestamped folder. Keeps the newest BACKUP_KEEP folders.
#
#   scripts/backup.sh [destination]      default: $BACKUP_DIR, else ./backups
#
# Run from cron on the host; see docs/developer-guide/deployment.md#backups.
set -eu
cd "$(dirname "$0")/.."

DEST=${1:-${BACKUP_DIR:-./backups}}
KEEP=${BACKUP_KEEP:-14}
. scripts/lib.sh
DB=$(container db)
API=$(container api)

STAMP=$(date +%Y-%m-%d_%H%M%S)
OUT="$DEST/$STAMP"
mkdir -p "$OUT.partial"

$ENGINE exec "$DB" pg_dump -U hamadryad -d hamadryad --format=custom > "$OUT.partial/db.dump"
$ENGINE exec "$API" tar -C /uploads -czf - . > "$OUT.partial/uploads.tar.gz"

# Only a complete backup gets a real name, so a failed run never replaces a good one.
mv "$OUT.partial" "$OUT"
echo "Backed up to $OUT ($(du -sh "$OUT" | cut -f1))"

# Prune: newest first, drop everything after the first KEEP.
ls -1d "$DEST"/[0-9]*_[0-9]* 2>/dev/null | grep -v '\.partial$' | sort -r | tail -n +"$((KEEP + 1))" | while read -r old; do
  rm -rf "$old"
  echo "Removed old backup $old"
done
