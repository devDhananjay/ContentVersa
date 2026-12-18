#!/usr/bin/env bash
# Daily AI articles — one draft blog per category from Google News trending topics.
# Content only (no cover). Schedule on EC2:
#   11:00 PM IST = 17:30 UTC
#   30 17 * * * cd /home/ec2-user/ContentVersa && bash scripts/cron-daily-articles.sh all >> /tmp/daily-articles.log 2>&1
set -euo pipefail
cd "$(dirname "$0")/.."
ENV_FILE="build/.env"
if [[ ! -f "$ENV_FILE" ]]; then
  echo "Missing $ENV_FILE" >&2
  exit 1
fi
CRON_SECRET=$(node --env-file="$ENV_FILE" -p 'process.env.CRON_SECRET?.trim() ?? ""')
PER_CAT="${DAILY_AI_PER_CATEGORY:-1}"
SLOT="${1:-all}"
# All categories (~21) in one nightly run
MAX="${DAILY_AI_MAX_TOTAL:-24}"
if [[ -z "$CRON_SECRET" ]]; then
  echo "CRON_SECRET not set in $ENV_FILE" >&2
  exit 1
fi
echo "[cron] daily-articles slot=${SLOT} perCategory=${PER_CAT} max=${MAX} $(date -u +%FT%TZ)"
# Use the deployed app's dependencies and bypass the public proxy's request timeout.
printf 'Authorization: Bearer %s\n' "$CRON_SECRET" |
  curl --fail --silent --show-error --connect-timeout 5 --max-time 2700 \
    --header @- --get "http://127.0.0.1:3000/api/cron/daily-articles" \
    --data-urlencode "slot=${SLOT}" \
    --data-urlencode "perCategory=${PER_CAT}" \
    --data-urlencode "maxTotal=${MAX}"
echo ""
