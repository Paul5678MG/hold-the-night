import {
  hz,
  walkSpeed,
  walkLimit,
  cabinSize,
  cap,
  enemies,
  gear,
  blockEnd,
  schedule,
  defaultSeconds,
  type Seconds,
} from "../config/rules";
export type Enemy = {
  id: number;
  kind: number;
  wall: number;
  hp: number;
  z: number;
  x: number;
  heading: number;
  inside: boolean;
  climb: number;
  wait: number;
  wave: number;
};
export type Target = { id: number; head: boolean };
export type Signal =
  "fire" | "hit" | "kill" | "break" | "repair" | "damage" | "upgrade";
export class Game {
  constructor(
    readonly endless = false,
    readonly roam = false,
    requested: Seconds = defaultSeconds,
  ) {
    this.seconds = roam || endless ? 170 : requested;
    this.pending = schedule(1, undefined, this.seconds);
    if (roam) this.boards.fill(2);
  }
  playerX = 0;
  playerZ = 0;
  distance = 0;
  private move(strafe: number, forward: number, yaw: number) {
    const amount = walkSpeed / hz / Math.max(1, Math.hypot(strafe, forward));
    const clamp = (v: number) => Math.max(-walkLimit, Math.min(walkLimit, v));
    const x = clamp(
      this.playerX +
        amount * (strafe * Math.cos(yaw) + forward * Math.sin(yaw)),
    );
    const z = clamp(
      this.playerZ +
        amount * (forward * Math.cos(yaw) - strafe * Math.sin(yaw)),
    );
    this.distance += Math.hypot(x - this.playerX, z - this.playerZ);
    this.playerX = x;
    this.playerZ = z;
  }
  private pursue(e: Enemy, speed: number) {
    const yaw = (e.wall * Math.PI) / 2;
    const dx =
      this.playerX * Math.cos(yaw) - this.playerZ * Math.sin(yaw) - e.x;
    const dz =
      this.playerX * Math.sin(yaw) + this.playerZ * Math.cos(yaw) - e.z;
    const distance = Math.hypot(dx, dz);
    if (distance > 0.001) e.heading = Math.atan2(-dx, -dz);
    if (distance <= 1.36) return true;
    const fraction = Math.min(speed / hz, distance - 1.32) / distance;
    e.x += dx * fraction;
    e.z += dz * fraction;
    e.wait = 0;
    return false;
  }
  readonly seconds: Seconds;
  pending: ReturnType<typeof schedule>;
  get limit() {
    return this.seconds * hz;
  }
  cleared = 0;
  score = 0;
  combo = 0;
  bestCombo = 0;
  lastKill = -999;
  heads = 0;
  damage = 0;
  crate = -1;
  expires = 0;
  reward = 1;
  healed = false;
  alerts = [-1, -1, -1, -1];
  incidents = 0;
  responses: number[] = [];
  nextWave = 0;
  get accuracy() {
    return this.shots ? (100 * this.hits) / this.shots : 0;
  }
  get reaction() {
    const r = [...this.responses].sort((a, b) => a - b),
      n = r.length;
    return n
      ? (
          (r[Math.floor(n / 2)] + r[Math.floor((n - 1) / 2)]) /
          (2 * hz)
        ).toFixed(2) + "s"
      : "N/A";
  }
  get awareness() {
    return this.incidents
      ? Math.round((100 * this.responses.length) / this.incidents) + "%"
      : "N/A";
  }
  attend(w: number) {
    if (this.alerts[w] >= 0) {
      this.responses.push(this.tick - this.alerts[w]);
      this.alerts[w] = -1;
    }
  }
  tick = 0;
  hp = 100;
  boards = [3, 3, 3, 3];
  active: Enemy[] = [];
  serial = 0;
  weapon = 0;
  ammo = 8;
  reload = 0;
  cool = 0;
  fix = -1;
  progress = 0;
  repairs = 0;
  kills = 0;
  shots = 0;
  hits = 0;
  wave = 1;
  status: "live" | "lost" | "won" | "abandoned" = "live";
  signal: (event: Signal, wall?: number) => void = () => {};
  spawn(wall: number, kind = 0, wave = this.wave) {
    if (this.active.length >= cap) return false;
    this.active.push({
      id: ++this.serial,
      kind,
      wall,
      hp: enemies[kind].hp,
      x: ((this.serial % 3) - 1) * 0.62,
      heading: 0,
      z: cabinSize.contact + 6.65,
      climb: 0,
      inside: false,
      wait: 0,
      wave,
    });
    return true;
  }
  shoot(targets: Target[]) {
    if (this.status !== "live" || this.reload || this.cool > 0 || this.fix >= 0)
      return;
    const item = gear[this.weapon];
    this.cool += item.delay;
    if (!--this.ammo) this.reload = item.reload;
    this.signal("fire");
    if (targets[0]?.id === -1 && this.crate >= 0) {
      this.crate = -1;
      if (this.reward === 3) {
        this.hp = Math.min(100, this.hp + 25);
        this.healed = true;
      } else {
        this.weapon = this.reward;
        this.ammo = gear[this.weapon].ammo;
        this.reload = 0;
        this.cool = 18;
      }
      this.signal("upgrade");
      return;
    }
    this.shots++;
    let hit = false;
    for (const target of targets.slice(0, this.weapon === 2 ? 6 : 1)) {
      const foe = this.active.find((e) => e.id === target.id);
      if (!foe) continue;
      hit = true;
      foe.hp -= item.damage * (target.head ? 2 : 1);
      if (foe.hp <= 0) {
        this.active.splice(this.active.indexOf(foe), 1);
        this.kills++;
        if (!foe.inside && foe.z <= cabinSize.contact) this.attend(foe.wall);
        if (target.head) this.heads++;
        this.combo++;
        this.bestCombo = Math.max(this.combo, this.bestCombo);
        this.lastKill = this.tick;
        this.score +=
          enemies[foe.kind].points +
          (target.head ? 25 : 0) +
          Math.min(40, 10 * (this.combo - 1));
        this.signal("kill", foe.wall);
      } else this.signal("hit", foe.wall);
    }
    if (hit) this.hits++;
  }
  cancelRepair() {
    this.fix = -1;
    this.progress = 0;
  }
  private enter(e: Enemy) {
    e.wait = 0;
    e.climb = 1;
    this.alerts[e.wall] = -1;
  }
  step(repair = -1, strafe = 0, forward = 0, yaw = 0) {
    if (this.status !== "live") return;
    this.tick++;
    if (this.roam) this.move(strafe, forward, yaw);
    if (this.tick - this.lastKill > 5 * hz) this.combo = 0;
    if (this.tick >= this.expires) this.crate = -1;
    if (this.endless && this.nextWave === this.tick) {
      this.wave++;
      this.pending = schedule(this.wave, this.tick, 170);
      this.nextWave = 0;
    }
    while (this.pending.length && this.pending[0].tick <= this.tick) {
      const s = this.pending[0];
      if (!this.spawn(s.wall, s.kind, s.wave)) break;
      this.pending.shift();
    }
    if (this.cool > 0) this.cool--;
    else this.cool = 0;
    if (this.reload && !--this.reload) this.ammo = gear[this.weapon].ammo;
    if (this.boards[repair] === 3 || this.reload) repair = -1;
    if (this.fix !== repair) {
      this.fix = repair;
      this.progress = 0;
    }
    if (repair >= 0 && ++this.progress === hz) {
      this.boards[repair]++;
      this.repairs++;
      this.attend(repair);
      this.progress = 0;
      this.signal("repair", repair);
    }
    const lines = [0, 0, 0, 0];
    for (const e of this.active) {
      const spec = enemies[e.kind],
        w = e.wall;
      const lane = e.inside ? 0 : lines[w]++;
      if (e.climb) {
        const { contact, landing, climbTicks } = cabinSize;
        const fraction = Math.max(
          0,
          Math.min(1, (++e.climb / climbTicks - 0.27) / 0.48),
        );
        e.z =
          contact +
          (landing - contact) * fraction * fraction * (3 - 2 * fraction);
        if (e.climb >= climbTicks) {
          e.climb = 0;
          e.inside = true;
        }
        continue;
      }
      if (this.roam && e.inside) {
        if (!this.pursue(e, spec.speed)) continue;
      } else {
        const end = e.inside ? 1.55 : cabinSize.contact + lane * 1.18;
        e.z = Math.max(end, e.z - spec.speed / hz);
        if (e.inside) e.x = ((e.id % 3) - 1) * Math.min(0.62, e.z * 0.24);
        if (e.z > end || lane) continue;
        if (!e.inside && !this.boards[w]) {
          this.enter(e);
          continue;
        }
      }
      if (++e.wait < (e.inside ? spec.attack : spec.board)) continue;
      e.wait = 0;
      if (e.inside) {
        this.combo = 0;
        this.damage += Math.min(this.hp, spec.damage);
        this.hp = Math.max(0, this.hp - spec.damage);
        this.signal("damage", w);
        if (!this.hp) {
          this.status = "lost";
          return;
        }
      } else {
        this.boards[w]--;
        if (this.alerts[w] === -1) {
          this.incidents++;
          this.alerts[w] = this.tick;
        }
        this.signal("break", w);
        if (!this.boards[w]) {
          this.enter(e);
        }
      }
    }
    const clear =
      !this.pending.some((s) => s.wave === this.wave) &&
      !this.active.some((e) => e.wave === this.wave);
    if (
      this.endless
        ? clear && !this.nextWave
        : this.tick === blockEnd(this.wave, this.seconds)
    ) {
      if (clear) {
        this.score += 200;
        this.cleared++;
      }
      if (!this.endless && this.tick === this.limit) {
        this.score += 500;
        this.status = "won";
        return;
      }
      this.crate = (this.wave - 1) % 4;
      this.expires = this.tick + 12 * hz;
      this.reward = this.wave === 3 && !this.healed ? 3 : this.wave % 2 ? 1 : 2;
      if (this.endless) this.nextWave = this.tick + 5 * hz;
      else this.pending.push(...schedule(++this.wave, undefined, this.seconds));
    }
  }
}
