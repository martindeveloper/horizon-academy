import assert from "node:assert/strict";
import { test } from "node:test";

import { chart, units, status, topicIndex, variant, examSet } from "../app/course.ts";
import { readView, viewUrl } from "../app/navigation.ts";
import { decode, encode } from "../app/progress.ts";
import { update, fits } from "../app/review.mjs";
import { remember, recover } from "../app/session.ts";
import { deck } from "../content/deck.ts";
const home = new URL("https://example.org/");
test("Každá úloha má výklad a každé téma má další procvičení", () => {
  assert.equal(new Set(deck.map((q) => q.number)).size, deck.length);
  assert.deepEqual(
    new Set(units.map((t) => t.question.lesson)),
    new Set(deck.map((q) => q.lesson)),
  );
  for (const q of deck) {
    assert.equal(units[topicIndex(q)].question.lesson, q.lesson, q.id);
    assert.ok(Number.isInteger(q.number) && q.number > 0);
  }
  for (const t of units) {
    assert.ok(
      deck.some((q) => q.topic === t.question.id && q.id !== t.question.id),
      t.id,
    );
    assert.ok(t.goal && t.source && t.why);
  }
});
test("Mapa, varianty výpočtů a jejich adresy", () => {
  for (const item of deck.filter((q) => q.region || q.variant)) {
    for (let i = 0; i < (item.variant?.values.length ?? 20); i++) {
      const q = variant(item, i);
      assert.doesNotMatch(q.title + q.explain, /[{}]/);
      if (q.region) assert.equal(chart(q)[Number(q.answers[0]) - 1], q.region);
      else assert.ok(Number(q.answers[0]) > 0);
      const url = viewUrl(home, { tab: 0, mode: q.region ? 3 : 4, question: q });
      assert.equal(url.search, "");
      assert.deepEqual(readView(url).question, q);
    }
  }
  const weight = deck.find((q) => q.id === "calc-weight");
  const question = variant(weight, weight.variant.values.indexOf(80));
  assert.ok(fits("129,6", question.answers, question.tolerance));
  assert.equal(
    viewUrl(home, readView(new URL("/?tab=trenink&uloha=1fbl45v", home))).pathname,
    "/practice/mixed/1",
  );
  assert.equal(
    viewUrl(home, readView(new URL("/learn/moon/phases/explore", home))).pathname,
    "/learn/moon/phases/explore",
  );
});
test("Zkouška má tři části, neopakuje téma a přežije obnovení", () => {
  const stored = new Map();
  globalThis.sessionStorage = {
    getItem: (k) => stored.get(k),
    setItem: (k, v) => stored.set(k, v),
    removeItem: (k) => stored.delete(k),
  };
  for (let i = 0; i < 50; i++) {
    const items = examSet();
    assert.equal(new Set(items.map((q) => q.topic)).size, 12);
    assert.deepEqual(
      [0, 1, 2].map((m) => items.filter((q) => q.mode === m).length),
      [4, 4, 4],
    );
    assert.ok(items[0].region && items[1].sky && items[2].map);
    assert.notEqual(items[0].lesson, items[1].lesson);
    const current = { items, answers: ["1", "2"], done: false };
    remember(current);
    assert.deepEqual(recover(), current);
  }
  remember(null);
  assert.equal(recover(), null);
});
test("Upevnění vyžaduje vybavení s odstupem a zachová se v záloze", () => {
  const q = deck[0];
  let grades = {};
  for (const [grade, time, level] of [
    ["seen", 1, 1],
    ["help", 2, 2],
    ["ok", 3, 3],
    ["ok", 4, 3],
    ["ok", 4 + 3 * 86400000, 4],
    ["miss", 5 + 3 * 86400000, 1],
  ]) {
    grades = decode(encode({ [q.id]: update(grades[q.id], grade, time) })).grades;
    assert.equal(status(grades, q), level);
  }
});

test("Při vybavování se převodní hodnoty ani názvy témat neukazují předem", () => {
  for (const [lesson, id, value] of [
    [1, "scale", "150"],
    [7, "gravity", "1,62"],
  ]) {
    const unit = units.find((t) => t.id === id && t.question.lesson === lesson);
    const q = unit.question;
    assert.ok(fits(value, q.answers, q.tolerance));
    assert.ok(!q.title.includes(value));
    assert.ok(!q.title.includes(q.answers[0]));
    assert.equal(q.mode, 2);
    const transfer = deck.find((item) => item.topic === q.id && item.variant);
    assert.ok(transfer && !transfer.title.includes(value));
  }
  for (const topic of units.keys()) {
    const link = viewUrl(home, { tab: 4, topic, step: 2 });
    assert.match(link.pathname, /^\/learn\/recall\/\d+$/);
  }
});

test("Horizon Academy otevře i původní zálohy Astro AK1", () => {
  const data = JSON.parse(encode({ ly: update(undefined, "ok", 123) }));
  assert.equal(data.format, "horizon-academy");
  const old = JSON.stringify({ ...data, format: "astro-ak1" });
  assert.deepEqual(decode(old), decode(JSON.stringify(data)));
});
