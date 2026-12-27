import type { PlayerSearchResult, TeamSummary } from "./types";

/**
 * Reliable fallback international teams (with standard Cricbuzz team IDs)
 * when the external sports API is unconfigured or rate-limited.
 */
export const FALLBACK_INTERNATIONAL_TEAMS: TeamSummary[] = [
  { id: 2, name: "India", shortName: "IND" },
  { id: 4, name: "Australia", shortName: "AUS" },
  { id: 9, name: "England", shortName: "ENG" },
  { id: 11, name: "South Africa", shortName: "SA" },
  { id: 13, name: "New Zealand", shortName: "NZ" },
  { id: 3, name: "Pakistan", shortName: "PAK" },
  { id: 5, name: "Sri Lanka", shortName: "SL" },
  { id: 6, name: "Bangladesh", shortName: "BAN" },
  { id: 10, name: "West Indies", shortName: "WI" },
  { id: 96, name: "Afghanistan", shortName: "AFG" },
  { id: 27, name: "Ireland", shortName: "IRE" },
  { id: 12, name: "Zimbabwe", shortName: "ZIM" },
];

/**
 * Reliable fallback international players (with standard Cricbuzz player IDs)
 * for Find Player default view and offline/quota-limited search.
 */
export const FALLBACK_PLAYERS: PlayerSearchResult[] = [
  { id: 1413, name: "Virat Kohli", teamName: "India", dob: "1988-11-05" },
  { id: 576, name: "Rohit Sharma", teamName: "India", dob: "1987-04-30" },
  { id: 9311, name: "Jasprit Bumrah", teamName: "India", dob: "1993-12-06" },
  { id: 11808, name: "Shubman Gill", teamName: "India", dob: "1999-09-08" },
  { id: 7915, name: "Suryakumar Yadav", teamName: "India", dob: "1990-09-14" },
  { id: 10744, name: "Rishabh Pant", teamName: "India", dob: "1997-10-04" },
  { id: 9647, name: "Hardik Pandya", teamName: "India", dob: "1993-10-11" },
  { id: 587, name: "Ravindra Jadeja", teamName: "India", dob: "1988-12-06" },
  { id: 13940, name: "Yashasvi Jaiswal", teamName: "India", dob: "2001-12-28" },
  { id: 8733, name: "KL Rahul", teamName: "India", dob: "1992-04-18" },
  { id: 8095, name: "Pat Cummins", teamName: "Australia", dob: "1993-05-08" },
  { id: 2250, name: "Steven Smith", teamName: "Australia", dob: "1989-06-02" },
  { id: 8497, name: "Travis Head", teamName: "Australia", dob: "1993-12-29" },
  { id: 7710, name: "Mitchell Starc", teamName: "Australia", dob: "1990-01-30" },
  { id: 8019, name: "Joe Root", teamName: "England", dob: "1990-12-30" },
  { id: 6557, name: "Ben Stokes", teamName: "England", dob: "1991-06-04" },
  { id: 2258, name: "Jos Buttler", teamName: "England", dob: "1990-09-08" },
  { id: 6326, name: "Kane Williamson", teamName: "New Zealand", dob: "1990-08-08" },
  { id: 10693, name: "Rachin Ravindra", teamName: "New Zealand", dob: "1999-11-18" },
  { id: 9585, name: "Kagiso Rabada", teamName: "South Africa", dob: "1995-05-25" },
  { id: 8359, name: "Babar Azam", teamName: "Pakistan", dob: "1994-10-15" },
  { id: 12160, name: "Shaheen Afridi", teamName: "Pakistan", dob: "2000-04-06" },
  { id: 10738, name: "Rashid Khan", teamName: "Afghanistan", dob: "1998-09-20" },
  { id: 11195, name: "Nicholas Pooran", teamName: "West Indies", dob: "1995-10-02" },
];
