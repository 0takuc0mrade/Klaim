import type { ExtractedEvidence, SourceCitation } from "./types.js";

export const sampleEvidence: ExtractedEvidence = {
  policyNumber: "MRC-CRG-2026-00481",
  claimReference: "CLM-NLRTM-260620-1187",
  trackingId: "MAEU-784239160",
  carrier: "Maersk",
  vesselReference: "MAERSK SANTANA / 624W",
  originPort: "SGSIN",
  destinationPort: "NLRTM",
  scheduledArrival: "2026-06-17T08:30:00.000Z",
  observedArrival: "2026-06-20T11:45:00.000Z",
  delayHours: 75,
  status: "critical_delay",
  insuredValueMinor: 12_500_000,
  currency: "USD",
  claimant: "Northstar Components BV",
  evidenceSummary:
    "The carrier notice records a 75 hour arrival delay on the insured Singapore to Rotterdam route.",
  warnings: [
    "Damage extent is not used by this parametric delay policy.",
  ],
};

export const sampleCitations: SourceCitation[] = [
  {
    id: "policy-1",
    filename: "marine-cargo-policy-MRC-CRG-2026-00481.pdf",
    sha256:
      "b3aeb46df2f43d0f1b16f589ed108c07f98eb58c37d0837244518d4ca67f0803",
    excerpt:
      "Critical delay cover begins at 48 hours. Payout tiers are 25%, 50%, 75%, and 100%.",
  },
  {
    id: "notice-1",
    filename: "carrier-delay-notice-MAEU-784239160.png",
    sha256:
      "349fb2e638405a599a0f172b35123f8ab667cfbb8c75e8e18d284facf3e64f4c",
    excerpt:
      "Observed arrival NLRTM 20 June 2026 11:45 UTC; scheduled arrival 17 June 2026 08:30 UTC.",
    confidence: 0.96,
  },
];
