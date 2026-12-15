import { expect, test } from "vitest";
import { duration, hz } from "../../src/config/rules";
test("five blocks plus preparation", () =>
  expect(duration).toBe((5 + 5 * 22 + 4 * 5) * hz));

import { Game } from "../../src/simulation/game";
import { schedule, cap } from "../../src/config/rules";
test("fixed distribution, survivors carry over, cap queues", () => {
  const all = [1, 2, 3, 4, 5].flatMap((w) => schedule(w));
  expect([0, 1, 2].map((k) => all.filter((s) => s.kind === k).length)).toEqual([
    45, 25, 10,
  ]);
  expect(schedule(5)).toEqual(schedule(5));
  const g = new Game();
  g.hp = 1e7;
  while (g.tick < duration / 5) g.step();
  expect([g.wave, g.active.length, g.score]).toEqual([2, 8, 0]);
  while (g.tick < duration) g.step();
  expect([g.active.length, g.pending.length, g.score]).toEqual([
    cap,
    80 - cap,
    500,
  ]);
  g.step();
  expect(g.tick).toBe(duration);
});
test("clean sprint and unique rewards", () => {
  const g = new Game();
  for (let i = 0; i < duration; i++) {
    g.step();
    g.active = [];
  }
  expect([g.status, g.cleared, g.score]).toEqual(["won", 5, 1500]);
});
test("combo example and timeout", () => {
  const g = new Game();
  g.spawn(0);
  g.spawn(0);
  for (const id of [1, 2, 2]) {
    g.shoot([{ id, head: id === 1 }]);
    for (let i = 0; i < 20; i++) g.step();
  }
  expect(g.score).toBe(235);
  for (let i = 0; i < 301; i++) g.step();
  expect(g.combo).toBe(0);
});
test("crate, pellet credit and missing metrics", () => {
  const g = new Game();
  expect([g.awareness, g.reaction]).toEqual(["N/A", "N/A"]);
  g.crate = 0;
  g.reward = 2;
  g.shoot([{ id: -1, head: false }]);
  g.spawn(1);
  for (let i = 0; i < 18; i++) g.step();
  g.shoot(Array(6).fill({ id: 1, head: true }));
  expect([g.shots, g.hits, g.kills, g.score]).toEqual([1, 1, 1, 125]);
});
test("death freezes input", () => {
  const g = new Game();
  for (let i = 0; i < duration; i++) g.step();
  expect(g.status).toBe("lost");
  g.shoot([]);
  expect(g.shots).toBe(0);
});
