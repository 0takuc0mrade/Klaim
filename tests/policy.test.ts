import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { evaluateEvidence, payoutPercentage } from "../src/policy.js";
import { sampleEvidence } from "../src/fixtures.js";

describe("payout boundaries", () => {
  for (const [hours, expected] of [
    [47, 0],
    [48, 25],
    [71, 25],
    [72, 50],
    [119, 50],
    [120, 75],
    [239, 75],
    [240, 100],
  ] as const) {
    it(`maps ${hours} hours to ${expected} percent`, () => {
      assert.equal(payoutPercentage(hours), expected);
    });
  }

  it("keeps the final decision deterministic", () => {
    const verdict = evaluateEvidence(sampleEvidence);
    assert.equal(verdict.eligible, true);
    assert.equal(verdict.payoutPercentage, 50);
    assert.equal(verdict.payoutAmountMinor, 6_250_000);
    assert.deepEqual(verdict.failureCodes, []);
  });

  it("rejects a non-qualifying status", () => {
    const verdict = evaluateEvidence({ ...sampleEvidence, status: "delayed" });
    assert.equal(verdict.eligible, false);
    assert.equal(verdict.payoutPercentage, 0);
    assert.equal(verdict.payoutAmountMinor, 0);
    assert.deepEqual(verdict.failureCodes, ["NON_QUALIFYING_STATUS"]);
  });
});
