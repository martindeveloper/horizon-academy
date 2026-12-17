import assert from "node:assert/strict";
import { test } from "node:test";

import { achievements, recordMilestones } from "../app/achievements.ts";
import { encodeProfile, decodeProfile } from "../app/profile.ts";
import { update } from "../app/review.mjs";
import { deck, validate } from "./ak1.mjs";
function apply(grades, items, source, at, grade = "ok") {
  const next = { ...grades };
  const marks = items.map(({ id }) => ({ id, grade }));
  for (const q of marks) next[q.id] = update(grades[q.id], grade, at);
  recordMilestones(grades, next, marks, source, at);
  return validate(next);
}
const earned = (g) => achievements(deck, g, true).filter((b) => b.earned);
test("Pomoc se nepočítá a opakování jedné úlohy neodemkne deset různých", () => {
  const one = deck.slice(0, 1);
  let g = apply({}, one, "learn", 1, "help");
  assert.equal(earned(g).length, 0);
  g = apply(g, one, "learn", 2);
  for (let i = 3; i < 15; i++) g = apply(g, one, "practice", i);
  assert.deepEqual(
    earned(g).map((b) => b.id),
    ["first"],
  );
  assert.deepEqual(earned(g)[0].stamp, { at: 2, source: "learn" });
  assert.equal(achievements(one, g, false).length, 1);
});
test("Upevnění přežije chybu i přenos profilu, včetně starších výsledků", () => {
  const pool = deck.slice(0, 5);
  const g = apply({}, pool, "practice", 1);
  const repeated = apply(g, pool, "practice", 86400001);
  for (const old of [
    repeated,
    Object.fromEntries(pool.map((q) => [q.id, { ...repeated[q.id], history: undefined }])),
  ]) {
    const missed = apply(old, pool, "practice", 86400002, "miss");
    const backup = decodeProfile(encodeProfile({ ak1: missed }), ["ak1"]);
    assert.ok(earned(backup.courses.ak1).some((b) => b.id === "review"));
  }
  assert.throws(() =>
    validate({ a: { ...g[pool[0].id], history: { solved: { at: -1, source: "learn" } } } }),
  );
});
test("Zkouška má zvláštní odznaky a všechny cíle AK1 jsou dosažitelné", () => {
  const failed = apply({}, deck.slice(0, 12), "exam", 1, "miss");
  assert.deepEqual(
    earned(failed).map((b) => b.id),
    ["exam"],
  );
  const solved = apply(failed, deck, "practice", 2);
  const reviewed = apply(solved, deck, "practice", 86400002);
  assert.equal(earned(reviewed).length, 11);
  assert.equal(earned(apply(reviewed, deck.slice(0, 12), "exam", 86400003)).length, 12);
});
