import test from "node:test";
import assert from "node:assert/strict";

import {
  clampStage,
  createInitialState,
  defaultControls,
  serializeState,
} from "../js/state.js";

test("stage indices are clamped to available stages", () => {
  assert.equal(clampStage(-1), 0);
  assert.equal(clampStage(2), 2);
  assert.equal(clampStage(99), 4);
});

test("default controls start safely with power off", () => {
  const controls = defaultControls();

  assert.equal(controls.power, false);
  assert.equal(controls.phase, false);
  assert.deepEqual(controls.patches, []);
});

test("saved state restores only supported stage indices", () => {
  const state = createInitialState({
    stageIndex: 99,
    maxUnlockedStage: -5,
    controls: { power: true },
  });

  assert.equal(state.stageIndex, 4);
  assert.equal(state.maxUnlockedStage, 0);
  assert.equal(state.controls.power, true);
});

test("serializeState includes persistent progress fields", () => {
  const state = createInitialState();
  state.language = "en";
  state.attempts = 3;
  state.stageIndex = 2;
  state.maxUnlockedStage = 2;

  const serialized = serializeState(state);

  assert.equal(serialized.language, "en");
  assert.equal(serialized.attempts, 3);
  assert.equal(serialized.stageIndex, 2);
  assert.equal(serialized.maxUnlockedStage, 2);
});
