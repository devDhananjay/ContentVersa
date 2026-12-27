import { loadEnvConfig } from "@next/env";

async function main() {
  loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production");
  const { syncCricketNews } = await import("../lib/sports/news-sync");
  const result = await syncCricketNews({ localOnly: process.argv.includes("--local-only") });
  console.log("[sports news]", result);
}

void main().catch((error) => {
  console.error("[sports news]", error);
  process.exitCode = 1;
});
