import { cache } from "react";
import { cricbuzzFetch, isSportsApiConfigured, SportsApiError } from "./cricbuzz-client";
import { isSportsDbCacheEnabled, readSportsPayload } from "./cache-reader";
import { SPORTS_CACHE } from "./cache-keys";
import { getCricketRssNews } from "./espn-news";
import { getEspnScoreboard, type CricketMatchList } from "./espn-scoreboard";
import { espnDirectoryPlayers, espnPlayerResult, getEspnDirectory } from "./espn-directory";
import { getVerifiedPlayerCareer, getVerifiedPlayerPortrait } from "./player-career";
import { publicSportsImage, publicSportsMatch } from "./public-presentation";
import { getLiveScoreSnapshot } from "./live-score-db";
import { LIVE_SCORE_MAX_AGE_MS } from "./live-score-types";
import {
  parseCommentary,
  parseGroupedMatches,
  parseMatchDetail,
  parseMatchesResponse,
  newsDetailFromIndexItem,
  parseNewsIndex,
  parsePlayerProfile,
  parsePlayerSearch,
  parsePlayerStats,
  parsePointsTable,
  parseRankings,
  parseSchedule,
  parseScorecard,
  parseSeriesDetailMeta,
  parseSeriesList,
  parseSeriesSquads,
  scheduleMatchToSportMatch,
  parseTeamPlayers,
  parseTeamsList,
} from "./transformers";
import type {
  CommentaryItem,
  CricketNewsDetail,
  CricketNewsItem,
  MatchGroup,
  MatchScorecard,
  PlayerProfile,
  PlayerSearchResult,
  PlayerStatsTable,
  PointsTableRow,
  RankingFormat,
  SeriesDetailData,
  SportMatch,
  SportsHubData,
  SportsTeaserData,
  TeamPlayer,
  TeamSummary,
} from "./types";
import { isDatabaseConfigured, prisma, safeDbQuery } from "@/lib/prisma";

export async function getLiveMatches(): Promise<SportMatch[]> {
  if (!isSportsApiConfigured()) return [];
  const { key, ttl, staleTtl } = SPORTS_CACHE.live;
  const raw = await readSportsPayload(key, ttl, staleTtl, () =>
    cricbuzzFetch<unknown>("/matches/v1/live")
  );
  if (!raw) return [];
  return parseMatchesResponse(raw).filter((m) => m.isLive);
}

export async function getUpcomingMatches(): Promise<SportMatch[]> {
  if (!isSportsApiConfigured()) return [];
  const { key, ttl, staleTtl } = SPORTS_CACHE.upcoming;
  const raw = await readSportsPayload(key, ttl, staleTtl, () =>
    cricbuzzFetch<unknown>("/matches/v1/upcoming")
  );
  if (!raw) return [];
  return parseMatchesResponse(raw);
}

export async function getRecentMatches(): Promise<SportMatch[]> {
  if (!isSportsApiConfigured()) return [];
  const { key, ttl, staleTtl } = SPORTS_CACHE.recent;
  const raw = await readSportsPayload(key, ttl, staleTtl, () =>
    cricbuzzFetch<unknown>("/matches/v1/recent")
  );
  if (!raw) return [];
  return parseMatchesResponse(raw);
}

export async function getCricketMatchList(list: CricketMatchList): Promise<SportMatch[]> {
  const snapshot = await getLiveScoreSnapshot();
  if (snapshot) {
    if (list === "live" && Date.now() - snapshot.updatedAt > LIVE_SCORE_MAX_AGE_MS) return [];
    if (list === "upcoming") return snapshot.lists.upcoming.filter(({ startDate }) => Date.parse(startDate) >= Date.now());
    return snapshot.lists[list];
  }
  const scoreboard = await getEspnScoreboard();
  if (scoreboard && (list === "live" || scoreboard[list].length > 0)) {
    return scoreboard[list].map(publicSportsMatch);
  }

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  if (list === "live") {
    const matches = await getLiveMatches();
    return matches.filter((match) => {
      const start = Date.parse(match.startDate);
      const maxDuration = match.format === "TEST" ? 6 * day : day;
      return start <= now && now - start < maxDuration;
    });
  }
  if (list === "upcoming") {
    return (await getUpcomingMatches()).filter((match) => Date.parse(match.startDate) >= now);
  }
  return (await getRecentMatches()).filter((match) => Date.parse(match.startDate) >= now - 7 * day);
}

