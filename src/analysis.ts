import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import pdf from "pdf-parse";
import { analyzeWithQvac } from "./qvac.js";
import { canonicalJson, sha256, signPayload } from "./crypto.js";
import { evaluateEvidence } from "./policy.js";
import type {
  AnalysisMetrics,
  SignedClaimPackage,
} from "./types.js";

export interface UploadedDocument {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
}

export async function analyzeDocuments(
  uploads: UploadedDocument[],
  dataDir: string,
): Promise<{ claimPackage: SignedClaimPackage; metrics: AnalysisMetrics }> {
  const started = performance.now();
  const startedAt = new Date().toISOString();
  const documents = await Promise.all(
    uploads.map(async (upload) => ({
      filename: upload.originalname,
      mimeType: upload.mimetype,
      bytes: upload.buffer,
      sha256: sha256(upload.buffer),
      text:
        process.env.KLAIM_RUNTIME !== "fixture" &&
        upload.mimetype === "application/pdf"
          ? (await pdf(upload.buffer)).text
          : undefined,
    })),
  );

  const runtime = await analyzeWithQvac(documents);
  const verdict = evaluateEvidence(runtime.evidence);
  const observedAt = runtime.evidence.observedArrival;
  const nonce = `obs_${observedAt.slice(0, 10).replaceAll("-", "")}_${runtime.evidence.destinationPort.toLowerCase()}_${sha256(runtime.evidence.trackingId).slice(0, 6)}`;
  const unsigned = {
    version: "klaim.claim.v1" as const,
    policy: {
      policyNumber: runtime.evidence.policyNumber,
      claimant: runtime.evidence.claimant,
      insuredValueMinor: runtime.evidence.insuredValueMinor,
      currency: runtime.evidence.currency,
      delayThresholdHours: 48,
    },
    observation: {
      claimReference: runtime.evidence.claimReference,
      trackingId: runtime.evidence.trackingId,
      carrier: runtime.evidence.carrier,
      vesselReference: runtime.evidence.vesselReference,
      originPort: runtime.evidence.originPort,
      destinationPort: runtime.evidence.destinationPort,
      scheduledArrival: runtime.evidence.scheduledArrival,
      observedArrival: runtime.evidence.observedArrival,
      delayHours: runtime.evidence.delayHours,
      status: runtime.evidence.status,
      nonce,
      observedAt,
    },
    evidence: {
      citations: runtime.citations,
      summary: runtime.evidence.evidenceSummary,
      warnings: runtime.evidence.warnings,
      evidenceHash: sha256(canonicalJson(runtime.citations)),
    },
    verdict,
  };
  const claimId = sha256(canonicalJson(unsigned));
  const signed = await signPayload({ claimId, ...unsigned }, dataDir);
  const claimPackage: SignedClaimPackage = {
    ...unsigned,
    claimId,
    signature: { algorithm: "Ed25519", ...signed },
  };

  await mkdir(path.join(dataDir, "claims"), { recursive: true });
  await writeFile(
    path.join(dataDir, "claims", `${claimId}.json`),
    JSON.stringify(claimPackage, null, 2),
  );

  // Save structured inference log for hackathon submission evidence
  const inferenceLog = {
    logVersion: "klaim.inference.v1",
    timestamp: new Date().toISOString(),
    claimId,
    runtime: process.env.KLAIM_RUNTIME === "fixture" ? "fixture" : "qvac",
    sourceDocuments: uploads.map((u) => ({
      filename: u.originalname,
      mimeType: u.mimetype,
      sizeBytes: u.buffer.length,
    })),
    pipeline: {
      totalDurationMs: Math.round(performance.now() - started),
      startedAt,
      completedAt: new Date().toISOString(),
    },
    qvacProfiler: runtime.profiler ?? null,
    extractedEvidence: runtime.evidence,
    verdict,
  };

  await mkdir(path.join(dataDir, "logs"), { recursive: true });
  const logFilename = `inference-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  await writeFile(
    path.join(dataDir, "logs", logFilename),
    JSON.stringify(inferenceLog, null, 2),
  );

  return {
    claimPackage,
    metrics: {
      runtime:
        process.env.KLAIM_RUNTIME === "fixture" ? "fixture" : "qvac",
      startedAt,
      completedAt: new Date().toISOString(),
      durationMs: Math.round(performance.now() - started),
      sourceCount: uploads.length,
      profiler: runtime.profiler,
    },
  };
}
