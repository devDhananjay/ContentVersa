#!/bin/bash
set -euo pipefail
umask 077

app=${CONTENTVERSE_ROOT:-"$HOME/ContentVersa"}
runtime="$HOME/.local/share/contentverse-backup"
logs="$HOME/logs"
bucket=${1:?Pass the private S3 backup bucket}
[[ "$bucket" =~ ^[a-z0-9][a-z0-9.-]+[a-z0-9]$ ]]
[[ -r "$runtime/contentverse-backup.mjs" && -x "$app/build/.runtime/bin/node" && -r "$app/build/.env" ]]
mkdir -p "$logs"

printf -v run '/usr/bin/flock -n %q /usr/bin/timeout --signal=INT --kill-after=30s 20m /usr/bin/nice -n 15 /usr/bin/ionice -c 3 %q --env-file=%q %q %q %q %q >> %q 2>&1' \
  "$runtime/backup.lock" "$app/build/.runtime/bin/node" "$app/build/.env" "$runtime/contentverse-backup.mjs" "$bucket" "$app" "$runtime/work" "$logs/contentverse-backup.log"

table=$(mktemp)
trap 'rm -f "$table" "$table.err"' EXIT
if ! crontab -l > "$table" 2> "$table.err" && ! grep -qi 'no crontab' "$table.err"; then
  cat "$table.err" >&2
  exit 1
fi

# The server crontab uses UTC at the end. 21:15 UTC is 02:45 IST.
zone=$(awk -F= '/^CRON_TZ=/{zone=$2} END {print zone}' "$table")
if [[ "$zone" != "UTC" ]]; then
  echo "Expected CRON_TZ=UTC at the end of the current crontab" >&2
  exit 1
fi
{
  awk '!/ # contentverse-offsite-backup$/' "$table"
  printf '15 21 * * * %s # contentverse-offsite-backup\n' "$run"
} | crontab -
