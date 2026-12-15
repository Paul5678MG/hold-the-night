export const sprintOptions = [120, 135, 150, 170] as const;
export type Seconds = (typeof sprintOptions)[number];
export const defaultSeconds: Seconds = 135;
export function sprintSeconds(value: unknown): Seconds {
  return (
    sprintOptions.find((s) => String(s) === String(value)) ?? defaultSeconds
  );
}
export function partition(endless: boolean, roam: boolean, seconds: Seconds) {
  return roam
    ? roamBalance
    : endless || seconds === 170
      ? balance
      : balance + "-" + seconds;
}
export const hz = 60,
  duration = defaultSeconds * hz,
  letters = "ABCD",
  cap = 24,
  balance = "sprint-03";

export const enemies = [
  { hp: 80, speed: 1.6, damage: 10, attack: 90, board: 90, points: 100 },
  { hp: 60, speed: 3.2, damage: 15, attack: 72, board: 72, points: 150 },
  { hp: 180, speed: 1, damage: 25, attack: 120, board: 60, points: 250 },
];
export const gear = [
  { name: "Sentinel", damage: 40, ammo: 8, delay: 20, reload: 72 },
  { name: "Arc Rifle", damage: 24, ammo: 25, delay: 7.5, reload: 96 },
  { name: "Breaker", damage: 18, ammo: 5, delay: 50, reload: 108 },
];

export const waves = [
  [8, 0, 0],
  [8, 4, 0],
  [9, 5, 2],
  [10, 7, 3],
  [10, 9, 5],
];
export const blockEnd = (wave: number, seconds: Seconds = defaultSeconds) =>
  ((wave * seconds) / 5) * hz;
export function schedule(
  wave: number,
  start?: number,
  seconds: Seconds = defaultSeconds,
) {
  const counts = waves[wave - 1] ?? [10, 9, Math.min(30, wave)];
  const kinds = counts.flatMap((n, i) => Array<number>(n).fill(i));
  return kinds.map((_, i) => ({
    tick:
      (start ?? blockEnd(wave - 1, seconds) + 5 * hz) +
      Math.floor((i * (seconds / 5 - 8) * hz) / kinds.length),
    wall: (i + wave - 1 + Math.floor(i / 4) * 2) % 4,
    kind: kinds[(i * (kinds.length - 1) + wave) % kinds.length],
    wave,
  }));
}

// Shared by simulation, world geometry and picking. Distances in metres.
export const cabinSize = {
  radius: 7,
  boardHeights: [2.91, 2.36, 1.88],
  boardAngles: [-0.063, 0.091, -0.044],
  sill: 1.4,
  top: 3.15,
  halfWidth: 1.4,
  eye: 1.65,
  contact: 7.48,
  landing: 5.88,
  climbTicks: 78,
};
export function opening(x: number, y: number, z: number, margin = 0) {
  return aimWall(0, 0, x, y, z, margin) >= 0;
}
export const roamBalance = "roam-01",
  walkSpeed = 3.55,
  walkLimit = 5.04;
export function aimWall(
  px: number,
  pz: number,
  x: number,
  y: number,
  z: number,
  margin = 0,
) {
  const { radius, sill, top, halfWidth, eye } = cabinSize;
  const tx = x === 0 ? Infinity : (Math.sign(x) * radius - px) / x;
  const tz = z === 0 ? Infinity : (Math.sign(z) * radius - pz) / z;
  const t = Math.min(tx, tz);
  const lateral = tx < tz ? pz + t * z : px + t * x;
  const height = eye + t * y;
  if (
    !Number.isFinite(t) ||
    Math.abs(lateral) > halfWidth + margin ||
    height < sill - margin ||
    height > top + margin
  )
    return -1;
  return tx < tz ? (x > 0 ? 1 : 3) : z > 0 ? 0 : 2;
}
