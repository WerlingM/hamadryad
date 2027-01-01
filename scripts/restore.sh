#!/bin/sh
# Restore a backup made by scripts/backup.sh into the running production stack,
# replacing ALL current data and photos.
#
#   scripts/restore.sh backups/2026-12-18_020000
set -eu
cd "$(dirname "$0")/.."

SRC=${1:?usage: scripts/restore.sh <backup folder>}
. scripts/lib.sh
DB=$(container db)
API=$(container api)
WEB=$(container web)
[ -f "$SRC/db.dump" ] && [ -f "$SRC/uploads.tar.gz" ] || { echo "No db.dump and uploads.tar.gz in $SRC" >&2; exit 1; }

printf 'This replaces every home, plant and photo with the backup in %s. Type "restore" to go on: ' "$SRC"
read -r answer
[ "$answer" = "restore" ] || { echo "Cancelled."; exit 1; }

# Keep people out while the data changes underneath them.
$ENGINE stop "$WEB" > /dev/null

$ENGINE exec -i "$DB" pg_restore -U hamadryad -d hamadryad --clean --if-exists --no-owner --single-transaction < "$SRC/db.dump"
$ENGINE exec -i "$API" sh -c 'find /uploads -mindepth 1 -delete && tar -xzf - -C /uploads' < "$SRC/uploads.tar.gz"

$ENGINE restart "$API" > /dev/null
# The backup may be older than the current schema.
$ENGINE exec "$API" node dist/cli/migrate.js deploy
$ENGINE start "$WEB" > /dev/null
echo "Restored from $SRC"
