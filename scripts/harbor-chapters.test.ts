import assert from "node:assert/strict";
import test from "node:test";
import { CHAPTERS, HarborLayout3D, STEP_IDS, STEP_LENGTH, StoryCues, chapterFor, sceneAt, storyFromLinear } from "../src/components/harbor/story-model.ts";

test("both rivals clear the quay and one is overtaken offshore after delivery", () => {
  const layout = HarborLayout3D;
  const { x: quayX, z: quayZ } = layout.DOCK;
  let passes = 0;
  let ahead = false;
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
    assert.ok(lead.x > boat.x);
    if ((boat.x > other.x) !== ahead) {
      assert.ok(s > 5 && s < 6);
      ahead = !ahead;
      passes++;
    }
  }
  assert.equal(passes, 1);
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

test("the shipyard delivers the new page when the crane finishes lowering the update", () => {
  const delivery = StoryCues.cue("build", 1);
  for (const u of [delivery - 0.05, delivery, delivery + 0.1, delivery - 0.05]) {
    const beat = StoryCues.beatAt(u);
    const scene = sceneAt(storyFromLinear(u), u);
    assert.equal(chapterFor(beat.step), 4);
    assert.equal(beat.sub >= 1, scene.crane === 1);
  }
});

test("mobile labels hold their framing and the crane reverses to its starting still", () => {
  for (const progress of [0, .25, .75, 1, .75, .25, 0]) {
    for (const step of [0, 1, 2, 4]) {
      const u = StoryCues.vignette(step, progress);
      assert.equal(storyFromLinear(u), step);
      if (step !== 4) continue;
      const scene = sceneAt(step, u);
      assert.equal(scene.crane === 1, progress >= .75);
      if (progress === 0) {
        assert.equal(u, StoryCues.vignette(step));
        assert.equal(scene.crane, 0);
      }
      if (progress === 1) assert.ok(scene.hook > .999);
    }
  }
});
