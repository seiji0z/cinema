import { test } from "node:test";
import assert from "node:assert/strict";
import { hashString, createRng } from "./seeded.js";

test("hashString is deterministic and returns uint32", () => {
  const hash1 = hashString("hello-world")();
  const hash2 = hashString("hello-world")();
  const hash3 = hashString("other-seed")();

  assert.equal(typeof hash1, "number");
  assert.equal(hash1, hash2);
  assert.notEqual(hash1, hash3);
  assert.ok(hash1 >= 0 && hash1 <= 4294967295);
});

test("createRng produces deterministic sequences in [0, 1)", () => {
  const rngA = createRng("showtime_123");
  const rngB = createRng("showtime_123");
  const rngC = createRng("showtime_456");

  const seqA = [rngA(), rngA(), rngA(), rngA()];
  const seqB = [rngB(), rngB(), rngB(), rngB()];
  const seqC = [rngC(), rngC(), rngC(), rngC()];

  assert.deepEqual(seqA, seqB);
  assert.notDeepEqual(seqA, seqC);

  seqA.forEach((val) => {
    assert.ok(val >= 0 && val < 1);
  });
});
