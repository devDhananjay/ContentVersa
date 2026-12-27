import { loadEnvConfig } from "@next/env";

async function main() {
  loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production");
  const { startLiveScoreService } = await import("../lib/sports/live-score-service");
  startLiveScoreService();
}

void main().catch((error) => {
  console.error("[live scores]", error);
  process.exitCode = 1;
});
