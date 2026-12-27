import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { createReadStream } from "node:fs";
import { mkdir, mkdtemp, rm, statfs } from "node:fs/promises";
import { join } from "node:path";

const [bucket, appRoot, workRoot] = process.argv.slice(2);
if (!bucket || !appRoot || !workRoot) throw new Error("Expected bucket, app root, and private work directory");
const db = new URL(process.env.DATABASE_URL);
if (!["localhost", "127.0.0.1"].includes(db.hostname) || decodeURIComponent(db.pathname) !== "/contentverse") {
  throw new Error("Expected the local ContentVerse production database");
}
const postgresEnv = {
  PATH: process.env.PATH,
  PGHOST: db.hostname,
  PGPORT: db.port || "5432",
  PGDATABASE: "contentverse",
  PGUSER: decodeURIComponent(db.username),
  PGPASSWORD: decodeURIComponent(db.password),
  PGAPPNAME: "contentverse-offsite-backup",
};

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { encoding: "utf8", ...options });
  if (result.error || result.status !== 0) {
    throw new Error(`${command} failed (${result.error?.code ?? result.status ?? result.signal}) ${result.stderr?.trim() ?? ""}`.trim());
  }
  return result.stdout?.trim();
}

function s3(action, args = []) {
  return JSON.parse(run("aws", ["s3api", action, "--bucket", bucket, "--region", "ap-south-1", "--output", "json", ...args], {
    env: { ...process.env, AWS_MAX_ATTEMPTS: "3" },
  }) || "{}");
}

const { PublicAccessBlockConfiguration: publicAccess } = s3("get-public-access-block");
if (!publicAccess?.BlockPublicAcls || !publicAccess.IgnorePublicAcls ||
    !publicAccess.BlockPublicPolicy || !publicAccess.RestrictPublicBuckets) {
  throw new Error("All four S3 public-access blocks must be enabled");
}

await mkdir(workRoot, { recursive: true, mode: 0o700 });
const disk = await statfs(workRoot);
if (disk.bavail * disk.bsize < 1024 ** 3) throw new Error("Less than 1 GiB free for backup staging");
const work = await mkdtemp(join(workRoot, "run-"));
try {
  const dump = join(work, "contentverse.dump");
  const archive = join(work, "contentverse.tar.gz");
  run("pg_dump", ["--no-password", "--format=custom", "--lock-wait-timeout=5s", "--file", dump], { env: postgresEnv });
  run("pg_restore", ["--file", "/dev/null", dump]);
  // Stage uploads first so new cover images cannot change the archive while tar reads it.
  run("rsync", ["-a", join(appRoot, "data", "uploads") + "/", join(work, "uploads") + "/"]);
  run("tar", ["-I", "gzip -1", "-cf", archive, "-C", work, "contentverse.dump", "uploads"]);
  run("gzip", ["-t", archive]);

  const hash = createHash("sha256");
  for await (const chunk of createReadStream(archive)) hash.update(chunk);
  const checksum = hash.digest("base64");
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const key = `daily/contentverse-${timestamp}.tar.gz`;
  s3("put-object", ["--key", key, "--body", archive, "--server-side-encryption", "AES256",
    "--checksum-algorithm", "SHA256", "--checksum-sha256", checksum]);
  const object = s3("head-object", ["--key", key, "--checksum-mode", "ENABLED"]);
  if (object.ChecksumSHA256 !== checksum || object.ServerSideEncryption !== "AES256") {
    throw new Error("S3 checksum or encryption verification failed");
  }
  console.log(`[${new Date().toISOString()}] Verified ${key} (${object.ContentLength} bytes)`);
} finally {
  await rm(work, { recursive: true, force: true });
}
