import assert from "node:assert/strict";
import { test } from "node:test";

import fields from "../content/courses/ak1/fields.json" with { type: "json" };
import lines from "../public/constellations.lines.json" with { type: "json" };
import stars from "../public/stars.6.json" with { type: "json" };
import lectureFigures from "./ak1-figures.json" with { type: "json" };
import { chart, variant, anchors, project, projection, deck } from "./ak1.mjs";

const figures = new Map(lines.features.map((g) => [g.id, g]));
const codes = Object.keys(anchors).toSorted((a, b) => a.localeCompare(b));
test("Obě sady pokrývají stejná souhvězdí a hvězdy odpovídají názvům", () => {
  const identifiers = {
    Ori: 27989,
    Tau: 21421,
    CMa: 32349,
    CMi: 37279,
    Gem: 37826,
    Aur: 24608,
    Lep: 25985,
    Eri: 7588,
    Peg: 113881,
    And: 5447,
    Per: 15863,
    Cas: 3179,
    Cep: 105199,
    Ari: 9884,
    Psc: 9487,
    Aqr: 106278,
    Cap: 107556,
    Tri: 10064,
    Cet: 14135,
    PsA: 113368,
  };
  const hip = new Map(stars.features.map((s) => [String(s.geometry.coordinates), s.id]));
  for (const prop of ["map", "region"])
    assert.deepEqual(
      deck
        .map((q) => q[prop])
        .filter(Boolean)
        .toSorted((a, b) => a.localeCompare(b)),
      codes,
    );
  for (const code of codes) {
    const q = deck.find((item) => item.map === code);
    const task = deck.find((item) => item.region === code);
    assert.ok(task.title.includes(q.atlas.name), code);
    assert.ok(q.answers.includes(q.atlas.name), code);
    assert.ok(
      figures
        .get(code)
        .geometry.coordinates.flat()
        .some((p) => hip.get(String(p)) === identifiers[code]),
      code,
    );
    for (let seed = 0; seed < 20; seed++) {
      const v = variant(task, seed);
      assert.equal(chart(v)[Number(v.answers[0]) - 1], code);
    }
  }
});
test("Sever je nahoře a východ vlevo i při přechodu přes 0°", () => {
  const sky = projection([0, 0], 0);
  assert.ok(sky([1, 0])[0] < 0 && sky([359, 0])[0] > 0 && sky([0, 1])[1] < 0);
  for (const { focus } of Object.values(anchors)) {
    for (const angle of [0, 0.46, 0.85, Math.PI]) {
      assert.ok(Math.hypot(...projection(focus, angle)(focus)) < 1e-8);
    }
  }
});
test("V každém natočení leží značky uvnitř mapy a spojnice končí na hvězdách", () => {
  for (const field of fields) {
    for (let i = -2; i <= 2; i++) {
      const result = project(
        stars.features,
        field.map((k) => figures.get(k)),
        i * 0.18,
      );
      const points = new Set(result.stars.map(String));
      for (const { center, paths } of result.groups) {
        assert.ok(
          center.every((v) => v > 26 && v < 474),
          String(center),
        );
        assert.ok(center[0] < 400 || center[1] > 100);
        for (const pt of paths.flat()) assert.ok(points.has(String(pt)), String(pt));
        for (const other of result.groups)
          if (other.center !== center)
            assert.ok(Math.hypot(center[0] - other.center[0], center[1] - other.center[1]) > 48);
      }
    }
  }
});

// Na směru kreslení ani rozdělení čáry na více cest nezáleží.
function edges(paths) {
  return paths
    .flatMap((path) => path.slice(1).map((b, i) => [Math.min(path[i], b), Math.max(path[i], b)]))
    .toSorted(([a, b], [c, d]) => a - c || b - d);
}

test("Spojnice všech souhvězdí AK1 odpovídají záběrům z přednášek", () => {
  const hip = new Map(stars.features.map((s) => [String(s.geometry.coordinates), s.id]));
  assert.deepEqual(
    Object.keys(lectureFigures).toSorted((a, b) => a.localeCompare(b)),
    codes,
  );
  for (const code of codes) {
    const { paths, time } = lectureFigures[code];
    const actual = figures
      .get(code)
      .geometry.coordinates.map((line) => line.map((point) => hip.get(String(point))));
    assert.deepEqual(edges(actual), edges(paths), code + " · " + time);
  }
});
