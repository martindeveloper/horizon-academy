import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { decode, encode } from "../app/progress.ts";
import { fits, update } from "../app/review.mjs";
import { checkDeck, deck } from "../content/deck.ts";
test("Katalog, mapy a správné odpovědi", () => {
  const lessons = JSON.parse(readFileSync("content/lessons.json"));
  const lines = JSON.parse(readFileSync("public/constellations.lines.json"));
  assert.equal(new Set(deck.map((q) => q.id)).size, deck.length);
  for (const q of deck) {
    assert.ok(lessons.some((l) => l.number === q.lesson));
    if (q.map) assert.ok(lines.features.some((f) => f.id === q.map));
    assert.ok(fits(q.answers[0], q.answers, q.tolerance));
  }
  console.log(
    "Počty úloh",
    [0, 1, 2].map((m) => deck.filter((q) => q.mode === m).length),
  );
});

test("Opravy a změna pořadí zachovají pokrok podle ID", () => {
  const original = deck[0];
  const progress = update(undefined, "ok", 1700000000000);
  const backup = encode({ [original.id]: progress });
  const edited = checkDeck([
    deck[1],
    { ...original, title: "Nové znění", answers: ["Nová odpověď"] },
  ]);
  const { grades } = decode(backup);
  assert.deepEqual(grades[edited[1].id], progress);
  assert.equal(grades[edited[0].id], undefined);
});
test("Neplatné a duplicitní identifikátory se odmítnou", () => {
  const q = deck[0];
  for (const id of [q.id, "", " ", "__proto__", "constructor"])
    assert.throws(() => checkDeck([q, { ...q, id }]));
});

test("Učení používá stabilní úlohy a platné interaktivní kroky", () => {
  const topics = JSON.parse(readFileSync("content/learn.json"));
  assert.equal(new Set(topics.map((t) => t.question)).size, topics.length);
  for (const t of topics) {
    const q = deck.find((item) => item.id === t.question);
    assert.ok(q && t.choices[t.correct] && t.task && t.why && t.source);
    if (!q.map && !t.solution) {
      assert.ok(t.frames.length >= 2);
      for (const [label, value, percent, note] of t.frames)
        assert.ok(label && value && percent > 0 && percent <= 100 && note);
    }
  }
});
