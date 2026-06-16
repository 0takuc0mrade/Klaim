const form = document.querySelector("#analysis-form");
const input = document.querySelector("#documents");
const fileList = document.querySelector("#file-list");
const result = document.querySelector("#result");
const sample = document.querySelector("#sample");

input.addEventListener("change", () => {
  fileList.textContent = [...input.files].map((file) => file.name).join("\n");
});

sample.addEventListener("click", () => run(new FormData()));
form.addEventListener("submit", (event) => {
  event.preventDefault();
  run(new FormData(form));
});

async function run(body) {
  setBusy(true);
  try {
    const response = await fetch("/api/analyze", { method: "POST", body });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error ?? "Analysis failed");
    render(payload);
  } catch (error) {
    result.classList.remove("empty");
    result.innerHTML = `<h2>Could not build package</h2><p>${escapeHtml(error.message)}</p>`;
  } finally {
    setBusy(false);
  }
}

function setBusy(busy) {
  [...document.querySelectorAll("button")].forEach((button) => {
    button.disabled = busy;
  });
  if (busy) {
    result.classList.add("empty");
    result.innerHTML = `<div class="result-placeholder"><span>...</span><p>Reading evidence on this device.</p></div>`;
  }
}

function render({ claimPackage, metrics }) {
  const { observation, policy, evidence, verdict } = claimPackage;
  result.classList.remove("empty");
  result.innerHTML = `
    <div class="decision">
      <div>
        <span class="status">${verdict.eligible ? "QUALIFYING" : "REVIEW"}</span>
        <h2>${escapeHtml(observation.claimReference)}</h2>
        <p>${escapeHtml(verdict.reason)}</p>
      </div>
      <strong>${verdict.payoutPercentage}%</strong>
    </div>
    <div class="grid">
      ${fact("Tracking", observation.trackingId)}
      ${fact("Route", `${observation.originPort} -> ${observation.destinationPort}`)}
      ${fact("Delay", `${observation.delayHours} hours`)}
      ${fact("Payout", money(verdict.payoutAmountMinor, policy.currency))}
      ${fact("Carrier", observation.carrier)}
      ${fact("Runtime", `${metrics.runtime} / ${metrics.durationMs} ms`)}
    </div>
    <div class="citations">
      <h3>Evidence trail</h3>
      ${evidence.citations
        .map(
          (citation) => `<div class="citation">
            ${escapeHtml(citation.excerpt)}
            <small>${escapeHtml(citation.filename)} / ${citation.sha256.slice(0, 12)}</small>
          </div>`,
        )
        .join("")}
    </div>
    <button class="export" id="download">Export signed claim package</button>
  `;
  document.querySelector("#download").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(claimPackage, null, 2)], {
      type: "application/json",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${claimPackage.claimId}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  });
}

function fact(label, value) {
  return `<div class="fact"><span>${label}</span><b>${escapeHtml(value)}</b></div>`;
}

function money(minor, currency) {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
  }).format(minor / 100);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
