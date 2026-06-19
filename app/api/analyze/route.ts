import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { analyzeDocuments, type UploadedDocument } from "@/src/analysis";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fixtureMap = [
  {
    originalname: "sample-policy.pdf",
    mimetype: "application/pdf",
    path: "fixtures/sample-policy.pdf",
  },
  {
    originalname: "carrier-delay-notice.png",
    mimetype: "image/png",
    path: "fixtures/carrier-delay-notice.png",
  },
];

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const useDemo = formData.get("demo") === "true";
    const documents: UploadedDocument[] = useDemo
      ? await loadFixtureDocuments()
      : await uploadedDocuments(formData);

    if (documents.length === 0 && process.env.KLAIM_RUNTIME !== "fixture") {
      return NextResponse.json(
        { error: "Upload at least one PDF or image evidence file." },
        { status: 400 },
      );
    }

    const dataDir = path.resolve(process.env.KLAIM_DATA_DIR ?? ".data");
    const result = await analyzeDocuments(documents, dataDir);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Analysis failed";
    const status = error instanceof Error && error.name === "EvidenceExtractionError" ? 422 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

async function uploadedDocuments(formData: FormData): Promise<UploadedDocument[]> {
  const files = formData
    .getAll("documents")
    .filter((entry): entry is File => entry instanceof File);

  return Promise.all(
    files.map(async (file) => ({
      originalname: file.name,
      mimetype: file.type || "application/octet-stream",
      buffer: Buffer.from(await file.arrayBuffer()),
    })),
  );
}

async function loadFixtureDocuments(): Promise<UploadedDocument[]> {
  return Promise.all(
    fixtureMap.map(async (fixture) => ({
      originalname: fixture.originalname,
      mimetype: fixture.mimetype,
      buffer: await readFile(path.resolve(fixture.path)),
    })),
  );
}

