# ContentVerse production deploy

Antigravity / Gemini: follow this when deploying ContentVerse. Do not use the old EC2 hostname.

## Host

- Live site: `https://contentverse.co.in`
- SSH: `ssh -i ~/Downloads/content.pem -o StrictHostKeyChecking=accept-new ec2-user@3.7.13.124`
- App dir: `/home/ec2-user/ContentVersa`
- PM2 app: `next-app` only. Do not restart Vidyora or YogoVoyage unless asked.

Never SSH to:

- `ec2-52-66-204-66.ap-south-1.compute.amazonaws.com`
- `52.66.204.66`
- `contentverse.co.in` port 22 (Cloudflare proxy; SSH will time out)

If SSH to `3.7.13.124` fails, stop and report the error. Do not guess another host.

## Safe deploy flow

EC2 has ~1 GB RAM. Do not run `npm run build` on the server.

1. On the Mac, from `/Users/meondev/Desktop/ContentVerse`:
   - `npm run build:server`
   - Packaging checks the AdSense placements in the new bundle before replacing the previous local build.
   - Confirm `build/server.js` and `build/.next/BUILD_ID` exist.
   - Generate the release from the current source in Git. The generated `build/` directory is ignored by Git.
   - The site's public AdSense IDs are provided by `lib/ads/public-config.ts`. Set any deliberate `NEXT_PUBLIC_*ADSENSE*` overrides before building.
2. Backup current production build on EC2, excluding secrets from casual copies if needed. Keep `.env` mode 600.
3. Rsync **only** `build/`, `scripts/`, and `prisma/schema.prisma`. Do **not** `rsync -a` the Mac project root. Local folder mode `700` makes Nginx return 403 for CSS/JS/uploads.

```bash
PEM="$HOME/Downloads/content.pem"
HOST="ec2-user@3.7.13.124"
RSH="ssh -i $PEM -o StrictHostKeyChecking=accept-new -o ConnectTimeout=20"

rsync -rlptDz \
  --exclude '.env' --exclude '.env.*' \
  --exclude 'data/uploads' --exclude 'public/uploads' \
  -e "$RSH" \
  /Users/meondev/Desktop/ContentVerse/build/ \
  "$HOST:/home/ec2-user/ContentVersa/build/"

rsync -rlptDz -e "$RSH" \
  /Users/meondev/Desktop/ContentVerse/scripts/ \
  "$HOST:/home/ec2-user/ContentVersa/scripts/"

rsync -rlptDz -e "$RSH" \
  /Users/meondev/Desktop/ContentVerse/prisma/schema.prisma \
  "$HOST:/home/ec2-user/ContentVersa/prisma/schema.prisma"
```

4. On EC2:

```bash
cd /home/ec2-user/ContentVersa
npx prisma generate
npx prisma db push
cp -f .env build/.env
chmod 600 .env build/.env
rsync -a node_modules/.prisma/ build/node_modules/.prisma/
bash scripts/ensure-nginx-static-access.sh
pm2 restart next-app
node scripts/tests/public-release-check.mjs https://contentverse.co.in
node scripts/tests/check-production-tool-ads.mjs https://contentverse.co.in
```

5. Verify CSS and JS return 200. HTML 200 is not a successful deploy.
6. Run `QA_ORIGIN=https://contentverse.co.in node scripts/tests/ads-placement-browser.cjs` with Playwright installed or `PLAYWRIGHT_MODULE` pointing to its package.

## Do not

- Do not `git pull` on EC2 if the working tree is dirty. Production files are often updated by rsync, so git HEAD can lag.
- Do not overwrite production `.env`.
- Do not move `/home/ec2-user/ContentVersa/data/uploads` unless asked. Images stay on disk.
- Do not `rsync -a` `/Users/meondev/Desktop/ContentVerse/` onto the server.
- After any deploy, rsync, chmod, or `pm2 reload next-app`, run `bash scripts/ensure-nginx-static-access.sh`.
