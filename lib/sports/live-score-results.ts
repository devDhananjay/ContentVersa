import type { LiveScoreLists, LiveScoreSnapshot } from "./live-score-types";
import { cricketMatchHref } from "./public-presentation";
import type { SportMatch } from "./types";

export const RESULT_WINDOW_MS = 7 * 86_400_000;

export function reconcileCricketResults(
  { lists, details, updatedAt }: LiveScoreSnapshot,
): LiveScoreLists {
  const cutoff = updatedAt - RESULT_WINDOW_MS;
  const results = new Map<string, SportMatch>();
  for (const match of lists.recent) {
    if (match.state !== "Complete" || !(Date.parse(match.startDate) >= cutoff)) continue;
    results.set(cricketMatchHref(match), { ...match, isLive: false });
  }
  for (const { match, observedAt } of Object.values(details)) {
    if (match.state !== "Complete" || observedAt < cutoff) continue;
    results.set(cricketMatchHref(match), { ...match, isLive: false });
  }
  return {
    live: lists.live.filter((match) => !results.has(cricketMatchHref(match))),
    upcoming: lists.upcoming.filter((match) => !results.has(cricketMatchHref(match))),
    recent: [...results.values()].sort((a, b) => b.startDate.localeCompare(a.startDate)),
  };
}
