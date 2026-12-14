import { expect, test } from "vitest";
import {
  record,
  valid,
  ranked,
  save,
  read,
} from "../../src/persistence/records";
import { Game } from "../../src/simulation/game";
import { place } from "../../src/leaderboard/display";
test("validate, deduplicate IDs and share ties across equal scores only", () => {
  const a = record(new Game(), crypto.randomUUID(), "AAA"),
    b = { ...a, id: crypto.randomUUID() };
  expect(valid({ ...a, alias: "<x>" })).toBe(false);
  save(a);
  save(a);
  save(b);
  expect(read()).toHaveLength(2);
  const rows = ranked(
    [
      a,
      b,
      { ...a, cleared: 1 },
      { ...a, endless: true },
      { ...a, balance: "old" },
    ],
    false,
  );
  expect(rows).toHaveLength(3);
  expect(place(rows, a)).toBe(2);
  expect(place(rows, b)).toBe(2);
});
