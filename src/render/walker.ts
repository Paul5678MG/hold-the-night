import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { Vector3, Matrix } from "@babylonjs/core/Maths/math.vector";
import type { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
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
  // Keep rig joints and hit volumes independent of the decorative mesh.
  const hair = "#1a2630",
    coat = "#25353e";
  for (let i = 0; i < 5; i++) {
    box(
      head,
      -0.18 + i * 0.09,
      0.27 + (i % 3) * 0.018,
      0.008,
      0.096,
      0.11,
      0.38 - i * 0.018,
      hair,
    ).rotation.z = -0.18;
    box(
      chest,
      -0.24 + i * 0.12,
      0.012 + (i % 3) * 0.023,
      0.019,
      0.113,
      0.125,
      0.41,
      coat,
    ).rotation.z = 0.13 * Math.sin(i);
  }
  for (const s of [-1, 1]) {
    box(head, 0.237 * s, -0.012, 0.01, 0.065, 0.137, 0.091, "#729583");
    box(
      head,
      0.149 * s,
      -0.061,
      -0.212,
      0.122,
      0.057,
      0.045,
      "#567564",
    ).rotation.z = s * 0.24;
    box(chest, s * 0.163, 0.566, -0.229, 0.255, 0.131, 0.069, coat).rotation.z =
      0.48 * s;
    box(chest, s * 0.19, 0.251, -0.219, 0.132, 0.146, 0.056, "#364b51");
    box(chest, s * 0.19, 0.31, -0.257, 0.149, 0.038, 0.031, "#947553");
  }
  box(chest, 0.03, 0.369, -0.268, 0.093, 0.74, 0.046, "#694732").rotation.z =
    -0.67;
  box(chest, -0.014, 0.34, -0.302, 0.124, 0.105, 0.035, "#c09958").rotation.z =
    -0.67;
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
    for (let j = 0; j < 3; j++)
      box(
        elbow,
        (j - 1) * 0.047,
        -0.466,
        -0.025,
        0.04,
        0.12 - j * 0.009,
        0.068,
        "#96b895",
      ).rotation.x = 0.33 + j * 0.09;
    box(elbow, 0, -0.26, 0, 0.17, 0.065, 0.185, "#443235");
    const hip = joint(root, s * 0.163, 0.795, 0);
    box(hip, 0, -0.18, 0, 0.25, 0.4, 0.31, "#323946");
    const knee = joint(hip, 0, -0.36, 0);
    box(knee, 0, -0.174, 0, 0.204, 0.37, 0.239, "#253042");
    box(knee, 0, -0.36, -0.06, 0.23, 0.144, 0.38, "#211e25");
    const pad = box(chest, s * 0.4, 0.6, 0, 0.28, 0.27, 0.42, "#573e59");
    box(knee, 0, -0.065, -0.119, 0.183, 0.151, 0.06, coat);
    box(knee, 0, -0.322, -0.072, 0.238, 0.055, 0.364, "#574639");
    return { s, arm, elbow, hip, knee, sleeve, pad };
  });
  // One vertex-coloured draw per rigid joint. Leave animated and emissive parts separate.
  const dynamic = new Set<Mesh>([
    head,
    body,
    jaw,
    ...limbs.flatMap((l) => [l.sleeve, l.pad]),
  ]);
  for (const parent of [
    head,
    jaw,
    chest,
    ...limbs.flatMap((l) => [l.elbow, l.knee]),
  ]) {
    const data = new VertexData(),
      positions: number[] = [],
      normals: number[] = [],
      colors: number[] = [],
      indices: number[] = [];
    for (const m of parent.getChildMeshes(true)) {
      if (
        !(m instanceof Mesh) ||
        dynamic.has(m) ||
        m.material?.name.startsWith("!")
      )
        continue;
      const rgb = (m.material as StandardMaterial).diffuseColor;
      const rot = Matrix.RotationYawPitchRoll(
        m.rotation.y,
        m.rotation.x,
        m.rotation.z,
      );
      const points = m.getVerticesData("position")!,
        ns = m.getVerticesData("normal")!;
      const start = positions.length / 3;
      for (const i of m.getIndices()!) indices.push(i + start);
      for (let i = 0; i < points.length; i += 3) {
        const v = Vector3.TransformNormal(
          Vector3.FromArray(points, i),
          rot,
        ).addInPlace(m.position);
        const n = Vector3.TransformNormal(Vector3.FromArray(ns, i), rot);
        positions.push(v.x, v.y, v.z);
        normals.push(n.x, n.y, n.z);
        colors.push(rgb.r, rgb.g, rgb.b, 1);
      }
      m.dispose();
    }
    const detail = new Mesh("costume", scene);
    data.positions = positions;
    data.normals = normals;
    data.colors = colors;
    data.indices = indices;
    data.applyToMesh(detail);
    detail.parent = parent;
    detail.material = material("#ffffff");
    detail.isPickable = false;
  }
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
    lastPose = 0,
    lastHp = 0,
    flinch = -100;
  function pose(e: Enemy, tick: number, boards: number) {
    if (current !== e.id) {
      current = e.id;
      lastHp = e.hp;
      flinch = -100;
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
    if (e.hp < lastHp) flinch = tick;
    lastHp = e.hp;
    const recoil = Math.max(0, 1 - (tick - flinch) / 13) ** 2;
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
    const gait = e.kind === 1 ? 1.34 : e.kind === 2 ? 0.72 : 1;
    const stagger = Math.sin(stride * 0.5 + e.id);
    chest.rotation.x +=
      0.28 * recoil - (e.kind === 1 ? 0.19 : 0) + 0.055 * step;
    chest.rotation.y = 0.15 * step * gait + 0.16 * swing * (e.id % 2 ? 1 : -1);
    chest.rotation.z = 0.085 * stagger + 0.11 * recoil;
    chest.scaling.x = e.kind === 2 ? 1.12 : 1;
    head.rotation.z = 0.1 * Math.cos(stride * 0.48);
    head.rotation.x = 0.12 + 0.63 * vault + 0.28 * recoil - 0.066 * step;
    head.rotation.y = -0.7 * chest.rotation.y + 0.08 * stagger;
    jaw.position.y = -0.192 - 0.034 * Math.abs(Math.sin(stride * 0.4));
    for (const { arm, elbow, hip, knee, s } of limbs) {
      arm.rotation.x =
        1.08 +
        (e.kind === 1 ? 0.77 : 0.34) * step * s +
        s * 0.17 * stagger -
        recoil * 0.48 +
        (e.wait ? 0.86 + 0.82 * Math.sin(swing * Math.PI) : 0) +
        0.36 * vault;
      arm.rotation.z = s * (0.09 + 0.2 * vault);
      elbow.rotation.x =
        0.28 + 0.23 * Math.sin(stride + s) + 0.38 * vault + 0.27 * swing;
      hip.rotation.x = -0.58 * gait * step * s + vault * (1.14 + s * 0.32);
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
