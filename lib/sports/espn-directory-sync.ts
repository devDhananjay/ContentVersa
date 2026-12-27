import { getSportsDbCache, isSportsDbReady, setSportsDbCache } from "./db-cache";
import {
  ESPN_DIRECTORY_KEY,
  ESPN_TEAM_IDS,
  espnDirectoryPlayers,
  type EspnDirectory,
  type EspnDirectoryPlayer,
  type EspnDirectoryTeam,
} from "./espn-directory";
import {
  espnCricketSummaryUrl,
  parseEspnMatchDetail,
  type EspnCricketAthlete,
  type EspnSummary,
} from "./espn-match-detail";
import { FALLBACK_INTERNATIONAL_TEAMS } from "./fallbacks";
import type { SportMatch, TeamSummary } from "./types";

type Fixture = { leagueId: number; eventId: number; date: number; format: string; upcoming?: SportMatch };

const SUMMARY_CONCURRENCY = 6;
const TEAMS_BY_ESPN_ID = new Map(FALLBACK_INTERNATIONAL_TEAMS.map((team) => [ESPN_TEAM_IDS[team.id], team]));

async function fetchEspn(url: string) {
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(12_000) });
  if (!response.ok) throw new Error(`ESPN returned HTTP ${response.status} for ${url}`);
  return response;
}

function parseFixtures(html: string, now: number): Fixture[] {
  const cards = html.matchAll(
    /<a class="cscore_link"([^>]*?)href="(\/cricket\/series\/(\d+)\/(?:game|scorecard)\/(\d+)\/([^"]*))"[^>]*>([\s\S]*?)<\/a>/g
  );
  const fixtures = new Map<number, Fixture>();
  for (const [, attributes, path, league, event, slug, card] of cards) {
    const dateValue = card.match(/data-date="([^"]+)"/)?.[1];
    if (!dateValue) continue;
    const date = Date.parse(/(?:Z|[+-]\d{2}:?\d{2})$/.test(dateValue) ? dateValue : `${dateValue}Z`);
    if (!Number.isFinite(date)) continue;
    const leagueId = Number(league);
    const eventId = Number(event);
    const format = slug.match(/-(test|odi|t20i)(?:-|$)/i)?.[1]?.toUpperCase() ?? "";
    const previous = fixtures.get(eventId);
    if (previous?.upcoming) continue;
    const fixture: Fixture = { leagueId, eventId, date, format: format || league };
    if (attributes.includes(":schedule:pre") && date > now) {
      const [team1, team2] = [...card.matchAll(
        /class="cscore_item [^"]+"[\s\S]*?\/i\/teamlogos\/cricket\/500\/(\d+)\.png[\s\S]*?class="cscore_name cscore_name--short">([^<]+)<[\s\S]*?class="cscore_name cscore_name--abbrev">([^<]+)</g
      )].map(([, id, name, shortName]) => ({
        id: Number(id),
        name: TEAMS_BY_ESPN_ID.get(Number(id))?.name ?? name,
        shortName,
        logoUrl: `https://a.espncdn.com/i/teamlogos/cricket/500/${id}.png`,
      }));
      if (team1 && team2) {
        const overview = card.match(/class="cscore_info-overview">([^<]+)</)?.[1] ?? "";
        const [matchDesc, series] = overview.split(", ");
        fixture.upcoming = {
          id: -eventId, seriesId: leagueId, seriesName: series?.split(" at ")[0] ?? "",
          matchDesc, format: format || "Cricket", matchType: "International",
          state: "Upcoming", status: "", stateTitle: "", startDate: new Date(date).toISOString(),
          team1, team2, team1Scores: [], team2Scores: [], isLive: false,
          href: `https://www.espn.in${path}`,
        };
      }
    }
    fixtures.set(eventId, fixture);
  }
  const sorted = [...fixtures.values()].sort((a, b) => a.date - b.date);
  const upcoming = sorted.filter((match) => match.date > now && match.upcoming).slice(0, 3);
  const recent = sorted.filter((match) => match.date <= now).reverse();
  const firstByFormat = recent.filter((match, index) =>
    recent.findIndex((other) => other.format === match.format) === index
  );
  const results = [...new Set([...firstByFormat, ...recent])].slice(0, 4);
  return [...results, ...upcoming];
}

async function getTeamFixtures(team: TeamSummary, now: number) {
  const espnId = ESPN_TEAM_IDS[team.id];
  const response = await fetchEspn(`https://www.espn.in/cricket/team/_/id/${espnId}`);
  const html = await response.text();
  const metadata = html.match(/"team":(\{"teamId":"\d+"[^}]*\})/)?.[1];
  if (!metadata) throw new Error("ESPN team metadata missing");
  const source: { teamId: string; teamName: string; logo: string } = JSON.parse(metadata);
  if (Number(source.teamId) !== espnId || !source.teamName) throw new Error("ESPN team ID mismatch");
  const fixtures = parseFixtures(html, now);
  if (!fixtures.length) throw new Error("ESPN team fixtures missing");
  return {
    espnId,
    fixtures,
    team: {
      ...team,
      name: source.teamName,
      logoUrl: source.logo?.startsWith("https://a.espncdn.com/i/teamlogos/cricket/") ? source.logo : undefined,
    },
  };
}

