import assert from "node:assert/strict";
import { test } from "node:test";
import { getCinemasForMovie } from "./cinemas.js";
import { getShowtimes } from "./showtimes.js";

test("upcoming movies list cinemas with a compatible hall", async () => {
  const cinemas = await getCinemasForMovie("avengers-doomsday");

  assert.ok(cinemas.length > 0);
  assert.ok(cinemas.every((cinema) =>
    cinema.halls.some((hall) => ["standard-2d", "imax"].includes(hall.type))
  ));
});

test("upcoming movies have no showtimes before release and slots on release day", async () => {
  const options = {
    cinemaId: "sm-aura-premier",
    movieId: "avengers-doomsday",
  };
  const beforeRelease = await getShowtimes({ ...options, date: "2026-12-17" });
  const onRelease = await getShowtimes({ ...options, date: "2026-12-18" });

  assert.deepEqual(beforeRelease, []);
  assert.ok(onRelease.length > 0);
});