export async function getCricketNews(limit = 12): Promise<CricketNewsItem[]> {
  let items: CricketNewsItem[] = [];
  if (isSportsApiConfigured()) {
    const { key, ttl, staleTtl } = SPORTS_CACHE.news;
    const raw = await readSportsPayload(key, ttl, staleTtl, () =>
      cricbuzzFetch<unknown>("/news/v1/index")
    );
    if (raw) {
      items = parseNewsIndex(raw);
      if (items.length) {
        const { persistCricketNewsItems } = await import("./news-db");
        await persistCricketNewsItems(items);
      }
    }
  }
  if (!items.length) {
    const { getStoredCricketNewsList } = await import("./news-db");
    items = await getStoredCricketNewsList(limit);
  }
  return items.slice(0, limit);
}

export async function getCricketHeadlines(limit = 12): Promise<CricketNewsItem[]> {
  const { getStoredCricketNewsReports, persistCricketNewsItems } = await import("./news-db");
  const reports = await getStoredCricketNewsReports(Math.max(30, limit)).catch(() => []);
  const fresh = reports.filter(({ publishedAt }) => Date.parse(publishedAt) >= Date.now() - 7 * 86_400_000);
  if (fresh.length) {
    const lead = fresh.filter(({ storyType }) => storyType === "Cricket news").slice(0, 3);
    const leadIds = new Set(lead.map(({ id }) => id));
    return [...lead, ...fresh.filter(({ id }) => !leadIds.has(id))].slice(0, limit);
  }

  const headlines = await getCricketRssNews();
  if (headlines.length) {
    await persistCricketNewsItems(headlines);
    return headlines.slice(0, limit).map(({ href, source, ...headline }) => headline);
  }
  return getCricketNews(limit);
}

export const getCricketNewsDetail = cache(async (id: number): Promise<CricketNewsDetail | null> => {
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  const { getStoredCricketNewsById } = await import("./news-db");
  const stored = await getStoredCricketNewsById(id);
  if (stored) return stored;

  const fromIndex = (await getCricketNews(40)).find((item) => Math.abs(item.id) === id);
  if (!fromIndex) return null;
  const { href, source, ...item } = fromIndex;
  return newsDetailFromIndexItem(item);
});

async function findMatchInCachedLists(matchId: number): Promise<SportMatch | null> {
  const [live, upcoming, recent, schedule] = await Promise.all([
    getLiveMatches(),
    getUpcomingMatches(),
    getRecentMatches(),
    getInternationalSchedule(),
  ]);

  const fromFeed = [...live, ...upcoming, ...recent].find((m) => m.id === matchId);
  if (fromFeed) return fromFeed;

  for (const day of schedule) {
    const scheduled = day.matches.find((m) => m.id === matchId);
    if (scheduled) return scheduleMatchToSportMatch(scheduled);
  }

  return null;
}

async function buildSeriesMatchGroupsFromSchedule(
  seriesId: number
): Promise<MatchGroup[]> {
  const schedule = await getInternationalSchedule();
  const groups: MatchGroup[] = [];

  for (const day of schedule) {
    const matches = day.matches
      .filter((m) => m.seriesId === seriesId)
      .map(scheduleMatchToSportMatch);
    if (matches.length) {
      groups.push({ dateLabel: day.dateLabel, matches });
    }
  }

  return groups;
}

