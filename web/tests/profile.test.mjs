import assert from "node:assert/strict";
import { test } from "node:test";

import {
  readProfile,
  decodeProfile,
  encodeProfile,
  replaceCourses,
  summarize,
} from "../app/profile.ts";
import { createProgress } from "../app/progress.ts";

const ids = ["ak1", "ak2"];
const record = { grade: "ok", streak: 2, due: 123, correct: 2, attempts: 3, retained: true };
const sample = { ak1: { ly: record }, ak2: { ly: { ...record, attempts: 4 } } };
test("Profil přenáší kurzy odděleně a přijímá i původní zálohy", () => {
  const { courses } = decodeProfile(encodeProfile(sample), ids);
  assert.equal(courses.ak1.ly.attempts, 3);
  assert.equal(courses.ak2.ly.attempts, 4);
  assert.throws(() => decodeProfile(encodeProfile(sample), ["ak1"]));
  assert.throws(() => decodeProfile(encodeProfile({ ...sample, ak2: { ly: {} } }), ids));
  const legacy = JSON.parse(createProgress("ak1").encode(sample.ak1));
  delete legacy.course;
  assert.deepEqual(Object.keys(decodeProfile(JSON.stringify(legacy), ids).courses), ["ak1"]);
});
test("Při chybě zápisu se vrátí původní stav, smazání jednoho kurzu zachová druhý", () => {
  const values = new Map();
  let full = false;
  globalThis.localStorage = {
    getItem: (k) => values.get(k) ?? null,
    setItem: (k, v) => {
      if (full && k.includes("ak2")) throw new Error("quota");
      values.set(k, v);
    },
  };
  replaceCourses(sample);
  full = true;
  assert.throws(() => replaceCourses({ ak1: {}, ak2: {} }));
  assert.equal(readProfile(ids).ak1.ly.correct, 2);
  replaceCourses({ ak1: {} });
  assert.equal(Object.keys(readProfile(ids).ak1).length, 0);
  assert.equal(readProfile(ids).ak2.ly.correct, 2);
});
test("Graf počítá pouze aktuální úlohy a odlišuje zobrazení od pokusu", () => {
  const grades = { ...sample.ak1, old: record, new: { attempts: 0, due: 120, grade: "seen" } };
  assert.deepEqual(summarize([{ id: "ly" }, { id: "new" }, { id: "fresh" }], grades, 123), {
    total: 3,
    seen: 1,
    attempts: 3,
    correct: 2,
    ok: 1,
    retained: 1,
    due: 2,
  });
});
