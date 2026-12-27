import { cache } from "react";
import type { SportMatch, SportTeam } from "./types";

export type CricketMatchList = "live" | "upcoming" | "recent";

interface EspnTeam {
  id: string;
  displayName?: string;
  name?: string;
  abbreviation?: string;
  score?: string;
  logo?: string;
}

interface EspnEvent {
  id: string;
  date: string;
  status: string;
  summary?: string;
  title?: string;
  eventType?: string;
  link?: string;
  class?: { internationalClassId?: string; generalClassCard?: string };
  fullStatus?: {
    battingTeamId?: number | string;
    summary?: string;
    type?: { state?: string; shortDetail?: string };
  };
  competitors?: EspnTeam[];
}

interface EspnLeague {
  id?: string;
  name: string;
  events?: EspnEvent[];
}

const SCOREBOARD_URL =
  "https://site.api.espn.com/apis/personalized/v2/scoreboard/header?sport=cricket";

export function parseEspnTeam(team: EspnTeam): SportTeam {
  const shortName = team.abbreviation || team.name || team.displayName || "TBA";
  return {
    id: Number(team.id),
    name: team.displayName || shortName,
    shortName,
    logoUrl: team.logo?.startsWith("https://a.espncdn.com/i/teamlogos/cricket/") ? team.logo : undefined,
  };
}

export function espnMatchSource(link?: string): string {
  if (link?.startsWith("https://www.espn.in/cricket/")) return link;
  return "https://www.espn.in/cricket/scores";
}

export function parseEspnScoreboard(leagues: EspnLeague[], now: number) {
  const lists: Record<CricketMatchList, SportMatch[]> = {
    live: [],
    upcoming: [],
    recent: [],
  };
  const seen = new Set<number>();

  for (const league of leagues) {
    const leagueId = Number(league.id);
    for (const event of league.events ?? []) {
      const id = Number(event.id);
      const start = Date.parse(event.date);
      const [team1, team2] = event.competitors ?? [];
      if (!Number.isSafeInteger(id) || id <= 0 || seen.has(id) || !Number.isFinite(start) || !team1 || !team2) continue;

      const state = event.fullStatus?.type?.state ?? event.status;
      const list =
        state === "post" ? "recent" :
        state === "pre" || (state === "in" && start > now) ? "upcoming" :
        state === "in" ? "live" : null;
      if (!list) continue;
      seen.add(id);

      const stateTitle = event.fullStatus?.type?.shortDetail || event.summary || "";
      const isInternational = Number(event.class?.internationalClassId) > 0;
      lists[list].push({
        id: -id,
        seriesId: 0,
        seriesName: league.name,
        matchDesc: event.title || "",
        format: event.eventType || "Cricket",
        matchType: isInternational ? "International" : event.class?.generalClassCard || "Domestic",
        state: list === "live" ? "In Progress" : list === "upcoming" ? "Upcoming" : "Complete",
        status: event.fullStatus?.summary || stateTitle,
        stateTitle,
        startDate: new Date(start).toISOString(),
        team1: parseEspnTeam(team1),
        team2: parseEspnTeam(team2),
        team1Scores: [],
        team2Scores: [],
        battingTeamId: Number(event.fullStatus?.battingTeamId) || undefined,
        displayScores: { team1: team1.score?.trim() || undefined, team2: team2.score?.trim() || undefined },
        isLive: list === "live",
        href: Number.isSafeInteger(leagueId) && leagueId > 0
          ? `/sports/match/espn/${leagueId}/${id}`
          : espnMatchSource(event.link),
      });
    }
  }

  lists.live.sort((a, b) =>
    Number(b.matchType === "International") - Number(a.matchType === "International") ||
    b.startDate.localeCompare(a.startDate)
  );
  lists.upcoming.sort((a, b) => a.startDate.localeCompare(b.startDate));
  lists.recent.sort((a, b) => b.startDate.localeCompare(a.startDate));
  return lists;
}

export async function fetchEspnScoreboard() {
  try {
    const response = await fetch(SCOREBOARD_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) return null;

    const payload: { sports?: { name?: string; leagues?: EspnLeague[] }[] } = await response.json();
    const leagues = payload.sports?.find((sport) => sport.name === "Cricket")?.leagues;
    if (!Array.isArray(leagues)) return null;
    return parseEspnScoreboard(leagues, Date.now());
  } catch {
    return null;
  }
}

export const getEspnScoreboard = cache(fetchEspnScoreboard);
