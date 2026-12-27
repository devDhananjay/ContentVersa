import { cache } from "react";
import { getSportsDbCache } from "./db-cache";
import type { LiveScoreSnapshot } from "./live-score-types";

export const LIVE_SCORE_KEY = "sports:cricket:live-snapshot";

export function readLiveScoreSnapshot() {
  return getSportsDbCache<LiveScoreSnapshot>(LIVE_SCORE_KEY);
}

export const getLiveScoreSnapshot = cache(readLiveScoreSnapshot);
