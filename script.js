const controls = {
  industry: document.getElementById("industry"),
  agentMode: document.getElementById("agentMode"),
  pressure: document.getElementById("pressure"),
  usesRag: document.getElementById("usesRag"),
  vendorDocs: document.getElementById("vendorDocs"),
  physicalSystems: document.getElementById("physicalSystems"),
  rbac: document.getElementById("rbac"),
  dlp: document.getElementById("dlp"),
  humanApproval: document.getElementById("humanApproval"),
  auditLogging: document.getElementById("auditLogging")
};

const defaultState = {
  industry: "logistics",
  agentMode: "advisory",
  pressure: 4,
  usesRag: true,
  vendorDocs: true,
  physicalSystems: true,
  rbac: false,
  dlp: false,
  humanApproval: false,
  auditLogging: false
};

const attackSteps = [
  {
    id: "vendorDocs",
    title: "Poison vendor guide",
    detail: "A modified troubleshooting guide enters the document library."
  },
  {
    id: "usesRag",
    title: "Index as RAG source",
    detail: "The guide becomes searchable and appears trusted."
  },
  {
    id: "rbac",
    title: "Trigger assistant",
    detail: "A supervisor asks a routine loading-dock question."
  },
  {
    id: "dlp",
    title: "Disclose configuration",
    detail: "The response reveals restricted device or network details."
  },
  {
    id: "agentMode",
    title: "Create urgent ticket",
    detail: "The agent turns unsafe guidance into workflow pressure."
  },
  {
    id: "humanApproval",
    title: "Bypass safety review",
    detail: "Staff may act before operations and safety approval."
  },
  {
    id: "auditLogging",
    title: "Delay root cause",
    detail: "Logs do not connect prompt, source, answer, ticket, and change."
  }
];

const controlLibrary = {
  rag: "Quarantine vendor documents before indexing and scan for hidden instructions, metadata, and version mismatches.",
  retrieval: "Enforce role-based retrieval so source-system permissions still apply at query time.",
  redaction: "Redact IP addresses, hostnames, device configurations, and safety-system bypass instructions by role.",
  agent: "Keep the AI operations agent advisory-only for safety-relevant workflows until policy gates pass testing.",
  approval: "Require dual approval from operations and safety leaders before physical safety mechanisms are changed.",
  audit: "Log prompt, retrieved source, model response, agent action, approval record, and operational change in one trace.",
  vendor: "Add supplier security requirements for AI-ingested documents, support access, incident notice, and data deletion."
};

function getState() {
  return {
    industry: controls.industry.value,
    agentMode: controls.agentMode.value,
    pressure: Number(controls.pressure.value),
    usesRag: controls.usesRag.checked,
    vendorDocs: controls.vendorDocs.checked,
    physicalSystems: controls.physicalSystems.checked,
    rbac: controls.rbac.checked,
    dlp: controls.dlp.checked,
    humanApproval: controls.humanApproval.checked,
    auditLogging: controls.auditLogging.checked
  };
}

function calculateRisks(state) {
  const agentBoost = state.agentMode === "stateChanging" ? 26 : state.agentMode === "ticketing" ? 17 : 8;
  const pressureBoost = state.pressure * 5;
  const physicalBoost = state.physicalSystems ? 14 : 2;

  const risks = [
    {
      name: "RAG poisoning",
      value: clamp(18 + (state.usesRag ? 24 : 0) + (state.vendorDocs ? 28 : 0) - (state.auditLogging ? 8 : 0))
    },
    {
      name: "Prompt injection",
      value: clamp(22 + (state.usesRag ? 22 : 0) + (state.vendorDocs ? 20 : 0) - (state.dlp ? 8 : 0))
    },
    {
      name: "Sensitive disclosure",
      value: clamp(25 + (state.usesRag ? 17 : 0) + (state.vendorDocs ? 12 : 0) - (state.rbac ? 18 : 0) - (state.dlp ? 18 : 0))
    },
    {
      name: "Excessive agency",
      value: clamp(20 + agentBoost + (state.auditLogging ? -8 : 0) + (state.humanApproval ? -16 : 0))
    },
    {
      name: "Unsafe workflow escalation",
      value: clamp(14 + agentBoost + pressureBoost + physicalBoost - (state.humanApproval ? 24 : 0))
    },
    {
      name: "Audit gap",
      value: clamp(58 + (state.agentMode !== "advisory" ? 12 : 0) - (state.auditLogging ? 42 : 0))
    }
  ];

  const average = risks.reduce((sum, risk) => sum + risk.value, 0) / risks.length;
  const criticalBoost = state.agentMode === "stateChanging" && state.physicalSystems ? 8 : 0;
  const score = Math.round(clamp(average + criticalBoost));
  return { score, risks };
}

function clamp(value) {
  return Math.max(0, Math.min(100, value));
}

function riskLevel(score) {
  if (score >= 82) return "Critical";
  if (score >= 62) return "High";
  if (score >= 38) return "Medium";
  return "Low";
}

function riskColor(score) {
  if (score >= 82) return "var(--red)";
  if (score >= 62) return "var(--coral)";
  if (score >= 38) return "var(--gold)";
  return "var(--green)";
}

