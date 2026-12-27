import { cache } from "react";
import { getSportsDbCache } from "./db-cache";
import { isSportsDbCacheEnabled } from "./cache-reader";
import { getVerifiedPlayerPortrait } from "./player-career";
import { publicSportsImage } from "./public-presentation";
import type { PlayerProfile, PlayerSearchResult, SportMatch, TeamPlayer, TeamSummary } from "./types";

export const ESPN_DIRECTORY_KEY = "sports:espn:cricket-directory";

// Keep existing team URLs. Player URLs use negative ESPN IDs, outside Cricbuzz's IDs.
export const ESPN_TEAM_IDS: Record<number, number> = {
  2: 6, 4: 2, 9: 1, 11: 3, 13: 5, 3: 7, 5: 8, 6: 25, 10: 4, 96: 40, 27: 29, 12: 9,
};

export type EspnDirectoryPlayer = PlayerProfile & TeamPlayer & {
  teamId: number;
  intlTeam: string;
};

export type EspnDirectoryTeam = {
  team: TeamSummary;
  players: EspnDirectoryPlayer[];
  matches: SportMatch[];
};

export type EspnDirectory = {
  teams: EspnDirectoryTeam[];
  formerSquadPlayers?: EspnDirectoryPlayer[];
};

export function espnDirectoryPlayers(directory: EspnDirectory) {
  return [...directory.teams.flatMap(({ players }) => players), ...(directory.formerSquadPlayers ?? [])];
}

export const getEspnDirectory = cache(async () =>
  isSportsDbCacheEnabled() ? getSportsDbCache<EspnDirectory>(ESPN_DIRECTORY_KEY) : null
);

export function espnPlayerResult(player: EspnDirectoryPlayer): PlayerSearchResult {
  return {
    id: player.id,
    name: player.name,
    teamName: player.intlTeam,
    teamId: player.teamId,
    role: player.role,
    imageUrl: publicSportsImage(getVerifiedPlayerPortrait(player.id)?.imageUrl ?? player.imageUrl),
  };
}