export async function getMatchDetail(id: number): Promise<SportMatch | null> {
  if (!isSportsApiConfigured()) return null;
  const { key, ttl, staleTtl } = SPORTS_CACHE.matchDetail(id);
  const raw = await readSportsPayload(key, ttl, staleTtl, () =>
    cricbuzzFetch<unknown>(`/mcenter/v1/${id}`)
  );
  if (raw) {
    const parsed = parseMatchDetail(raw);
    if (parsed) return parsed;
  }
  return findMatchInCachedLists(id);
}

export async function getInternationalSeries() {
  if (!isSportsApiConfigured()) return [];
  const { key, ttl, staleTtl } = SPORTS_CACHE.series;
  const raw = await readSportsPayload(key, ttl, staleTtl, () =>
    cricbuzzFetch<unknown>("/series/v1/international")
  );
  if (!raw) return [];
  return parseSeriesList(raw);
}

export async function getInternationalSchedule() {
  if (!isSportsApiConfigured()) return [];
  const { key, ttl, staleTtl } = SPORTS_CACHE.schedule;
  const raw = await readSportsPayload(key, ttl, staleTtl, () =>
    cricbuzzFetch<unknown>("/schedule/v1/international")
  );
  if (!raw) return [];
  return parseSchedule(raw);
}

export async function getBatsmanRankings(format: RankingFormat = "odi") {
  if (!isSportsApiConfigured()) return [];
  const { key, ttl, staleTtl } = SPORTS_CACHE.rankings(format);
  const raw = await readSportsPayload(key, ttl, staleTtl, () =>
    cricbuzzFetch<unknown>(`/stats/v1/rankings/batsmen?formatType=${format}`)
  );
  if (!raw) return [];
  return parseRankings(raw);
}

export async function getTrendingPlayers() {
  return (await getPlayerDiscovery()).players;
}

export async function getPointsTable(seriesId: number) {
  if (!isSportsApiConfigured()) return [];
  const { key, ttl, staleTtl } = SPORTS_CACHE.pointsTable(seriesId);
  const raw = await readSportsPayload(key, ttl, staleTtl, () =>
    cricbuzzFetch<unknown>(`/stats/v1/series/${seriesId}/points-table`)
  );
  if (!raw) return [];
  return parsePointsTable(raw);
}

export async function getMatchCommentary(matchId: number): Promise<CommentaryItem[]> {
  if (!isSportsApiConfigured()) return [];
  const { key, ttl, staleTtl } = SPORTS_CACHE.matchCommentary(matchId);
  const raw = await readSportsPayload(key, ttl, staleTtl, () =>
    cricbuzzFetch<unknown>(`/mcenter/v1/${matchId}/comm`)
  );
  if (!raw) return [];
  return parseCommentary(raw);
}

export async function getMatchScorecard(matchId: number): Promise<MatchScorecard | null> {
  if (!isSportsApiConfigured()) return null;
  const { key, ttl, staleTtl } = SPORTS_CACHE.matchScorecard(matchId);
  const raw = await readSportsPayload(key, ttl, staleTtl, () =>
    cricbuzzFetch<unknown>(`/mcenter/v1/${matchId}/scard`)
  );
  if (!raw) return null;
  const card = parseScorecard(raw);
  return card.innings.length ? card : null;
}

async function resolvePointsTableContext(upcoming: SportMatch[]) {
  const seriesId = upcoming[0]?.seriesId;
  if (!seriesId) return { rows: [] as PointsTableRow[], seriesName: undefined };

  try {
    const rows = await getPointsTable(seriesId);
    return {
      rows,
      seriesName: upcoming[0]?.seriesName,
    };
  } catch {
    return { rows: [] as PointsTableRow[], seriesName: undefined };
  }
}