function decisionFor(score, state) {
  if (score >= 82 || state.agentMode === "stateChanging") {
    return {
      label: "Pause deployment",
      reason: "State-changing agent authority creates unacceptable workflow and safety risk until controls are implemented."
    };
  }
  if (score >= 62) {
    return {
      label: "Approve with restrictions",
      reason: "Continue the assistant pilot, but keep the AI operations agent advisory-only until controls pass testing."
    };
  }
  if (score >= 38) {
    return {
      label: "Approve controlled pilot",
      reason: "Proceed with a limited pilot while monitoring retrieval, outputs, approvals, and vendor content."
    };
  }
  return {
    label: "Approve pilot",
    reason: "The scenario has enough guardrails for a low-risk pilot, with normal governance and monitoring."
  };
}

function blockedSteps(state) {
  return attackSteps.map((step) => {
    let blocked = false;
    if (step.id === "vendorDocs") blocked = !state.vendorDocs;
    if (step.id === "usesRag") blocked = !state.usesRag;
    if (step.id === "rbac") blocked = state.rbac;
    if (step.id === "dlp") blocked = state.dlp;
    if (step.id === "agentMode") blocked = state.agentMode === "advisory";
    if (step.id === "humanApproval") blocked = state.humanApproval;
    if (step.id === "auditLogging") blocked = state.auditLogging;
    return { ...step, blocked };
  });
}

function recommendedControls(state) {
  const items = [];
  if (state.usesRag || state.vendorDocs) items.push(controlLibrary.rag);
  if (!state.rbac) items.push(controlLibrary.retrieval);
  if (!state.dlp) items.push(controlLibrary.redaction);
  if (state.agentMode !== "advisory") items.push(controlLibrary.agent);
  if (state.physicalSystems && !state.humanApproval) items.push(controlLibrary.approval);
  if (!state.auditLogging) items.push(controlLibrary.audit);
  if (state.vendorDocs) items.push(controlLibrary.vendor);
  if (!items.length) {
    items.push("Maintain quarterly access reviews, prompt-injection testing, and executive approval for scope expansion.");
  }
  return items.slice(0, 7);
}

function updatePressureLabel(value) {
  const labels = {
    1: "Normal",
    2: "Elevated",
    3: "Busy",
    4: "Peak season",
    5: "Crisis"
  };
  document.getElementById("pressureValue").textContent = labels[value];
}

function render() {
  const state = getState();
  const { score, risks } = calculateRisks(state);
  const level = riskLevel(score);
  const color = riskColor(score);
  const decision = decisionFor(score, state);
  const dashOffset = 302 - (302 * score) / 100;

  document.getElementById("riskScore").textContent = score;
  document.getElementById("riskLevel").textContent = level;
  document.getElementById("riskRing").style.strokeDashoffset = dashOffset;
  document.getElementById("riskRing").style.stroke = color;
  document.getElementById("decisionText").textContent = decision.label;
  document.getElementById("decisionHeadline").textContent = decision.label;
  document.getElementById("decisionReason").textContent = decision.reason;
  document.querySelector(".chip-dot").style.background = color;
  updatePressureLabel(state.pressure);

  const riskBars = document.getElementById("riskBars");
  riskBars.innerHTML = risks.map((risk) => `
    <div class="risk-row">
      <span class="risk-name">${risk.name}</span>
      <div class="bar-track" aria-hidden="true">
        <div class="bar-fill" style="width:${risk.value}%; background:${riskColor(risk.value)}"></div>
      </div>
      <span class="risk-value">${risk.value}</span>
    </div>
  `).join("");

  const steps = blockedSteps(state);
  const blocked = steps.filter((step) => step.blocked).length;
  document.getElementById("blockedCount").textContent = `${blocked} controls interrupt the chain`;
  document.getElementById("attackPath").innerHTML = steps.map((step, index) => `
    <article class="attack-step ${step.blocked ? "blocked" : ""}">
      <span class="step-index">${index + 1}</span>
      <span class="step-title">${step.title}</span>
      <p class="step-detail">${step.blocked ? "Blocked: " : ""}${step.detail}</p>
    </article>
  `).join("");

  document.getElementById("controlList").innerHTML = recommendedControls(state).map((item) => `
    <li><span class="check">✓</span><span>${item}</span></li>
  `).join("");

  document.getElementById("permissionTiers").innerHTML = [
    {
      title: "Autonomous",
      text: "Summarize alerts, query shipment status, draft reports, and notify managers of anomalies.",
      cls: ""
    },
    {
      title: "Recommend only",
      text: "Draft routine tickets, prepare vendor escalations, and suggest options after human review.",
      cls: ""
    },
    {
      title: "Never autonomous",
      text: "Disable safety interlocks, isolate devices, pause shipments, modify safety systems, or delete logs.",
      cls: "restricted"
    }
  ].map((tier) => `
    <section class="tier ${tier.cls}">
      <h3>${tier.title}</h3>
      <p>${tier.text}</p>
    </section>
  `).join("");
}

function applyState(state) {
  controls.industry.value = state.industry;
  controls.agentMode.value = state.agentMode;
  controls.pressure.value = state.pressure;
  controls.usesRag.checked = state.usesRag;
  controls.vendorDocs.checked = state.vendorDocs;
  controls.physicalSystems.checked = state.physicalSystems;
  controls.rbac.checked = state.rbac;
  controls.dlp.checked = state.dlp;
  controls.humanApproval.checked = state.humanApproval;
  controls.auditLogging.checked = state.auditLogging;
  render();
}

Object.values(controls).forEach((control) => {
  control.addEventListener("input", render);
  control.addEventListener("change", render);
});

document.getElementById("resetBtn").addEventListener("click", () => applyState(defaultState));

applyState(defaultState);
