import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { contentVerseRoot, isMetaScheduleSlotId } from "@/lib/meta/social-schedule";

export type MetaSchedulePublishResult = {
  ok: boolean;
  slotId?: string;
  alreadyPosted?: boolean;
  dryRun?: boolean;
  title?: string;
  error?: string | null;
  results?: { platform: string; success: boolean; permalink?: string; error?: string }[];
};

function publisherNode(root: string) {
  const runtime = path.join(root, "data/meta-social-runtime/node");
  return existsSync(runtime) ? runtime : process.execPath;
}

async function runPublisher(
  args: string[],
  timeoutMs: number,
  marker: string,
  { lock = true }: { lock?: boolean } = {}
) {
  const root = contentVerseRoot();
  const script = path.join(root, "scripts/cron-meta-social.mjs");
  if (!existsSync(script)) throw new Error("Meta publisher script is missing");

  const nodeBin = publisherNode(root);
  const flock = lock && existsSync("/usr/bin/flock") ? "/usr/bin/flock" : null;
  const spawnArgs = flock
    ? ["-w", "150", "/tmp/cv-meta-social.lock", nodeBin, script, ...args]
    : [script, ...args];
  const command = flock ?? nodeBin;

  const output = await new Promise<{ code: number | null; stdout: string; stderr: string }>((resolve, reject) => {
    const child = spawn(command, spawnArgs, {
      cwd: root,
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill("SIGTERM");
      reject(new Error("Meta publisher timed out"));
    }, timeoutMs);

    child.stdout.on("data", (chunk) => {
      stdout += String(chunk);
    });
    child.stderr.on("data", (chunk) => {
      stderr += String(chunk);
    });
    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code, stdout, stderr });
    });
  });

  const line = output.stdout
    .split("\n")
    .map((row) => row.trim())
    .reverse()
    .find((row) => row.startsWith(marker));

  if (!line) {
    const detail = (output.stderr || output.stdout).trim().split("\n").at(-1);
    throw new Error(detail || "Meta publisher did not return a result");
  }

  return JSON.parse(line.slice(marker.length)) as unknown;
}

export async function previewMetaSchedule() {
  return runPublisher(["--preview-schedule", "--json"], 170_000, "META_SCHEDULE_PREVIEW ", { lock: false });
}

export async function publishMetaScheduleSlot(slotId: string): Promise<MetaSchedulePublishResult> {
  if (!isMetaScheduleSlotId(slotId)) {
    throw new Error("Unknown schedule slot");
  }

  return runPublisher(
    ["--publish-slot", slotId, "--json"],
    170_000,
    "META_SCHEDULE_RESULT "
  ) as Promise<MetaSchedulePublishResult>;
}
