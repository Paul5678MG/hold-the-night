import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { PointLight } from "@babylonjs/core/Lights/pointLight";
import { Vector3 as V } from "@babylonjs/core/Maths/math.vector";
import { Color3 as C, Color4 } from "@babylonjs/core/Maths/math.color";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder";
import { scenery } from "./scenery";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import "@babylonjs/core/Culling/ray";
import { letters, cabinSize, aimWall } from "../config/rules";
export function cabin(canvas: HTMLCanvasElement) {
  const engine = new Engine(canvas, true);
  if (engine.webGLVersion < 2) throw Error("WebGL 2 required");
  const scene = new Scene(engine),
    camera = new FreeCamera("eye", new V(0, cabinSize.eye, 0), scene);
  camera.minZ = 0.03;
  camera.fov = 1.01;
  scene.clearColor = new Color4(0.29, 0.57, 0.78, 1);
  scene.fogMode = Scene.FOGMODE_LINEAR;
  scene.fogStart = 8;
  scene.fogEnd = 24;
  scene.fogColor = new C(0.09, 0.24, 0.36);
  const sky = new HemisphericLight("moon", new V(0.2, 1, 0.4), scene);
  sky.diffuse = new C(0.49, 0.72, 1);
  sky.intensity = 1.32;
  sky.groundColor = new C(0.28, 0.32, 0.39);
  scene.skipPointerMovePicking = true;
  const mats = new Map<string, StandardMaterial>();
  function material(hex: string) {
    let m = mats.get(hex);
    if (!m) {
      m = new StandardMaterial(hex, scene);
      m.specularColor = C.Black();
      m.maxSimultaneousLights = 5;
      if (hex.startsWith("!")) {
        m.emissiveColor = C.FromHexString(hex.slice(1));
        m.diffuseColor = C.Black();
      } else m.diffuseColor = C.FromHexString(hex);
      mats.set(hex, m);
    }
    return m;
  }
  function box(
    p: TransformNode | null,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    name = "wood",
  ) {
    const m = CreateBox(name, { width: w, height: h, depth: d }, scene);
    m.parent = p;
    m.position.set(x, y, z);
    m.material = material(c);
    m.isPickable = false;
    return m;
  }

  const walls = Array.from(letters, (id) => {
    const p = new TransformNode(id, scene);
    p.rotation.y = (letters.indexOf(id) * Math.PI) / 2;
    return p;
  });
  scenery(scene, walls);
  const boards = walls.map((p) => {
    const lamp = new PointLight("lamp", new V(2.36, 2.34, 5.75), scene);
    lamp.parent = p;
    lamp.diffuse = new C(1, 0.52, 0.18);
    lamp.range = 5;
    lamp.intensity = 1.45;
    return cabinSize.boardHeights.map((y, i) => {
      const plank = box(
        p,
        0,
        y,
        6.45,
        3.29,
        0.162,
        0.105,
        ["#c38350", "#b47647", "#c88a53"][i],
      );
      plank.rotation.z = cabinSize.boardAngles[i];
      for (const s of [-1, 1])
        box(plank, 1.49 * s, 0, -0.057, 0.047, 0.047, 0.022, "#312528");
      return plank;
    });
  });
  function aim() {
    const d = camera.getForwardRay().direction;
    return aimWall(camera.position.x, camera.position.z, d.x, d.y, d.z, 0.12);
  }
  window.addEventListener("resize", () => engine.resize());
  return { engine, scene, camera, aim, boards, walls, box, material };
}
