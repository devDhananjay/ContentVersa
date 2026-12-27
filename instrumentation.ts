export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { startSportsAutoSync } = await import("@/lib/sports/auto-sync");
  startSportsAutoSync();
  if (process.env.NODE_ENV === "development") {
    const { startLiveScoreService } = await import("@/lib/sports/live-score-service");
    startLiveScoreService();
  }
}
