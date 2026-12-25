import test from "node:test";
import assert from "node:assert/strict";

import { COMPLETION_CLARITY, COMPLETION_CONFIDENCE, evaluateSignal } from "../js/signal-engine.js";
import { STAGES } from "../js/stages.js";

const textLookup = (key) => key;

function controlsFor(stage) {
  return {
    power: stage.target.power,
    phase: stage.target.phase,
    freq: stage.target.freq,
    fine: stage.target.fine,
    gain: stage.target.gain,
    colorR: stage.target.colorR,
    colorG: stage.target.colorG,
    colorB: stage.target.colorB,
    patches: [...stage.target.routes],
  };
}

test("exact stage configuration completes the stage", () => {
  for (const stage of STAGES) {
    const result = evaluateSignal(stage, controlsFor(stage), "en", textLookup);

    assert.equal(result.clarity, 100);
    assert.equal(result.confidence, 100);
    assert.equal(result.completed, true);
  }
});

test("an off-power receiver does not complete", () => {
  const stage = STAGES[0];
  const controls = { ...controlsFor(stage), power: false };
  const result = evaluateSignal(stage, controls, "en", textLookup);

  assert.equal(result.completed, false);
  assert.equal(result.clarity, 84);
  assert.ok(result.hints.includes("hintPowerOff"));
});

test("route matching rewards exact routes and penalizes extra cables", () => {
  const stage = STAGES[4];
  const exact = evaluateSignal(stage, controlsFor(stage), "en", textLookup);
  const extra = evaluateSignal(
    stage,
    { ...controlsFor(stage), patches: [...stage.target.routes, "ANT->ANT", "PRE->PRE"] },
    "en",
    textLookup
  );
  const missing = evaluateSignal(stage, { ...controlsFor(stage), patches: [] }, "en", textLookup);

  assert.equal(exact.clarity, 100);
  assert.ok(extra.clarity < exact.clarity);
  assert.ok(missing.clarity < extra.clarity);
});

test("completion thresholds are enforced", () => {
  assert.equal(COMPLETION_CLARITY, 88);
  assert.equal(COMPLETION_CONFIDENCE, 84);
});
