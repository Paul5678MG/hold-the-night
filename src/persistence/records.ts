import { partition, defaultSeconds, type Seconds } from "../config/rules";
import type { Game } from "../simulation/game";
const prefix = "htn:run:1:";
export function record(g: Game, id: string, alias: string) {
  return {
    schema: 1,
    balance: partition(g.endless, g.roam, g.seconds),
    eventId: "local",
    endless: g.endless,
    id,
    alias,
    score: g.score,
    cleared: g.cleared,
    damage: g.damage,
    accuracy: g.accuracy,
    time: Date.now(),
  };
}
export type Run = ReturnType<typeof record>;
export function valid(v: unknown): v is Run {
  if (!v || typeof v !== "object") return false;
  const r = v as Run;
  return (
    Object.keys(r).length === 11 &&
    r.schema === 1 &&
    typeof r.balance === "string" &&
    /^[\w-]{1,32}$/.test(r.balance) &&
    r.eventId === "local" &&
    typeof r.id === "string" &&
    /^[a-f0-9-]{36}$/.test(r.id) &&
    typeof r.alias === "string" &&
    /^[A-Z]{3}$/.test(r.alias) &&
    typeof r.endless === "boolean" &&
    [r.score, r.cleared, r.damage, r.time].every(
      (n) => Number.isSafeInteger(n) && n >= 0,
    ) &&
    Number.isFinite(r.accuracy) &&
    r.accuracy >= 0 &&
    r.accuracy <= 100
  );
}
export function compare(a: Run, b: Run) {
  return (
    b.score - a.score ||
    b.cleared - a.cleared ||
    a.damage - b.damage ||
    b.accuracy - a.accuracy
  );
}
export function ranked(
  rows: Run[],
  endless: boolean,
  roam = false,
  seconds: Seconds = defaultSeconds,
) {
  return rows
    .filter(
      (r) =>
        r.endless === endless &&
        r.balance === partition(endless, roam, seconds),
    )
    .sort(
      (a, b) => compare(a, b) || a.time - b.time || a.id.localeCompare(b.id),
    );
}
const memory = new Map<string, Run>();
export let warning = "";
export function read() {
  const rows = new Map(memory);
  try {
    for (const k of Object.keys(localStorage)) {
      if (!k.startsWith(prefix)) continue;
      try {
        const v: unknown = JSON.parse(localStorage.getItem(k) ?? "null");
        if (valid(v) && k === prefix + v.id) rows.set(v.id, v);
        else warning = "Invalid record skipped";
      } catch {
        warning = "Unreadable record skipped";
      }
    }
  } catch {
    warning = "Storage unavailable · session only";
  }
  return [...rows.values()];
}
export function save(r: Run) {
  if (!valid(r)) throw Error("Invalid record");
  const key = prefix + r.id;
  if (memory.has(r.id)) return;
  try {
    if (localStorage.getItem(key) === null)
      localStorage.setItem(key, JSON.stringify(r));
  } catch {
    memory.set(r.id, r);
    warning = "Storage unavailable · session only";
  }
}
export function backup() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(read())], { type: "application/json" }),
  );
  a.download = "htn-" + new Date().toISOString().slice(0, 10) + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export function restore(onMerge: () => void) {
  const f = document.createElement("input");
  f.type = "file";
  f.accept = ".json";
  f.onchange = async () => {
    try {
      const file = f.files?.[0];
      if (!file || file.size > 5000000) throw Error();
      const rows: unknown = JSON.parse(await file.text());
      if (!Array.isArray(rows) || !rows.every(valid)) throw Error();
      if (
        confirm(
          "Merge " +
            rows.length +
            " local records? Existing IDs stay unchanged.",
        )
      ) {
        rows.forEach(save);
        onMerge();
      }
    } catch {
      alert("Invalid backup or over 5 MB");
    }
  };
  f.click();
}
