/**
 * Packages Next.js standalone output into ./build for server deployment.
 * Run: npm run build:server
 */
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { checkProductionToolAds } from "./tests/check-production-tool-ads.mjs";

const root = process.cwd();
const standalone = join(root, ".next", "standalone");
const staticSrc = join(root, ".next", "static");
const buildDir = join(root, "build");
const manifestName = "contentverse-static-assets.json";

function listAssets(dir, base = dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return listAssets(path, base);
    return entry.isFile() ? [relative(base, path)] : [];
  });
}

async function verifyCandidate(candidate) {
  const listener = createServer();
  listener.listen(0, "127.0.0.1");
  await once(listener, "listening");
  const { port } = listener.address();
  await new Promise((done) => listener.close(done));

  const server = spawn(process.execPath, ["server.js"], {
    cwd: candidate,
    env: {
      ...process.env,
      DATABASE_URL: "",
      HOSTNAME: "127.0.0.1",
      PORT: String(port),
      SPORTS_AUTO_SYNC: "0",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const output = [];
  for (const stream of [server.stdout, server.stderr]) {
    stream.on("data", (chunk) => {
      output.push(chunk.toString());
      if (output.length > 20) output.shift();
    });
  }
  const closed = once(server, "close");
  try {
    const origin = `http://127.0.0.1:${port}`;
    let ready = false;
    for (let attempt = 0; attempt < 30 && server.exitCode === null; attempt++) {
      try {
        await fetch(origin + "/robots.txt", { signal: AbortSignal.timeout(1000) });
        ready = true;
        break;
      } catch {
        await new Promise((done) => setTimeout(done, 500));
      }
    }
    if (!ready) throw new Error("Standalone ad verification server did not start");
    await checkProductionToolAds(origin);
  } catch (error) {
    throw new Error(`Candidate failed production ad verification.\n${output.join("")}`, { cause: error });
  } finally {
    server.kill();
    await closed;
  }
}

if (!existsSync(join(standalone, "server.js")) || !existsSync(staticSrc)) {
  console.error("Missing the standalone server or static assets. Run the production build first.");
  process.exit(1);
}

const currentAssets = listAssets(staticSrc).sort();
const devAssets = currentAssets.filter((asset) => /hmr-client|next-devtools|browser_dev_hmr/i.test(asset));
if (!currentAssets.length || devAssets.length) {
  console.error("Expected clean production static assets. Rebuild .next before packaging.", devAssets.slice(0, 8));
  process.exit(1);
}

const stage = mkdtempSync(join(root, ".contentverse-build-"));
const nextBuild = join(stage, "next");
const previousBuild = join(stage, "previous");
let activated = false;
try {
  cpSync(standalone, nextBuild, {
    recursive: true,
    filter: (source) => !/^\.env(?:\.|$)/.test(basename(source)),
  });

  const staticDest = join(nextBuild, ".next", "static");
  cpSync(staticSrc, staticDest, { recursive: true });
  const oldStatic = join(buildDir, ".next", "static");
  const oldManifest = join(buildDir, manifestName);
  const oldAssets = existsSync(oldManifest) ? JSON.parse(readFileSync(oldManifest, "utf8")) : listAssets(oldStatic);
  if (!Array.isArray(oldAssets)) throw new Error("Invalid previous static asset manifest.");
  let retained = 0;
  for (const asset of oldAssets) {
    if (typeof asset !== "string" || /hmr-client|next-devtools|browser_dev_hmr/i.test(asset)) continue;
    const source = resolve(oldStatic, asset);
    const dest = resolve(staticDest, asset);
    if (!source.startsWith(oldStatic + sep) || !dest.startsWith(staticDest + sep) ||
        !existsSync(source) || existsSync(dest)) continue;
    mkdirSync(dirname(dest), { recursive: true });
    cpSync(source, dest);
    retained++;
  }
  writeFileSync(join(nextBuild, manifestName), JSON.stringify(currentAssets, null, 2) + "\n");

  const publicSrc = join(root, "public");
  if (existsSync(publicSrc)) cpSync(publicSrc, join(nextBuild, "public"), { recursive: true });

  await verifyCandidate(nextBuild);

  writeFileSync(join(nextBuild, "README-SERVER.txt"), `ContentVerse — standalone server bundle

Upload the complete build directory together. Configure environment variables outside the release.
Use NODE_ENV=production node server.js from inside build (default port 3000).
After restart, run scripts/ensure-nginx-static-access.sh and the public release check.
HTML 200 is not enough: CSS and JS must also return 200.

Requires Node.js 22.15 or later.
`);

  if (existsSync(buildDir)) renameSync(buildDir, previousBuild);
  try {
    renameSync(nextBuild, buildDir);
    activated = true;
  } catch (error) {
    if (existsSync(previousBuild)) renameSync(previousBuild, buildDir);
    throw error;
  }
  console.log(`Packaged build/ with ${retained} previous-release static assets.`);
} finally {
  // Leave the previous build recoverable if both activation and rollback failed.
  if (activated || !existsSync(previousBuild)) {
    rmSync(stage, { recursive: true, force: true });
  }
}
