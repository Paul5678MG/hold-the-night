import { expect, test } from "vitest";
import {
  cap,
  enemies,
  hz,
  sprintOptions,
  walkLimit,
} from "../../src/config/rules";
import { Game } from "../../src/simulation/game";

test.each(sprintOptions)("a full queue resumes in order at %i s", (seconds) => {
  const game = new Game(false, false, seconds);
  game.hp = 1e7;
  for (let i = 0; i < (game.limit * 4) / 5; i++) game.step();
  expect(game.active).toHaveLength(cap);
  const first = game.pending[0];
  expect(first.tick).toBeLessThan(game.tick);
  game.active.shift();
  game.step();
  expect(game.active).toHaveLength(cap);
  expect(game.active.at(-1)).toMatchObject({
    wave: first.wave,
    wall: first.wall,
    kind: first.kind,
  });
  expect(game.pending[0]).not.toBe(first);
});

test.each([300, 301])("combo boundary after %i ticks", (ticks) => {
  const g = new Game();
  g.pending = [];
  g.spawn(0);
  g.shoot([{ id: 1, head: true }]);
  for (let i = 0; i < ticks; i++) g.step();
  g.spawn(1);
  g.shoot([{ id: 2, head: true }]);
  expect(g.score).toBe(ticks === 5 * hz ? 260 : 250);
});

test("a spread shot with multiple hits contributes one hit to Aim", () => {
  const g = new Game();
  g.pending = [];
  g.weapon = 2;
  g.spawn(0);
  g.spawn(1);
  g.shoot([
    { id: 1, head: false },
    { id: 2, head: false },
  ]);
  for (let i = 0; i < hz; i++) g.step();
  g.shoot([]);
  expect([g.hits, g.shots, g.accuracy]).toEqual([1, 2, 50]);
});

test.each([1, 2])(
  "a pursuing variant resets attack delay if the player retreats (kind %i)",
  (kind) => {
    const g = new Game(false, true);
    g.pending = [];
    g.spawn(0, kind);
    const foe = g.active[0];
    foe.inside = true;
    foe.z = 1;
    foe.x = 0;
    foe.wait = enemies[kind].attack - 1;
    g.playerZ = -walkLimit;
    g.playerX = walkLimit;
    g.step();
    expect([foe.wait, g.hp]).toEqual([0, 100]);
    expect(foe.x).toBeGreaterThan(0);
    expect(foe.z).toBeLessThan(1);
    for (let i = 0; i < enemies[kind].attack - 1; i++) g.step();
    expect(g.hp).toBe(100);
  },
);
