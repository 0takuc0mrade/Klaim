"use client";

import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  BrainCircuit,
  Braces,
  Check,
  ChevronRight,
  CircleDot,
  CloudOff,
  Code2,
  Cpu,
  Download,
  FileCheck2,
  FileImage,
  FileText,
  Fingerprint,
  GitBranch,
  ImageIcon,
  LockKeyhole,
  PackageCheck,
  Radar,
  Route,
  ScanText,
  ShieldCheck,
  Sparkles,
  TerminalSquare,
  type LucideIcon,
  UploadCloud,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AnchorReceipt, SignedClaimPackage } from "@/src/types";

type AnalyzeResponse = {
  claimPackage: SignedClaimPackage;
  metrics: {
    runtime: "qvac" | "fixture";
    durationMs: number;
    sourceCount: number;
    startedAt: string;
    completedAt: string;
    profiler?: unknown;
  };
};

const processingSteps = [
  "OCR",
  "Embeddings",
  "Local extraction",
  "JSON-schema constraint",
  "TypeScript normalization",
  "Zod validation",
  "Rules engine",
  "Signed export",
];

const pipelineLogs = [
  "qvac.ocr: local image/document text blocks generated",
  "qvac.embed: evidence vectors ranked against claim triggers",
  "llama.cpp: structured facts extracted on local runtime",
  "responseFormat: strict schema-constrained JSON requested",
  "normalizer.ts: ports, dates, status, and currency canonicalized",
  "zod: validated evidence contract before payout logic",
  "policy.ts: deterministic threshold calculation executed",
  "ed25519: signed package persisted to local .data/claims",
];

const badges = [
  "Local-first",
  "QVAC-powered",
  "No cloud APIs",
  "Rules-final payout",
  "Signed exports",
];

const features = [
  {
    title: "Local Document Intelligence",
    copy: "Read policy PDFs, bills of lading, carrier updates, and images without routing private files through hosted AI.",
    icon: ScanText,
  },
  {
    title: "Cited Evidence Extraction",
    copy: "Every extracted field is tied back to source snippets and file hashes for repeatable claim review.",
    icon: FileCheck2,
  },
  {
    title: "Deterministic Payout Rules",
    copy: "AI extracts. Rules decide. TypeScript thresholds and Zod validation control eligibility and payout.",
    icon: GitBranch,
  },
  {
    title: "Signed Claim Package Export",
    copy: "Export a verifiable JSON package with Ed25519 signatures, evidence hashes, and profiler evidence.",
    icon: Fingerprint,
  },
];

const scenarios = [
  ["Qualifying cargo delay", "75h late arrival, 50% payout", "Ready"],
  ["Non-qualifying delay", "Below 48h threshold", "Rules reject"],
  ["Damage evidence package", "Photo + policy + bill of lading", "Review"],
  ["Invalid signature / stale evidence", "Replay and freshness checks", "Blocked"],
] as const;

const architecture = [
  ["Local files", "PDFs, bills of lading, carrier notices, damage images"],
  ["QVAC OCR", "Image evidence becomes text on this machine"],
  ["Local RAG", "Embeddings rank evidence snippets by claim relevance"],
  ["JSON-schema extraction", "The local model emits constrained structured facts"],
  ["TypeScript normalizer", "Ports, dates, currency, and statuses become deterministic"],
  ["Zod validation", "Only valid fields reach the claim engine"],
  ["Policy engine", "Threshold rules calculate eligibility and payout"],
  ["Signed package", "Ed25519 export with hashes and profiler logs"],
] as const;

const uploadActions: Array<{ label: string; icon: LucideIcon }> = [
  { label: "Upload Policy", icon: FileText },
  { label: "Upload Carrier Notice", icon: Route },
  { label: "Upload Damage Image", icon: FileImage },
];

const mockPackage: SignedClaimPackage = {
  version: "klaim.claim.v1",
  claimId: "6521555d7f58af86fcd54c9dfb7d57a3d9ed2a03ae732310f2b4b5b405e5e8bc",
  policy: {
    policyNumber: "KLM-MARINE-2026-1187",
    claimant: "Aster Commodities Ltd",
    insuredValueMinor: 12_500_000,
    currency: "USD",
    delayThresholdHours: 48,
  },
  observation: {
    claimReference: "CLM-EDGE-1187",
    trackingId: "MAEU-938402771",
    carrier: "Maersk",
    vesselReference: "MAERSK SANTANA / 624W",
    originPort: "NGLOS",
    destinationPort: "NLRTM",
    scheduledArrival: "2026-06-17T08:30:00.000Z",
    observedArrival: "2026-06-20T11:45:00.000Z",
    delayHours: 75,
    status: "critical_delay",
    nonce: "obs_20260620_nlrtm_1da109",
    observedAt: "2026-06-20T11:45:00.000Z",
  },
  evidence: {
    citations: [
      {
        id: "notice-1",
        filename: "carrier-delay-notice.png",
        sha256: "349fb2e638405a599a0f172b35123f8ab667cfbb8c75e8e18d284facf3e64f4c",
        excerpt:
          "Observed arrival NLRTM 20 June 2026 11:45 UTC; scheduled arrival 17 June 2026 08:30 UTC.",
        confidence: 0.96,
      },
      {
        id: "policy-1",
        filename: "sample-policy.pdf",
        sha256: "b3aeb46df2f43d0f1b16f589ed108c07f98eb58c37d0837244518d4ca67f0803",
        excerpt:
          "Critical delay cover begins at 48 hours. Payout tiers are 25%, 50%, 75%, and 100%.",
        confidence: 0.91,
      },
    ],
    summary:
      "The carrier notice records a 75 hour arrival delay on the insured route.",
    warnings: ["Damage extent is not used by this parametric delay policy."],
    evidenceHash: "89334b0a8689f4e3d9dc10985744a0c9e3cb500df533ba18eabae2b7881e99ad",
  },
  verdict: {
    eligible: true,
    payoutPercentage: 50,
    payoutAmountMinor: 6_250_000,
    reason: "75 hour delay qualifies for a 50% payout.",
    failureCodes: [],
  },
  signature: {
    algorithm: "Ed25519",
    publicKey: "fc71c2226459babf28f41d211c7e4ed8028b58e98152a87c6a41b623ad85cac4",
    value: "31279eb7cd518e2cb55a5f88f5178ea764b1de2208e2bed19b80929f884186dfa91d830264730fe53bc1d140dcf60d4774dff33d3e0af848b16c5e725e03c907",
  },
};

