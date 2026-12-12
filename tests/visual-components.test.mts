// Static checks for the motion layer: keyframes exist, reduced motion is covered, no class collisions with gasops.css.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const motion = readFileSync(new URL("../web/src/gasops/motion.css", import.meta.url), "utf8");
const gasops = readFileSync(new URL("../web/src/gasops/gasops.css", import.meta.url), "utf8");
const classes = (css: string) => new Set([...css.matchAll(/\.(gx[a-z]*-[a-z0-9_-]+)/g)].map((m) => m[1]));

test("required keyframes are defined", () => {
  for (const k of ["breathe", "pulse", "ring-ripple", "draw-on", "equalizer", "orbit-dots", "shake"])
    assert.match(motion, new RegExp(`@keyframes gx-${k}\\b`), k);
});

test("motion.css classes do not collide with gasops.css", () => {
  const g = classes(gasops);
  const clash = [...classes(motion)].filter((c) => g.has(c));
  assert.deepEqual(clash, []);
});

test("reduced-motion block disables animated classes", () => {
  const i = motion.indexOf("@media (prefers-reduced-motion: reduce)");
  assert.ok(i > 0);
  const block = motion.slice(i);
  for (const c of [".gxm-orb-core", ".gxm-av-body", ".gx-fx-ripple", ".gx-fx-constraint-seg", ".gx-fx-alt-path"]) assert.ok(block.includes(c), c);
  assert.match(block, /animation:\s*none\s*!important/);
});
