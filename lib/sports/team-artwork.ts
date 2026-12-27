import type { SportTeam } from "./types";

const COUNTRY_FLAGS: Readonly<Record<string, string>> = {
  afghanistan: "af",
  australia: "au",
  bangladesh: "bd",
  england: "gb-eng",
  india: "in",
  ireland: "ie",
  "new zealand": "nz",
  pakistan: "pk",
  "south africa": "za",
  "sri lanka": "lk",
  zimbabwe: "zw",
};

const CLUB_CRESTS: Readonly<Record<string, string>> = {
  "bengaluru strikers": "bengaluru-strikers.png",
  "delhi superheros": "delhi-superheros.webp",
};

export function cricketTeamArtwork(team: Pick<SportTeam, "name">) {
  const name = team.name.trim().toLowerCase();
  const flag = COUNTRY_FLAGS[name.replace(/ women$/, "")];
  if (flag) return { src: `/images/cricket-flags/${flag}.webp`, kind: "flag" as const };
  const crest = CLUB_CRESTS[name];
  if (crest) return { src: `/images/cricket-crests/${crest}`, kind: "crest" as const };
  return undefined;
}
