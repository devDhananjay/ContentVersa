import { setSportsDbCache } from "./db-cache";
import { espnCricketSummaryUrl, parseEspnMatchDetail } from "./espn-match-detail";
import { fetchEspnScoreboard } from "./espn-scoreboard";
import { LIVE_SCORE_KEY } from "./live-score-db";
import { LIVE_SCORE_MAX_AGE_MS, type LiveScoreSnapshot } from "./live-score-types";
import { cricketMatchHref, publicSportsMatch } from "./public-presentation";
import type { SportMatch } from "./types";

const detailWindow = 7 * 86_400_000;
const retryRecentAfter = 60_000;
const recentAttempts = new Map<string, number>();

async function loadDetail(match: SportMatch) {
  const [, league, event] = cricketMatchHref(match).match(/^\/sports\/match\/fixture\/(\d+)\/(\d+)$/) ?? [];
  if (!league || !event) return null;
  try {
    const response = await fetch(espnCricketSummaryUrl(Number(league), Number(event)), {
      cache: "no-store",
      signal: AbortSignal.timeout(4_000),
    });
    return response.ok ? parseEspnMatchDetail(await response.json(), Number(league), Number(event)) : null;
  } catch {
    return null;
  }
}

export async function syncLiveScores(previous: LiveScoreSnapshot | null): Promise<LiveScoreSnapshot | null> {
  const board = await fetchEspnScoreboard();
  if (!board) return null;
  const updatedAt = Date.now();
  for (const [path, time] of recentAttempts) if (time <= updatedAt - retryRecentAfter) recentAttempts.delete(path);

  const details: LiveScoreSnapshot["details"] = Object.fromEntries(
    Object.entries(previous?.details ?? {}).filter(([, detail]) =>
      detail.match.state === "Complete" && updatedAt - detail.observedAt < detailWindow),
  );
  const previousLive = previous?.lists.live ?? [];
  const boardLive = board.live.map(publicSportsMatch);
  const boardRecent = board.recent.map(publicSportsMatch);
  const boardUpcoming = board.upcoming.map(publicSportsMatch);
  const listed = [...boardLive, ...boardRecent, ...boardUpcoming];
  const missingLive = previousLive.filter((match) => !listed.some(({ href }) => href === match.href));
  const finishing = boardRecent.filter((match) => previousLive.some(({ href }) => href === match.href));
  const backfill = boardRecent.filter(({ href }) => href && !details[href]?.finalSummary && !recentAttempts.has(href)).slice(0, 8);
  const fetchMatches = new Map([...boardLive, ...missingLive, ...finishing, ...backfill].map((match) => [match.href!, match]));
  const pairs = [...fetchMatches];

  for (let offset = 0; offset < pairs.length; offset += 8) {
    await Promise.all(pairs.slice(offset, offset + 8).map(async ([href, match]) => {
      if (match.state === "Complete") recentAttempts.set(href, updatedAt);
      const fresh = await loadDetail(match);
      const prior = previous?.details[href];
      const observed = listed.includes(match);
      const observedAt = observed ? updatedAt : prior?.observedAt ?? previous?.updatedAt ?? 0;

      if (!observed && fresh?.match.state !== "Complete" && updatedAt - observedAt > LIVE_SCORE_MAX_AGE_MS) return;
      if (fresh && (fresh.match.isLive || fresh.match.state === "Complete")) {
        // Publish team totals and innings from the very same provider response.
        details[href] = {
          match: publicSportsMatch({
            ...match, ...fresh.match, href,
            format: fresh.match.format === "Cricket" ? match.format : fresh.match.format,
            matchType: match.matchType, seriesId: match.seriesId,
            seriesName: fresh.match.seriesName || match.seriesName,
            status: fresh.match.status || match.status,
            stateTitle: fresh.match.stateTitle || match.stateTitle,
          }),
          innings: fresh.innings,
          observedAt,
          finalSummary: fresh.match.state === "Complete",
        };
        if (match.state === "Complete" && fresh.match.state !== "Complete") {
          // The summary can trail the scoreboard at the finish; retry on the next tick.
          recentAttempts.delete(href);
        }
        return;
      }
      if (prior?.innings.length) {
        details[href] = {
          ...prior,
          match: match.state === "Complete" ? {
            ...prior.match, state: "Complete", isLive: false, status: match.status, stateTitle: match.stateTitle,
          } : prior.match,
          observedAt,
        };
        return;
      }
      if (observed || prior) details[href] = { match, innings: [], observedAt };
    }));
  }

  const current = new Map(listed.map((match) => [match.href!, details[match.href!]?.match ?? match]));
  for (const match of missingLive) {
    const detail = details[match.href!];
    if (detail) current.set(match.href!, detail.match);
  }
  const matches = [...current.values()];
  const snapshot: LiveScoreSnapshot = {
    updatedAt,
    lists: {
      live: matches.filter((match) => match.isLive),
      upcoming: matches.filter((match) => match.state === "Upcoming")
        .sort((a, b) => a.startDate.localeCompare(b.startDate)),
      recent: matches.filter((match) => match.state === "Complete")
        .sort((a, b) => b.startDate.localeCompare(a.startDate)),
    },
    details: Object.fromEntries(Object.entries(details).sort(([, a], [, b]) => b.observedAt - a.observedAt).slice(0, 120)),
  };
  if (!(await setSportsDbCache(LIVE_SCORE_KEY, "cricket/live-scores", snapshot))) return null;
  return snapshot;
}
