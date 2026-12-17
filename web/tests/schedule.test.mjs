import assert from "node:assert/strict";
import { test } from "node:test";

import { update } from "../app/review.mjs";
import { assignment } from "../app/schedule.ts";
import { deck } from "../content/deck.ts";

const sky = deck.filter((q) => q.mode === 0);
const first = () => 0;
const last = () => 0.999999;
test("Nový trénink může začít v každém okruhu a mimo první otázku", () => {
  assert.equal(assignment(sky, {}, 0, undefined, first), sky[0]);
  assert.equal(assignment(sky, {}, 0, undefined, last), sky.at(-1));
  for (const mode of [0, 1, 2]) {
    assert.equal(assignment(deck, {}, 0, undefined, () => (mode + 0.5) / 3).mode, mode);
    const previous = deck.find((q) => q.mode === mode);
    assert.equal(assignment(deck, {}, 0, previous).mode, (mode + 1) % 3);
  }
});
test("Splatné opakování má přednost před novou otázkou i střídáním okruhů", () => {
  const [a, b, c] = sky;
  const grades = { [a.id]: update(null, "miss", 0), [b.id]: update(null, "help", 0) };
  assert.equal(assignment(deck, grades, 600000, c), a);
  assert.equal(assignment(deck, grades, 3600000, c), a);
  assert.equal(assignment([a, b, c], grades, 1), c);
  assert.equal(assignment([a, b], grades, 1), a);
  assert.equal(assignment([a, b], grades, 3600000, a), b);
});
test("Stejná priorita umožní změnit téma i v jediném okruhu", () => {
  const a = sky[0],
    b = sky.find((q) => q.topic === a.topic && q !== a),
    c = sky.find((q) => q.topic !== a.topic);
  assert.equal(assignment([a, b, c], {}, 0, a, first), c);
  assert.equal(assignment([a], {}, 0, a), a);
  assert.equal(assignment([], {}, 0), undefined);
});
test("Okamžité zopakování správné odpovědi neposune termín ani upevnění", () => {
  const a = update(null, "ok", 0);
  const b = update(a, "ok", a.due - 1);
  assert.deepEqual(b, { ...a, attempts: 2, correct: 2 });
  const c = update(b, "ok", a.due);
  assert.equal(c.streak, 2);
  assert.equal(c.retained, true);
  assert.equal(c.due, a.due + 3 * 86400000);
});
