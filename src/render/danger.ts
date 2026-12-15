import type { Game } from "../simulation/game";
import { cabinSize } from "../config/rules";

// Project a wall-local attacker into the player's horizontal view.
export function danger(game: Game, yaw: number) {
  let best:
    | {
        wall: number;
        angle: number;
        priority: number;
        distance: number;
        label: string;
      }
    | undefined;
  for (const e of game.active) {
    const priority = e.inside
      ? 3
      : e.climb
        ? 2
        : e.z <= cabinSize.contact
          ? 1
          : 0;
    if (!priority || (best && priority < best.priority)) continue;
    const a = (e.wall * Math.PI) / 2;
    const x = e.x * Math.cos(a) + e.z * Math.sin(a) - game.playerX;
    const z = e.z * Math.cos(a) - e.x * Math.sin(a) - game.playerZ;
    const distance = x * x + z * z;
    if (best && priority === best.priority && distance >= best.distance)
      continue;
    best = {
      wall: e.wall,
      angle: Math.atan2(x, z) - yaw,
      priority,
      distance,
      label: e.inside ? "INSIDE" : e.climb ? "CLIMBING" : "AT WINDOW",
    };
  }
  return best;
}
