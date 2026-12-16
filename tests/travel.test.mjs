import assert from "node:assert/strict";
import { test } from "node:test";
import { coords, legs, travelText } from "../src/lib/travel.ts";

test("reads coordinates from each link form", () => {
  const at = [9.9312, 76.2673];
  for (const link of [
    "https://www.google.com/maps/place/X/@10.5,77.5,17z/data=!3m1!4b1!3d9.9312!4d76.2673",
    "https://maps.google.com/?q=9.9312,76.2673",
    "https://maps.google.com/?q=loc:9.9312,+76.2673",
    "https://www.google.com/maps/search/?api=1&query=9.9312%2C76.2673",
    "https://www.google.com/maps/search/9.9312,+76.2673?entry=tts",
    "https://www.google.com/maps/@9.9312,76.2673,15z",
  ]) assert.deepEqual(coords(link), at, link);
});

test("gives nothing for links without coordinates", () => {
  for (const link of ["https://maps.app.goo.gl/abc123", "https://maps.google.com/?q=Town+Hall", "https://maps.google.com/?q=99,200", "not a link"])
    assert.equal(coords(link), null, link);
});

test("pairs each place with the previous one", () => {
  const e = (id, mapUrl) => ({ id, title: id, mapUrl });
  assert.deepEqual(legs([e("a", "https://x/1"), e("b", ""), e("c", "https://x/2"), e("d", "https://x/2")]), [
    { id: "c", from: "https://x/1", to: "https://x/2", fromTitle: "a" },
  ]);
});

test("formats a leg", () => {
  assert.equal(travelText({ km: 12.3, min: 25 }), "12.3 km · 25 min");
  assert.equal(travelText({ km: null }), "Distance unavailable");
});
