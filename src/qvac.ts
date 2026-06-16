import type { ExtractedEvidence, SourceCitation } from "./types.js";
import { extractedEvidenceSchema } from "./types.js";
import { sampleCitations, sampleEvidence } from "./fixtures.js";

interface SourceDocument {
  filename: string;
  mimeType: string;
  bytes: Buffer;
  text?: string;
  sha256: string;
}

interface RuntimeResult {
  evidence: ExtractedEvidence;
  citations: SourceCitation[];
  profiler?: unknown;
}

function parseJsonObject(raw: string): unknown {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1] ?? raw;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("Model returned no JSON object");
  return JSON.parse(candidate.slice(start, end + 1));
}

export async function analyzeWithQvac(
  documents: SourceDocument[],
): Promise<RuntimeResult> {
  if (process.env.KLAIM_RUNTIME === "fixture") {
    return { evidence: sampleEvidence, citations: sampleCitations };
  }

  const qvac = await import("@qvac/sdk");
  const modelRegistry = (await import("@qvac/sdk/models")) as Record<string, unknown>;
  qvac.profiler.enable({ mode: "verbose", includeServerBreakdown: true });

  const ocrModelId = await qvac.loadModel({
    modelSrc: modelRegistry.OCR_LATIN_RECOGNIZER_1,
    modelConfig: {
      langList: ["en"],
      useGPU: false,
      timeout: 60_000,
      recognizerBatchSize: 1,
    },
  });

  const extracted: Array<SourceDocument & { text: string }> = [];
  try {
    for (const document of documents) {
      if (document.text) {
        extracted.push({ ...document, text: document.text });
        continue;
      }
      if (!document.mimeType.startsWith("image/")) continue;
      const run = qvac.ocr({
        modelId: ocrModelId,
        image: document.bytes,
        options: { paragraph: true },
      });
      const blocks = await run.blocks;
      extracted.push({
        ...document,
        text: blocks.map((block: { text: string }) => block.text).join("\n"),
      });
    }
  } finally {
    await qvac.unloadModel({ modelId: ocrModelId, clearStorage: false });
  }

  const embeddingModelId = await qvac.loadModel({
    modelSrc: modelRegistry.GTE_LARGE_FP16,
  });
  const query =
    "policy trigger, shipment route, scheduled arrival, observed arrival, delay, insured value, claimant";
  const queryVector = (await qvac.embed({ modelId: embeddingModelId, text: query }))
    .embedding;
  const ranked: Array<{ document: (typeof extracted)[number]; score: number }> = [];
  try {
    for (const document of extracted) {
      const vector = (
        await qvac.embed({ modelId: embeddingModelId, text: document.text })
      ).embedding;
      ranked.push({ document, score: cosine(queryVector, vector) });
    }
  } finally {
    await qvac.unloadModel({
      modelId: embeddingModelId,
      clearStorage: false,
    });
  }

  ranked.sort((left, right) => right.score - left.score);
  const context = ranked
    .slice(0, 6)
    .map(
      ({ document, score }, index) =>
        `[SOURCE ${index + 1}: ${document.filename}; relevance=${score.toFixed(3)}]\n${document.text}`,
    )
    .join("\n\n");

  const languageModelId = await qvac.loadModel({
    modelSrc: modelRegistry.LLAMA_3_2_1B_INST_Q4_0,
    modelConfig: { ctx_size: 4096, device: "cpu" },
  });
  let raw = "";
  try {
    const run = qvac.completion({
      modelId: languageModelId,
      stream: true,
      history: [
        {
          role: "system",
          content:
            "Extract insurance claim facts only from supplied sources. Return one JSON object. Never calculate a payout and never invent missing values.",
        },
        {
          role: "user",
          content: `Return fields policyNumber, claimReference, trackingId, carrier, vesselReference, originPort, destinationPort, scheduledArrival, observedArrival, delayHours, status, insuredValueMinor, currency, claimant, evidenceSummary, warnings.\n\n${context}`,
        },
      ],
    });
    const final = await run.final;
    raw = final.contentText;
  } finally {
    await qvac.unloadModel({
      modelId: languageModelId,
      clearStorage: false,
    });
  }

  const evidence = extractedEvidenceSchema.parse(parseJsonObject(raw));
  const citations = ranked.slice(0, 6).map(({ document, score }, index) => ({
    id: `source-${index + 1}`,
    filename: document.filename,
    sha256: document.sha256,
    excerpt: document.text.slice(0, 280),
    confidence: Number(score.toFixed(3)),
  }));
  const profiler = qvac.profiler.exportJSON();
  qvac.profiler.disable();
  return { evidence, citations, profiler };
}

function cosine(left: number[], right: number[]): number {
  const length = Math.min(left.length, right.length);
  let dot = 0;
  let leftMagnitude = 0;
  let rightMagnitude = 0;
  for (let index = 0; index < length; index += 1) {
    dot += left[index] * right[index];
    leftMagnitude += left[index] ** 2;
    rightMagnitude += right[index] ** 2;
  }
  if (leftMagnitude === 0 || rightMagnitude === 0) return 0;
  return dot / Math.sqrt(leftMagnitude * rightMagnitude);
}
