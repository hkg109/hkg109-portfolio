import test from "node:test";
import assert from "node:assert/strict";
import { sectionTarget } from "./pager.mjs";

const s = [
  { top: 0, height: 700 },
  { top: 700, height: 1400 },
  { top: 2100, height: 700 },
];
test("moves one section at a time and scrolls tall sections normally", () => {
  assert.equal(sectionTarget(s, 0, 700, 1), 700);
  assert.equal(sectionTarget(s, 700, 700, 1), null);
  assert.equal(sectionTarget(s, 1400, 700, 1), 2100);
  assert.equal(sectionTarget(s, 2100, 700, -1), 1400);
  assert.equal(sectionTarget(s, 1400, 700, -1), null);
  assert.equal(sectionTarget(s, 700, 700, -1), 0);
  assert.equal(sectionTarget(s, 0, 700, -1), null);
  assert.equal(sectionTarget(s, 2100, 700, 1), null);
});
