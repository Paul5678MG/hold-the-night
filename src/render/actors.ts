import { cap, cabinSize, aimWall, hz } from "../config/rules";
import type { Game, Target } from "../simulation/game";
import type { cabin } from "./cabin";
import { walker } from "./walker";
export function actors(view: ReturnType<typeof cabin>) {
  const { box, scene, camera, walls } = view;
  const pool = Array.from({ length: 4 }, () => walker(view));
  function growPool() {
    const model = walker(view);
    pool.push(model);
    return model;
  }
  const byId = new Map<number, ReturnType<typeof walker>>();
  const crate = box(null, -1.65, 1.38, 4, 0.62, 0.62, 0.62, "!#ffa43c");
  crate.metadata = { id: -1, head: false };
  crate.isPickable = true;
  crate.setEnabled(false);
  for (const s of [-1, 1])
    box(crate, s * 0.16, 0, 0, 0.062, 0.65, 0.65, "#422c23");
  const ghost = box(null, 0, 0, 0, 3.29, 0.162, 0.105, "!#ffe2a3");
  ghost.material!.alpha = 0.5;
  ghost.setEnabled(false);
  const openings = walls.map((p, w) => {
    const glass = box(p, 0, 2.275, 6.79, 2.8, 1.75, 0.012, "!#87d9fc");
    glass.material!.alpha = 0.065;
    for (const s of [-1, 1]) {
      for (const x of [0.95, 1.12])
        box(
          glass,
          s * x,
          0.54,
          -0.035,
          0.037,
          0.57,
          0.012,
          "!#a0defe",
        ).rotation.z = -0.49;
    }
    const shards = Array.from({ length: 14 }, (_, i) => {
      const part = box(
        p,
        0,
        0,
        0,
        0.037 + (i % 3) * 0.022,
        0.135,
        0.024,
        "!#b9ebff",
      );
      part.setEnabled(false);
      return part;
    });
    const panels = view.boards[w].map((b) => ({
      b,
      y: b.position.y,
      angle: b.rotation.z,
      broken: -100,
    }));
    let last = 3,
      shatter = -100;
    return (n: number, tick: number, reset: boolean) => {
      if (reset) {
        last = n;
        shatter = -100;
        for (const a of panels) a.broken = -100;
      }
      if (n === 3) shatter = -100;
      if (n < last) {
        for (let i = n; i < last; i++) panels[i].broken = tick;
        if (!n) shatter = tick;
      }
      last = n;
      glass.setEnabled(n === 3 || (n > 0 && shatter < 0));
      panels.forEach(({ b, y, angle, broken }, i) => {
        const t = i < n ? 0 : (tick - broken) / 32;
        b.setEnabled(t < 1);
        if (t >= 1) return;
        b.position.y = y - 2.95 * t * t;
        b.position.z = 6.45 - t * 1.2;
        b.rotation.z = angle + (i % 2 ? -1 : 1) * t * 1.25;
        b.rotation.x = t * 5;
      });
      const t = (tick - shatter) / 36;
      shards.forEach((part, i) => {
        part.setEnabled(t < 1);
        if (t >= 1) return;
        part.position.set(
          ((i % 7) - 3) * (0.37 + 0.23 * t),
          1.65 + (i % 3) * 0.46 + 0.65 * t - 3 * t * t,
          6.63 - t * (1 + (i % 4) * 0.47),
        );
        part.rotation.set(t * 8, i, t * 5 + i);
      });
    };
  });
  let session: Game | undefined,
    lastTick = -1,
    lastCount = -1;
  function sync(g: Game) {
    const reset = g !== session;
    if (!reset && g.tick === lastTick && g.active.length === lastCount) return;
    lastTick = g.tick;
    lastCount = g.active.length;
    if (reset) {
      session = g;
      byId.clear();
      for (const a of pool) a.reset();
    }
    const next = view.boards[g.fix]?.[g.boards[g.fix]];
    ghost.setEnabled(!!next);
    if (next) {
      ghost.parent = walls[g.fix];
      const f = g.progress / hz;
      ghost.position.set(
        (1 - f) * 0.29,
        cabinSize.boardHeights[g.boards[g.fix]] - (1 - f) * 0.6,
        6.45 - (1 - f) * 0.55,
      );
      ghost.rotation.z =
        cabinSize.boardAngles[g.boards[g.fix]] + (1 - f) * 0.22;
    }
    crate.setEnabled(g.crate >= 0);
    if (g.crate >= 0) {
      crate.parent = walls[g.crate];
      crate.position.y = 1.38 + 0.09 * Math.sin(g.tick * 0.06);
      crate.rotation.y = g.tick * 0.02;
    }
    openings.forEach((update, i) => update(g.boards[i], g.tick, reset));
    for (const [id, a] of byId) {
      if (!g.active.some((e) => e.id === id)) {
        a.fall(g.tick);
        if (!a.id) byId.delete(id);
      }
    }
    for (const e of g.active) {
      let a = byId.get(e.id);
      if (!a) {
        a =
          pool.find((m) => !m.id) ??
          (pool.length < cap
            ? growPool()
            : pool.find((m) => !g.active.some((f) => f.id === m.id))!);
        byId.delete(a.id);
        byId.set(e.id, a);
      }
      a.pose(e, g.tick, g.boards[e.wall]);
    }
  }
  function pellet(x: number, y: number): Target[] {
    const ray = camera.getForwardRay(35);
    ray.direction.x += x * Math.cos(camera.rotation.y);
    ray.direction.z -= x * Math.sin(camera.rotation.y);
    ray.direction.y += y;
    ray.direction.normalize();
    const pick = scene.pickWithRay(ray);
    if (!pick?.pickedMesh || !pick.pickedPoint) return [];
    const p = pick.pickedPoint,
      d = ray.direction;
    return Math.max(Math.abs(p.x), Math.abs(p.z)) < cabinSize.radius ||
      aimWall(camera.position.x, camera.position.z, d.x, d.y, d.z) >= 0
      ? [pick.pickedMesh.metadata]
      : [];
  }
  function pick(spread = false) {
    return spread
      ? [
          [0, 0],
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
          [0.7, 0.7],
        ].flatMap(([x, y]) => pellet(x * 0.026, y * 0.026))
      : pellet(0, 0);
  }
  return { sync, pick };
}
