import assert from "node:assert/strict";
import test from "node:test";
import { CHAPTERS, HarborLayout3D, STEP_IDS, STEP_LENGTH, StoryCues, chapterFor, advanceRefit, boatLengthScale, boatHeightScale, sceneAt, storyFromLinear } from "../src/components/harbor/story-model.ts";

test("seven competitors sail in separate lanes through the opening reach", () => {
  const fleet = HarborLayout3D.RIVALS;
  assert.equal(fleet.length, 7);
  for (let i = 0; i <= 600; ++i) {
    const s = i / 200;
    const boats = [HarborLayout3D.boatAt(s), ...fleet.map((_, index) => HarborLayout3D.rivalAt(index, s))];
    for (const [j, boat] of boats.entries()) {
      for (const other of boats.slice(j + 1)) {
        assert.ok(Math.hypot(other.x - boat.x, other.z - boat.z) > 4, `overlapping lanes at ${s}`);
      }
    }
  }
});

test("each leader is passed once, with the final overtake in Impact", () => {
  const layout = HarborLayout3D;
  const { x: quayX, z: quayZ } = layout.DOCK;
  const passes: number[] = [];
  let aheadOf = 0;
  for (let i = 0; i <= 1400; i++) {
    const s = i / 200;
    const boat = layout.boatAt(s);
    const lead = layout.rivalAt(0, s);
    const other = layout.rivalAt(1, s);
    for (const rival of [lead, other]) {
      assert.ok(Math.hypot(rival.x - boat.x, rival.z - boat.z) > 4);
      // The modeled quay extends 18 m along the coast and 11 m inland.
      assert.ok(rival.x < quayX - 2 || rival.x > quayX + 20 || rival.z > quayZ || rival.z < quayZ - 15);
    }
    assert.ok(Math.hypot(lead.x - other.x, lead.z - other.z) > 4);
    assert.ok(lead.x > other.x);
    const position = Number(boat.x > other.x) + Number(boat.x > lead.x);
    if (position !== aheadOf) {
      assert.equal(position, aheadOf + 1);
      passes.push(s);
      aheadOf = position;
    }
  }
  assert.equal(passes.length, 2);
  assert.ok(passes[0] > 5 && passes[0] < 6);
  assert.ok(passes[1] > 6.2 && passes[1] < 6.8);
  assert.ok(layout.boatAt(7).x - layout.rivalAt(0, 7).x > 5);
});

test("the four reading stops stay aligned with the harbor path in either direction", () => {
  assert.deepEqual(CHAPTERS.map((i) => STEP_IDS[i]), ["find", "evidence", "build", "review"]);
  const expected = [0, 1, 2, 2, 4, 4, 6, 6];
  for (const step of [...STEP_IDS.keys(), ...Array.from(STEP_IDS.keys()).reverse()]) {
    assert.ok(STEP_LENGTH[STEP_IDS[step]] > 0);
    for (const offset of [-0.49, 0, 0.49]) {
      assert.equal(chapterFor(StoryCues.beatAt(step + offset).step), expected[step]);
    }
  }
});

test("the build plays through at a stopped scroll position and settles in under a second", () => {
  const u = StoryCues.cue("build", 1);
  for (const fps of [24, 60, 120]) {
    let progress = 0;
    for (let i = 1; i <= fps; i++) {
      progress = advanceRefit(progress, u, 1 / fps, false);
      assert.equal(progress === 1, i / fps >= .64);
    }
    for (let i = 0; i < fps / 2; i++) progress = advanceRefit(progress, u - .02, 1 / fps, false);
    assert.equal(progress, 0);
  }
});

test("the rig follows the hull, overshoots, then settles and stays upgraded", () => {
  assert.ok(boatLengthScale(.27) > boatLengthScale(0));
  assert.ok(boatHeightScale(.27) < boatHeightScale(0));
  assert.ok(boatHeightScale(.63) > boatHeightScale(1));
  assert.equal(advanceRefit(.4, 5, .016, false), 1);
  assert.equal(advanceRefit(.4, 3, .016, false), 0);
  assert.equal(advanceRefit(1, StoryCues.REFIT_END, .016, true), 1);
});

test("the settled scene and the build cue agree", () => {
  const delivery = StoryCues.cue("build", 1);
  for (const u of [delivery - 0.05, delivery, delivery + 0.1, delivery - 0.05]) {
    const beat = StoryCues.beatAt(u);
    const scene = sceneAt(storyFromLinear(u), u);
    assert.equal(chapterFor(beat.step), 4);
    assert.equal(beat.sub >= 1, scene.refit === 1);
  }
});

test("the boat grows only at the berth and retains the upgrade through the pass", () => {
  const fit = StoryCues.cue("build", 1);
  for (const u of [0, 1, 3.72, 3.84, fit - .05, fit, 4.32, 5.5, 6, 6.5, 7, 4, 3]) {
    const s = storyFromLinear(u);
    const scene = sceneAt(s, u);
    if (s < 4) assert.equal(scene.refit, 0);
    if (u >= fit) assert.equal(scene.refit, 1);
    if (scene.refit > 0 && scene.refit < 1) assert.equal(s, 4);
    if (s <= 6) assert.equal(scene.pass, 0);
    if (s === 7) assert.equal(scene.pass, 1);
  }
  assert.ok(boatLengthScale(1) > 1.5 * boatLengthScale(0));
  assert.ok(boatHeightScale(1) > 1.5 * boatHeightScale(0));
});

test("the mobile refit reverses to its starting still", () => {
  for (const progress of [0, .25, .75, 1, .75, .25, 0]) {
    for (const step of [0, 1, 2, 4]) {
      const u = StoryCues.vignette(step, progress);
      assert.equal(storyFromLinear(u), step);
      if (step !== 4) continue;
      const scene = sceneAt(step, u);
      assert.equal(scene.refit === 1, progress >= .75);
      if (progress === 0) {
        assert.equal(u, StoryCues.vignette(step));
        assert.equal(scene.refit, 0);
      }
    }
  }
});
