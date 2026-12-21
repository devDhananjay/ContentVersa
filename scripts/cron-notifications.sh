#!/usr/bin/env bash
# Run on EC2 via crontab — loads CRON_SECRET from repo .env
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
JOB="${1:?Usage: cron-notifications.sh inactive|trending|weekly|onboarding|creator|briefing|tool-alerts}"
if [[ -z "$CRON_SECRET" ]]; then
  echo "CRON_SECRET not set in .env" >&2
  exit 1
fi
echo "[cron] notifications job=${JOB} $(date -u +%FT%TZ)"
curl -sfS --connect-timeout 5 --max-time 1800 \
  --noproxy 127.0.0.1,localhost -H "Authorization: Bearer ${CRON_SECRET}" \
  "${LOCAL_URL%/}/api/cron/notifications?job=${JOB}"
echo ""
