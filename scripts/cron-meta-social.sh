#!/usr/bin/env bash
# Policy-paced Facebook + Instagram publisher. See docs/META_SOCIAL_CRON_RULE.md
set -euo pipefail
cd /home/ec2-user/ContentVersa
echo "[cron] meta-social $(date -u +%FT%TZ)"
node_bin="$PWD/data/meta-social-runtime/node"
if [[ ! -x "$node_bin" ]]; then
  node_bin=/usr/bin/node
fi
/usr/bin/flock -n /tmp/cv-meta-social.lock "$node_bin" scripts/cron-meta-social.mjs "$@"
