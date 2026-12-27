import { cache } from "react";
import { getSportsHubDataCached } from "./data";
import { getEspnDirectory } from "./espn-directory";
import { cricketMatchHref, publicSportsMatch } from "./public-presentation";
import { scheduleMatchToSportMatch } from "./transformers";
import type { SportMatch } from "./types";

const dayFormatter = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});
const recentWindow = 30 * 24 * 60 * 60 * 1000;

export function cricketCalendarDay(date: string) {
  return dayFormatter.format(new Date(date));
}

function slug(name: string) {
  return name.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
}

function seriesKey(name: string) {
  // The team schedule often omits the season suffix that the score feed includes.
  return slug(name.replace(/\s+20\d{2}(?:[/–-](?:20)?\d{2})?\s*$/, ""));
}

type Series = {
  key: string;
  name: string;
  live: SportMatch[];
  upcoming: SportMatch[];
  recent: SportMatch[];
};

export const getSportsCalendar = cache(async () => {
  const [hub, directory] = await Promise.all([getSportsHubDataCached(), getEspnDirectory()]);
  const candidates = [
    ...hub.live,
    ...hub.recent,
    ...hub.upcoming,
    ...(directory?.teams.flatMap(({ matches }) => matches) ?? []),
    ...hub.schedule.flatMap(({ matches }) => matches.map(scheduleMatchToSportMatch)),
  ];
  const now = Date.now();
  const byId = new Map<string, SportMatch>();
  const identities = new Map<string, string>();
  for (const candidate of candidates) {
    const start = Date.parse(candidate.startDate);
    const href = cricketMatchHref(candidate);
    if (!Number.isFinite(start) || start < now - recentWindow || href === "/sports") continue;
    // Team schedule snapshots may include the same match as the live feed.
    const teams = [candidate.team1.name, candidate.team2.name].map(slug).sort();
    const identity = JSON.stringify([seriesKey(candidate.seriesName), start, teams]);
    const canonicalHref = identities.get(identity) ?? href;
    const existing = byId.get(canonicalHref);
    if (existing) {
      if (!existing.venue && candidate.venue) byId.set(canonicalHref, { ...existing, venue: candidate.venue });
      continue;
    }
    identities.set(identity, href);
    byId.set(href, publicSportsMatch(candidate));
  }
  const chronological = [...byId.values()].sort((a, b) => Date.parse(a.startDate) - Date.parse(b.startDate));
  const live = chronological.filter((match) => match.isLive);
  const upcoming = chronological.filter((match) => !match.isLive && match.state !== "Complete" && Date.parse(match.startDate) >= now);
  const recent = chronological.filter((match) => match.state === "Complete").reverse();

  const seriesByKey = new Map<string, Series>();
  const phases = { live, upcoming, recent };
  for (const phase of ["live", "upcoming", "recent"] as const) {
    for (const match of phases[phase]) {
      const key = seriesKey(match.seriesName);
      if (!key) continue;
      const entry = seriesByKey.get(key) ?? { key, name: match.seriesName, live: [], upcoming: [], recent: [] };
      entry[phase].push(match);
      seriesByKey.set(key, entry);
    }
  }

  return { live, upcoming, recent, series: [...seriesByKey.values()] };
});
