#!/bin/bash
# Installs the standalone live-score worker and its HTTPS WebSocket location on EC2.
set -euo pipefail
umask 077

incoming=${1:?Pass the directory containing live-scores.cjs and live-scores-location.conf}
app="$HOME/ContentVersa"
runtime="$HOME/.local/share/contentverse-live-scores"
node="$app/build/.runtime/bin/node"
[[ -x "$node" ]] || node="$(command -v node)"
env_file="$app/build/.env"
[[ -r "$env_file" ]] || env_file="$app/.env"
[[ -r "$env_file" && -f "$incoming/live-scores.cjs" && -f "$incoming/live-scores-location.conf" ]]

mkdir -p "$runtime"
install -m 600 "$incoming/live-scores.cjs" "$runtime/live-scores.cjs"
unit=contentverse-live-scores.service
cat > "$runtime/$unit" <<EOF
[Unit]
Description=ContentVerse cricket live score sync and WebSocket
After=network-online.target postgresql.service
Wants=network-online.target

[Service]
Type=simple
User=$(id -un)
WorkingDirectory=$app
Environment=NODE_ENV=production
Environment=NODE_PATH=$app/build/node_modules:$app/node_modules
ExecStart=$node --max-old-space-size=128 --env-file=$env_file $runtime/live-scores.cjs
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF
sudo -n install -m 644 "$runtime/$unit" "/etc/systemd/system/$unit"
sudo -n systemctl daemon-reload
sudo -n systemctl enable "$unit"
sudo -n systemctl restart "$unit"
sudo -n systemctl is-active "$unit"

config=/etc/nginx/conf.d/contentverse.conf
snippet=/etc/nginx/snippets/contentverse-live-scores.conf
backup=$(mktemp)
staged=$(mktemp)
trap 'rm -f "$backup" "$staged"' EXIT
sudo -n cat "$config" > "$backup"
sudo -n install -d -m 755 /etc/nginx/snippets
sudo -n install -m 644 "$incoming/live-scores-location.conf" "$snippet"
if ! grep -qF "include $snippet;" "$backup"; then
  awk -v snippet="$snippet" '
    { print }
    !done && /^[[:space:]]*server_name[[:space:]]+contentverse\.co\.in[[:space:]]/ {
      print "    include " snippet ";"
      done = 1
    }
    END { if (!done) exit 1 }
  ' "$backup" > "$staged"
  sudo -n install -m 644 "$staged" "$config"
fi
if ! sudo -n nginx -t || ! sudo -n systemctl reload nginx; then
  sudo -n install -m 644 "$backup" "$config"
  exit 1
fi