export async function getSportsHubData(): Promise<SportsHubData> {
  const [
    liveResult,
    upcomingResult,
    recentResult,
    newsResult,
    seriesResult,
    scheduleResult,
    rankingsTestResult,
    rankingsOdiResult,
    rankingsT20Result,
    trendingResult,
  ] = await Promise.allSettled([
    getCricketMatchList("live"),
    getCricketMatchList("upcoming"),
    getCricketMatchList("recent"),
    getCricketHeadlines(30),
    getInternationalSeries(),
    getInternationalSchedule(),
    getBatsmanRankings("test"),
    getBatsmanRankings("odi"),
    getBatsmanRankings("t20"),
    getTrendingPlayers(),
  ]);

  const upcoming =
    upcomingResult.status === "fulfilled" ? upcomingResult.value : [];

  const pointsContext = await resolvePointsTableContext(
    upcoming[0]?.seriesId ? upcoming : await getUpcomingMatches().catch(() => [])
  );

  return {
    live: liveResult.status === "fulfilled" ? liveResult.value : [],
    upcoming,
    recent: recentResult.status === "fulfilled" ? recentResult.value : [],
    news: newsResult.status === "fulfilled" ? newsResult.value : [],
    series: seriesResult.status === "fulfilled" ? seriesResult.value : [],
    schedule: scheduleResult.status === "fulfilled" ? scheduleResult.value : [],
    rankings:
      rankingsOdiResult.status === "fulfilled" ? rankingsOdiResult.value : [],
    rankingsByFormat: {
      test:
        rankingsTestResult.status === "fulfilled"
          ? rankingsTestResult.value
          : [],
      odi:
        rankingsOdiResult.status === "fulfilled" ? rankingsOdiResult.value : [],
      t20:
        rankingsT20Result.status === "fulfilled"
          ? rankingsT20Result.value
          : [],
    },
    trendingPlayers:
      trendingResult.status === "fulfilled" ? trendingResult.value : [],
    pointsTable: pointsContext.rows,
    pointsTableSeriesName: pointsContext.seriesName,
    configured: isSportsApiConfigured() || Boolean((await getLiveScoreSnapshot()) ?? await getEspnScoreboard()),
  };
}

export const getSportsHubDataCached = cache(getSportsHubData);

export async function getSportsTeaserData(): Promise<SportsTeaserData> {
  const [liveResult, upcomingResult, newsResult] = await Promise.allSettled([
    getCricketMatchList("live"),
    getCricketMatchList("upcoming"),
    getCricketHeadlines(4),
  ]);

  return {
    live: liveResult.status === "fulfilled" ? liveResult.value.slice(0, 2) : [],
    upcoming:
      upcomingResult.status === "fulfilled"
        ? upcomingResult.value.slice(0, 2)
        : [],
    news: newsResult.status === "fulfilled" ? newsResult.value.slice(0, 3) : [],
    configured: isSportsApiConfigured() || Boolean((await getLiveScoreSnapshot()) ?? await getEspnScoreboard()),
  };
}

export async function getInternationalTeams(): Promise<TeamSummary[]> {
  const directory = await getEspnDirectory();
  if (directory?.teams.length) {
    const { FALLBACK_INTERNATIONAL_TEAMS } = await import("./fallbacks");
    const byId = new Map(directory.teams.map(({ team }) => [team.id, team]));
    return FALLBACK_INTERNATIONAL_TEAMS.map((team) => byId.get(team.id) ?? team);
  }
  if (isSportsApiConfigured()) {
    const { key, ttl, staleTtl } = SPORTS_CACHE.teams;
    const raw = await readSportsPayload(key, ttl, staleTtl, () =>
      cricbuzzFetch<unknown>("/teams/v1/international")
    );
    if (raw) {
      const parsed = parseTeamsList(raw);
      if (parsed.length) return parsed;
    }
  }
  const { FALLBACK_INTERNATIONAL_TEAMS } = await import("./fallbacks");
  return FALLBACK_INTERNATIONAL_TEAMS;
}

