import { strict as assert } from "node:assert";
import { test } from "node:test";
import { getHomeLiveMatches, isIplMatch } from "../../lib/sports/home-matches";
import type { SportMatch } from "../../lib/sports/types";

function fixture(id: number, team1: string, team2: string, seriesName = "International tour"): SportMatch {
  return {
    id, seriesId: 1, seriesName, matchDesc: "", format: "T20", matchType: "International",
    state: "In Progress", status: "", stateTitle: "", startDate: "2026-06-01T12:00:00Z",
    team1: { id: 1, name: team1, shortName: team1.slice(0, 3) },
    team2: { id: 2, name: team2, shortName: team2.slice(0, 3) },
    team1Scores: [], team2Scores: [], isLive: true,
  };
}

test("home live matches include women's teams, associate sides, World Cup fixtures and every IPL match", () => {
  const matches = [
    fixture(1, "Nepal", "Scotland"),
    fixture(2, "Australia Women", "New Zealand Women"),
    fixture(3, "Mumbai Indians", "Chennai Super Kings", "Indian Premier League"),
    fixture(4, "Gujarat Titans", "Delhi Capitals", "TATA IPL 2027"),
    fixture(5, "India", "Pakistan"),
    fixture(6, "Team A", "Team B", "ICC Men's Cricket World Cup"),
    fixture(7, "Baroda", "Mumbai", "Ranji Trophy"),
    fixture(8, "India A", "Australia A"),
    fixture(9, "Bengaluru Strikers", "Delhi Superheros", "Indian Street Premier League"),
    fixture(10, "UAE", "USA"),
  ];
  assert.deepEqual(getHomeLiveMatches(matches).map(({ id }) => id), [5, 1, 2, 3, 4, 6, 10]);
});

test("home live matches collapse legacy and canonical links to the same fixture", () => {
  const match = fixture(-1, "England", "South Africa");
  const first = { ...match, href: "/sports/match/espn/200/1", status: "First feed" };
  const duplicate = { ...match, href: "/sports/match/fixture/200/1", status: "Second feed" };
  assert.deepEqual(getHomeLiveMatches([first, duplicate, match]), [first]);
});

test("IPL matching excludes other premier leagues", () => {
  assert.ok(isIplMatch({ seriesName: "TATA Indian Premier League, 2027" }));
  assert.ok(isIplMatch({ seriesName: "IPL" }));
  for (const seriesName of ["Indian Street Premier League", "Women's Premier League", "Caribbean Premier League"]) {
    assert.equal(isIplMatch({ seriesName }), false);
  }
});
