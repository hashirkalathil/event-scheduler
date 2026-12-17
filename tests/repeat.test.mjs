import assert from "node:assert/strict";
import { test } from "node:test";
import { nowIn } from "../src/lib/dates.ts";
import { occursOn } from "../src/lib/repeat.ts";

const rule = (repeat, extra) => ({ date: "2027-01-31", repeat, ...extra });

test("one-time", () => {
  assert.ok(occursOn(rule("none"), "2027-01-31"));
  assert.ok(!occursOn(rule("none"), "2027-02-01"));
});
test("daily stops at the end date and respects skipped days", () => {
  const r = rule("daily", { until: "2027-02-03", skip: ["2027-02-02"] });
  assert.deepEqual(["01-30", "01-31", "02-01", "02-02", "02-03", "02-04"].map((d) => occursOn(r, `2027-${d}`)),
    [false, true, true, false, true, false]);
});
test("weekly", () => {
  assert.ok(occursOn(rule("weekly"), "2027-02-07"));
  assert.ok(!occursOn(rule("weekly"), "2027-02-08"));
});
test("monthly on the 31st skips short months", () => {
  assert.ok(!occursOn(rule("monthly"), "2027-02-28"));
  assert.ok(occursOn(rule("monthly"), "2027-03-31"));
});
test("today follows the diary timezone", () => {
  assert.deepEqual(nowIn("Asia/Kolkata", new Date("2027-01-01T20:00:00Z")), { date: "2027-01-02", time: "01:30" });
});
test("multi-day runs from start to end date inclusive", () => {
  const r = { date: "2027-01-30", repeat: "none", endDate: "2027-02-02" };
  assert.deepEqual(["01-29", "01-30", "02-01", "02-02", "02-03"].map((d) => occursOn(r, `2027-${d}`)), [false, true, true, true, false]);
});
