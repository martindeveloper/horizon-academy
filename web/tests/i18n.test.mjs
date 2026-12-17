import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

import { ui } from "../i18n/index.ts";

test("Popisky a hlášky v komponentách používají slovník", () => {
  for (const file of readdirSync("app", { recursive: true }).filter((name) =>
    name.endsWith(".tsx"),
  )) {
    const source = readFileSync("app/" + file, "utf8");
    assert.doesNotMatch(
      source,
      /\b(?:aria-label|aria-description|title|placeholder|alt)\s*=\s*\{?\s*["'`]/u,
      file,
    );
    assert.doesNotMatch(source, /\b(?:confirm|alert|setMessage|tell)\(\s*["'`][^"'`]/u, file);
  }
});

test("Český slovník zachovává jednotky a desetinnou čárku", () => {
  assert.equal(ui.answer.feedback(ui.answer.ok, "129.6", "N"), "Správně · 129,6 N");
  assert.equal(ui.answer.feedback(ui.answer.miss, "Andromeda"), "Správná odpověď · Andromeda");
});
