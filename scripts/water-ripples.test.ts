import { test } from "node:test";
import assert from "node:assert/strict";
import { WaterRipples } from "../src/components/sections/home-v2/water-ripples.ts";

test("a tap dips, rebounds, spreads outward and settles", () => {
  const water = new WaterRipples(1366, 830);
  water.disturb(0.5, 0.5, 1);
  water.advance(40);
  assert.ok(water.sample(0.5, 0.5) < 0);
  assert.equal(water.sample(0.62, 0.5), 0);
  water.advance(100);
  assert.ok(water.sample(0.5, 0.5) > 0);
  water.advance(100);
  assert.ok(Math.abs(water.sample(0.62, 0.5)) > 0.01);
  water.advance(2500);
  assert.equal(water.sample(0.62, 0.5), 0);
});

test("frame cadence does not change propagation and reset clears all motion", () => {
  const fast = new WaterRipples(390, 844);
  const slow = new WaterRipples(390, 844);
  for (const water of [fast, slow]) water.disturb(0.4, 0.7, 1);
  for (let i = 0; i < 16; i++) fast.advance(8);
  for (let i = 0; i < 4; i++) slow.advance(32);
  assert.equal(fast.sample(0.5, 0.7), slow.sample(0.5, 0.7));
  fast.reset();
  fast.advance(32);
  assert.equal(fast.sample(0.5, 0.7), 0);
});