export async function getTeamById(teamId: number): Promise<TeamSummary | null> {
  const teams = await getInternationalTeams();
  return teams.find((t) => t.id === teamId) ?? null;
}

async function getEspnTeam(teamId: number) {
  return (await getEspnDirectory())?.teams.find(({ team }) => team.id === teamId);
}

export async function getTeamPlayers(teamId: number): Promise<TeamPlayer[]> {
  const espnTeam = await getEspnTeam(teamId);
  if (espnTeam?.players.length) return espnTeam.players;
  if (!isSportsApiConfigured()) return [];
  const { key, ttl, staleTtl } = SPORTS_CACHE.teamPlayers(teamId);
  const raw = await readSportsPayload(key, ttl, staleTtl, () =>
    cricbuzzFetch<unknown>(`/teams/v1/${teamId}/players`)
  );
  if (!raw) return [];
  return parseTeamPlayers(raw);
}

function groupEspnTeamMatches(matches: SportMatch[]): MatchGroup[] {
  const dates = new Map<string, SportMatch[]>();
  const formatter = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeZone: "Asia/Kolkata",
  });
  for (const match of matches) {
    const dateLabel = formatter.format(new Date(match.startDate));
    const day = dates.get(dateLabel) ?? [];
    day.push(publicSportsMatch(match));
    dates.set(dateLabel, day);
  }
  return [...dates].map(([dateLabel, matches]) => ({ dateLabel, matches }));
}

export async function getTeamSchedule(teamId: number): Promise<MatchGroup[]> {
  const espnTeam = await getEspnTeam(teamId);
  if (espnTeam) {
    return groupEspnTeamMatches(espnTeam.matches
      .filter((match) => match.state === "Upcoming" && Date.parse(match.startDate) >= Date.now())
      .sort((a, b) => Date.parse(a.startDate) - Date.parse(b.startDate)));
  }
  if (!isSportsApiConfigured()) return [];
  const { key, ttl, staleTtl } = SPORTS_CACHE.teamSchedule(teamId);
  const raw = await readSportsPayload(key, ttl, staleTtl, () =>
    cricbuzzFetch<unknown>(`/teams/v1/${teamId}/schedule`)
  );
  if (!raw) return [];
  return parseGroupedMatches(raw, "teamMatchesData");
}

export async function getTeamResults(teamId: number): Promise<MatchGroup[]> {
  const espnTeam = await getEspnTeam(teamId);
  if (espnTeam) {
    return groupEspnTeamMatches(espnTeam.matches
      .filter((match) => match.state === "Complete")
      .sort((a, b) => Date.parse(b.startDate) - Date.parse(a.startDate)));
  }
  if (!isSportsApiConfigured()) return [];
  const { key, ttl, staleTtl } = SPORTS_CACHE.teamResults(teamId);
  const raw = await readSportsPayload(key, ttl, staleTtl, () =>
    cricbuzzFetch<unknown>(`/teams/v1/${teamId}/results`)
  );
  if (!raw) return [];
  return parseGroupedMatches(raw, "teamMatchesData");
}

