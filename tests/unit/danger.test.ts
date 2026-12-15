import { expect, test } from "vitest";
import { danger } from "../../src/render/danger";
import { Game } from "../../src/simulation/game";
import { cabinSize } from "../../src/config/rules";
test("ignore distant walkers and prioritize the closest interior threat over a climber", () => {
  const g = new Game();
  g.spawn(0);
  g.spawn(1);
  g.spawn(2);
  g.spawn(3);
  expect(danger(g, 0)).toBeUndefined();
  const [a, b, c, d] = g.active;
  a.z = cabinSize.contact;
  expect(danger(g, 0)?.label).toBe("AT WINDOW");
  b.climb = 12;
  expect(danger(g, 0)?.wall).toBe(1);
  c.inside = d.inside = true;
  c.z = 3;
  d.z = 2;
  expect(danger(g, 0)?.wall).toBe(3);
});
test("turning and strafing change the bearing", () => {
  const g = new Game(false, true);
  g.spawn(1);
  Object.assign(g.active[0], { inside: true, z: 3, x: 0 });
  expect(danger(g, Math.PI / 2)?.angle).toBeCloseTo(0);
  g.playerZ = 3;
  expect(danger(g, Math.PI / 2)?.angle).toBeCloseTo(Math.PI / 4);
});
