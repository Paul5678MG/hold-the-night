import { test, expect } from "vitest";
import { Game } from "../../src/simulation/game";
import { aimWall, hz, walkSpeed, walkLimit } from "../../src/config/rules";
import { record, ranked } from "../../src/persistence/records";
test("camera-relative movement, fixed Sprint and equal diagonal speed", () => {
  const moving = new Game(false, true),
    fixed = new Game();
  for (let i = 0; i < hz; i++) {
    moving.step(-1, 1, 1);
    fixed.step(-1, 1, 1);
  }
  expect(moving.distance).toBeCloseTo(walkSpeed);
  expect(fixed.distance).toBe(0);
  for (let i = 0; i < hz; i++) moving.step(-1, 0, 1, Math.PI / 2);
  expect(moving.playerX).toBe(walkLimit);
  expect(moving.playerZ).toBeCloseTo(walkSpeed / Math.SQRT2);
});
test("a displaced aim checks the nearest wall and its sill", () => {
  expect(aimWall(3, 2, 0, 0, 1)).toBe(-1);
  expect(aimWall(3, 2, -3, 0, 5)).toBe(0);
  expect(aimWall(3, 2, 4, 0, -2)).toBe(1);
  expect(aimWall(3, 2, -3, -0.5, 5)).toBe(-1);
});
test("interior enemies track the player on each rotated wall and only hurt in range", () => {
  for (let w = 0; w < 4; w++) {
    const g = new Game(false, true);
    g.pending = [];
    g.spawn(w);
    const e = g.active[0];
    e.inside = true;
    e.z = 4;
    g.playerX = 2;
    g.playerZ = 1;
    for (let i = 0; i < 450; i++) g.step();
    expect(g.hp).toBeLessThan(100);
    const a = (w * Math.PI) / 2;
    expect(
      Math.hypot(
        e.x * Math.cos(a) + e.z * Math.sin(a) - 2,
        e.z * Math.cos(a) - e.x * Math.sin(a) - 1,
      ),
    ).toBeLessThan(1.37);
  }
});
test("free move allows initial building and has its own standings", () => {
  const g = new Game(false, true);
  for (let i = 0; i < hz; i++) g.step(0);
  expect(g.boards).toEqual([3, 2, 2, 2]);
  const rows = [record(g, crypto.randomUUID(), "TST")];
  expect(ranked(rows, false)).toHaveLength(0);
  expect(ranked(rows, false, true)).toHaveLength(1);
});