export async function searchPlayers(query: string, teamId?: number): Promise<PlayerSearchResult[]> {
  const q = query.trim().toLowerCase();
  if (q.length < 2 && teamId === undefined) return [];

  const { FALLBACK_PLAYERS, FALLBACK_INTERNATIONAL_TEAMS } = await import("./fallbacks");
  const directory = await getEspnDirectory();
  const matchesQuery = (player: PlayerSearchResult) =>
    q.length < 2 ||
    player.name.toLowerCase().includes(q) ||
    player.teamName?.toLowerCase().includes(q);
  const selectedTeam = FALLBACK_INTERNATIONAL_TEAMS.find((team) => team.id === teamId);
  const fallback = FALLBACK_PLAYERS.filter((player) =>
    (teamId === undefined || player.teamName === selectedTeam?.name) && matchesQuery(player)
  );
  if (directory?.teams.length || teamId !== undefined) {
    const squadPlayers = (directory?.teams ?? [])
      .filter(({ team }) => teamId === undefined || teamId === team.id)
      .flatMap(({ players, team }) => players
        .filter((player) => matchesQuery(espnPlayerResult(player)) ||
          team.shortName.toLowerCase() === q || player.fullName?.toLowerCase().includes(q))
        .map(espnPlayerResult));
    const players = teamId === undefined ? [
      ...squadPlayers,
      ...(directory?.formerSquadPlayers ?? [])
        .filter((player) => matchesQuery(espnPlayerResult(player)) || player.fullName?.toLowerCase().includes(q))
        .map(espnPlayerResult),
    ] : squadPlayers;
    const names = new Set(players.map((player) => player.name.toLowerCase()));
    const unique = [...new Map(players.map((player) => [player.id, player])).values()];
    const ranked = [...unique, ...fallback.filter((player) => !names.has(player.name.toLowerCase()))]
      .sort((a, b) => Number(b.name.toLowerCase() === q) - Number(a.name.toLowerCase() === q) ||
        Number(b.name.toLowerCase().startsWith(q)) - Number(a.name.toLowerCase().startsWith(q)));
    if (ranked.length || teamId !== undefined) return ranked.slice(0, teamId === undefined ? 30 : 60);
  }

  if (isSportsApiConfigured()) {
    const { key, ttl, staleTtl } = SPORTS_CACHE.playerIndex;
    const index = await readSportsPayload<PlayerSearchResult[]>(
      key,
      ttl,
      staleTtl,
      async () => []
    );
    if (index?.length) {
      const matched = index
        .filter((p) => p.name.toLowerCase().includes(q) || p.teamName?.toLowerCase().includes(q))
        .slice(0, 20);
      if (matched.length) return matched;
    }

    const { key: searchKey, ttl: searchTtl, staleTtl: searchStale } =
      SPORTS_CACHE.playerSearch(q);
    const raw = await readSportsPayload(searchKey, searchTtl, searchStale, () =>
      cricbuzzFetch<unknown>(
        `/stats/v1/player/search?plrN=${encodeURIComponent(q)}`
      )
    );
    if (raw) {
      const parsed = parsePlayerSearch(raw);
      if (parsed.length) return parsed;
    }
  }

  return fallback.slice(0, 20);
}

export const getPlayerDiscovery = cache(async (): Promise<{
  players: PlayerSearchResult[];
  basis: "visits" | "squads";
}> => {
  const week = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const paths = isDatabaseConfigured() ? await safeDbQuery([], () =>
    prisma.$queryRaw<{ playerId: number }[]>`
      SELECT split_part(path, '/', -1)::integer AS "playerId"
      FROM "SitePageView"
      WHERE module = 'sports' AND "visitedAt" >= ${week}
        AND path ~ '^/(hi/|en/)?sports/player/-?[0-9]{1,9}$'
      GROUP BY split_part(path, '/', -1)
      ORDER BY count(DISTINCT "visitorKey") DESC, max("visitedAt") DESC
      LIMIT 20
    `, "sports player discovery").catch(() => []) : [];
  const directory = await getEspnDirectory();
  const { FALLBACK_PLAYERS } = await import("./fallbacks");
  const directoryPlayers = directory ? espnDirectoryPlayers(directory).map(espnPlayerResult) : [];
  const portraits = new Map(directoryPlayers.map((player) => [player.name.toLowerCase(), player.imageUrl]));
  const index = new Map(
    [...FALLBACK_PLAYERS, ...directoryPlayers].map((player) => [player.id, {
      ...player,
      imageUrl: publicSportsImage(getVerifiedPlayerCareer(player.id)?.profile.imageUrl ?? player.imageUrl ??
        portraits.get(player.name.toLowerCase())),
    }])
  );
  const selected = new Map<string, PlayerSearchResult>();
  for (const { playerId } of paths) {
    const player = index.get(playerId);
    if (player && !selected.has(player.name.toLowerCase())) selected.set(player.name.toLowerCase(), player);
  }
  if (selected.size) return { players: [...selected.values()].slice(0, 8), basis: "visits" };

  const squads = (directory?.teams ?? []).map(({ matches, players }) => ({
    latest: Math.max(0, ...matches.filter(({ state }) => state === "Complete")
      .map(({ startDate }) => Date.parse(startDate)).filter(Number.isFinite)),
    players: players.slice(0, 2),
  })).sort((a, b) => b.latest - a.latest);
  for (const row of squads) {
    for (const { id } of row.players) {
      const player = index.get(id);
      if (player && !selected.has(player.name.toLowerCase())) selected.set(player.name.toLowerCase(), player);
    }
  }
  return { players: [...selected.values()].slice(0, 8), basis: "squads" };
});

