import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { canonicalJson, sha256 } from "@/src/crypto";
import type { AnchorReceipt, SignedClaimPackage } from "@/src/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const claimPackage = (await request.json()) as SignedClaimPackage;
    if (!claimPackage?.claimId || !claimPackage.evidence?.evidenceHash) {
      return NextResponse.json(
        { error: "Signed claim package with claimId and evidenceHash is required." },
        { status: 400 },
      );
    }

    const anchoredAt = new Date().toISOString();
    const packageHash = sha256(canonicalJson(claimPackage));
    const anchorId = sha256(
      canonicalJson({
        schemaVersion: "klaim.evidence.v1",
        claimId: claimPackage.claimId,
        evidenceHash: claimPackage.evidence.evidenceHash,
        packageHash,
        anchoredAt,
      }),
    );

    const receipt: AnchorReceipt = {
      version: "klaim.anchor.v1",
      mode: "local",
      claimId: claimPackage.claimId,
      schemaVersion: "klaim.evidence.v1",
      evidenceHash: claimPackage.evidence.evidenceHash,
      packageHash,
      anchoredAt,
      anchorId,
      storedAt: ".data/anchors",
      publicDataOnly: true,
      privateFieldsExcluded: [
        "policy.claimant",
        "policy.insuredValueMinor",
        "observation.carrier",
        "observation.vesselReference",
        "evidence.citations[].excerpt",
        "document bytes",
        "document text",
        "damage images",
      ],
    };

    const dataDir = path.resolve(process.env.KLAIM_DATA_DIR ?? ".data");
    const anchorDir = path.join(dataDir, "anchors");
    await mkdir(anchorDir, { recursive: true });
    await writeFile(
      path.join(anchorDir, `${receipt.anchorId}.json`),
      JSON.stringify(receipt, null, 2),
    );

    return NextResponse.json({ receipt });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Anchor failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