function toPlayer(athlete: EspnCricketAthlete, team: TeamSummary): EspnDirectoryPlayer | null {
  const id = Number(athlete.id);
  const name = athlete.displayName?.trim();
  if (!Number.isSafeInteger(id) || id <= 0 || !name) return null;
  const headshot = athlete.headshot?.href;
  return {
    id: -id,
    name,
    fullName: athlete.fullName,
    role: athlete.position?.name,
    teamId: team.id,
    intlTeam: team.name,
    battingStyle: athlete.style?.find((style) => style.type === "batting")?.description,
    bowlingStyle: athlete.style?.find((style) => style.type === "bowling")?.description,
    imageUrl: headshot?.startsWith("https://a.espncdn.com/i/headshots/cricket/") && !headshot.includes("/default-")
      ? headshot : undefined,
    sourceUrl: `https://www.cricinfo.com/ci/content/player/${id}.html`,
  };
}

export async function syncEspnDirectory(now = Date.now()) {
  if (!(await isSportsDbReady())) throw new Error("SportsApiCache is unavailable in the configured database");
  const previous = await getSportsDbCache<EspnDirectory>(ESPN_DIRECTORY_KEY);
  const errors: string[] = [];
  const teamFeeds = (await Promise.all(FALLBACK_INTERNATIONAL_TEAMS.map(async (team) => {
    try {
      return await getTeamFixtures(team, now);
    } catch (error) {
      errors.push(`${team.name}: ${String(error)}`);
      return null;
    }
  }))).filter((feed) => feed !== null);
  const fixtures = [...new Map(teamFeeds.flatMap((feed) =>
    feed.fixtures.filter((fixture) => !fixture.upcoming).map((fixture) => [fixture.eventId, fixture] as const)
  )).values()];
  const summaries = new Map<number, EspnSummary>();
  for (let offset = 0; offset < fixtures.length; offset += SUMMARY_CONCURRENCY) {
    await Promise.all(fixtures.slice(offset, offset + SUMMARY_CONCURRENCY).map(async ({ leagueId, eventId }) => {
      try {
        const url = espnCricketSummaryUrl(leagueId, eventId);
        const response = await fetchEspn(url)
          .catch(() => fetchEspn(`${url}&region=in&lang=en`))
          .catch(() => fetchEspn(url.replace("site.api.espn.com", "site.web.api.espn.com")));
        const summary: EspnSummary = await response.json();
        if (Number(summary.header?.id) !== eventId) throw new Error("ESPN match ID mismatch");
        summaries.set(eventId, summary);
      } catch (error) {
        errors.push(`Match ${eventId}: ${String(error)}`);
      }
    }));
  }

  const teams = new Map(previous?.teams.map((item) => [item.team.id, item]));
  let refreshed = 0;
  for (const { team, espnId, fixtures: teamFixtures } of teamFeeds) {
    const prior = teams.get(team.id);
    const players = new Map<number, EspnDirectoryPlayer>();
    const matches = new Map<number, EspnDirectoryTeam["matches"][number]>();
    for (const { eventId, leagueId, upcoming } of teamFixtures) {
      if (upcoming) {
        if ([upcoming.team1.id, upcoming.team2.id].includes(espnId)) matches.set(upcoming.id, upcoming);
        continue;
      }
      const summary = summaries.get(eventId);
      if (!summary) continue;
      const { match } = parseEspnMatchDetail(summary, leagueId, eventId) ?? {};
      if (!match || ![match.team1.id, match.team2.id].includes(espnId)) continue;
      matches.set(match.id, { ...match, href: `/sports/match/espn/${leagueId}/${eventId}` });
      const roster = summary.rosters?.find((entry) => Number(entry.team.id) === espnId)?.roster ?? [];
      const squad = summary.squads?.find((entry) => Number(entry.team.id) === espnId)?.athletes ?? [];
      for (const athlete of [...roster.map(({ athlete }) => athlete), ...squad]) {
        const player = toPlayer(athlete, team);
        if (!player) continue;
        const existing = players.get(player.id);
        if (!existing) players.set(player.id, player);
        else {
          existing.battingStyle ??= player.battingStyle;
          existing.bowlingStyle ??= player.bowlingStyle;
          existing.imageUrl ??= player.imageUrl;
          existing.role ??= player.role;
        }
      }
    }
    if (matches.size === 0 || players.size === 0) {
      errors.push(`${team.name}: ESPN did not return usable matches and squad data`);
      continue;
    }
    if (matches.size < teamFixtures.length && prior) {
      for (const match of prior.matches) {
        if (teamFixtures.some(({ eventId }) => eventId === -match.id) && !matches.has(match.id)) {
          matches.set(match.id, match);
        }
      }
      for (const player of prior.players) {
        if (!players.has(player.id)) players.set(player.id, player);
      }
    }
    teams.set(team.id, { team, players: [...players.values()], matches: [...matches.values()] });
    refreshed++;
  }

  if (!refreshed) throw new Error(`ESPN refresh produced no usable team data. ${errors.slice(0, 5).join("; ")}`);
  const snapshot: EspnDirectory = {
    teams: FALLBACK_INTERNATIONAL_TEAMS.flatMap(({ id }) => {
      const entry = teams.get(id);
      return entry ? [entry] : [];
    }),
  };
  const activeIds = new Set(snapshot.teams.flatMap((entry) => entry.players.map((player) => player.id)));
  if (previous) {
    const former = espnDirectoryPlayers(previous).filter((player) => !activeIds.has(player.id));
    snapshot.formerSquadPlayers = [...new Map(former.map((player) => [player.id, player])).values()];
  }
  if (!(await setSportsDbCache(ESPN_DIRECTORY_KEY, "espn:cricket-directory", snapshot))) {
    throw new Error("Could not save the ESPN cricket directory to the database");
  }
  return {
    teams: snapshot.teams.length,
    refreshed,
    players: activeIds.size + (snapshot.formerSquadPlayers?.length ?? 0),
    errors,
  };
}
