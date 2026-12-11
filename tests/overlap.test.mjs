import assert from "node:assert/strict";
import { test } from "node:test";
import { clashGroups, overlaps, pickNow } from "../src/lib/overlap.ts";

const ev = (id, time, endTime = "", priority = "medium") => ({ id, time, endTime, priority });

test("overlap rules", () => {
  assert.ok(overlaps(ev("a", "15:40", "16:45"), ev("b", "15:45", "17:30")));
  assert.ok(!overlaps(ev("a", "09:00", "10:00"), ev("b", "10:00", "11:00")), "back-to-back is fine");
  assert.ok(overlaps(ev("a", "09:00"), ev("b", "09:00")), "same start time clashes");
  assert.ok(overlaps(ev("a", "09:30"), ev("b", "09:00", "10:00")), "a moment inside a programme clashes");
});

test("groups chain overlapping programmes", () => {
  const list = [ev("a", "09:00", "10:00"), ev("b", "09:30", "11:00"), ev("c", "10:30", "12:00"), ev("d", "13:00")];
  assert.deepEqual(clashGroups(list).map((g) => g.map((e) => e.id)), [["a", "b", "c"], ["d"]]);
});

test("priority picks the main NOW, others are also now", () => {
  const list = [ev("nothing", "15:40", "16:45", "low"), ev("sp", "15:45", "17:30", "medium"), ev("walk", "18:00")];
  assert.deepEqual(pickNow(list, "15:47"), { mainId: "sp", alsoNow: ["nothing"] });
  assert.deepEqual(pickNow(list, "15:42"), { mainId: "nothing", alsoNow: [] });
  assert.deepEqual(pickNow(list, "17:40"), { mainId: "walk", alsoNow: [] }, "next upcoming when nothing runs");
  assert.deepEqual(pickNow(list, "19:00"), { mainId: undefined, alsoNow: [] });
});

test("equal priority goes to the earlier start", () => {
  assert.equal(pickNow([ev("a", "09:00", "11:00"), ev("b", "09:30", "10:30")], "10:00").mainId, "a");
});
