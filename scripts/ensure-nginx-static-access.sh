#!/usr/bin/env bash
# Keep Nginx able to read /_next/static and /uploads after deploys.
# A Mac `rsync -a` can copy a local 700 project folder onto EC2 and make CSS/JS/uploads 403.
set -euo pipefail

ROOT="${CONTENTVERSE_ROOT:-}"
if [[ -z "$ROOT" ]]; then
  SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
  if [[ -d /home/ec2-user/ContentVersa/build/.next/static ]]; then
    ROOT=/home/ec2-user/ContentVersa
  else
    ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
  fi
fi

if [[ ! -d "$ROOT" ]]; then
  echo "ContentVerse root missing: $ROOT" >&2
  exit 1
fi

# Never chmod a home directory or filesystem root. Nginx only needs the app tree.
case "$ROOT" in
  /|/home|/home/ec2-user|/Users|/Users/*)
    if [[ "$ROOT" != /home/ec2-user/ContentVersa && "$ROOT" != /Users/meondev/Desktop/ContentVerse ]]; then
      echo "Refusing to chmod unexpected root: $ROOT" >&2
      exit 1
    fi
    ;;
esac

if [[ ! -d "$ROOT/build/.next/static" && ! -d "$ROOT/data/uploads" ]]; then
  echo "Refusing to chmod $ROOT: ContentVerse static/upload dirs not found" >&2
  exit 1
fi

chmod 755 "$ROOT"

for dir in \
  "$ROOT/build" \
  "$ROOT/build/.next" \
  "$ROOT/build/.next/static" \
  "$ROOT/build/public" \
  "$ROOT/data" \
  "$ROOT/data/uploads"
do
  [[ -d "$dir" ]] && chmod 755 "$dir"
done

if [[ -d "$ROOT/build/.next/static" ]]; then
  chmod -R a+rX "$ROOT/build/.next/static"
fi
if [[ -d "$ROOT/build/public" ]]; then
  chmod -R a+rX "$ROOT/build/public"
fi
if [[ -d "$ROOT/data/uploads" ]]; then
  chmod -R a+rX "$ROOT/data/uploads"
fi

# Secrets stay private even after the directory is made traversable.
for secret in \
  "$ROOT/.env" \
  "$ROOT/.env.local" \
  "$ROOT/.env.production" \
  "$ROOT/build/.env"
do
  [[ -f "$secret" ]] && chmod 600 "$secret"
done

css_file="$(find "$ROOT/build/.next/static/css" -type f -name '*.css' 2>/dev/null | head -n 1 || true)"

if id nginx >/dev/null 2>&1 && command -v sudo >/dev/null 2>&1; then
  if ! sudo -n -u nginx test -x "$ROOT"; then
    echo "nginx cannot traverse $ROOT" >&2
    exit 1
  fi
  if [[ -n "$css_file" ]] && ! sudo -n -u nginx test -r "$css_file"; then
    echo "nginx cannot read $css_file" >&2
    exit 1
  fi
  if [[ -d "$ROOT/data/uploads" ]] && ! sudo -n -u nginx test -x "$ROOT/data/uploads"; then
    echo "nginx cannot traverse $ROOT/data/uploads" >&2
    exit 1
  fi
fi

echo "nginx static access ok: $ROOT"
