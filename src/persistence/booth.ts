import { hz, partition } from "../config/rules";
import type { Game } from "../simulation/game";
import type { Run } from "./records";
type Timing = {
  id: string;
  mode: string;
  playMs: number;
  totalMs: number;
  outcome: Game["status"];
  saved: boolean;
};
const timingKey = "htn:turns:v1";
function valid(t: Timing) {
  return (
    t &&
    typeof t.id === "string" &&
    /^[a-f0-9-]{36}$/.test(t.id) &&
    typeof t.mode === "string" &&
    /^[\w-]{1,32}$/.test(t.mode) &&
    Number.isSafeInteger(t.playMs) &&
    t.playMs >= 0 &&
    Number.isSafeInteger(t.totalMs) &&
    t.totalMs >= t.playMs &&
    ["won", "lost", "abandoned"].includes(t.outcome) &&
    typeof t.saved === "boolean"
  );
}
export function turns(): Timing[] {
  try {
    const rows: unknown = JSON.parse(localStorage.getItem(timingKey) ?? "[]");
    return Array.isArray(rows) ? rows.filter(valid) : [];
  } catch {
    return [];
  }
}
export class Visit {
  start = 0;
  id = "";
  saved = false;
  begin(now: number) {
    this.start = now;
    this.id = crypto.randomUUID();
    this.saved = false;
  }
  finish(game: Game, now: number) {
    if (!this.id) return;
    const playMs = Math.round((game.tick * 1000) / hz);
    const turn: Timing = {
      id: this.id,
      mode: game.endless
        ? "endless"
        : partition(false, game.roam, game.seconds),
      playMs,
      totalMs: Math.max(playMs, Math.round(now - this.start)),
      outcome: game.status === "live" ? "abandoned" : game.status,
      saved: this.saved,
    };
    this.id = "";
    try {
      localStorage.setItem(
        timingKey,
        JSON.stringify([...turns().slice(-499), turn]),
      );
    } catch {
      return false;
    }
    return true;
  }
}
export function exportTurns() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(turns())], { type: "application/json" }),
  );
  a.download = "booth-times-" + new Date().toISOString().slice(0, 10) + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const challengeKey = (r: Run) => "htn:challenge:" + r.balance + ":" + r.endless;
export function nominate(run: Run) {
  try {
    localStorage.setItem(challengeKey(run), run.id);
    return true;
  } catch {
    return false;
  }
}
export function challenge(rows: Run[]) {
  if (!rows.length) return "";
  try {
    const id = localStorage.getItem(challengeKey(rows[0]));
    const developer = rows.find((r) => r.id === id);
    return developer
      ? '<p class="target">Developer Challenge · ' +
          developer.alias +
          " · " +
          developer.score +
          " pts</p>"
      : "";
  } catch {
    return "";
  }
}
