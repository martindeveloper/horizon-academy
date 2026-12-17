import assert from "node:assert/strict";
import { test } from "node:test";

import { decode, encode, validate } from "../app/progress.ts";
import { update } from "../app/review.mjs";
const row = update(undefined, "ok", 1700000000000);
test("Přenos zachová termíny, úspěchy i starší otázky", () => {
  const grades = { "sky-Ori": row, older: update(row, "help", 1800000000000) };
  assert.deepEqual({ ...decode(encode(grades)).grades }, grades);
  assert.deepEqual({ ...validate(grades) }, grades);
});
test("Poškozené soubory ani cizí formát nelze načíst", () => {
  for (const bad of ["{", "null", "{}", encode({}).replace('"version": 1', '"version": 2')])
    assert.throws(() => decode(bad));
  for (const bad of [
    null,
    [],
    { constructor: row },
    JSON.parse('{"__proto__":{}}'),
    { a: { ...row, due: -1 } },
    { a: { ...row, correct: 3 } },
    { a: { ...row, grade: "oops" } },
  ])
    assert.throws(() => validate(bad));
});
