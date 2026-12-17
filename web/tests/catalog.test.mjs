import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { homeTab } from "../app/navigation.ts";
import { createRuntime } from "../app/runtime.ts";
import { courses } from "../content/catalog.ts";
import { loadCourse } from "../content/load.ts";

test("Každý otevřený kurz má vlastní adresy a obsah, připravované kurzy nelze načíst", () => {
  for (const item of courses) {
    if (item.state === "planned") {
      assert.throws(() => loadCourse(item.id));
      continue;
    }
    const r = createRuntime(loadCourse(item.id));
    const root = new URL("https://example.org/courses/" + item.id);
    assert.equal(r.readView(root).tab, homeTab);
    assert.ok(r.deck.length && r.units.length);
    for (const topic of r.units.keys()) {
      const view = { tab: 4, topic, step: 1 };
      assert.deepEqual(r.readView(r.viewUrl(root, view)), view);
    }
  }
});
test("Dva kurzy mohou sdílet ID otázky, ale nepřepisují si pokrok, zálohy ani zkoušku", () => {
  const data = loadCourse("ak1");
  const first = createRuntime(data);
  const other = createRuntime({ ...data, info: { ...data.info, id: "test-course" } });
  const store = new Map();
  const session = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => store.delete(k),
  };
  globalThis.sessionStorage = session;
  globalThis.localStorage = session;
  assert.equal(first.storageKey, "ak1-demo-v1");
  session.setItem(
    first.storageKey,
    JSON.stringify({ ly: { grade: "ok", streak: 1, attempts: 1, correct: 1, due: 123 } }),
  );
  assert.equal(first.readProgress().ly.correct, 1);
  assert.equal(other.readProgress().ly, undefined);
  assert.throws(() => other.decode(first.encode(first.readProgress())));
  assert.throws(() => first.decode(other.encode({})));
  const old = JSON.parse(first.encode({}));
  delete old.course;
  assert.throws(() => other.decode(JSON.stringify(old)));
  assert.ok(first.decode(JSON.stringify(old)));
  const attempt = { items: first.examSet(), answers: ["1"], done: false };
  first.remember(attempt);
  assert.equal(other.recover(), null);
  other.remember(null);
  assert.deepEqual(first.recover(), attempt);
});
test("Minimální kurz funguje bez map, výpočtů a zkoušky", () => {
  const doc = readFileSync(new URL("../content/courses/README.md", import.meta.url), "utf8");
  const [lessons, chapters, topics, questions] = [...doc.matchAll(/```json([^`]+)```/g)].map((m) =>
    JSON.parse(m[1]),
  );
  const r = createRuntime({
    info: { ...loadCourse("ak1").info, id: "sample" },
    lessons,
    chapters,
    topics,
    questions,
    fields: [],
    anchors: {},
    exam: null,
  });
  const [q] = r.deck;
  assert.equal(r.units.length, 1);
  assert.equal(r.atlas.length, 0);
  assert.equal(r.readView(new URL("https://example.org/courses/sample/exam")).tab, homeTab);
  assert.equal(
    r.viewUrl(new URL("https://example.org"), { tab: 0, question: q }).pathname,
    "/courses/sample/practice/mixed/" + q.number,
  );
});

test("Další kurz může mít vlastní pořadí okruhů i délku zkoušky", () => {
  const data = loadCourse("ak1");
  const exam = {
    note: "Test",
    sections: [
      { mode: 2, count: 2, description: "Znalosti" },
      { mode: 0, count: 1, description: "Obloha" },
    ],
  };
  const r = createRuntime({ ...data, info: { ...data.info, id: "short" }, exam });
  assert.equal(r.examSize, 3);
  assert.deepEqual(
    r.examSet().map((q) => q.mode),
    [2, 2, 0],
  );
  assert.throws(() => createRuntime({ ...data, exam: { ...exam, sections: [] } }));
});
