import assert from "node:assert/strict";
import { test } from "node:test";

import lines from "../public/constellations.lines.json" with { type: "json" };
import stars from "../public/stars.6.json" with { type: "json" };
import {
  topicIndex,
  units,
  variant,
  readView,
  viewUrl,
  letterPoints,
  project,
  atlas,
  deck,
  skills,
} from "./ak1.mjs";

const tasks = deck.filter((q) => q.sky);
test("Každé souhvězdí má pět dovedností s vlastním odkazem a výkladem", () => {
  assert.equal(atlas.length, 20);

  for (const { question } of atlas) {
    const group = tasks.filter((q) => q.sky.code === question.map);
    assert.deepEqual(
      Array.from(new Set(group.map((q) => q.sky.kind))).toSorted(),
      [...skills].toSorted(),
    );
    const targets = group.filter((q) => q.sky.kind === "locate");
    assert.ok(targets.some((q) => !q.sky.areas));
    assert.equal(new Set(targets.map((q) => q.sky.name)).size, targets.length);
    for (const q of group) {
      assert.equal(units[topicIndex(q)].question.id, question.id);
      const mode = 5 + skills.indexOf(q.sky.kind);
      for (let seed = 0; seed < 44; seed++) {
        const item = variant(q, seed);
        const url = viewUrl(new URL("https://example.org"), { tab: 0, mode, question: item });
        const view = readView(url);
        assert.equal(view.mode, mode);
        assert.deepEqual(view.question, item);
      }
    }
  }
});
test("Směry a označení hvězd odpovídají promítnuté mapě", () => {
  for (const q of tasks) {
    const { sky } = q;
    const field = project(
      stars.features,
      lines.features.filter((g) => g.id === sky.code),
      0,
      sky,
    );
    for (const pt of field.pins) {
      assert.ok(
        pt.every((v) => v > 60 && v < 440),
        q.id,
      );
      if (!sky.areas)
        assert.ok(
          field.stars.some((s) => s[0] === pt[0] && s[1] === pt[1]),
          q.id,
        );
    }
    if (sky.kind === "navigate") {
      const [[x, y], [a, b]] = field.pins;
      const compass = (Math.round((Math.atan2(x - a, y - b) * 4) / Math.PI) + 8) % 8;
      assert.equal(compass, sky.bearing, q.id);
      assert.ok(q.answers.includes(["S", "SV", "V", "JV", "J", "JZ", "Z", "SZ"][compass]), q.id);
    }
    if (sky.kind === "locate") {
      assert.equal(field.candidates.length, 4, q.id);
      for (let seed = 0; seed < 44; seed++) {
        const key = variant(q, seed).answers[0];
        const markers = letterPoints(field, variant(q, seed));
        assert.deepEqual(markers["ABCD".indexOf(key)], field.pins[0]);
        for (const [i, [x, y]] of markers.entries()) {
          if (!sky.areas) assert.ok(field.stars.some((s) => s[0] === x && s[1] === y));
          assert.ok(markers.every(([a, b], j) => i === j || Math.hypot(a - x, b - y) > 85));
        }
      }
    }
  }
});
