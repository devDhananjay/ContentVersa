import { cricketMatchHref } from "./public-presentation";
import type { SportMatch, SportTeam } from "./types";

// National sides from the men's and women's ICC T20 World Cup fields.
// World Cup fixtures also qualify by tournament, including future participants.
const worldCupTeams = new Set([
  "afghanistan", "australia", "bangladesh", "canada", "england", "india", "ireland",
  "italy", "namibia", "nepal", "netherlands", "new zealand", "oman", "pakistan",
  "scotland", "south africa", "sri lanka", "united arab emirates", "united states",
  "west indies", "zimbabwe",
]);

function nationalTeamName({ name }: SportTeam) {
  const country = name.trim().toLowerCase().replace(/\s+(?:women|men)$/, "");
  if (country === "uae") return "united arab emirates";
  if (/^(?:usa|u\.s\.a\.?|united states of america)$/.test(country)) return "united states";
  return country;
}

export function isIplMatch({ seriesName }: Pick<SportMatch, "seriesName">) {
  const series = seriesName.trim();
  return /\bindian premier league\b/i.test(series) || /^(?:tata\s+)?ipl(?:[\s,–-]+\d{4}(?:\/\d{2,4})?)?$/i.test(series);
}

export function getHomeLiveMatches(matches: SportMatch[]) {
  const eligible = new Map<string, SportMatch>();
  for (const match of matches) {
    const href = cricketMatchHref(match);
    if (href === "/sports" || eligible.has(href)) continue;
    const teams = [match.team1, match.team2].map(nationalTeamName);
    if (isIplMatch(match) || /\bworld cup\b/i.test(match.seriesName) || teams.some((team) => worldCupTeams.has(team))) {
      eligible.set(href, match);
    }
  }
  // Keep India games easy to find when opening the card for the first time.
  const hasIndia = (match: SportMatch) => [match.team1, match.team2].some((team) => nationalTeamName(team) === "india");
  return [...eligible.values()].sort((a, b) => Number(hasIndia(b)) - Number(hasIndia(a)));
}
