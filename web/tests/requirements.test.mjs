import assert from "node:assert/strict";
import { test } from "node:test";

import { fits } from "../app/review.mjs";
import { deck, topicIndex, units } from "./ak1.mjs";

test("Číselné údaje z přednášek mají výklad i otázku bez předvyplněné hodnoty", () => {
  for (const [id, input, wrong] of [
    ["solar-mass", "2e30", "2e29"],
    ["solar-size", "1,4", "0,7"],
    ["solar-temperature", "5 800", "580"],
    ["mercury-axis", "0,4", "0,04"],
    ["earth-radius", "6 378", "12756"],
    ["earth-full", "6*10^24", "6e25"],
    ["moon-distance", "380 000", "38 000"],
    ["moon-mass-ratio", "81", "8"],
    ["mars-scale", "10", "50"],
    ["jupiter-size", "140 000", "14 000"],
    ["jupiter-earth", "11", "110"],
  ]) {
    const q = deck.find((item) => item.id === id);
    assert.ok(q, id);
    const unit = units[topicIndex(q)];
    assert.ok(unit.why && unit.source && q.source, id);
    assert.ok(fits(input, q.answers, q.tolerance), id);
    assert.ok(!fits(wrong, q.answers, q.tolerance), id);
    assert.ok(!q.title.includes(input), id);
  }
});
test("Hmotnost lze zapsat s exponentem a volitelnou jednotkou kg", () => {
  const { answers } = deck.find((q) => q.id === "solar-mass");
  for (const input of ["2 × 10³⁰ kg", "1,99e30", "2 x 10^30", "2E+30 kg", "2·10³⁰"])
    assert.ok(fits(input, answers), input);
  for (const input of ["2e30 g", "2", "30", "2 kg", "2 x 1030", "2e3000"])
    assert.ok(!fits(input, answers), input);
});
test("Mapové úlohy obsahují všechny objekty z obou seznamů AK1", () => {
  for (const id of ["m31", "m42", "m45", "hyades", "m2", "m15", "m33", "double"]) {
    const q = deck.find((item) => item.id === "area-" + id);
    assert.equal(q.sky.areas.length, 4);
    assert.equal(q.sky.kind, "locate");
    assert.equal(units[topicIndex(q)].question.map, q.sky.code);
  }
});

test("Každou hvězdu jmenovanou v přehledech AK1 lze ukázat na slepé mapě", () => {
  const names = new Set(
    deck.filter((q) => q.sky?.kind === "locate" && !q.sky.areas).map((q) => q.sky.name),
  );
  for (const name of [
    "Scheat",
    "Enif",
    "Alpheratz",
    "Mirach",
    "Almach",
    "Mirfak",
    "Algol",
    "Hamal",
    "Menkar",
    "Diphda",
    "Mira",
    "Fomalhaut",
    "Aldebaran",
    "Betelgeuse",
    "Rigel",
    "Sirius",
    "Procyon",
    "Pollux",
    "Castor",
    "Capella",
  ])
    assert.ok(names.has(name), name);
});
