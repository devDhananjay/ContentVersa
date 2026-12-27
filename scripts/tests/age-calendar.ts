import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateAge } from "../../lib/tools/age";

test("counts end-of-month ages from the last actual monthly anniversary", () => {
  assert.deepEqual(calculateAge("2023-01-31", "2023-03-01"), {
    years: 0, months: 1, days: 1, totalDays: 29, nextBirthdayInDays: 336,
  });
  assert.deepEqual(calculateAge("2024-01-31", "2024-02-29"), {
    years: 0, months: 1, days: 0, totalDays: 29, nextBirthdayInDays: 337,
  });
});

test("counts calendar days across daylight saving changes", () => {
  assert.equal(calculateAge("2024-03-10", "2024-03-11")?.totalDays, 1);
  assert.equal(calculateAge("2024-11-02", "2024-11-04")?.totalDays, 2);
});

test("uses March 1 in non-leap years and returns to February 29 in leap years", () => {
  assert.equal(calculateAge("2000-02-29", "2023-02-28")?.years, 22);
  assert.deepEqual(calculateAge("2000-02-29", "2023-03-01"), {
    years: 23, months: 0, days: 0, totalDays: 8401, nextBirthdayInDays: 365,
  });
  assert.equal(calculateAge("2000-02-29", "2024-02-29")?.years, 24);
  assert.equal(calculateAge("2023-02-29", "2023-03-01"), null);
  assert.equal(calculateAge("2024-02-29", "2024-02-28"), null);
});
