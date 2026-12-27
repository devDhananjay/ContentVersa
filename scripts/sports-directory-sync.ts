import { loadEnvConfig } from "@next/env";

async function main() {
  loadEnvConfig(process.cwd(), process.argv.includes("--development"));
  const { syncEspnDirectory } = await import("../lib/sports/espn-directory-sync");
  const result = await syncEspnDirectory();
  console.log(JSON.stringify({
    syncedAt: new Date().toISOString(),
    status: result.errors.length ? "partial" : "success",
    ...result,
  }));
}

main().catch((error) => {
  console.error("[sports-directory-sync]", error);
  process.exitCode = 1;
});
