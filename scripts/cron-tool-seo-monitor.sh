#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
env_file="build/.env"
secret=$(awk '/^CRON_SECRET=/ { sub(/^[^=]*=/, ""); print; exit }' "$env_file")
secret=${secret%$'\r'}
secret=${secret#\"}
secret=${secret%\"}

if [[ -z "$secret" ]]; then
  echo "CRON_SECRET is missing from $env_file" >&2
  exit 1
fi

printf 'Authorization: Bearer %s\n' "$secret" |
  /usr/bin/curl --fail-with-body --silent --show-error --connect-timeout 5 --max-time 30 \
    --noproxy 127.0.0.1 -H @- -X POST http://127.0.0.1:3000/api/cron/tool-seo-monitor
printf '\n'
