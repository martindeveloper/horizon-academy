import assert from "node:assert/strict";
import { test } from "node:test";

import { homeTab, questionCode, readView, viewUrl } from "../app/navigation.ts";
import { deck } from "../content/deck.ts";
import topics from "../content/learn.json" with { type: "json" };
const base = new URL("https://example.org/?ref=ak1#top");
test("Domovská stránka nevybírá úlohu a logo vede zpět na kořen", () => {
  const home = { tab: homeTab };
  assert.deepEqual(readView(base), home);
  const practice = new URL("/practice/mixed/77", base);
  assert.equal(readView(practice).question.number, 77);
  assert.equal(viewUrl(practice, home).pathname, "/");
  assert.equal(readView(new URL("/practice", base)).tab, 0);
  assert.equal(readView(new URL("/?tab=trenink", base)).tab, 0);
});
test("Odkazy na úlohy jsou jednoznačné i v režimech a lekcích", () => {
  assert.equal(new Set(deck.map((q) => questionCode(q.id))).size, deck.length);
  for (const question of deck) {
    for (const filter of [{ mode: question.mode }, { lesson: question.lesson }, {}]) {
      const link = viewUrl(base, { tab: 0, question, ...filter });
      const result = readView(link);
      assert.equal(result.question, question);
      assert.equal(result.mode, filter.mode ?? -1);
      assert.equal(result.lesson, filter.lesson ?? 0);
    }
  }
});
test("Témata a kroky učení lze otevřít přímo", () => {
  for (const topic of topics.keys())
    for (const step of [0, 1, 2]) {
      const view = { tab: 4, topic, step };
      assert.deepEqual(readView(viewUrl(base, view)), view);
    }
});
test("Přepnutí záložky odstraní staré filtry a zachová cizí parametry", () => {
  for (const tab of [1, 2, 3, 5]) {
    const url = viewUrl(viewUrl(base, { tab: 0, question: deck[0], mode: 0 }), { tab });
    assert.deepEqual(readView(url), { tab });
    assert.deepEqual([...url.searchParams.keys()], ["ref"]);
    assert.equal(url.hash, "#top");
  }
  const invalid = new URL("?tab=xyz&lekce=xyz&rezim=xyz&uloha=xyz", base);
  assert.deepEqual(readView(invalid), { tab: 0, mode: -1, lesson: 0, question: undefined });
  const incompatible = viewUrl(base, { tab: 0, mode: 1, question: deck.find((q) => q.mode === 0) });
  assert.equal(readView(incompatible).question, undefined);
});
