import {describe, test} from "node:test";
import assert from "node:assert/strict";
import {isVariant, resolveVariant} from "./quickLead.mjs";

const run = args => resolveVariant({mode: "running", random: 0, ...args});

describe("resolveVariant", () => {
  test("splits new visitors in half", () => {
    assert.deepEqual(run({random: 0.49}), {variant: "control", save: true});
    assert.deepEqual(run({random: 0.5}), {variant: "quick", save: true});
  });
  test("keeps a stored arm", () => {
    assert.deepEqual(run({stored: "quick", random: 0.1}), {
      variant: "quick",
      save: false,
    });
  });
  test("re-assigns a junk stored value", () => {
    assert.deepEqual(run({stored: "banana", random: 0.9}), {
      variant: "quick",
      save: true,
    });
  });
  test("an override wins and is saved", () => {
    assert.deepEqual(run({stored: "quick", override: "control"}), {
      variant: "control",
      save: true,
    });
    assert.equal(run({stored: "quick", override: "quick"}).save, false);
    assert.equal(run({stored: "quick", override: "nope"}).variant, "quick");
  });
  test("an ended test gives everyone the winning arm", () => {
    assert.deepEqual(
      resolveVariant({stored: "control", override: "control", random: 0, mode: "quick"}),
      {variant: "quick", save: false},
    );
  });
});

test("isVariant", () => {
  assert.equal(isVariant("quick"), true);
  assert.equal(isVariant("other"), false);
  assert.equal(isVariant(undefined), false);
});
