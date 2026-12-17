import assert from "node:assert/strict";
import { test } from "node:test";

import { fits, update } from "../app/review.mjs";
test("Čeština a desetinná čárka", () => {
  assert.ok(fits(" BYK ", ["Býk"]));
  assert.ok(fits("129,6", ["130"], 0.5));
  for (const n of ["1 400 000", "1\u00a0400\u00a0000", "1\u202f400\u202f000"])
    assert.ok(fits(n, ["1400000"], 0));
  assert.ok(!fits("14 00 000", ["1400000"], 0));
  for (const s of ["", "130N", "129", "1.3e2"]) assert.ok(!fits(s, ["130"], 0.5));
});
test("Samostatný úspěch prodlouží interval, nápověda se nepočítá", () => {
  const a = update(null, "ok", 0),
    b = update(a, "ok", a.due);
  assert.equal(b.due, a.due + 3 * 86400000);
  assert.equal(update(b, "help", b.due).correct, 2);
  assert.equal(update(b, "miss", b.due).due, b.due + 600000);
});
