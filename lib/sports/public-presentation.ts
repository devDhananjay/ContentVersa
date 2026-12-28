import type { SportMatch, SportTeam } from "./types";
import { cricketTeamArtwork } from "./team-artwork";

export function cricketMatchHref(match: Pick<SportMatch, "id" | "href">) {
  const fixture = match.href?.match(
    /^(?:\/sports\/match\/(?:espn|fixture)\/|https:\/\/www\.espn\.in\/cricket\/series\/)(\d+)\/(?:game\/|scorecard\/)?(\d+)(?:\/[^?#]*)?$/
  );
  if (fixture) return `/sports/match/fixture/${fixture[1]}/${fixture[2]}`;
  return match.id > 0 ? `/sports/match/${match.id}` : "/sports";
}

export function cricketMatchFormat(match: Pick<SportMatch, "seriesName" | "matchDesc" | "format">) {
  if (/indian street premier league/i.test(match.seriesName)) return "T10";
  return /\bT20I\b/i.test(match.matchDesc) ? "T20I" : match.format;
}

export function publicSportsTeam<T extends SportTeam>(team: T): T {
  return { ...team, logoUrl: cricketTeamArtwork(team)?.src };
}

export function publicSportsMatch(match: SportMatch): SportMatch {
  return {
    ...match,
    format: cricketMatchFormat(match),
    href: cricketMatchHref(match),
    team1: publicSportsTeam(match.team1),
    team2: publicSportsTeam(match.team2),
  };
}

export function publicSportsImage(url?: string) {
  if (!url) return undefined;
  const portrait = url.match(/^https:\/\/a\.espncdn\.com\/i\/headshots\/cricket\/players\/full\/(\d+)\.png$/);
  if (portrait) return `/api/sports/media/portrait/${portrait[1]}`;
  const photo = url.match(/^https:\/\/(?:(?:www|static)\.)?cricbuzz\.com\/a\/img\/v1\/(\d{2,4}x\d{2,4})\/i1\/c(\d+)\/i\.jpg$/);
  if (photo) return `/api/sports/media/photo/${photo[2]}?size=${photo[1]}`;
  if (/^https?:\/\/[^/]*(?:espn|cricinfo|cricbuzz|cricketcb)[^/]*\//i.test(url)) return undefined;
  return url;
}

export function publicSportsCredit(source?: string) {
  return source && !/espn|cricinfo|cricbuzz/i.test(source) ? source : undefined;
}
