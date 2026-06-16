import type { ClaimVerdict, ExtractedEvidence } from "./types.js";

export const DELAY_THRESHOLD_HOURS = 48;

export function payoutPercentage(delayHours: number): number {
  if (delayHours < 48) return 0;
  if (delayHours < 72) return 25;
  if (delayHours < 120) return 50;
  if (delayHours < 240) return 75;
  return 100;
}

export function evaluateEvidence(evidence: ExtractedEvidence): ClaimVerdict {
  const qualifyingStatus =
    evidence.status === "critical_delay" || evidence.status === "lost";
  const percentage = qualifyingStatus
    ? payoutPercentage(evidence.delayHours)
    : 0;
  const eligible = qualifyingStatus && percentage > 0;

  const failureCodes: string[] = [];
  if (!qualifyingStatus) failureCodes.push("NON_QUALIFYING_STATUS");
  if (evidence.delayHours < DELAY_THRESHOLD_HOURS) {
    failureCodes.push("DELAY_BELOW_THRESHOLD");
  }

  return {
    eligible,
    payoutPercentage: percentage,
    payoutAmountMinor: Math.floor(
      (evidence.insuredValueMinor * percentage) / 100,
    ),
    reason: eligible
      ? `${evidence.delayHours} hour delay qualifies for a ${percentage}% payout.`
      : `${evidence.delayHours} hour delay with status ${evidence.status} does not trigger the policy.`,
    failureCodes,
  };
}
