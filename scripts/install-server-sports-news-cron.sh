#!/bin/bash
set -euo pipefail
umask 077

bundle=${1:?Pass the path to the bundled sports news CLI}
app=${CONTENTVERSE_ROOT:-"$HOME/ContentVersa"}
runtime="$HOME/.local/share/contentverse-sports-news"
logs="$HOME/logs"
node="$app/build/.runtime/bin/node"
env_file="$app/build/.env"
[[ -x "$node" && -r "$env_file" && -f "$bundle" ]]

mkdir -p "$runtime" "$logs"
install -m 600 "$bundle" "$runtime/pending.cjs"
mv "$runtime/pending.cjs" "$runtime/sync.cjs"
printf -v run 'cd %q && NODE_ENV=production NODE_PATH=%q %q --env-file=%q %q' \
  "$app" "$app/build/node_modules:$app/node_modules" "$node" "$env_file" "$runtime/sync.cjs"
printf -v entry '7,37 * * * * /usr/bin/flock -n %q /usr/bin/timeout 240 /bin/bash -c %q >> %q 2>&1 # contentverse-sports-news' \
  "$runtime/sync.lock" "$run" "$logs/sports-news.log"

tab_file=$(mktemp)
trap 'rm -f "$tab_file" "$tab_file.err"' EXIT
if ! crontab -l > "$tab_file" 2> "$tab_file.err" && ! grep -q 'no crontab' "$tab_file.err"; then
  cat "$tab_file.err" >&2
  exit 1
fi
if [[ "${2:-}" == "--verify" ]]; then
  /usr/bin/flock -n "$runtime/sync.lock" /usr/bin/timeout 240 /bin/bash -c "$run --local-only"
fi
{
  awk '!/ # contentverse-sports-news$/' "$tab_file"
  printf '%s\n' "$entry"
} | crontab -
