# Klaim

Private claims evidence processing on consumer hardware.

Insurance claims often contain identities, invoices, commercial routes,
shipping records, and damage photographs. Klaim processes that material on the
operator's machine rather than sending it to a hosted model.

## Privacy promise

- QVAC performs OCR, embeddings, retrieval, and language inference locally.
- Source files and generated packages are stored under `.data/`.
- No API key or cloud inference service is required.
- AI extracts and explains evidence. Deterministic code calculates the payout.

## Local pipeline

Klaim does not trust free-form model output. The local QVAC model is constrained to emit JSON using native schema-backed grammar constraints. Klaim then normalizes messy real-world fields such as ports, dates, currencies, and delay text before applying strict Zod validation. Only validated deterministic data reaches the payout engine.

```text
policy PDF + evidence image
            |
            v
      QVAC OCR / PDF text
            |
            v
 QVAC embeddings + local retrieval
            |
            v
 QVAC 1B structured extraction
            |
            v
 deterministic policy evaluation
            |
            v
 signed claim package + citations
```

## Run

Requirements: Node.js 22.17 or newer and enough disk space for the QVAC model
cache.

```bash
npm install
cp .env.example .env
npm start
```

Open `http://localhost:4173`, upload one policy PDF and one evidence image, and
export the resulting signed package.

For a fast interface demonstration without downloading models:

```bash
KLAIM_RUNTIME=fixture npm start
```

Fixture mode is clearly reported in the response and must not be presented as
QVAC inference evidence.

## Tests

```bash
npm run check
```

The tests cover every payout boundary and confirm that non-qualifying statuses
cannot trigger a payout.

## Reproducibility and benchmark evidence

QVAC profiling is enabled for model loading, OCR, embeddings, and completion.
Each analysis response contains runtime duration and the QVAC profiler export.
Capture the following for the submission evidence bundle:

1. `lscpu` and `free -h`
2. model download and load progress
3. a complete PDF-and-image analysis
4. the profiler JSON returned by `/api/analyze`
5. a second run with network access disabled

## Safety

Klaim is a demonstration system. It does not provide insurance, legal, or
financial advice and should not authorize production payouts without qualified
human review.
