import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { CreateDisc } from "@babylonjs/core/Meshes/Builders/discBuilder";
import { cabinSize, enemies } from "../config/rules";
import type { Enemy } from "../simulation/game";
import type { cabin } from "./cabin";
export function walker({
  box,
  scene,
  walls,
  material,
}: ReturnType<typeof cabin>) {
  function joint(
    parent: TransformNode | null,
    x: number,
    y: number,
    z: number,
  ) {
    const node = new TransformNode("joint", scene);
    node.parent = parent;
    node.position.set(x, y, z);
    return node;
  }
  const root = joint(null, 0, 0, 0),
    chest = joint(root, 0, 0.79, 0);
  const body = box(chest, 0, 0.32, 0, 0.65, 0.73, 0.39, "#43696c");
  const head = box(chest, 0, 0.88, -0.09, 0.46, 0.47, 0.43, "#94bc9a");
  const jaw = box(head, 0, -0.19, -0.08, 0.37, 0.13, 0.36, "#6a9379");
  box(head, 0, -0.125, -0.228, 0.29, 0.088, 0.024, "#241e28");
  box(head, 0, 0.202, 0, 0.48, 0.128, 0.45, "#192635");
  box(head, -0.15, 0.126, -0.22, 0.125, 0.16, 0.043, "#192635");
  box(head, 0, -0.05, -0.23, 0.075, 0.084, 0.062, "#618976");
  box(chest, 0, 0.05, 0, 0.68, 0.115, 0.425, "#28242a");
  box(chest, 0, 0.29, -0.208, 0.105, 0.42, 0.032, "#26343a");
  box(chest, 0, 0.5, -0.21, 0.55, 0.12, 0.044, "#483334").rotation.z = 0.2;
  const limbs = [-1, 1].map((s) => {
    box(
      head,
      s * 0.111,
      0.034,
      -0.213,
      0.186,
      0.12,
      0.04,
      "#172226",
    ).rotation.z = s * 0.17;
    box(
      head,
      s * 0.111,
      0.02,
      -0.237,
      0.109,
      0.055,
      0.02,
      "!#ff6b29",
    ).rotation.z = s * 0.17;
    box(jaw, s * 0.072, 0.075, -0.18, 0.055, 0.049, 0.023, "#e2d6b9");
    const arm = joint(chest, s * 0.39, 0.57, 0);
    const sleeve = box(arm, 0, -0.16, 0, 0.2, 0.39, 0.24, "#43696c");
    const elbow = joint(arm, 0, -0.35, 0);
    box(elbow, 0, -0.16, 0, 0.144, 0.34, 0.166, "#80a98a");
    box(elbow, 0, -0.37, -0.015, 0.166, 0.145, 0.19, "#719b7d");
    const hip = joint(root, s * 0.163, 0.795, 0);
    box(hip, 0, -0.18, 0, 0.25, 0.4, 0.31, "#323946");
    const knee = joint(hip, 0, -0.36, 0);
    box(knee, 0, -0.174, 0, 0.204, 0.37, 0.239, "#253042");
    box(knee, 0, -0.36, -0.06, 0.23, 0.144, 0.38, "#211e25");
    const pad = box(chest, s * 0.4, 0.6, 0, 0.28, 0.27, 0.42, "#573e59");
    return { s, arm, elbow, hip, knee, sleeve, pad };
  });
  const shadow = CreateDisc(
    "contact",
    { radius: 0.57, tessellation: 12, sideOrientation: 2 },
    scene,
  );
  shadow.parent = root;
  shadow.rotation.x = Math.PI / 2;
  shadow.position.y = 0.012;
  shadow.isPickable = false;
  shadow.material = material("#0a0910");
  shadow.material.alpha = 0.54;
  root.setEnabled(false);
  let current = 0,
    dying = 0,
    fallY = 0,
    grip = 0,
    lastPose = 0;
  function pose(e: Enemy, tick: number, boards: number) {
    if (current !== e.id) {
      current = e.id;
      grip = 0;
      lastPose = tick;
      dying = 0;
      root.setEnabled(true);
      root.parent = walls[e.wall];
      const cloth = material(["#427477", "#bf5638", "#796095"][e.kind]);
      body.material = cloth;
      for (const l of limbs) {
        l.sleeve.material = cloth;
        l.pad.setEnabled(e.kind === 2);
      }
      for (const m of [body, head]) {
        m.isPickable = true;
        m.metadata = { id: e.id, head: m === head };
      }
    }
    const scale = [1, 0.93, 1.16][e.kind];
    const stride = tick * 0.112 * enemies[e.kind].speed + e.id;
    const phase = e.climb / cabinSize.climbTicks;
    const lift = Math.min(1, phase / 0.31, (1 - phase) / 0.24);
    const vault = Math.sin((Math.PI * lift) / 2);
    const cycle =
      e.wait / (e.inside ? enemies[e.kind].attack : enemies[e.kind].board);
    const swing = Math.max(0, Math.min(1, (cycle - 0.63) * 3.8));
    // Reach up for higher boards, then push over the sill with tucked legs.
    const reach =
      !e.inside && !e.climb && boards > 0
        ? Math.max(0, (cycle - 0.52) / 0.48)
        : 0;
    const push = Math.sin(Math.min(1, reach * 1.1) * Math.PI * 0.5);
    const targetGrip =
      e.z === cabinSize.contact && !e.climb
        ? Math.max(0, 1.92 + (2 - boards + push) * 0.47 - scale * 1.65)
        : 0;
    const change = Math.max(0, tick - lastPose) * 0.048;
    if (!e.climb)
      grip += Math.max(-change, Math.min(change, targetGrip - grip));
    lastPose = tick;
    const rise = phase < 0.31 ? grip * (1 - vault) : 0;
    const step = e.wait || e.climb ? 0 : Math.sin(stride);
    const x = e.x * (1 - 0.72 * vault);
    root.rotation.y = e.heading;
    root.position.set(
      x,
      cabinSize.sill * vault + rise + 0.026 * Math.abs(step),
      e.z,
    );
    root.scaling.set(e.kind === 1 ? 0.82 : scale, scale, scale);
    shadow.setEnabled(!e.climb && e.inside);
    chest.rotation.x = -0.09 - 0.87 * vault - 0.18 * swing;
    chest.rotation.z = 0.049 * Math.sin(stride * 0.5);
    head.rotation.z = 0.1 * Math.cos(stride * 0.48);
    head.rotation.x = 0.12 + 0.63 * vault;
    jaw.position.y = -0.192 - 0.034 * Math.abs(Math.sin(stride * 0.4));
    for (const { arm, elbow, hip, knee, s } of limbs) {
      arm.rotation.x =
        1.08 +
        0.24 * step * s +
        (e.wait ? 0.86 + 0.82 * Math.sin(swing * Math.PI) : 0) +
        0.36 * vault;
      arm.rotation.z = s * (0.09 + 0.2 * vault);
      elbow.rotation.x = 0.25 + 0.28 * Math.sin(stride + s);
      hip.rotation.x = -0.58 * step * s + vault * (1.14 + s * 0.32);
      knee.rotation.x = -0.54 * Math.max(0, -step * s) - vault * 1.38;
    }
  }
  function fall(tick: number) {
    if (!current) return;
    if (!dying) {
      dying = tick;
      fallY = root.position.y;
      body.isPickable = head.isPickable = false;
    }
    const t = Math.min(1, (tick - dying) / 25);
    chest.rotation.z = t * t * 1.39;
    root.position.y = fallY - (fallY + 0.63) * t * t;
    for (const { hip, s } of limbs) hip.rotation.x = s * t * 1.25;
    if (t >= 1) reset();
  }
  function reset() {
    root.setEnabled(false);
    current = dying = 0;
    chest.rotation.z = 0;
  }
  return {
    pose,
    fall,
    reset,
    get id() {
      return current;
    },
  };
}
