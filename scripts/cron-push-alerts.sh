#!/usr/bin/env bash
# Cricket match + stock watchlist push alerts — run on EC2 crontab
set -euo pipefail
cd "$(dirname "$0")/.."
ENV_FILE=".env"
if [[ ! -f "$ENV_FILE" ]]; then
  echo "Missing .env" >&2
  exit 1
fi
CRON_SECRET=$(awk '/^CRON_SECRET=/ { sub(/^[^=]*=/, ""); print; exit }' "$ENV_FILE")
CRON_SECRET=${CRON_SECRET%$'\r'}
CRON_SECRET=${CRON_SECRET#\"}
CRON_SECRET=${CRON_SECRET%\"}
LOCAL_URL="${NOTIFICATION_CRON_URL:-http://127.0.0.1:3000}"
JOB="${1:?Usage: cron-push-alerts.sh cricket|stocks-open|stocks-close|streak}"
if [[ -z "$CRON_SECRET" ]]; then
  echo "CRON_SECRET not set in .env" >&2
  exit 1
fi
echo "[cron] push-alerts job=${JOB} $(date -u +%FT%TZ)"
curl -sfS --connect-timeout 5 --max-time 240 \
  --noproxy 127.0.0.1,localhost -H "Authorization: Bearer ${CRON_SECRET}" \
  "${LOCAL_URL%/}/api/cron/push-alerts?job=${JOB}"
echo ""
