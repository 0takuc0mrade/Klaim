import { z } from "zod";

export const extractedEvidenceSchema = z.object({
  policyNumber: z.string().min(3),
  claimReference: z.string().min(3),
  trackingId: z.string().min(3),
  carrier: z.string().min(2),
  vesselReference: z.string().min(2),
  originPort: z.string().regex(/^[A-Z]{5}$/),
  destinationPort: z.string().regex(/^[A-Z]{5}$/),
  scheduledArrival: z.string().datetime(),
  observedArrival: z.string().datetime(),
  delayHours: z.number().int().nonnegative(),
  status: z.enum(["on_time", "delayed", "critical_delay", "lost"]),
  insuredValueMinor: z.number().int().positive(),
  currency: z.string().length(3),
  claimant: z.string().min(3),
  evidenceSummary: z.string().min(10),
  warnings: z.array(z.string()),
});

export type ExtractedEvidence = z.infer<typeof extractedEvidenceSchema>;

export interface SourceCitation {
  id: string;
  filename: string;
  sha256: string;
  excerpt: string;
  confidence?: number;
}

export interface ClaimVerdict {
  eligible: boolean;
  payoutPercentage: number;
  payoutAmountMinor: number;
  reason: string;
  failureCodes: string[];
}

export interface SignedClaimPackage {
  version: "klaim.claim.v1";
  claimId: string;
  policy: {
    policyNumber: string;
    claimant: string;
    insuredValueMinor: number;
    currency: string;
    delayThresholdHours: number;
  };
  observation: {
    claimReference: string;
    trackingId: string;
    carrier: string;
    vesselReference: string;
    originPort: string;
    destinationPort: string;
    scheduledArrival: string;
    observedArrival: string;
    delayHours: number;
    status: ExtractedEvidence["status"];
    nonce: string;
    observedAt: string;
  };
  evidence: {
    citations: SourceCitation[];
    summary: string;
    warnings: string[];
    evidenceHash: string;
  };
  verdict: ClaimVerdict;
  signature: {
    algorithm: "Ed25519";
    publicKey: string;
    value: string;
  };
}

export interface AnalysisMetrics {
  runtime: "qvac" | "fixture";
  startedAt: string;
  completedAt: string;
  durationMs: number;
  sourceCount: number;
  profiler?: unknown;
}

export interface AnchorReceipt {
  version: "klaim.anchor.v1";
  mode: "local";
  claimId: string;
  schemaVersion: "klaim.evidence.v1";
  evidenceHash: string;
  packageHash: string;
  anchoredAt: string;
  anchorId: string;
  storedAt: string;
  publicDataOnly: true;
  privateFieldsExcluded: string[];
}
