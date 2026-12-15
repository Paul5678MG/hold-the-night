import { expect, test } from "vitest";
import { cabinSize, enemies, gear, hz } from "../../src/config/rules";
import { Game } from "../../src/simulation/game";

const prepareBoardAttacker = (g: Game, wall: number) => {
  g.spawn(wall);
  const e = g.active[g.active.length - 1];
  e.z = cabinSize.contact;
  e.wait = enemies[e.kind].board - 1;
  return e;
};

test("empty incident metrics stay unavailable", () => {
  const g = new Game();
  g.pending = [];
  for (let i = 0; i < 3; i++) g.step();
  expect([g.incidents, g.responses, g.reaction, g.awareness]).toEqual([
    0,
    [],
    "N/A",
    "N/A",
  ]);
});

test("two board losses on one wall count as one incident", () => {
  const g = new Game();
  g.pending = [];
  const e = prepareBoardAttacker(g, 0);

  g.step();
  expect([g.boards[0], g.incidents, g.alerts[0]]).toEqual([2, 1, 1]);

  for (let i = 0; i < enemies[e.kind].board; i++) g.step();
  expect([g.boards[0], g.incidents, g.alerts[0]]).toEqual([1, 1, 1]);
});

test("kills on another wall and an approaching foe leave the incident open", () => {
  const g = new Game();
  g.pending = [];
  prepareBoardAttacker(g, 0);
  g.step();

  g.spawn(1);
  const otherWall = g.active[g.active.length - 1];
  otherWall.z = cabinSize.contact;
  g.shoot([{ id: otherWall.id, head: true }]);

  g.spawn(0);
  const approaching = g.active[g.active.length - 1];
  approaching.z = cabinSize.contact + 2;
  const coolTicks = Math.ceil(gear[g.weapon].delay);
  for (let i = 0; i < coolTicks; i++) g.step();
  expect(g.cool).toBe(0);
  expect(approaching.z).toBeGreaterThan(cabinSize.contact);
  g.shoot([{ id: approaching.id, head: true }]);

  expect([g.kills, g.responses, g.alerts[0], g.awareness]).toEqual([
    2,
    [],
    1,
    "0%",
  ]);
});

test("entry misses the incident and a later repair does not count as a response", () => {
  const g = new Game();
  g.pending = [];
  g.boards[0] = 1;
  const e = prepareBoardAttacker(g, 0);

  g.step();
  expect([
    g.incidents,
    g.alerts[0],
    g.responses,
    g.awareness,
    g.reaction,
  ]).toEqual([1, -1, [], "0%", "N/A"]);

  for (let i = 1; i < cabinSize.climbTicks; i++) g.step();
  expect(e.inside).toBe(true);
  for (let i = 0; i < hz; i++) g.step(0);

  expect([
    g.boards[0],
    g.repairs,
    g.responses,
    g.awareness,
    g.reaction,
  ]).toEqual([1, 1, [], "0%", "N/A"]);
});

test("reaction time is measured from the first board loss", () => {
  const g = new Game();
  g.pending = [];
  const e = prepareBoardAttacker(g, 0);

  g.step();
  for (let i = 0; i < enemies[e.kind].board; i++) g.step();
  expect([g.tick, g.boards[0], g.incidents, g.alerts[0]]).toEqual([
    enemies[e.kind].board + 1,
    1,
    1,
    1,
  ]);

  const killTick = 2 * hz;
  const waitTicks = killTick - g.tick;
  expect(waitTicks).toBeGreaterThan(0);
  for (let i = 0; i < waitTicks; i++) g.step();
  expect([g.tick, g.alerts[0], g.active.includes(e)]).toEqual([
    killTick,
    1,
    true,
  ]);
  g.shoot([{ id: e.id, head: true }]);

  expect([g.responses, g.reaction, g.awareness]).toEqual([
    [119],
    "1.98s",
    "100%",
  ]);
});
