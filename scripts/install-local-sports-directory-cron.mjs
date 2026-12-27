import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, cpSync, existsSync, mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { build } from "esbuild";
import nextEnv from "@next/env";

const jobMarker = "# contentverse-sports-directory";
const smokeMarker = "# contentverse-sports-directory-smoke";
const local = homedir();
const runtime = join(local, ".local/share/contentverse-sports-directory");
const log = join(local, "Library/Logs/contentverse-sports-directory.log");
const smokeLog = join(runtime, "smoke.log");

function shellQuote(value) {
  return "'" + value.replaceAll("'", "'\"'\"'") + "'";
}

function installCron(command) {
  const current = spawnSync("crontab", ["-l"], { encoding: "utf8" });
  if (current.status !== 0 && !current.stderr?.includes("no crontab")) {
    throw new Error(current.stderr || String(current.error));
  }
  const lines = (current.stdout || "").trimEnd().split("\n")
    .filter((line) => !line.endsWith(jobMarker) && !line.endsWith(smokeMarker));
  lines.push(`0 7 * * * ${command} >> ${shellQuote(log)} 2>&1 ${jobMarker}`);
  if (process.argv.includes("--smoke-test")) {
    const next = new Date(Date.now() + 75_000);
    const schedule = `${next.getMinutes()} ${next.getHours()} ${next.getDate()} ${next.getMonth() + 1} *`;
    lines.push(`${schedule} ${command} > ${shellQuote(smokeLog)} 2>&1 ${smokeMarker}`);
    console.log(`One-time verification scheduled for ${next.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.`);
  }
  execFileSync("crontab", ["-"], { input: lines.join("\n") + "\n" });
}

if (process.platform !== "darwin") throw new Error("This installer is for local macOS development.");

// macOS blocks cron from reading protected Desktop workspaces. The runner
// only needs compiled code, Prisma's runtime and the local database connection.
nextEnv.loadEnvConfig(process.cwd(), true);
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl || !["127.0.0.1", "localhost", "[::1]"].includes(new URL(databaseUrl).hostname)) {
  throw new Error("Expected a loopback PostgreSQL URL in the development environment.");
}
if (/["\r\n]/.test(databaseUrl)) throw new Error("Database URL must be a quoted-env-safe value.");

mkdirSync(runtime, { recursive: true, mode: 0o700 });
chmodSync(runtime, 0o700);
writeFileSync(join(runtime, ".env"), `DATABASE_URL="${databaseUrl}"\n`, { mode: 0o600 });
chmodSync(join(runtime, ".env"), 0o600);
for (const dependency of ["@prisma/client", ".prisma/client"]) {
  const target = join(runtime, "node_modules", dependency);
  mkdirSync(target, { recursive: true });
  cpSync(join("node_modules", dependency), target, { recursive: true });
}

await build({
  entryPoints: ["scripts/sports-directory-sync.ts"],
  outfile: join(runtime, "sync.cjs"),
  bundle: true,
  platform: "node",
  target: "node22",
  external: ["@prisma/client"],
});
mkdirSync(join(local, "Library/Logs"), { recursive: true });
const node = ["/opt/homebrew/bin/node", "/usr/local/bin/node"].find((candidate) =>
  existsSync(candidate) && realpathSync(candidate) === process.execPath
) ?? process.execPath;
const command = `cd ${shellQuote(runtime)} && ${shellQuote(node)} sync.cjs`;
installCron(command);
console.log("Installed ContentVerse's ESPN refresh for 07:00 local time.");
