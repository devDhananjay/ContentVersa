import { cache } from "react";
import { espnMatchSource, getEspnScoreboard, parseEspnTeam } from "./espn-scoreboard";
import { getLiveScoreSnapshot } from "./live-score-db";
import { cricketMatchHref } from "./public-presentation";
import type { ScorecardInnings, SportMatch } from "./types";

type Stats = { categories?: { stats?: { name: string; value: string | number }[] }[] };
type Linescore = {
  period: number;
  isBatting?: boolean;
  score?: string;
  runs?: number;
  wickets?: number;
  overs?: number;
  statistics?: Stats;
};
export type EspnCricketAthlete = {
  id?: string;
  displayName: string;
  fullName?: string;
  captain?: boolean;
  position?: { name?: string };
  headshot?: { href?: string };
  style?: { type?: string; description?: string }[];
};
type Player = {
  athlete: EspnCricketAthlete;
  captain?: boolean;
  position?: { abbreviation?: string };
  linescores?: Linescore[];
};
type Team = {
  id: string;
  displayName: string;
  abbreviation?: string;
  logos?: { href: string }[];
};
type Competitor = { team: Team; score?: string; linescores?: Linescore[] };
export type EspnSummary = {
  header?: {
    id: string;
    league?: { name: string };
    links?: { href: string }[];
    competitions?: {
      date: string;
      description?: string;
      class?: { eventType?: string; generalClassCard?: string };
      status?: { battingTeamId?: number | string; summary?: string; type?: { state?: string; shortDetail?: string } };
      competitors?: Competitor[];
    }[];
  };
  gameInfo?: { venue?: { fullName?: string; address?: { city?: string } } };
  rosters?: { team: Team; roster?: Player[] }[];
  squads?: { team: Team; athletes?: EspnCricketAthlete[] }[];
};

export function espnCricketSummaryUrl(leagueId: number, eventId: number) {
  return `https://site.api.espn.com/apis/site/v2/sports/cricket/${leagueId}/summary?event=${eventId}`;
}

function statsFor(line?: Linescore) {
  return Object.fromEntries((line?.statistics?.categories ?? [])
    .flatMap((category) => category.stats ?? [])
    .map(({ name, value }) => [name, value]));
}

function inningsScore(line: Linescore) {
  return line.score || (line.runs != null
    ? `${line.runs}${line.wickets != null && line.wickets < 10 ? `/${line.wickets}` : ""}`
    : "");
}

function parseInnings(team: Competitor, line: Linescore, rosters: EspnSummary["rosters"]): ScorecardInnings {
  const stats = statsFor(line);
  const playersFor = (sameTeam: boolean) => (rosters ?? [])
    .filter((entry) => (entry.team.id === team.team.id) === sameTeam)
    .flatMap((entry) => entry.roster ?? [])
    .map((player) => ({
      player,
      stats: statsFor(player.linescores?.find((item) => item.period === line.period)),
    }));
  const batsmen = playersFor(true)
    .filter(({ stats }) => Number(stats.batted) === 1)
    .sort((a, b) => Number(a.stats.battingPosition) - Number(b.stats.battingPosition))
    .map(({ player, stats }) => {
      const dismissal = String(stats.dismissalCard ?? "");
      return {
        name: player.athlete.displayName,
        runs: Number(stats.runs ?? 0),
        balls: Number(stats.ballsFaced ?? 0),
        fours: Number(stats.fours ?? 0),
        sixes: Number(stats.sixes ?? 0),
        strikeRate: Number(stats.strikeRate ?? 0),
        dismissal: dismissal.length > 2 && Number.isNaN(Number(dismissal)) ? dismissal :
          Number(stats.notouts) === 1 ? "not out" : "Out",
        isCaptain: player.captain,
        isKeeper: player.position?.abbreviation === "WK",
      };
    });
  const bowlers = playersFor(false)
    .filter(({ stats }) => Number(stats.bowled) === 1)
    .sort((a, b) => Number(a.stats.bowlingPosition) - Number(b.stats.bowlingPosition))
    .map(({ player, stats }) => ({
      name: player.athlete.displayName,
      overs: String(stats.overs ?? 0),
      maidens: Number(stats.maidens ?? 0),
      runs: Number(stats.conceded ?? 0),
      wickets: Number(stats.wickets ?? 0),
      economy: Number(stats.economyRate ?? 0),
    }));
  return {
    id: line.period,
    teamName: team.team.displayName,
    teamShortName: team.team.abbreviation ?? team.team.displayName,
    score: inningsScore(line),
    overs: line.overs == null ? "" : String(line.overs),
    runRate: stats.runRate ? Number(stats.runRate) : undefined,
    extras: stats.extras != null ? String(stats.extras) : undefined,
    batsmen,
    bowlers,
  };
}

