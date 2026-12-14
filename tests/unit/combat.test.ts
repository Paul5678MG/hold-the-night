import { expect, test } from "vitest";
import { cabinSize, opening } from "../../src/config/rules";
import { Game } from "../../src/simulation/game";
test("one kill, no double credit, automatic reload", () => {
  const g = new Game();
  g.spawn(0);
  for (let i = 0; i < 8; i++) {
    g.shoot([{ id: 1, head: true }]);
    for (let j = 0; j < 20; j++) g.step();
  }
  expect([g.kills, g.hits, g.ammo]).toEqual([1, 1, 0]);
  g.shoot([]);
  expect(g.shots).toBe(8);
  for (let j = 0; j < 52; j++) g.step();
  expect(g.ammo).toBe(8);
});
test("cancel partial repair and cap at three", () => {
  const g = new Game();
  g.boards[1] = 2;
  for (let i = 0; i < 59; i++) g.step(1);
  g.step();
  g.step(1);
  expect(g.boards[1]).toBe(2);
  for (let i = 0; i < 130; i++) g.step(1);
  expect(g.repairs).toBe(1);
});
test("queue, break and entry survive repairs", () => {
  const g = new Game();
  g.spawn(0);
  g.spawn(0);
  g.boards[0] = 1;
  for (const e of g.active) {
    e.z = cabinSize.contact;
    e.wait = 89;
  }
  g.step();
  expect(g.active[0].climb).toBe(1);
  expect(g.active[0].inside).toBe(false);
  expect(g.active[1].inside).toBe(false);
  for (let i = 1; i < cabinSize.climbTicks; i++) {
    g.step(0);
    expect(g.active[1].climb).toBe(0);
  }
  expect(g.active[0].inside).toBe(true);
  expect(g.active[0].z).toBeCloseTo(cabinSize.landing);
  expect(g.boards[0]).toBe(1);
  for (let i = 0; i < 300; i++) g.step(0);
  expect(g.hp).toBeLessThan(100);
  expect(g.boards[0]).toBeGreaterThan(0);
});

test("repair resolves before simultaneous attack and records a new incident", () => {
  const g = new Game();
  g.spawn(0);
  const e = g.active[0];
  e.z = cabinSize.contact;
  e.wait = 30;
  g.boards[0] = 1;
  g.incidents = 1;
  g.alerts[0] = 0;
  for (let i = 0; i < 60; i++) g.step(0);
  expect([g.boards[0], e.inside, g.reaction, g.awareness]).toEqual([
    1,
    false,
    "1.00s",
    "50%",
  ]);
});
test("abandonment freezes time and prevents scoring", () => {
  const g = new Game();
  g.status = "abandoned";
  g.step();
  g.shoot([]);
  expect([g.tick, g.shots]).toEqual([0, 0]);
});
test("endless waits until all enemies die then rests five seconds", () => {
  const g = new Game(true);
  g.pending = [];
  g.spawn(0);
  g.step();
  expect(g.nextWave).toBe(0);
  g.active = [];
  g.step();
  for (let i = 0; i < 299; i++) g.step();
  expect(g.wave).toBe(1);
  g.step();
  expect(g.wave).toBe(2);
});

test("elevated window ray bounds on all walls", () => {
  expect(opening(0, 0, 7)).toBe(true);
  expect(opening(-7, 1, 0)).toBe(true);
  expect(opening(0, -0.4, -7)).toBe(false);
  expect(opening(7, 0, 1.5)).toBe(false);
  expect(opening(7, 1.6, 0)).toBe(false);
});