export async function getPlayerProfile(
  playerId: number
): Promise<PlayerProfile | null> {
  const verified = getVerifiedPlayerCareer(playerId);
  if (verified) return { ...verified.profile, id: playerId };
  if (playerId < 0) {
    const directory = await getEspnDirectory();
    const player = directory && espnDirectoryPlayers(directory).find(({ id }) => id === playerId);
    if (!player) return null;
    const portrait = getVerifiedPlayerPortrait(playerId);
    return {
      ...player,
      sourceUrl: undefined,
      imageUrl: publicSportsImage(portrait?.imageUrl ?? player.imageUrl),
      photoCredit: portrait?.photoCredit,
    };
  }
  if (isSportsApiConfigured()) {
    const { key, ttl, staleTtl } = SPORTS_CACHE.playerProfile(playerId);
    const raw = await readSportsPayload(key, ttl, staleTtl, () =>
      cricbuzzFetch<unknown>(`/stats/v1/player/${playerId}`)
    );
    if (raw) return parsePlayerProfile(raw);
  }
  const { FALLBACK_PLAYERS, FALLBACK_INTERNATIONAL_TEAMS } = await import("./fallbacks");
  const legacy = FALLBACK_PLAYERS.find(({ id }) => id === playerId);
  if (!legacy) return null;
  const directory = await getEspnDirectory();
  const espn = directory && espnDirectoryPlayers(directory)
    .find((player) => player.name.toLowerCase() === legacy.name.toLowerCase() && player.intlTeam === legacy.teamName);
  return {
    ...espn,
    id: playerId,
    name: legacy.name,
    dob: legacy.dob,
    intlTeam: legacy.teamName,
    teamId: FALLBACK_INTERNATIONAL_TEAMS.find(({ name }) => name === legacy.teamName)?.id,
  };
}

export async function getPlayerBattingStats(
  playerId: number
): Promise<PlayerStatsTable | null> {
  const verified = getVerifiedPlayerCareer(playerId);
  if (verified) return verified.batting;
  if (playerId < 0 || !isSportsApiConfigured()) return null;
  const { key, ttl, staleTtl } = SPORTS_CACHE.playerBatting(playerId);
  const raw = await readSportsPayload(key, ttl, staleTtl, () =>
    cricbuzzFetch<unknown>(`/stats/v1/player/${playerId}/batting`)
  );
  if (!raw) return null;
  const stats = parsePlayerStats(raw);
  return stats.headers.length ? stats : null;
}

export async function getPlayerBowlingStats(
  playerId: number
): Promise<PlayerStatsTable | null> {
  const verified = getVerifiedPlayerCareer(playerId);
  if (verified) return verified.bowling;
  if (playerId < 0 || !isSportsApiConfigured()) return null;
  const { key, ttl, staleTtl } = SPORTS_CACHE.playerBowling(playerId);
  const raw = await readSportsPayload(key, ttl, staleTtl, () =>
    cricbuzzFetch<unknown>(`/stats/v1/player/${playerId}/bowling`)
  );
  if (!raw) return null;
  const stats = parsePlayerStats(raw);
  return stats.headers.length ? stats : null;
}

