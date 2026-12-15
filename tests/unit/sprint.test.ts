import { expect, test } from "vitest";
import {
  sprintOptions,
  sprintSeconds,
  hz,
  blockEnd,
  schedule,
} from "../../src/config/rules";
import { Game } from "../../src/simulation/game";
import { record, ranked } from "../../src/persistence/records";
test.each(sprintOptions)(
  "exact clock and five reproducible waves at %i seconds",
  (seconds) => {
    const game = new Game(false, false, seconds);
    const rows = sprintOptions.map((s) =>
      record(new Game(false, false, s), crypto.randomUUID(), "TST"),
    );
    expect(ranked(rows, false, false, seconds)).toHaveLength(1);
    for (let i = 1; i <= 5; i++) {
      const list = schedule(i, undefined, seconds);
      expect(list[0].tick).toBe(blockEnd(i - 1, seconds) + 5 * hz);
      expect(list.at(-1)!.tick).toBeLessThan(blockEnd(i, seconds));
    }
    for (let t = 0; t < seconds * hz; t++) {
      expect(game.status).toBe("live");
      game.step();
      game.active = [];
    }
    expect([game.status, game.score, game.serial]).toEqual(["won", 1500, 80]);
    game.step();
    expect(game.tick).toBe(seconds * hz);
  },
);
test("invalid durations and legacy modes", () => {
  expect(sprintSeconds("1000")).toBe(135);
  expect(new Game(false, true, 120).seconds).toBe(170);
  expect(new Game(true, false, 120).seconds).toBe(170);
});
test("zero shots and actual medians", () => {
  const g = new Game();
  expect(g.accuracy).toBe(0);
  g.incidents = 4;
  g.responses = [120, 60];
  expect(g.reaction).toBe("1.50s");
  expect(g.awareness).toBe("50%");
  g.responses.push(180);
  expect(g.reaction).toBe("2.00s");
});
test("damage resets combo, one wave reward, no repair farming", () => {
  const g = new Game();
  g.spawn(0);
  const e = g.active[0];
  e.inside = true;
  e.z = 1.55;
  e.wait = 89;
  g.combo = 5;
  g.lastKill = 0;
  g.step();
  expect(g.combo).toBe(0);
  g.boards[1] = 0;
  for (let i = 0; i < 60; i++) g.step(1);
  expect(g.score).toBe(0);
});
