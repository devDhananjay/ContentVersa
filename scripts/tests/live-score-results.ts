import { strict as assert } from "node:assert";
import { test } from "node:test";
import { reconcileCricketResults, RESULT_WINDOW_MS } from "../../lib/sports/live-score-results";
import { liveScoreFrame, type LiveScoreSnapshot } from "../../lib/sports/live-score-types";
import type { SportMatch } from "../../lib/sports/types";

const now = Date.now();

function match(id: number, state = "Complete", start = now - 3_600_000): SportMatch {
  const team = { id: 1, name: "India", shortName: "IND" };
  return {
    id: -id, href: `/sports/match/fixture/200/${id}`,
    seriesId: 0, seriesName: "International tour", matchDesc: "", format: "T20", matchType: "International",
    state, status: "", stateTitle: "", startDate: new Date(start).toISOString(),
    team1: team, team2: { id: 2, name: "Australia", shortName: "AUS" },
    team1Scores: [], team2Scores: [], isLive: state === "In Progress",
  };
}

test("results recover from DB scorecards after completed matches leave the scoreboard", () => {
  const final = { ...match(1), displayScores: { team1: "175/5", team2: "150" }, status: "India won by 25 runs" };
  const stale = match(1, "In Progress");
  const upcoming = match(2, "Upcoming", now + 3_600_000);
  const snapshot: LiveScoreSnapshot = {
    updatedAt: now,
    lists: { live: [stale], upcoming: [upcoming], recent: [] },
    details: { [final.href!]: { match: final, innings: [], observedAt: now, finalSummary: true } },
  };

  const lists = reconcileCricketResults(snapshot);
  assert.deepEqual(lists, { live: [], upcoming: [upcoming], recent: [final] });
  const frame = liveScoreFrame({ ...snapshot, lists }, final.href);
  assert.deepEqual(frame.lists.recent[0], frame.detail?.match);
});

test("results are deduplicated, sorted and kept within the retention window", () => {
  const older = match(1, "Complete", now - 86_400_000);
  const newest = match(2);
  const expired = match(3, "Complete", now - RESULT_WINDOW_MS - 1);
  const lists = reconcileCricketResults({
    updatedAt: now,
    lists: { live: [], upcoming: [], recent: [older, expired, { ...newest, href: "/sports/match/espn/200/2" }] },
    details: {
      [newest.href!]: { match: newest, innings: [], observedAt: now },
      [expired.href!]: { match: expired, innings: [], observedAt: now - RESULT_WINDOW_MS - 1 },
    },
  });
  assert.deepEqual(lists.recent, [newest, older]);
});
