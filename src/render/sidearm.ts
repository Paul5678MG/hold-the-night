import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import type { cabin } from "./cabin";
import { gear } from "../config/rules";
import type { Game } from "../simulation/game";

// Original stylized first-person prop. Camera-local coordinates, no collision or picking.
export function sidearm({
  camera,
  scene,
  box,
  material,
}: ReturnType<typeof cabin>) {
  const rig = new TransformNode("Sentinel", scene);
  // Bake only rigid parts before the camera transforms the prop.
  const shell = "#3f5265",
    dark = "#17212e",
    gold = "#fda43f",
    glow = "!#6afaff";
  const shape = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
  ) => box(rig, x, y, z, w, h, d, color, "arcade");
  const glove = "#293440";
  shape(0.018, -0.124, -0.081, 0.105, 0.103, 0.233, "#263743").rotation.x =
    -0.37;
  shape(0.006, -0.106, -0.029, 0.108, 0.11, 0.046, "#785335").rotation.x =
    -0.37;
  shape(0, -0.069, 0.019, 0.082, 0.081, 0.114, glove);
  for (let j = 0; j < 3; j++)
    shape(
      -0.034,
      -0.048 - j * 0.019,
      0.039,
      0.034,
      0.016,
      0.062,
      "#54606a",
    ).rotation.x = 0.18;
  shape(-0.045, -0.038, 0.005, 0.026, 0.032, 0.072, glove).rotation.x = -0.24;
  shape(0, -0.021, 0.06, 0.075, 0.052, 0.196, dark);
  shape(0, 0.012, 0.074, 0.082, 0.053, 0.234, shell);
  shape(0, 0.038, 0.065, 0.048, 0.009, 0.21, "#8997a1");
  shape(0, 0.015, -0.045, 0.074, 0.05, 0.017, dark);
  shape(0, 0.009, -0.054, 0.047, 0.019, 0.005, glow);
  shape(0, 0.015, 0.154, 0.085, 0.06, 0.053, gold);
  for (const s of [-1, 1]) {
    shape(0.028 * s, 0.046, -0.028, 0.016, 0.019, 0.029, dark);
    shape(0.028 * s, 0.046, -0.044, 0.009, 0.009, 0.003, glow);
    shape(0.042 * s, 0.017, 0.077, 0.005, 0.009, 0.084, gold);
    for (let j = 0; j < 4; j++)
      shape(
        0.042 * s,
        0.012,
        -0.026 + j * 0.014,
        0.006,
        0.036,
        0.007,
        dark,
      ).rotation.x = -0.24;
  }
  shape(0, 0.05, 0.165, 0.01, 0.018, 0.017, glow);
  // Reflective hazard stripes and enamel panels share the existing rigid batches.
  for (const s of [-1, 1]) {
    shape(0.03 * s, 0.013, -0.056, 0.012, 0.042, 0.006, shell);
    shape(0.031 * s, 0.04, 0.093, 0.01, 0.007, 0.096, dark);
    for (let i = 0; i < 3; i++)
      shape(
        0.043 * s,
        0.016,
        0.144 + 0.012 * i,
        0.003,
        0.04,
        0.005,
        dark,
      ).rotation.x = -0.32;
  }
  shape(0, -0.014, -0.055, 0.061, 0.004, 0.005, "#8997a1");
  shape(0, 0.029, -0.055, 0.032, 0.004, 0.004, gold);
  const pieces = rig
    .getChildMeshes()
    .filter((m): m is Mesh => m instanceof Mesh);
  for (const mat of new Set(pieces.map((p) => p.material))) {
    const siblings = pieces.filter((p) => p.material === mat);
    if (siblings.length < 2) continue;
    const merged = Mesh.MergeMeshes(siblings, true);
    if (merged) {
      merged.parent = rig;
      merged.isPickable = false;
    }
  }
  rig.parent = camera;
  rig.rotation.y = -0.19;
  const upgrade = shape(0, 0, 0.24, 0.095, 0.09, 0.17, shell);
  const pulse = shape(0, 0.015, 0.222, 0.064, 0.064, 0.056, "!#ffcb64");
  // Two distinct arcade silhouettes and a short, pooled four-point pulse.
  const fins = [-1, 1].map((s) =>
    shape(s * 0.052, 0.026, 0.221, 0.014, 0.064, 0.155, glow),
  );
  const crest = shape(0, 0.052, 0.216, 0.038, 0.023, 0.159, dark);
  const rays = [0, 1, 2, 3].map(() =>
    shape(0, 0, 0.24, 0.014, 0.15, 0.014, glow),
  );
  const colors = ["!#ffbc52", "!#73ffff", "!#ff773a"].map(material);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let fired = -99;
  function hide() {
    rig.setEnabled(false);
    fired = -99;
  }
  hide();
  return {
    hide,
    fire(tick: number) {
      fired = tick;
    },
    sync(g: Game) {
      rig.setEnabled(true);
      const dt = g.tick - fired;
      const kick = Math.max(0, 1 - dt / 10) ** 2 * (reduced.matches ? 0.25 : 1);
      const lower =
        g.fix >= 0 ? 1 : Math.sin((Math.PI * g.reload) / gear[g.weapon].reload);
      const stride = g.distance * 2.55;
      rig.position.set(
        0.153 + 0.006 * Math.sin(stride),
        -0.128 + 0.004 * Math.sin(2 * stride) + 0.013 * kick - 0.16 * lower,
        0.367 - 0.032 * kick,
      );
      rig.rotation.x = -0.13 * kick + 0.48 * lower;
      rig.rotation.z = 0.03 * Math.sin(stride) - 0.5 * lower;
      const flash = dt >= 0 && dt < 4;
      pulse.setEnabled(flash);
      pulse.scaling.setAll(Math.max(0.01, 1.3 - dt * 0.31));
      for (const [i, ray] of rays.entries()) {
        ray.setEnabled(flash && !reduced.matches);
        if (!flash || reduced.matches) continue;
        const angle = i * Math.PI * 0.5 + fired * 0.47;
        const radius = 0.066 + dt * 0.022;
        ray.position.set(
          -Math.sin(angle) * radius,
          0.014 + Math.cos(angle) * radius,
          g.weapon === 0 ? 0.245 : 0.36,
        );
        ray.rotation.z = angle;
        ray.scaling.y = (1 - dt * 0.23) * (i % 2 ? 0.67 : 1);
        ray.material = colors[g.weapon];
      }
      crest.setEnabled(g.weapon === 1);
      for (const fin of fins) {
        fin.setEnabled(g.weapon !== 0);
        fin.scaling.x = g.weapon === 2 ? 2.5 : 1;
        fin.scaling.y = g.weapon === 2 ? 0.6 : 1;
        fin.material = colors[g.weapon];
      }
      pulse.position.z = g.weapon === 0 ? 0.222 : 0.345;
      pulse.rotation.z = g.tick * 0.38;
      upgrade.setEnabled(g.weapon !== 0);
      upgrade.material = material(g.weapon === 1 ? "#377e93" : "#ab5938");
    },
  };
}
