#!/usr/bin/env bash
# Start Next standalone with build/.env loaded (PM2 does not load .env automatically).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

# Heal Nginx CSS/JS/upload access before serving. Do not block startup on this:
# a failed heal should be loud, while a 502 from refusing to boot is worse.
if [[ -f "$ROOT/scripts/ensure-nginx-static-access.sh" ]]; then
  bash "$ROOT/scripts/ensure-nginx-static-access.sh" || echo "WARNING: nginx static access check failed" >&2
fi

cd "$ROOT/build"

if [[ -f .env ]]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
elif [[ -f "$ROOT/.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT/.env"
  set +a
fi

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "WARNING: DATABASE_URL not set — blogs will not load from Postgres." >&2
fi

# Cap V8 heap — unbounded growth was OOM-killing the site (502s).
# Always pin the flag even if .env sets an empty NODE_OPTIONS=.
_node_opts="${NODE_OPTIONS:-}"
if [[ "$ROOT" == /home/ec2-user/ContentVersa && -r /etc/contentverse-priority.conf ]]; then
  _cv_heap="$(cat /etc/contentverse-priority.conf)"
  if [[ "$_cv_heap" =~ ^[0-9]+$ ]]; then
    _cv_opts=()
    for _cv_opt in $_node_opts; do
      case "$_cv_opt" in
        --max-old-space-size=*|--max_old_space_size=*) ;;
        *) _cv_opts+=("$_cv_opt") ;;
      esac
    done
    _node_opts="${_cv_opts[*]:-} --max-old-space-size=${_cv_heap}"
  fi
fi
case " ${_node_opts} " in
  *" --max-old-space-size="*) ;;
  *) _node_opts="${_node_opts} --max-old-space-size=320" ;;
esac
export NODE_OPTIONS="$(echo "${_node_opts}" | xargs)"

# Keep a Node crash from writing a large core file on the shared EC2 volume.
ulimit -c 0

if [[ -x .runtime/bin/node ]]; then
  exec .runtime/bin/node server.js
fi

exec node server.js
