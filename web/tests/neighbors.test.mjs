import assert from "node:assert/strict";
import { test } from "node:test";

import { neighbors, skyLabels } from "../app/skyGeometry.ts";
import { ui } from "../i18n/index.ts";
import lines from "../public/constellations.lines.json" with { type: "json" };
import stars from "../public/stars.6.json" with { type: "json" };
import { anchors, atlas, chart, deck, project } from "./ak1.mjs";

const groups = new Map(lines.features.map((g) => [g.id, g]));
const names = new Map(atlas.map((e) => [e.question.map, e.name]));
const matchingStars = (geometry) =>
  geometry.candidates
    .map((p) => geometry.stars.findIndex((pt) => String(pt) === String(p)))
    .map((i) => [geometry.magnitudes[i], geometry.colors[i]]);
test("Po odpovědi na Persea je vidět W Kasiopeji i celá Vozka s Capellou", () => {
  const q = deck.find((item) => item.region === "Per");
  assert.ok(!chart(q).includes("Aur"));
  const context = neighbors(anchors, q);
  for (const code of ["Cas", "Aur"]) assert.ok(context.includes(code));
  const capella = stars.features.find((s) => s.id === 24608).geometry.coordinates;
  assert.ok(
    groups
      .get("Aur")
      .geometry.coordinates.flat()
      .some((p) => String(p) === String(capella)),
  );
});

test("Okolí na mapách zachová pořadí možností a zobrazí celé pojmenované obrazce", () => {
  for (const q of deck.filter((item) => item.region || item.sky || item.map)) {
    const code = q.region ?? q.map ?? q.sky.code;
    const base = q.region ? chart(q) : [code];
    const context = neighbors(anchors, q);
    assert.ok(context.length > 0, q.id);
    if (q.sky?.kind === "between") assert.deepEqual(context, q.sky.ends);
    if (q.sky?.kind === "navigate") assert.deepEqual(context, [q.sky.origin]);
    const captions = new Map(
      [code, ...context].map((id) => [id, names.get(id) ?? ui.sky.nearbyNames[id]]),
    );
    for (const [id, name] of captions) assert.ok(name && groups.has(id), q.id + " " + id);
    const lookup = (id) => groups.get(id);
    for (const angle of q.region ? [-0.36, -0.18, 0, 0.18, 0.36] : [0]) {
      const args = [stars.features, base.map(lookup), angle, q.sky];
      const field = project(...args, context.map(lookup));
      assert.deepEqual(
        field.groups.map((g) => g.id),
        [...new Set([...base, ...context])],
        q.id,
      );
      for (const g of field.groups)
        for (const point of g.paths.flat())
          assert.ok(
            point.every((v) => v >= 40 && v <= 460),
            q.id,
          );
      const markers = q.region
        ? field.groups.slice(0, base.length).map((g) => g.center)
        : field.candidates;
      const labels = skyLabels(field, captions, markers);
      for (const { x, y, name } of labels) {
        assert.ok(x > name.length * 4 && x < 500 - name.length * 4 && y > 50 && y < 490, q.id);
        assert.ok(
          markers.every(([a, b]) => Math.abs(a - x) > name.length * 4 + 20 || Math.abs(b - y) > 26),
          q.id,
        );
      }
      if (q.sky?.kind === "locate") {
        const before = project(...args);
        assert.deepEqual(matchingStars(field), matchingStars(before), q.id);
      }
    }
  }
});
