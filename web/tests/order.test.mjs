import assert from "node:assert/strict";
import { test } from "node:test";

import { chart, units, variant } from "../app/course.ts";
import { readView, viewUrl } from "../app/navigation.ts";
import { firstShuffle, movable, permutations, predictionOrder, starOrder } from "../app/order.ts";
import { deck } from "../content/deck.ts";
import fields from "../content/fields.json" with { type: "json" };

test("Odhad zachová správnou odpověď, pevné pořadí a poslední souhrnnou volbu", () => {
  for (const item of units) {
    assert.ok([undefined, "fixed", "keepLast"].includes(item.choiceOrder));
    const indices = item.choices.map((_, i) => i);
    const variants = new Set();
    const count = permutations(movable(item));
    for (let seed = 0; seed < count; seed++) {
      const order = predictionOrder(item, seed);
      assert.deepEqual(
        order.toSorted((a, b) => a - b),
        indices,
      );
      assert.ok(order.includes(item.correct));
      if (item.choiceOrder === "fixed") assert.deepEqual(order, indices);
      if (item.choiceOrder === "keepLast") assert.equal(order.at(-1), indices.at(-1));
      variants.add(order.join());
    }
    assert.equal(variants.size, count);
  }
});
test("Čtyři hvězdy umožňují všech 24 pořadí, starší odkazy zachovají rotaci", () => {
  const orders = new Set();
  for (let seed = 0; seed < firstShuffle; seed++)
    assert.equal(starOrder(seed, 329).indexOf(0), (329 + seed) % 4);
  for (let i = 0; i < 24; i++) orders.add(starOrder(firstShuffle + i, 329).join());
  assert.equal(orders.size, 24);
});
test("Na každé slepé mapě lze vylosovat každé pořadí a znovu je otevřít", () => {
  for (const task of deck.filter((q) => q.region)) {
    const options = fields.filter((f) => f.includes(task.region));
    for (let seed = 0; seed < firstShuffle; seed++) {
      const field = options[seed % options.length];
      assert.deepEqual(
        chart(variant(task, seed)),
        field.map((_, i) => field[(seed + i) % field.length]),
      );
    }
    for (const [index, field] of options.entries()) {
      const orders = new Set();
      for (let i = 0; i < permutations(field.length); i++) {
        const q = variant(task, firstShuffle + 5 * (i * options.length + index));
        const order = chart(q);
        assert.deepEqual(order.toSorted(), field.toSorted());
        assert.equal(order[Number(q.answers[0]) - 1], task.region);
        const url = viewUrl(new URL("https://example.org"), { tab: 0, mode: 3, question: q });
        assert.deepEqual(chart(readView(url).question), order);
        orders.add(order.join());
      }
      assert.equal(orders.size, permutations(field.length));
    }
  }
});
