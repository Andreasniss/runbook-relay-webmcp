import assert from "node:assert/strict";
import test from "node:test";
import { cases, resultFacts } from "../app/challenge/cases.mjs";

test("the prediction key agrees with the recorded outcomes", () => {
  const [lost, partial, health] = cases;
  for (const item of cases) {
    assert.equal(item.choices.filter((choice) => choice === item.answer).length, 1);
    assert.equal(item.record.executionRows, 1);
  }
  assert.equal(lost.record.responseLoss, "after commit");
  assert.equal(lost.record.resourceVersionUnchanged, true);
  assert.equal(lost.answer, "One");
  assert.equal(partial.record.executed, false);
  assert.equal(partial.record.recoveryRequired, true);
  assert.equal(partial.answer, "Review what needs recovery");
  assert.equal(health.record.executed, true);
  assert.equal(health.record.status, "monitoring");
  assert.equal(health.answer, "No, keep monitoring");
});

test("replay, recovery required and service health are separate facts", () => {
  const [lost, partial, health] = cases.map(({ record }) => Object.fromEntries(resultFacts(record)));
  assert.equal(lost.Replayed, "Yes");
  assert.equal(lost["Service recovered"], "Unknown");
  assert.equal(partial.Replayed, "Yes");
  assert.equal(partial["Recovery needed"], "Yes");
  assert.equal(health.Replayed, "Unknown");
  assert.equal(health["Service recovered"], "No");
});
