import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import type { Scene } from "@babylonjs/core/scene";
import type { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { cabinSize } from "../config/rules";

// The same local coordinates on each wall keep torch light and weather inexpensive.
const vertexSource = `
precision highp float;
attribute vec3 position;
attribute vec4 color;
uniform mat4 worldViewProjection;
uniform float seconds;
varying vec4 tint;
varying vec3 p;
void main(){
 p=position;
 if(color.a==3. && position.y>0.) p.x+=.007*position.y*sin(1.25*seconds+position.z*.8+position.y*.2);
 tint=color;
 if(color.a>3.5&&color.a<=5.){
  float tip=(color.a-4.)*.18;
  float fall=mod(position.y-tip-seconds*7.0,5.0);
  p.y=fall+tip;
  p.x+=.11*fall;
 }
 gl_Position=worldViewProjection*vec4(p,1.);
}`;
const fragmentSource = `
precision highp float;
varying vec3 p;
varying vec4 tint;
uniform float seconds;
float hash(vec2 v){vec3 q=fract(v.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
 vec3 c=tint.rgb;
 if(tint.a>6.5){
   vec2 uv=p.xy-vec2(2.36,2.34);
   c+=vec3(.45,.24,.11)*exp(-11.*length(uv))*(.96+.04*sin(seconds*9.));
 }else if(tint.a>5.5){
  float m=length(p.xy-vec2(-1.35,4.28));
  c=mix(vec3(.24,.53,.73),vec3(.035,.095,.21),smoothstep(1.,8.,p.y));
  c+=vec3(.32,.42,.46)*exp(-m*.95)+vec3(.58,.63,.62)*(1.-smoothstep(.62,.66,m));
 }else if(tint.a>2.5){
  float fog=smoothstep(8.,30.,p.z);
  float drift=sin(p.x*1.2+p.z*.6+seconds*.37)*.26+sin(p.z*.9-seconds*.2)*.22;
  fog+=.19*exp(-abs(p.y-1.05+drift)*2.3);
  c+=vec3(.02,.047,.05)*smoothstep(1.,5.,p.y);
  c=mix(c,vec3(.27,.52,.67),fog);
  c+=vec3(.035,.115,.18)*exp(-abs(p.y-1.6)*1.45);
 }else if(tint.a<1.5){
  float side=tint.a;
  vec2 wood=mix(vec2(p.x,p.y),vec2(p.y,p.x),side);
  if(p.y<.01)wood=p.zx;
  wood.y+=.012*sin(wood.x*3.+wood.y*12.)+.005*sin(wood.x*9.);
  c*=.9+.12*hash(floor(wood*vec2(1.4,75.)))+.046*sin(wood.y*105.);
  float ring=length(vec2(fract(wood.x*.51+floor(wood.y*2.86)*.37)-.5,(fract(wood.y*2.86)-.55)*.17));
  float knot=step(.68,hash(floor(wood*vec2(.51,2.86))));
  c*=1.-knot*(.24*(1.-smoothstep(.009,.041,ring))+.10*exp(-ring*13.)*sin(ring*260.));
  if(p.z>6.85&&p.y>.02){
    float edge=abs(fract(p.y/.35)-.5);
    c*=1.-.38*smoothstep(.38,.5,edge);
    c*=.68+.32*smoothstep(.13,.48,abs(abs(p.x)-1.52));
    c*=1.-.46*exp(-abs(p.y-3.68)*6.);
  }
  vec3 d=p-vec3(2.36,2.34,6.12);
  float torch=1.0+.035*sin(8.*seconds)+.026*sin(17.*seconds);
  float glow=torch/(.42+dot(d,d)*.45);
  vec3 moon=p-vec3(0.,2.3,6.6);
  c*=vec3(.42,.47,.62)+vec3(1.65,.84,.29)*glow+vec3(.22,.53,.87)/(1.+dot(moon,moon));
  c+=vec3(.25,.092,.008)*glow*glow;
  if(p.z<6.98&&p.y<.01){
   c*=.59+.32*smoothstep(.0,4.,6.95-max(abs(p.z),abs(p.x)));
   vec2 f=abs(p.x)>abs(p.z)?p.zx:p.xz;
   float depth=7.-abs(f.y);
   float beam=(1.-smoothstep(1.14,1.6,abs(f.x+.28*depth)))*smoothstep(.1,.9,depth)*(1.-smoothstep(3.3,5.3,depth));
   float bars=smoothstep(.1,.26,abs(fract(depth*.92+f.x*.06)-.5));
   c+=vec3(.09,.22,.38)*beam*(.34+.66*bars);
   c+=vec3(.26,.105,.019)*exp(-length(vec2(abs(f.x)-2.36,depth-1.3))*1.2);
  }
 }
 gl_FragColor=vec4(c,1.);
}`;
type Point = [number, number, number];
export function scenery(scene: Scene, walls: TransformNode[]) {
  const shader = new ShaderMaterial(
    "timber",
    scene,
    { vertexSource, fragmentSource },
    {
      attributes: ["position", "color"],
      uniforms: ["worldViewProjection", "seconds"],
    },
  );
  shader.backFaceCulling = false;
  let seed = 43;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const { radius: r, sill, top, halfWidth: a } = cabinSize;
  for (const [index, wall] of walls.entries()) {
    const positions: number[] = [],
      colors: number[] = [],
      indices: number[] = [];
    function face(pts: Point[], rgb: number, mode: number, shade = 1) {
      const base = positions.length / 3;
      for (const pt of pts) {
        positions.push(...pt);
        colors.push(
          ((rgb >> 16) * shade) / 255,
          (((rgb >> 8) & 255) * shade) / 255,
          ((rgb & 255) * shade) / 255,
          mode === 4 && pt === pts[2] ? 5 : mode,
        );
      }
      indices.push(base, base + 1, base + 2);
      if (pts.length === 4) indices.push(base, base + 2, base + 3);
    }
    function block(
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      c: number,
      angle = 0,
      mode = h > w ? 1 : 0,
    ) {
      const co = Math.cos(angle),
        si = Math.sin(angle);
      const corner = (i: number): Point => {
        const u = (i & 1 ? w : -w) / 2,
          v = (i & 2 ? h : -h) / 2;
        return [
          x + co * u - si * v,
          y + si * u + co * v,
          z + (i & 4 ? d : -d) / 2,
        ];
      };
      const pts = Array.from({ length: 8 }, (_, i) => corner(i));
      for (const [i, f] of [
        [0, 1, 3, 2],
        [4, 5, 7, 6],
        [2, 3, 7, 6],
        [0, 1, 5, 4],
        [0, 2, 6, 4],
        [1, 3, 7, 5],
      ].entries())
        face(
          f.map((k) => pts[k]),
          c,
          mode,
          [1, 0.76, 1.35, 0.43, 0.66, 0.84][i],
        );
    }
    if (index === 0) {
      block(0, -0.16, 0, 14, 0.06, 14, 0x151723);
      for (let j = 0; j < 40; j++) {
        const x = (j - 19.5) * 0.35;
        block(
          x,
          -0.061,
          0,
          0.344,
          0.12,
          14,
          [0x71513e, 0x523f39, 0x664b39, 0x564239][j % 4],
        );
        block(x, 5.5, 0, 0.344, 0.12, 14, 0x473731);
      }
      for (let j = -6; j <= 6; j += 2)
        block(j, 5.2, 0, 0.23, 0.45, 14, 0x382a27);
    }
    // Dark backing keeps the sky out of the chinks between boards.
    for (const s of [-1, 1])
      block((s * (r + a)) / 2, 2.8, r + 0.16, r - a, 5.6, 0.04, 0x140f12);
    block(0, sill / 2, r + 0.16, a * 2, sill, 0.04, 0x140f12);
    block(0, (5.6 + top) / 2, r + 0.16, a * 2, 5.6 - top, 0.04, 0x140f12);
    const timber = [0x855137, 0x986343, 0x764831, 0x945c40, 0x82553f];
    for (let j = 0; j < 16; j++) {
      const y = (j + 0.5) * 0.35;
      const color = timber[Math.floor(random() * 5)];
      if (y < sill || y > top) block(0, y, r, 14, 0.34, 0.24, color);
      else
        for (const s of [-1, 1])
          block((s * (r + a)) / 2, y, r, r - a, 0.34, 0.24, color);
    }
    for (const s of [-1, 1]) {
      for (const x of [a + 0.12, 3.1, 5.8, 6.74]) {
        block(s * x, 2.7, 6.7, 0.28, 5.4, 0.34, 0x49302a);
        block(s * x + 0.118, 2.7, 6.521, 0.025, 5.4, 0.02, 0x88634d);
        for (const y of [0.32, 4.47])
          block(s * x, y, 6.5, 0.32, 0.18, 0.055, 0x343236);
      }
      block(s * 2.17, 4.23, 6.39, 0.23, 2.1, 0.23, 0x684536, -s * 0.77);
      block(s * 5.1, 4.23, 6.39, 0.23, 2.1, 0.23, 0x684536, s * 0.77);
    }
    for (const y of [0.15, 3.86, 4.95])
      block(0, y, 6.43, 14, 0.3, 0.32, 0x56382c);
    for (const y of [sill - 0.09, top + 0.09]) {
      block(0, y, 6.65, 3.6, 0.18, 0.68, 0x9b6544);
      block(0, y + 0.075, 6.3, 3.63, 0.04, 0.05, 0xc99667);
    }
    for (const x of [-1.51, 1.51])
      for (const y of [1.3, 3.25])
        block(x, y, 6.29, 0.09, 0.09, 0.05, 0x282431);
    // Stencilled opening IDs, visible even when turning away from the reticle.
    const glyphs = [
      "010101111101101",
      "110101110101110",
      "011100100100011",
      "110101101101110",
    ];
    block(0, 3.65, 6.19, 0.72, 0.83, 0.065, 0x242326);
    for (const [k, v] of [...glyphs[index]].entries())
      if (v === "1")
        block(
          ((k % 3) - 1) * 0.108,
          3.65 + (2 - Math.floor(k / 3)) * 0.108,
          6.14,
          0.105,
          0.105,
          0.04,
          0xffce82,
          0,
          2,
        );
    // Opposite walls carry sealed double doors with crossed braces and iron hardware.
    if (index % 2 === 0) {
      const x = -4.45;
      block(x, 1.6, 6.54, 2.52, 3.2, 0.21, 0x251e1e);
      for (const s of [-1, 1]) {
        for (let j = 0; j < 5; j++)
          block(
            x + s * (0.13 + j * 0.222),
            1.46,
            6.35,
            0.214,
            2.9,
            0.14,
            j % 2 ? 0x896048 : 0x774934,
          );
        block(x + s * 1.2, 1.58, 6.29, 0.16, 3.16, 0.3, 0x553427);
        for (const y of [0.45, 2.52])
          block(x + s * 0.85, y, 6.23, 0.59, 0.11, 0.06, 0x282a2e);
        block(x + s * 0.18, 1.24, 6.19, 0.11, 0.34, 0.08, 0xc08a4c);
        block(x, 1.54, 6.17 + s * 0.055, 2.85, 0.195, 0.09, 0x9c663d, s * 0.6);
      }
      block(x, 3.1, 6.26, 2.78, 0.24, 0.36, 0x5a3e30);
    } else {
      for (const y of [0.5, 1.35, 2.2]) {
        block(-4.4, y, 6.34, 2.5, 0.11, 0.94, 0x6f4a36);
        for (let k = 0; k < 5; k++) {
          const h = 0.22 + 0.4 * random();
          block(
            -5.3 + k * 0.41,
            y + 0.05 + h / 2,
            6.25,
            0.25,
            h,
            0.34,
            k % 2 ? 0x354442 : 0x785642,
          );
        }
      }
    }
    for (let j = 0; j < 3; j++) {
      const x = 4.05 + (j % 2) * 1.02,
        y = 0.51 + Math.floor(j / 2);
      block(x, y, 6, 0.98, 0.98, 1, 0x604432);
      for (const s of [-1, 1]) {
        block(x + s * 0.42, y, 5.46, 0.1, 0.98, 0.1, 0x986843);
        block(x, y + s * 0.43, 5.46, 0.98, 0.1, 0.11, 0x986843);
      }
      block(x, y, 5.41, 1.13, 0.1, 0.07, 0x986843, 0.78);
    }
    // Worn brass surround and rivets keep the window code distinct.
    for (const side of [-1, 1]) {
      block(side * 0.36, 3.65, 6.13, 0.035, 0.85, 0.04, 0xc68c4a);
      block(0, 3.65 + side * 0.42, 6.13, 0.75, 0.035, 0.04, 0xc68c4a);
      for (const h of [1.29, 3.21])
        block(side * 1.51, h, 6.25, 0.035, 0.035, 0.035, 0xbc9271);
    }
    // Field notebook, pinned sketches and a trail traced on the survey map.
    block(-2.25, 2.14, 6.68, 1.11, 1.34, 0.1, 0x392622);
    block(-2.25, 2.14, 6.61, 0.99, 1.22, 0.045, 0xb69d6d);
    for (let j = 0; j < 8; j++) {
      block(
        -2.25 + 0.16 * Math.sin(j * 0.8),
        1.8 + 0.089 * j,
        6.574,
        0.027,
        0.14,
        0.02,
        0x8b3023,
        -0.9 * Math.cos(j * 0.8),
      );
      block(
        -2.57,
        2.44 - 0.048 * j,
        6.58,
        0.15 + 0.045 * Math.sin(j),
        0.012,
        0.01,
        0x504139,
      );
    }
    for (const side of [-1, 1]) {
      block(-2.25 + 0.39 * side, 2.66, 6.545, 0.048, 0.048, 0.06, 0x302828);
      block(-2.04, 1.91, 6.55, 0.21, 0.028, 0.02, 0x8a3224, side * 0.78);
    }
    // String of small triangular trail flags under the joists.
    for (let j = 0; j < 14; j++) {
      const x = 2.96 + j * 0.224,
        y = 4.04 - 0.5 * Math.sin((j * Math.PI) / 14);
      block(
        x,
        y,
        6.08,
        0.27,
        0.019,
        0.025,
        0x382724,
        -0.45 * Math.cos((j * Math.PI) / 14),
      );
      if (j % 2 === 1)
        face(
          [
            [x - 0.102, y, 6.07],
            [x + 0.102, y, 6.07],
            [x + 0.01, y - 0.32, 6.06],
          ],
          j % 4 === 1 ? 0xb24522 : 0x487578,
          1,
        );
    }
    // Lantern
    block(2.36, 2.34, 6.2, 0.28, 0.54, 0.26, 0xffb940, 0, 7);
    for (const s of [-1, 1]) {
      block(2.36, 2.34, 6.019, 0.026, 0.6, 0.024, 0x40251e, s * 0.49, 2);
      block(2.36, 2.34 + s * 0.34, 6.2, 0.32, 0.07, 0.31, 0x866238, 0, 2);
      block(
        2.36 + s * 0.072,
        2.766,
        6.2,
        0.031,
        0.162,
        0.046,
        0x352623,
        s * 0.53,
      );
    }
    for (const s of [-1, 1]) {
      block(2.36 + s * 0.15, 2.34, 6.04, 0.034, 0.56, 0.04, 0x241b18, 0, 2);
      block(2.36, 2.34 + s * 0.3, 6.2, 0.42, 0.09, 0.4, 0x332422, 0, 2);
    }
    block(2.36, 2.84, 6.32, 0.05, 0.35, 0.05, 0x211f20);
    block(2.36, 3, 6.54, 0.12, 0.11, 0.86, 0x372620);
    // Layered firs with irregular branch tips, leaving the approach clear.
    block(0, -0.12, 19, 17, 0.18, 24, 0x122d3a, 0, 3);
    face(
      [
        [-8, 0, 26],
        [8, 0, 26],
        [8, 10, 26],
        [-8, 10, 26],
      ],
      0,
      index === 0 ? 6 : 3,
    );
    for (let j = 0; j < 19; j++) {
      const x = j * 0.62 - 5.6,
        h = 1.9 + random() * 1.7;
      for (let k = 0; k < 3; k++) {
        const y = 0.7 + k * h * 0.19,
          w = 0.81 - k * 0.16;
        face(
          [
            [x - w, y, 24],
            [x + w, y, 24],
            [x, y + h * 0.52, 24],
          ],
          0x061625,
          3,
        );
      }
    }
    for (let j = 0; j < 30; j++) {
      const z = 10 + random() * 13,
        x = (j % 2 ? 1 : -1) * (2.15 + random() * 4.5),
        h = 3.1 + random() * 4.7;
      block(x, h * 0.4, z, 0.2, h * 0.8, 0.22, 0x0c1825, 0, 3);
      for (let tier = 0; tier < 6; tier++) {
        const y = h * (0.09 + tier * 0.132),
          width = h * (0.175 - tier * 0.018);
        const pts: Point[] = Array.from({ length: 12 }, (_, k) => {
          const rad = width * (k % 2 ? 0.61 : 1) * (1 + random() * 0.18);
          return [
            x + rad * Math.cos((k * Math.PI) / 6),
            y + random() * 0.2 + (k % 2) * 0.44,
            z + rad * Math.sin((k * Math.PI) / 6),
          ];
        });
        for (let k = 0; k < 12; k++)
          face(
            [pts[k], pts[(k + 1) % 12], [x, y + h * 0.29, z]],
            tier % 2 ? 0x0b2632 : 0x102e39,
            3,
            0.47 + random() * 0.7,
          );
      }
    }
    for (let j = 0; j < 64; j++) {
      const z = 9 + (j % 15),
        x = (j % 2 ? 1 : -1) * (1.36 + ((j * 1.413) % 4.32));
      for (const dir of [-1, 1])
        face(
          [
            [x - 0.05, 0.01, z],
            [x + 0.05, 0.01, z],
            [x + dir * 0.26, 0.46 + 0.24 * Math.sin(j), z - 0.2],
          ],
          0x153a37,
          3,
        );
    }
    for (let i = 0; i < 130; i++) {
      const x = random() * 10 - 5,
        y = random() * 5,
        z = 8 + random() * 10;
      face(
        [
          [x, y, z],
          [x + 0.012, y, z],
          [x, y + 0.18, z],
        ],
        0x527585,
        4,
      );
    }
    const mesh = new Mesh("lodge-" + index, scene);
    const data = new VertexData();
    data.positions = positions;
    data.colors = colors;
    data.indices = indices;
    data.applyToMesh(mesh);
    mesh.material = shader;
    mesh.isPickable = false;
    mesh.parent = wall;
    mesh.freezeWorldMatrix();
  }
  scene.onBeforeRenderObservable.add(() =>
    shader.setFloat("seconds", performance.now() * 0.001),
  );
}
