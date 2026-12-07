import { test } from "node:test";
import assert from "node:assert/strict";
import regularHall from "../halls/regular.js";
import imaxHall from "../halls/imax.js";
import directorsClubHall from "../halls/directorsClub.js";
import screenxHall from "../halls/screenx.js";
import {
  computeSeatPositions,
  computeAisleCenters,
  computeViewpoint,
} from "./seatMath.js";

test("computeSeatPositions produces 84 symmetric seats across rows A-G", () => {
  const positions = computeSeatPositions(regularHall);
  assert.equal(positions.length, 84);

  const a1 = positions.find((s) => s.id === "A1");
  const a12 = positions.find((s) => s.id === "A12");
  assert.ok(a1 && a12);
  assert.equal(Number((a1.x + a12.x).toFixed(4)), 0);

  const g1 = positions.find((s) => s.id === "G1");
  assert.ok(g1.floorY > a1.floorY);
  assert.ok(g1.z > a1.z);
});

test("computeAisleCenters returns two symmetric aisles", () => {
  const aisles = computeAisleCenters(regularHall);
  assert.equal(aisles.length, 2);
  assert.equal(Number((aisles[0] + aisles[1]).toFixed(4)), 0);
});

test("computeViewpoint centers between multiple selected seats and aims at screen", () => {
  const positions = computeSeatPositions(regularHall);
  const e6 = positions.find((s) => s.id === "E6");
  const e7 = positions.find((s) => s.id === "E7");

  const vp = computeViewpoint(positions, ["E6", "E7"], regularHall);
  assert.equal(vp.isDefaultPreview, false);
  assert.deepEqual(vp.activeSeatIds, ["E6", "E7"]);
  assert.equal(vp.position[0], Number(((e6.x + e7.x) / 2).toFixed(4)));
  assert.equal(
    vp.position[1],
    Number((e6.floorY + regularHall.threeParams.eyeHeight).toFixed(4))
  );
  assert.ok(vp.initialPitch > 0);
});

test("computeViewpoint falls back to default seat when selection is empty", () => {
  const positions = computeSeatPositions(regularHall);
  const vp = computeViewpoint(positions, [], regularHall);
  assert.equal(vp.isDefaultPreview, true);
  assert.deepEqual(vp.activeSeatIds, [regularHall.threeParams.defaultSeatId]);
});

test("imaxHall computes 160 symmetric seats with steeper stadium rake", () => {
  const positions = computeSeatPositions(imaxHall);
  assert.equal(positions.length, 160);

  const a1 = positions.find((s) => s.id === "A1");
  const a16 = positions.find((s) => s.id === "A16");
  assert.ok(a1 && a16);
  assert.equal(Number((a1.x + a16.x).toFixed(4)), 0);

  const vp = computeViewpoint(positions, [], imaxHall);
  assert.deepEqual(vp.activeSeatIds, ["F8"]);
});

test("directorsClubHall computes 32 intimate VIP seats with C4 default", () => {
  const positions = computeSeatPositions(directorsClubHall);
  assert.equal(positions.length, 32);

  const a1 = positions.find((s) => s.id === "A1");
  const a8 = positions.find((s) => s.id === "A8");
  assert.ok(a1 && a8);
  assert.equal(Number((a1.x + a8.x).toFixed(4)), 0);

  const vp = computeViewpoint(positions, [], directorsClubHall);
  assert.deepEqual(vp.activeSeatIds, ["C4"]);
});

test("screenxHall computes 112 symmetric seats with E7 panoramic default", () => {
  const positions = computeSeatPositions(screenxHall);
  assert.equal(positions.length, 112);

  const a1 = positions.find((s) => s.id === "A1");
  const a14 = positions.find((s) => s.id === "A14");
  assert.ok(a1 && a14);
  assert.equal(Number((a1.x + a14.x).toFixed(4)), 0);

  const vp = computeViewpoint(positions, [], screenxHall);
  assert.deepEqual(vp.activeSeatIds, ["E7"]);
  assert.equal(screenxHall.threeParams.screen.panoramic, true);
});