const sampleMetrics: AnalyzeResponse["metrics"] = {
  runtime: "qvac",
  durationMs: 45_260,
  sourceCount: 2,
  startedAt: "2026-06-17T16:07:41.200Z",
  completedAt: "2026-06-17T16:08:26.460Z",
};

export function KlaimExperience() {
  const appRef = useRef<HTMLDivElement | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [result, setResult] = useState<AnalyzeResponse>({
    claimPackage: mockPackage,
    metrics: sampleMetrics,
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeStep, setActiveStep] = useState(6);
  const [error, setError] = useState<string | null>(null);
  const [anchorReceipt, setAnchorReceipt] = useState<AnchorReceipt | null>(null);
  const [isAnchoring, setIsAnchoring] = useState(false);
  const [anchorError, setAnchorError] = useState<string | null>(null);

  const claim = result.claimPackage;

  const facts = useMemo(
    () => [
      ["Policy ID", claim.policy.policyNumber],
      ["Tracking", claim.observation.trackingId],
      ["Carrier", claim.observation.carrier],
      ["Route", `${claim.observation.originPort} → ${claim.observation.destinationPort}`],
      ["Delay", `${claim.observation.delayHours} hours`],
      ["Status", claim.observation.status.replaceAll("_", " ")],
      ["Eligible", claim.verdict.eligible ? "Yes" : "Review"],
      ["Payout", `${claim.verdict.payoutPercentage}% / ${money(claim.verdict.payoutAmountMinor, claim.policy.currency)}`],
    ],
    [claim],
  );

  function scrollToApp() {
    appRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function analyze(mode: "files" | "demo") {
    setError(null);
    setAnchorError(null);
    setAnchorReceipt(null);
    setIsProcessing(true);
    setActiveStep(0);
    const timer = window.setInterval(() => {
      setActiveStep((step) => Math.min(step + 1, processingSteps.length - 1));
    }, 900);

    try {
      const body = new FormData();
      if (mode === "demo") {
        body.set("demo", "true");
      } else {
        files.forEach((file) => body.append("documents", file));
      }
      const response = await fetch("/api/analyze", { method: "POST", body });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error ?? "Analysis failed");
      }
      setResult(payload);
      setActiveStep(processingSteps.length - 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      window.clearInterval(timer);
      setIsProcessing(false);
    }
  }

  async function anchorPackage() {
    setAnchorError(null);
    setIsAnchoring(true);
    try {
      const response = await fetch("/api/anchor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.claimPackage),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error ?? "Anchor failed");
      }
      setAnchorReceipt(payload.receipt);
    } catch (err) {
      setAnchorError(err instanceof Error ? err.message : "Anchor failed");
    } finally {
      setIsAnchoring(false);
    }
  }

  function handleFileChange(fileList: FileList | null) {
    setFiles(Array.from(fileList ?? []));
  }

  function downloadPackage() {
    const blob = new Blob([JSON.stringify(result.claimPackage, null, 2)], {
      type: "application/json",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${result.claimPackage.claimId}.klaim.evidence.v1.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <main className="relative overflow-hidden px-5 text-white sm:px-8">
      <Header onAnalyze={scrollToApp} />
      <Hero onAnalyze={scrollToApp} onDemo={() => analyze("demo")} isProcessing={isProcessing} />
      <TrustStrip />
      <FeatureGrid />
      <section ref={appRef} className="mx-auto max-w-[1500px] py-20">
        <SectionKicker eyebrow="WORKING LOCAL DEMO" title="Analyze sensitive evidence without leaving the machine." />
        <OperatorDashboard
          files={files}
          facts={facts}
          result={result}
          activeStep={activeStep}
          isProcessing={isProcessing}
          error={error}
          onFiles={handleFileChange}
          onAnalyze={() => analyze("files")}
          onDemo={() => analyze("demo")}
          onDownload={downloadPackage}
          onAnchor={anchorPackage}
          anchorReceipt={anchorReceipt}
          isAnchoring={isAnchoring}
          anchorError={anchorError}
        />
      </section>
      <ScenarioSection />
      <ArchitectureSection />
      <Footer />
    </main>
  );
}

function OperatorDashboard({
  files,
  facts,
  result,
  activeStep,
  isProcessing,
  error,
  onFiles,
  onAnalyze,
  onDemo,
  onDownload,
  onAnchor,
  anchorReceipt,
  isAnchoring,
  anchorError,
}: {
  files: File[];
  facts: string[][];
  result: AnalyzeResponse;
  activeStep: number;
  isProcessing: boolean;
  error: string | null;
  onFiles: (files: FileList | null) => void;
  onAnalyze: () => void;
  onDemo: () => void;
  onDownload: () => void;
  onAnchor: () => void;
  anchorReceipt: AnchorReceipt | null;
  isAnchoring: boolean;
  anchorError: string | null;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const claim = result.claimPackage;

  function openPicker() {
    inputRef.current?.click();
  }

  return (
    <div className="mt-10 space-y-6">
      <div className="grid gap-6 xl:grid-cols-[0.88fr_1.05fr_0.92fr]">
        <EvidenceUploadCard
          files={files}
          isProcessing={isProcessing}
          error={error}
          inputRef={inputRef}
          onFiles={onFiles}
          onPicker={openPicker}
          onAnalyze={onAnalyze}
          onDemo={onDemo}
        />
        <LocalProcessingTimeline
          activeStep={activeStep}
          isProcessing={isProcessing}
          hasError={Boolean(error)}
        />
        <div className="space-y-6">
          <VerdictPanel result={result} />
          <ExportPackageCard
            claim={claim}
            onDownload={onDownload}
            onAnchor={onAnchor}
            anchorReceipt={anchorReceipt}
            isAnchoring={isAnchoring}
            anchorError={anchorError}
          />
        </div>
      </div>
      <ExtractedEvidencePanel facts={facts} claim={claim} />
      <div className="grid gap-6 xl:grid-cols-[1.2fr_.8fr]">
        <EvidenceCitationsPanel claim={claim} />
        <ValidationWarningsPanel claim={claim} />
      </div>
    </div>
  );
}

function EvidenceUploadCard({
  files,
  isProcessing,
  error,
  inputRef,
  onFiles,
  onPicker,
  onAnalyze,
  onDemo,
}: {
  files: File[];
  isProcessing: boolean;
  error: string | null;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onFiles: (files: FileList | null) => void;
  onPicker: () => void;
  onAnalyze: () => void;
  onDemo: () => void;
}) {
  const queue = files.length ? files : mockFileList();

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="gradient-border rounded-[2rem] p-px"
    >
      <div className="relative overflow-hidden rounded-[1.95rem] bg-[#0d0d13] p-5 sm:p-6">
        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative flex items-start justify-between gap-5">
          <div>
            <div className="inline-flex rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-xs font-black uppercase tracking-[0.18em] text-emerald-200">
              Processed locally
            </div>
            <h3 className="mt-4 text-2xl font-black tracking-tight">Evidence intake</h3>
            <p className="mt-2 text-sm leading-6 text-zinc-500">
              Upload sensitive logistics evidence into the local runtime. Nothing is sent to external AI APIs.
            </p>
          </div>
          <ShieldCheck className="h-8 w-8 shrink-0 text-cyan-200" />
        </div>

        <label className="relative mt-6 flex cursor-pointer flex-col items-center justify-center rounded-[1.4rem] border border-dashed border-white/15 bg-black/35 p-7 text-center transition hover:border-fuchsia-300/50 hover:bg-fuchsia-300/5">
          <UploadCloud className="h-11 w-11 text-violet-200" />
          <span className="mt-4 text-lg font-black">Drop PDF, PNG, or JPG evidence</span>
          <span className="mt-2 text-sm text-zinc-500">Policy PDFs, carrier notices, bills of lading, and damage photos.</span>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".pdf,.png,.jpg,.jpeg,image/*"
            className="sr-only"
            onChange={(event) => onFiles(event.target.files)}
          />
        </label>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {uploadActions.map(({ label, icon: Icon }) => (
            <button
              key={label}
              onClick={onPicker}
              className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-3 text-left text-xs font-bold text-zinc-200 transition hover:border-violet-300/45 hover:bg-violet-300/10"
            >
              <Icon className="mb-2 h-4 w-4 text-cyan-200" />
              {label}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-zinc-500">
            Evidence queue
            <span>{queue.length} files</span>
          </div>
          {queue.map((file, index) => (
            <FileQueueRow key={`${file.name}-${index}`} file={file} muted={!files.length} index={index} />
          ))}
        </div>

        {error && (
          <div className="mt-5 rounded-2xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-100">
            {error}
          </div>
        )}

        <div className="mt-6 grid gap-3">
          <button
            onClick={onAnalyze}
            disabled={isProcessing || files.length === 0}
            className="rounded-2xl bg-white px-5 py-4 text-sm font-black text-black transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isProcessing ? "Running local pipeline..." : "Analyze Evidence"}
          </button>
          <button
            onClick={onDemo}
            disabled={isProcessing}
            className="rounded-2xl border border-white/10 bg-white/[0.045] px-5 py-4 text-sm font-bold text-white transition hover:border-cyan-300/40 hover:bg-cyan-300/10 disabled:opacity-40"
          >
            <Sparkles className="mr-2 inline h-4 w-4 text-pink-200" />
            Run Demo Scenario
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function FileQueueRow({ file, muted, index }: { file: File; muted: boolean; index: number }) {
  const type = file.type?.includes("pdf")
    ? "PDF policy"
    : file.type?.startsWith("image/")
      ? "Image evidence"
      : "Local file";
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04 }}
      className={cn(
        "flex items-center justify-between gap-4 rounded-2xl border border-white/8 bg-white/[0.035] p-4",
        muted && "opacity-55",
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.06]">
          {file.type?.startsWith("image/") ? (
            <ImageIcon className="h-5 w-5 text-pink-200" />
          ) : (
            <FileText className="h-5 w-5 text-cyan-200" />
          )}
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-bold text-zinc-100">{file.name}</div>
          <div className="text-xs text-zinc-500">{type} · {formatBytes(file.size)}</div>
        </div>
      </div>
      <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-emerald-200">
        queued
      </span>
    </motion.div>
  );
}

function LocalProcessingTimeline({
  activeStep,
  isProcessing,
  hasError,
}: {
  activeStep: number;
  isProcessing: boolean;
  hasError: boolean;
}) {
  return (
    <div className="glass-card rounded-[2rem] p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-cyan-300">Local pipeline</p>
          <h3 className="mt-2 text-2xl font-black">Processing timeline</h3>
        </div>
        <TerminalSquare className={cn("h-8 w-8 text-violet-200", isProcessing && "animate-pulse")} />
      </div>
      <div className="space-y-3">
        {processingSteps.map((step, index) => {
          const status = stageStatus(index, activeStep, isProcessing, hasError);
          return (
            <motion.div
              key={step}
              animate={{ opacity: status === "pending" ? 0.5 : 1, y: status === "running" ? -2 : 0 }}
              className={cn(
                "rounded-2xl border p-4 transition",
                status === "success" && "border-emerald-300/20 bg-emerald-300/[0.06]",
                status === "running" && "border-cyan-300/30 bg-cyan-300/[0.08] shadow-[0_0_35px_rgba(34,211,238,.12)]",
                status === "pending" && "border-white/8 bg-black/20",
                status === "error" && "border-red-300/30 bg-red-400/[0.08]",
              )}
            >
              <div className="flex items-center gap-3">
                <span className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-black",
                  status === "success" && "border-emerald-300/40 bg-emerald-300/15 text-emerald-200",
                  status === "running" && "border-cyan-300/50 bg-cyan-300/15 text-cyan-100",
                  status === "pending" && "border-white/10 text-zinc-600",
                  status === "error" && "border-red-300/50 bg-red-400/15 text-red-100",
                )}>
                  {status === "success" ? <Check className="h-4 w-4" /> : index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-black text-zinc-100">{step}</span>
                    <span className="text-[10px] font-black uppercase tracking-[0.18em] text-zinc-500">{status}</span>
                  </div>
                  <p className="mt-1 truncate font-mono text-xs text-zinc-500">{pipelineLogs[index]}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function ExtractedEvidencePanel({
  facts,
  claim,
}: {
  facts: string[][];
  claim: SignedClaimPackage;
}) {
  const extendedFacts = [
    ...facts.filter(([label]) => !["Eligible", "Payout"].includes(label)),
    ["Claimant", claim.policy.claimant],
    ["Scheduled arrival", formatDate(claim.observation.scheduledArrival)],
    ["Observed arrival", formatDate(claim.observation.observedArrival)],
    ["Evidence hash", claim.evidence.evidenceHash.slice(0, 24) + "..."],
  ];

  return (
    <div className="glass-card rounded-[2rem] p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-fuchsia-300">Normalized evidence</p>
          <h3 className="mt-2 text-2xl font-black">Extracted evidence panel</h3>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-bold text-zinc-400">
          AI extracts. Rules decide.
        </span>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {extendedFacts.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-white/8 bg-black/25 p-4">
            <div className="text-xs uppercase tracking-[0.18em] text-zinc-500">{label}</div>
            <div className="mt-2 break-words text-sm font-bold capitalize text-zinc-100">{value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function VerdictPanel({ result }: { result: AnalyzeResponse }) {
  const claim = result.claimPackage;
  const eligible = claim.verdict.eligible;
  return (
    <div
      className={cn(
        "rounded-[2rem] border p-5 sm:p-6",
        eligible
          ? "border-emerald-300/25 bg-emerald-300/[0.065] shadow-[0_0_55px_rgba(16,185,129,.12)]"
          : "border-amber-300/25 bg-amber-300/[0.065]",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-zinc-400">Claim verdict</p>
          <h3 className="mt-2 text-3xl font-black tracking-tight">
            {eligible ? "Qualifying claim" : "Manual review"}
          </h3>
        </div>
        <div className={cn("rounded-3xl px-5 py-4 text-center", eligible ? "bg-emerald-300/15" : "bg-amber-300/15")}>
          <div className={cn("text-4xl font-black", eligible ? "text-emerald-100" : "text-amber-100")}>
            {claim.verdict.payoutPercentage}%
          </div>
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">tier</div>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <MetricTile label="Payout amount" value={money(claim.verdict.payoutAmountMinor, claim.policy.currency)} />
        <MetricTile label="Delay" value={`${claim.observation.delayHours}h`} />
      </div>
      <p className="mt-5 rounded-2xl border border-white/8 bg-black/25 p-4 text-sm leading-6 text-zinc-300">
        {claim.verdict.reason}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <StatusBadge tone={eligible ? "success" : "warn"}>{eligible ? "Eligible" : "Not final"}</StatusBadge>
        <StatusBadge tone="info">{result.metrics.runtime.toUpperCase()} runtime</StatusBadge>
        <StatusBadge tone="neutral">{claim.verdict.failureCodes.length || "0"} failure codes</StatusBadge>
      </div>
    </div>
  );
}

function ExportPackageCard({
  claim,
  onDownload,
  onAnchor,
  anchorReceipt,
  isAnchoring,
  anchorError,
}: {
  claim: SignedClaimPackage;
  onDownload: () => void;
  onAnchor: () => void;
  anchorReceipt: AnchorReceipt | null;
  isAnchoring: boolean;
  anchorError: string | null;
}) {
  return (
    <div className="glass-card rounded-[2rem] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-violet-300">Export package</p>
          <h3 className="mt-2 text-2xl font-black">Signed claim JSON</h3>
        </div>
        <Fingerprint className="h-8 w-8 text-pink-200" />
      </div>
      <div className="mt-5 space-y-3">
        <PreviewRow label="Schema" value="klaim.evidence.v1" />
        <PreviewRow label="Claim ID" value={preview(claim.claimId)} />
        <PreviewRow label="Oracle public key" value={preview(claim.signature.publicKey)} />
        <PreviewRow label="Package hash" value={preview(claim.claimId)} />
      </div>
      <div className="mt-6 grid gap-3">
        <button
          onClick={onDownload}
          className="w-full rounded-2xl bg-white px-5 py-4 text-sm font-black text-black transition hover:scale-[1.01]"
        >
          <Download className="mr-2 inline h-4 w-4" />
          Export Signed Claim Package
        </button>
        <button
          onClick={onAnchor}
          disabled={isAnchoring}
          className="w-full rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.07] px-5 py-4 text-sm font-black text-cyan-50 transition hover:border-cyan-300/45 hover:bg-cyan-300/12 disabled:opacity-50"
        >
          <Fingerprint className="mr-2 inline h-4 w-4" />
          {isAnchoring ? "Anchoring hash locally..." : "Anchor Evidence Hash"}
        </button>
      </div>

      <div className="mt-5 rounded-2xl border border-white/8 bg-black/25 p-4">
        <div className="text-xs font-black uppercase tracking-[0.18em] text-zinc-500">
          Optional audit anchor
        </div>
        <p className="mt-2 text-sm leading-6 text-zinc-400">
          Only the package hash is anchored. Private documents, citations, images, and payout recipient data stay local.
          Public testnet target: Base Sepolia.
        </p>
      </div>

      {anchorError && (
        <div className="mt-4 rounded-2xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-100">
          {anchorError}
        </div>
      )}

      {anchorReceipt && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 space-y-3 rounded-2xl border border-emerald-300/20 bg-emerald-300/[0.06] p-4"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-black text-emerald-100">Anchor receipt saved</span>
            <span className="rounded-full bg-emerald-300/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-emerald-100">
              {anchorReceipt.mode}
            </span>
          </div>
          <PreviewRow label="Anchor ID" value={preview(anchorReceipt.anchorId)} />
          <PreviewRow label="Package hash" value={preview(anchorReceipt.packageHash)} />
          <PreviewRow label="Evidence hash" value={preview(anchorReceipt.evidenceHash)} />
          <PreviewRow label="Anchored at" value={formatDate(anchorReceipt.anchoredAt)} />
        </motion.div>
      )}
    </div>
  );
}

function EvidenceCitationsPanel({ claim }: { claim: SignedClaimPackage }) {
  const fieldNames = ["Observed arrival", "Policy trigger", "Route", "Delay hours"];
  return (
    <div className="glass-card rounded-[2rem] p-5 sm:p-6">
      <p className="text-xs font-bold uppercase tracking-[0.24em] text-cyan-300">Cited source snippets</p>
      <h3 className="mt-2 text-2xl font-black">Evidence citations</h3>
      <div className="mt-6 space-y-3">
        {claim.evidence.citations.map((citation, index) => (
          <div key={citation.id} className="rounded-2xl border border-white/8 bg-black/25 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-black text-zinc-100">{fieldNames[index] ?? "Evidence field"}</span>
              <span className="rounded-full bg-cyan-300/10 px-3 py-1 text-xs font-bold text-cyan-200">
                {citation.confidence ? `${Math.round(citation.confidence * 100)}% confidence` : "cited"}
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-zinc-300">“{citation.excerpt}”</p>
            <div className="mt-3 font-mono text-xs text-zinc-500">
              {citation.filename} · {citation.sha256.slice(0, 18)}...
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ValidationWarningsPanel({ claim }: { claim: SignedClaimPackage }) {
  const warnings = [
    "Date normalized from human-readable input",
    "Port mapped using demo alias table",
    "Signature generated by demo oracle",
    ...claim.evidence.warnings,
  ];
  return (
    <div className="glass-card rounded-[2rem] p-5 sm:p-6">
      <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-300">Validation notes</p>
      <h3 className="mt-2 text-2xl font-black">Warnings</h3>
      <div className="mt-6 space-y-3">
        {warnings.map((warning) => (
          <div key={warning} className="rounded-2xl border border-amber-300/18 bg-amber-300/[0.055] p-4">
            <div className="flex gap-3">
              <CircleDot className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" />
              <p className="text-sm leading-6 text-amber-50/80">{warning}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Header({ onAnalyze }: { onAnalyze: () => void }) {
  return (
    <header className="mx-auto flex max-w-7xl items-center justify-between py-7">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-black shadow-[0_0_35px_rgba(168,85,247,.45)]">
          <LockKeyhole className="h-5 w-5" />
        </div>
        <div>
          <div className="text-lg font-black tracking-tight">Klaim</div>
          <div className="text-xs uppercase tracking-[0.28em] text-zinc-500">local evidence desk</div>
        </div>
      </div>
      <button
        onClick={onAnalyze}
        className="hidden rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm font-semibold text-zinc-200 transition hover:border-violet-300/40 hover:bg-white/10 sm:block"
      >
        Open analyzer
      </button>
    </header>
  );
}

function Hero({
  onAnalyze,
  onDemo,
  isProcessing,
}: {
  onAnalyze: () => void;
  onDemo: () => void;
  isProcessing: boolean;
}) {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-12 pb-20 pt-10 lg:grid-cols-[1.05fr_.95fr] lg:pt-20">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-400/10 px-4 py-2 text-sm text-violet-100">
          <Cpu className="h-4 w-4" />
          AI extracts. Rules decide.
        </div>
        <h1 className="max-w-4xl text-5xl font-black tracking-[-0.06em] text-white sm:text-7xl lg:text-8xl">
          Private claims evidence, processed on your machine.
        </h1>
        <p className="mt-7 max-w-2xl text-lg leading-8 text-zinc-300 sm:text-xl">
          Klaim turns policies, bills of lading, carrier updates, and damage photos into
          signed, verifiable claim packages — without sending sensitive documents to the cloud.
        </p>
        <div className="mt-9 flex flex-col gap-4 sm:flex-row">
          <button
            onClick={onAnalyze}
            className="group rounded-full bg-white px-7 py-4 text-sm font-black text-black shadow-[0_0_55px_rgba(255,255,255,.22)] transition hover:scale-[1.02]"
          >
            Analyze Evidence
            <ArrowRight className="ml-2 inline h-4 w-4 transition group-hover:translate-x-1" />
          </button>
          <button
            onClick={onDemo}
            disabled={isProcessing}
            className="rounded-full border border-white/12 bg-white/5 px-7 py-4 text-sm font-bold text-white transition hover:border-cyan-300/50 hover:bg-cyan-300/10 disabled:opacity-50"
          >
            View Demo Package
          </button>
        </div>
        <div className="noise-text mt-10 max-w-xl rounded-2xl border border-white/8 bg-black/25 p-4 text-[10px] leading-5 text-zinc-600">
          sha256: 349fb2e638405a599a0f172b35123f8ab667cfbb8c75e8e18d284facf3e64f4c
          // local-only // no telemetry // signed-export
        </div>
      </motion.div>
      <HeroPipeline />
    </section>
  );
}

function HeroPipeline() {
  const nodes = [
    ["Document", FileText, "PDF / image"],
    ["Local AI Extraction", BrainCircuit, "QVAC OCR + RAG"],
    ["Rules Engine", Braces, "TypeScript policy"],
    ["Signed Claim Package", PackageCheck, "Ed25519 JSON"],
  ] as const;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotateX: 10 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.8, delay: 0.15 }}
      className="gradient-border relative rounded-[2rem] p-1"
    >
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="relative overflow-hidden rounded-[1.8rem] bg-[#0a0a0f] p-6 sm:p-8"
      >
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="relative rounded-3xl border border-white/10 bg-white/[0.035] p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.26em] text-zinc-500">
            Local pipeline
            <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-emerald-300">online: 0 APIs</span>
          </div>
          <div className="mt-7 space-y-4">
            {nodes.map(([label, Icon, copy], index) => (
              <div key={label} className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06]">
                  <Icon className="h-6 w-6 text-cyan-200" />
                </div>
                <div className="min-w-0 flex-1 rounded-2xl border border-white/8 bg-black/25 p-4">
                  <div className="font-bold text-white">{label}</div>
                  <div className="text-sm text-zinc-500">{copy}</div>
                </div>
                {index < nodes.length - 1 && <ChevronRight className="hidden h-5 w-5 text-violet-300 sm:block" />}
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function TrustStrip() {
  return (
    <section className="mx-auto max-w-7xl py-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {badges.map((badge, index) => (
          <motion.div
            key={badge}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.04 }}
            className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-center text-sm font-semibold text-zinc-200"
          >
            <Check className="mr-2 inline h-4 w-4 text-emerald-300" />
            {badge}
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function FeatureGrid() {
  return (
    <section className="mx-auto max-w-7xl py-20">
      <SectionKicker eyebrow="WHY IT MATTERS" title="Built for private, high-stakes logistics evidence." />
      <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {features.map(({ title, copy, icon: Icon }, index) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ y: -8 }}
            className="gradient-border group rounded-[1.6rem] p-px"
          >
            <div className="h-full rounded-[1.55rem] bg-[#101016] p-6 transition group-hover:bg-[#151521]">
              <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-black shadow-[0_0_35px_rgba(168,85,247,.35)]">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-black tracking-tight">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-zinc-400">{copy}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function UploadConsole({
  files,
  isProcessing,
  error,
  onFiles,
  onAnalyze,
  onDemo,
}: {
  files: File[];
  isProcessing: boolean;
  error: string | null;
  onFiles: (files: FileList | null) => void;
  onAnalyze: () => void;
  onDemo: () => void;
}) {
  return (
    <div className="glass-card rounded-[2rem] p-5 sm:p-7">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-violet-300">Input evidence</p>
          <h3 className="mt-2 text-2xl font-black">Local upload console</h3>
        </div>
        <CloudOff className="h-8 w-8 text-cyan-200" />
      </div>
      <label className="mt-7 flex cursor-pointer flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-white/15 bg-black/25 p-8 text-center transition hover:border-violet-300/50 hover:bg-violet-300/5">
        <UploadCloud className="h-10 w-10 text-violet-200" />
        <span className="mt-4 text-lg font-bold">Drop policy PDF and evidence images</span>
        <span className="mt-2 max-w-md text-sm text-zinc-500">
          PDF, PNG, JPG, or local carrier exports. Files are sent only to this local Next.js process.
        </span>
        <input
          type="file"
          multiple
          accept=".pdf,image/*"
          className="sr-only"
          onChange={(event) => onFiles(event.target.files)}
        />
      </label>
      <div className="mt-5 space-y-3">
        {(files.length ? files : mockFileList()).map((file, index) => (
          <div
            key={`${file.name}-${index}`}
            className={cn(
              "flex items-center justify-between rounded-2xl border border-white/8 bg-white/[0.035] p-4",
              !files.length && "opacity-60",
            )}
          >
            <div className="flex min-w-0 items-center gap-3">
              {file.type?.startsWith("image/") ? (
                <ImageIcon className="h-5 w-5 shrink-0 text-pink-200" />
              ) : (
                <FileText className="h-5 w-5 shrink-0 text-cyan-200" />
              )}
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">{file.name}</div>
                <div className="text-xs text-zinc-500">{formatBytes(file.size)}</div>
              </div>
            </div>
            <BadgeCheck className="h-4 w-4 text-emerald-300" />
          </div>
        ))}
      </div>
      {error && (
        <div className="mt-5 rounded-2xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-100">
          {error}
        </div>
      )}
      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        <button
          onClick={onAnalyze}
          disabled={isProcessing || files.length === 0}
          className="rounded-2xl bg-white px-5 py-4 text-sm font-black text-black transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isProcessing ? "Processing locally..." : "Analyze selected files"}
        </button>
        <button
          onClick={onDemo}
          disabled={isProcessing}
          className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 text-sm font-bold text-white transition hover:border-cyan-300/40 hover:bg-cyan-300/10 disabled:opacity-40"
        >
          Run bundled demo
        </button>
      </div>
    </div>
  );
}

function ResultConsole({
  facts,
  result,
  activeStep,
  isProcessing,
  onDownload,
}: {
  facts: string[][];
  result: AnalyzeResponse;
  activeStep: number;
  isProcessing: boolean;
  onDownload: () => void;
}) {
  const claim = result.claimPackage;
  return (
    <div className="grid gap-6">
      <div className="glass-card rounded-[2rem] p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">Rules-final result</p>
            <h3 className="mt-2 text-3xl font-black tracking-tight">{claim.observation.claimReference}</h3>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400">{claim.verdict.reason}</p>
          </div>
          <div className="rounded-3xl border border-emerald-300/20 bg-emerald-300/10 px-5 py-4 text-center">
            <div className="text-4xl font-black text-emerald-200">{claim.verdict.payoutPercentage}%</div>
            <div className="text-xs uppercase tracking-[0.22em] text-emerald-300">payout</div>
          </div>
        </div>
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-white/8 bg-black/25 p-4">
              <div className="text-xs uppercase tracking-[0.18em] text-zinc-500">{label}</div>
              <div className="mt-2 truncate text-sm font-bold capitalize text-zinc-100">{value}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Timeline activeStep={activeStep} isProcessing={isProcessing} />
        <EvidencePanel result={result} onDownload={onDownload} />
      </div>
    </div>
  );
}

function Timeline({ activeStep, isProcessing }: { activeStep: number; isProcessing: boolean }) {
  return (
    <div className="glass-card rounded-[2rem] p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <h4 className="font-black">Processing timeline</h4>
        <Radar className={cn("h-5 w-5 text-violet-200", isProcessing && "animate-pulse")} />
      </div>
      <div className="space-y-3">
        {processingSteps.map((step, index) => {
          const done = index <= activeStep;
          return (
            <motion.div
              key={step}
              animate={{ opacity: done ? 1 : 0.5, x: done ? 0 : -4 }}
              className="flex items-center gap-3 rounded-2xl border border-white/8 bg-black/20 p-3"
            >
              <span
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full border text-xs",
                  done
                    ? "border-emerald-300/40 bg-emerald-300/15 text-emerald-200"
                    : "border-white/10 text-zinc-600",
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <span className="text-sm font-semibold">{step}</span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function EvidencePanel({ result, onDownload }: { result: AnalyzeResponse; onDownload: () => void }) {
  const { claimPackage, metrics } = result;
  return (
    <div className="glass-card rounded-[2rem] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h4 className="font-black">Evidence citations</h4>
          <p className="mt-1 text-sm text-zinc-500">
            Runtime: {metrics.runtime} / {(metrics.durationMs / 1000).toFixed(1)}s / {metrics.sourceCount} files
          </p>
        </div>
        <button
          onClick={onDownload}
          className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm font-bold transition hover:border-pink-300/40 hover:bg-pink-300/10"
        >
          <Download className="mr-2 inline h-4 w-4" />
          Export
        </button>
      </div>
      <div className="mt-5 space-y-3">
        {claimPackage.evidence.citations.map((citation) => (
          <div key={citation.id} className="rounded-2xl border border-white/8 bg-black/25 p-4">
            <p className="text-sm leading-6 text-zinc-300">“{citation.excerpt}”</p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
              <span>{citation.filename}</span>
              <span>·</span>
              <span>{citation.sha256.slice(0, 16)}...</span>
              {citation.confidence && <span className="text-cyan-300">{Math.round(citation.confidence * 100)}% confidence</span>}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 rounded-2xl border border-amber-300/20 bg-amber-300/8 p-4">
        <div className="text-sm font-bold text-amber-100">Warnings</div>
        <ul className="mt-2 space-y-1 text-sm text-amber-100/75">
          {(claimPackage.evidence.warnings.length ? claimPackage.evidence.warnings : ["No validation warnings."]).map((warning) => (
            <li key={warning}>• {warning}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ScenarioSection() {
  return (
    <section className="mx-auto max-w-7xl py-20">
      <SectionKicker eyebrow="DEMO SCENARIOS" title="Show the rules under pressure." />
      <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {scenarios.map(([title, copy, state]) => (
          <motion.div
            key={title}
            whileHover={{ y: -6 }}
            className="rounded-[1.5rem] border border-white/10 bg-white/[0.035] p-5"
          >
            <CircleDot className="h-5 w-5 text-violet-200" />
            <h3 className="mt-8 text-lg font-black">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-zinc-500">{copy}</p>
            <div className="mt-5 inline-flex rounded-full bg-white/6 px-3 py-1 text-xs font-bold text-zinc-300">
              {state}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function ArchitectureSection() {
  return (
    <section className="mx-auto max-w-7xl py-20">
      <SectionKicker eyebrow="ARCHITECTURE" title="A local pipeline you can inspect." />
      <div className="gradient-border mt-10 rounded-[2rem] p-px">
        <div className="rounded-[1.95rem] bg-[#0b0b10] p-5 sm:p-8">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {architecture.map(([title, copy], index) => (
              <div key={title} className="relative rounded-2xl border border-white/8 bg-white/[0.035] p-5">
                <div className="mb-8 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-sm font-black text-black">
                  {index + 1}
                </div>
                <h3 className="font-black">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-500">{copy}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 rounded-2xl border border-white/8 bg-black/35 p-5 font-mono text-xs leading-6 text-zinc-500">
            <Code2 className="mr-2 inline h-4 w-4 text-cyan-200" />
            klaim.evidence.v1 → qvacProfiler → extractedEvidence → deterministic verdict → Ed25519 signature
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="mx-auto flex max-w-7xl flex-col gap-5 border-t border-white/10 py-10 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="text-lg font-black text-white">Klaim</div>
        <div>Private local claims evidence desk.</div>
      </div>
      <div className="flex flex-wrap gap-3">
        <a className="rounded-full border border-white/10 px-4 py-2 transition hover:text-white" href="https://github.com/0takuc0mrade/Klaim">
          GitHub
        </a>
        <a className="rounded-full border border-white/10 px-4 py-2 transition hover:text-white" href="#top">
          Demo
        </a>
        <a className="rounded-full border border-white/10 px-4 py-2 transition hover:text-white" href="https://github.com/0takuc0mrade/Klaim#readme">
          README
        </a>
      </div>
    </footer>
  );
}

function SectionKicker({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-[0.28em] text-fuchsia-300">{eyebrow}</p>
      <h2 className="mt-3 max-w-4xl text-4xl font-black tracking-[-0.04em] text-white sm:text-6xl">
        {title}
      </h2>
    </div>
  );
}

function stageStatus(index: number, activeStep: number, isProcessing: boolean, hasError: boolean) {
  if (hasError && index === activeStep) return "error";
  if (isProcessing && index === activeStep) return "running";
  if (index <= activeStep) return "success";
  return "pending";
}

function MetricTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-black/25 p-4">
      <div className="text-[10px] font-black uppercase tracking-[0.18em] text-zinc-500">{label}</div>
      <div className="mt-2 text-lg font-black text-white">{value}</div>
    </div>
  );
}

function StatusBadge({
  tone,
  children,
}: {
  tone: "success" | "warn" | "info" | "neutral";
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "rounded-full border px-3 py-1 text-xs font-black uppercase tracking-[0.14em]",
        tone === "success" && "border-emerald-300/25 bg-emerald-300/10 text-emerald-100",
        tone === "warn" && "border-amber-300/25 bg-amber-300/10 text-amber-100",
        tone === "info" && "border-cyan-300/25 bg-cyan-300/10 text-cyan-100",
        tone === "neutral" && "border-white/10 bg-white/[0.04] text-zinc-300",
      )}
    >
      {children}
    </span>
  );
}

function PreviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/8 bg-black/25 px-4 py-3">
      <span className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-500">{label}</span>
      <span className="font-mono text-xs text-zinc-200">{value}</span>
    </div>
  );
}

function preview(value: string) {
  if (value.length <= 24) return value;
  return `${value.slice(0, 10)}...${value.slice(-8)}`;
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
}

function mockFileList() {
  return [
    { name: "sample-policy.pdf", size: 9670, type: "application/pdf" },
    { name: "carrier-delay-notice.png", size: 646460, type: "image/png" },
  ] as File[];
}

function money(minor: number, currency: string) {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(minor / 100);
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
