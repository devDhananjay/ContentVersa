#!/bin/bash
set -euo pipefail
umask 077

bundle=${1:?Pass the path to the bundled sports-directory CLI}
app=${CONTENTVERSE_ROOT:-"$HOME/ContentVersa"}
runtime="$HOME/.local/share/contentverse-sports-directory"
logs="$HOME/logs"
node="$app/build/.runtime/bin/node"
[[ -x "$node" ]] || node="$(command -v node)"
env_file="$app/build/.env"
[[ -r "$env_file" ]] || env_file="$app/.env"
[[ -r "$env_file" && -f "$bundle" ]]

mkdir -p "$runtime" "$logs"
install -m 600 "$bundle" "$runtime/sync.cjs"
printf -v run 'cd %q && NODE_PATH=%q %q --env-file=%q %q' \
  "$app" "$app/build/node_modules:$app/node_modules" "$node" "$env_file" "$runtime/sync.cjs"
printf -v entry '30 1 * * * /usr/bin/flock -n %q /bin/bash -c %q >> %q 2>&1 # contentverse-sports-directory' \
  "$runtime/sync.lock" "$run" "$logs/sports-directory.log"

tab_file=$(mktemp)
trap 'rm -f "$tab_file" "$tab_file.err"' EXIT
if ! crontab -l > "$tab_file" 2> "$tab_file.err" && ! grep -q 'no crontab' "$tab_file.err"; then
  cat "$tab_file.err" >&2
  exit 1
fi
if [[ "${2:-}" == "--verify" ]]; then
  /usr/bin/flock -n "$runtime/sync.lock" /bin/bash -c "$run"
fi
{
  awk '!/ # contentverse-sports-directory$/ && !/\/scripts\/cron-sports-directory\.sh([[:space:]]|$)/' "$tab_file"
  printf '%s\n' "$entry"
} | crontab -
