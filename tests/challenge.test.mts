// The Power Challenge shows engine numbers; this pins them so the UI can never drift from the simulation.
import test from "node:test";
import assert from "node:assert/strict";
import { challengeFigures } from "../web/src/pages/challenge/figures.ts";
import { POINTS, SCENES, ratingFor } from "../web/src/pages/challenge/content.ts";

test("challenge figures equal the engine output", () => {
  const f = challengeFigures();
  assert.equal(f.planned, 100_000); assert.equal(f.cut, 65_000); assert.equal(f.replacement, 35_000); assert.equal(f.cutPct, 35);
  assert.equal(f.primaryDelivered, 3.5); assert.equal(f.alternativeDelivered, 4.25);
  assert.equal(f.originalCost, 350_000); assert.equal(f.revisedCost, 376_250); assert.equal(f.premium, 26_250);
  assert.equal(f.cut * f.primaryDelivered + f.replacement * f.alternativeDelivered, f.revisedCost);
});
test("challenge scoring: one best, one partial, one wrong per scene; max 100", () => {
  assert.equal(SCENES.length, 4);
  for (const s of SCENES) assert.deepEqual(s.answers.map((a) => a.kind).sort(), ["best", "partial", "wrong"]);
  assert.equal(SCENES.length * POINTS.best, 100);
  assert.equal(ratingFor(100), "Strong Operator"); assert.equal(ratingFor(85), "Strong Operator"); assert.equal(ratingFor(70), "Rising Operator");
  assert.equal(ratingFor(50), "Rising Operator"); assert.equal(ratingFor(40), "Every expert started here"); assert.equal(ratingFor(0), "Every expert started here");
});