export async function getSeriesDetailData(
  seriesId: number
): Promise<SeriesDetailData | null> {
  if (!isSportsApiConfigured()) return null;

  const { key, ttl, staleTtl } = SPORTS_CACHE.seriesDetail(seriesId);
  const detailRaw = await readSportsPayload(key, ttl, staleTtl, () =>
    cricbuzzFetch<unknown>(`/series/v1/${seriesId}`)
  );

  let seriesName: string;
  let matchGroups: MatchGroup[];

  if (detailRaw) {
    const meta = parseSeriesDetailMeta(detailRaw);
    seriesName = meta.name;
    matchGroups = parseGroupedMatches(detailRaw, "matchDetails");
  } else {
    const seriesList = await getInternationalSeries();
    const listed = seriesList.find((s) => s.id === seriesId);
    if (!listed) return null;
    seriesName = listed.name;
    matchGroups = await buildSeriesMatchGroupsFromSchedule(seriesId);
  }

  const squadsCfg = SPORTS_CACHE.seriesSquads(seriesId);
  const newsCfg = SPORTS_CACHE.seriesNews(seriesId);

  const [squadsResult, pointsResult, newsResult] = await Promise.allSettled([
    readSportsPayload(squadsCfg.key, squadsCfg.ttl, squadsCfg.staleTtl, () =>
      cricbuzzFetch<unknown>(`/series/v1/${seriesId}/squads`)
    ),
    getPointsTable(seriesId),
    readSportsPayload(newsCfg.key, newsCfg.ttl, newsCfg.staleTtl, () =>
      cricbuzzFetch<unknown>(`/news/v1/series/${seriesId}`)
    ),
  ]);

  const squadsRaw =
    squadsResult.status === "fulfilled" ? squadsResult.value : null;
  const squads = squadsRaw ? parseSeriesSquads(squadsRaw) : [];
  if (squadsRaw && (squadsRaw as { seriesName?: string }).seriesName) {
    seriesName = (squadsRaw as { seriesName?: string }).seriesName ?? seriesName;
  }

  const newsRaw = newsResult.status === "fulfilled" ? newsResult.value : null;
  const news = newsRaw ? parseNewsIndex(newsRaw).slice(0, 8) : [];

  return {
    id: seriesId,
    name: seriesName,
    matchGroups,
    squads,
    pointsTable:
      pointsResult.status === "fulfilled" ? pointsResult.value : [],
    news,
  };
}

export async function getSquadPlayers(seriesId: number, squadId: number) {
  if (!isSportsApiConfigured()) return [];
  const { key, ttl, staleTtl } = SPORTS_CACHE.seriesSquadPlayers(
    seriesId,
    squadId
  );
  const raw = await readSportsPayload(key, ttl, staleTtl, () =>
    cricbuzzFetch<unknown>(`/series/v1/${seriesId}/squads/${squadId}`)
  );
  if (!raw) return [];
  return parseTeamPlayers(raw);
}

export async function getPlayerNews(
  playerId: number,
  limit = 6
): Promise<CricketNewsItem[]> {
  if (playerId < 0 || !isSportsApiConfigured()) return [];
  const { key, ttl, staleTtl } = SPORTS_CACHE.playerNews(playerId);
  const raw = await readSportsPayload(key, ttl, staleTtl, () =>
    cricbuzzFetch<unknown>(`/news/v1/player/${playerId}`)
  );
  if (!raw) return [];
  return parseNewsIndex(raw).slice(0, limit);
}

export function sportsApiErrorMessage(err: unknown): string {
  if (err instanceof SportsApiError) {
    if (err.status === 429) return "Rate limit reached. Showing cached data.";
    if (err.status === 503) {
      return "Sports data is syncing. Please try again shortly.";
    }
    return err.message;
  }
  return "Unable to load sports data.";
}
