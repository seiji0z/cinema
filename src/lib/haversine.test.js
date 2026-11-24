import { test } from "node:test";
import assert from "node:assert/strict";
import { distanceKm, sortByNearest } from "./haversine.js";

test("distanceKm accurately computes spherical distance", () => {
  // Manila (14.5995, 120.9842) to Baguio (16.4023, 120.5960) ~205 km
  const manila = { lat: 14.5995, lng: 120.9842 };
  const baguio = { lat: 16.4023, lng: 120.596 };

  const dist = distanceKm(manila, baguio);
  assert.ok(dist > 195 && dist < 215);

  // Same coordinates should be 0
  assert.equal(distanceKm(manila, manila), 0);
});

test("sortByNearest sorts items by distanceKm ascending", () => {
  const userCoords = { lat: 14.5869, lng: 121.0614 }; // Mandaluyong
  const items = [
    { id: "baguio", lat: 16.4023, lng: 120.596 },
    { id: "megamall", lat: 14.5858, lng: 121.0568 },
    { id: "cebu", lat: 10.3157, lng: 123.8854 },
  ];

  const sorted = sortByNearest(items, userCoords);
  assert.equal(sorted[0].id, "megamall");
  assert.equal(sorted[1].id, "baguio");
  assert.equal(sorted[2].id, "cebu");
  assert.ok(sorted[0].distanceKm < sorted[1].distanceKm);
  assert.ok(sorted[1].distanceKm < sorted[2].distanceKm);
});