export function parseEspnMatchDetail(payload: EspnSummary, leagueId: number, eventId: number) {
  const header = payload.header;
  const competition = header?.competitions?.[0];
  const [team1, team2] = competition?.competitors ?? [];
  if (Number(header?.id) !== eventId || !competition || !team1 || !team2 ||
      !Number.isFinite(Date.parse(competition.date))) return null;

  const state = competition.status?.type?.state;
  const venue = payload.gameInfo?.venue;
  const displayScore = (team: Competitor) => team.score?.trim() ||
    (team.linescores ?? []).filter((line) => line.isBatting).map(inningsScore).filter(Boolean).join(" & ");
  const teamInfo = ({ team }: Competitor) => parseEspnTeam({ ...team, logo: team.logos?.[0]?.href });
  const match: SportMatch = {
    id: -eventId,
    seriesId: leagueId,
    seriesName: header?.league?.name || "",
    matchDesc: competition.description || "",
    format: competition.class?.eventType || "Cricket",
    matchType: competition.class?.generalClassCard || "",
    state: state === "post" ? "Complete" : state === "in" ? "In Progress" : "Upcoming",
    status: competition.status?.summary || "",
    stateTitle: competition.status?.type?.shortDetail || "",
    startDate: competition.date,
    team1: teamInfo(team1),
    team2: teamInfo(team2),
    team1Scores: [],
    team2Scores: [],
    battingTeamId: Number(competition.status?.battingTeamId) || undefined,
    displayScores: { team1: displayScore(team1) || undefined, team2: displayScore(team2) || undefined },
    venue: venue?.fullName ? { ground: venue.fullName, city: venue.address?.city ?? "" } : undefined,
    isLive: state === "in" && Date.parse(competition.date) <= Date.now(),
    href: `/sports/match/fixture/${leagueId}/${eventId}`,
  };
  const innings = [team1, team2].flatMap((team) => (team.linescores ?? [])
    .filter((line) => line.isBatting && inningsScore(line))
    .map((line) => parseInnings(team, line, payload.rosters)))
    .sort((a, b) => a.id - b.id);

  return { match, innings, source: espnMatchSource(header?.links?.[0]?.href) };
}

export const getEspnMatchDetail = cache(async (leagueId: number, eventId: number) => {
  if (![leagueId, eventId].every((id) => Number.isSafeInteger(id) && id > 0)) return null;
  const path = `/sports/match/fixture/${leagueId}/${eventId}`;
  const snapshot = await getLiveScoreSnapshot();
  const synced = snapshot?.details[path];
  if (synced) return { ...synced, source: espnMatchSource() };
  const listed = snapshot && Object.values(snapshot.lists).flat().find((item) => item.href === path);
  if (listed) return { match: listed, innings: [], source: espnMatchSource() };

  try {
    const response = await fetch(
      espnCricketSummaryUrl(leagueId, eventId),
      { next: { revalidate: 30 }, signal: AbortSignal.timeout(5_000) },
    );
    if (response.ok) {
      const detail = parseEspnMatchDetail(await response.json(), leagueId, eventId);
      if (detail) return detail;
    }
  } catch {
    // Fall back to the current scoreboard while the match detail feed is unavailable.
  }

  const board = await getEspnScoreboard();
  const liveMatch = board && Object.values(board).flat().find((item) => cricketMatchHref(item) === path);
  if (liveMatch) return { match: liveMatch, innings: [], source: espnMatchSource() };

  const { getEspnDirectory } = await import("./espn-directory");
  const directory = await getEspnDirectory();
  const match = directory?.teams.flatMap((entry) => entry.matches).find((item) => cricketMatchHref(item) === path);
  return match ? { match, innings: [], source: espnMatchSource() } : null;
});
