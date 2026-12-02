import {describe, test} from "node:test";
import assert from "node:assert/strict";
import {compareArms} from "./readout.mjs";

const near = (actual, expected, tolerance = 0.001) =>
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} is not near ${expected}`);

describe("compareArms", () => {
  test("equal arms show no lift and a coin-flip p", () => {
    const r = compareArms({
      control: {exposed: 200, leads: 10, quizLeads: 10},
      quick: {exposed: 200, leads: 10, quizLeads: 6, quickLeads: 4},
    });
    assert.equal(r.lift, 0);
    near(r.p, 0.5);
    assert.equal(r.quickShare, 0.5);
    assert.deepEqual(r.quick, {exposed: 200, leads: 10, quizLeads: 6, quickLeads: 4, rate: 0.05});
    assert.equal(r.control.quickLeads, 0);
  });
  test("a doubling matches a hand calculation", () => {
    // 20/400 vs 40/400: pooled 0.075, se 0.018625, z 2.6846, one-sided p 0.0036
    const r = compareArms({
      control: {exposed: 400, leads: 20},
      quick: {exposed: 400, leads: 40},
    });
    near(r.lift, 1);
    near(r.p, 0.0036, 0.0002);
  });
  test("a worse quick arm gets a p above one half", () => {
    const r = compareArms({
      control: {exposed: 400, leads: 40},
      quick: {exposed: 400, leads: 20},
    });
    near(r.lift, -0.5);
    assert.ok(r.p > 0.99);
  });
  test("missing data gives no lift or p", () => {
    assert.deepEqual(compareArms(undefined), {
      control: {exposed: 0, leads: 0, quizLeads: 0, quickLeads: 0, rate: null},
      quick: {exposed: 0, leads: 0, quizLeads: 0, quickLeads: 0, rate: null},
      exposed: 0,
      quickShare: null,
      lift: null,
      p: null,
    });
    const oneArm = compareArms({quick: {exposed: 50, leads: 3}});
    assert.equal(oneArm.lift, null);
    assert.equal(oneArm.p, null);
    const noLeads = compareArms({control: {exposed: 50}, quick: {exposed: 50}});
    assert.equal(noLeads.lift, null);
    assert.equal(noLeads.p, null);
    const noControlLeads = compareArms({control: {exposed: 50}, quick: {exposed: 50, leads: 5}});
    assert.equal(noControlLeads.lift, null);
    assert.ok(noControlLeads.p < 0.05);
  });
});
