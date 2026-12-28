import type { ScorecardInnings, SportMatch } from "./types";

export const LIVE_SCORE_PATH = "/api/sports/live-scores";
export const LIVE_SCORE_SOCKET_PATH = `${LIVE_SCORE_PATH}/socket`;
export const LIVE_SCORE_PORT = 3101;
export const LIVE_SCORE_MAX_AGE_MS = 120_000;

export type LiveScoreDetail = { match: SportMatch; innings: ScorecardInnings[] };
export type LiveScoreLists = Record<"live" | "upcoming" | "recent", SportMatch[]>;

export type LiveScoreSnapshot = {
  updatedAt: number;
  lists: LiveScoreLists;
  details: Record<string, LiveScoreDetail & { observedAt: number; finalSummary?: boolean }>;
};

export type LiveScoreFrame = Pick<LiveScoreSnapshot, "updatedAt" | "lists"> & { detail?: LiveScoreDetail };
export type LiveMatchSeed = { updatedAt: number; live: SportMatch[] };

export function liveScoreFrame(snapshot: LiveScoreSnapshot, matchPath?: string): LiveScoreFrame {
  const now = Date.now();
  const stale = now - snapshot.updatedAt > LIVE_SCORE_MAX_AGE_MS;
  return {
    updatedAt: snapshot.updatedAt,
    lists: {
      ...snapshot.lists,
      live: stale ? [] : snapshot.lists.live,
      upcoming: snapshot.lists.upcoming.filter(({ startDate }) => Date.parse(startDate) >= now),
    },
    detail: matchPath ? snapshot.details[matchPath] : undefined,
  };
}

export function liveScoreMatchPath(value: string | null | undefined) {
  return value && /^\/sports\/match\/fixture\/[1-9]\d{0,9}\/[1-9]\d{0,9}$/.test(value) ? value : undefined;
}
