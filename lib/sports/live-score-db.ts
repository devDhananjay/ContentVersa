import { cache } from "react";
import { getSportsDbCache } from "./db-cache";
import { reconcileCricketResults } from "./live-score-results";
import { liveScoreFrame, type LiveScoreSnapshot } from "./live-score-types";

export const LIVE_SCORE_KEY = "sports:cricket:live-snapshot";

export async function readLiveScoreSnapshot() {
  const snapshot = await getSportsDbCache<LiveScoreSnapshot>(LIVE_SCORE_KEY);
  return snapshot && { ...snapshot, lists: reconcileCricketResults(snapshot) };
}

export const getLiveScoreSnapshot = cache(readLiveScoreSnapshot);

export const getSavedLiveScoreFrame = cache(async () => {
  const snapshot = await getLiveScoreSnapshot();
  return snapshot ? liveScoreFrame(snapshot) : null;
});
