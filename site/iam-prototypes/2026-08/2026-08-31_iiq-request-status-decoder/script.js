let requests = [];
let activeFilter = "all";
let searchTerm = "";
let selectedRequestId = null;

async function loadRequests() {
  const res = await fetch("sample-data.json");
  requests = await res.json();
  requests.forEach(r => { r.decoded = decodeStatus(r); });
  renderTopbarStats();
  renderRequestList();
  if (requests.length) selectRequest(requests[0].requestId);
}

// Category values: "done", "in-progress", "false-failure", "escalate"
function decodeStatus(r) {
  const app = r.application;

  if (r.completionStatus === "Completed") {
    return {
      category: "done",
      headline: "Done",
      explanation: `Access is active on ${app}.`,
      action: "No action needed."
    };
  }

  if (r.completionStatus === "Rejected") {
    return {
      category: "done",
      headline: "Done (denied)",
      explanation: `${r.currentStep} denied the request.`,
      action: "No action needed — inform the requester if they ask."
    };
  }

  if (r.completionStatus === "Cancelled") {
    return {
      category: "done",
      headline: "Done (cancelled)",
      explanation: "Requester cancelled before provisioning.",
      action: "No action needed."
    };
  }

  if (r.completionStatus === "Pending") {
    return {
      category: "in-progress",
      headline: "In Progress",
      explanation: `Waiting on ${r.currentStep}.`,
      action: "No action needed yet — nudge the approver if this sits past a normal SLA."
    };
  }

  if (r.completionStatus === "Completed Pending Verification" && r.executionStatus === "Verifying") {
    const remaining = Math.max(r.maxVerificationDays - r.daysInVerification, 0);
    return {
      category: "in-progress",
      headline: "In Progress (verifying)",
      explanation: `Provisioned; IIQ is confirming the read-back on ${app}. Normal — should clear within ${remaining} day(s).`,
      action: "No action needed unless it's still open after the verification window closes."
    };
  }

  if (r.completionStatus === "Completed Pending Verification" && r.executionStatus === "Terminated") {
    if (r.entitlementConfirmedOnTarget) {
      return {
        category: "false-failure",
        headline: "False Failure — no action",
        explanation: `Access IS present on ${app} — verification timed out on the read-back after ${r.maxVerificationDays} day(s), not the grant. This matches IdentityIQ's documented "timed out waiting for verification" behavior, where the entitlement lands but aggregation doesn't read it back before maxVerificationDays.`,
        action: "Do not re-provision. Close the ticket with this explanation."
      };
    }
    return {
      category: "escalate",
      headline: "Needs Escalation",
      explanation: `Access was NOT found on ${app} after the verification window closed. Provisioning likely failed silently.`,
      action: `Escalate to IAM engineering with Request ID ${r.requestId} — priority high.`
    };
  }

  return {
    category: "in-progress",
    headline: "In Progress",
    explanation: "Status not yet mapped to a known pattern.",
    action: "Check the raw fields below."
  };
}

function renderTopbarStats() {
  const total = requests.length;
  const counts = { "in-progress": 0, "escalate": 0, "false-failure": 0, "done": 0 };
  requests.forEach(r => counts[r.decoded.category]++);
  const el = document.getElementById("topbarStats");
  el.innerHTML = `
    <span><strong>${total}</strong>requests</span>
    <span><strong>${counts["in-progress"]}</strong>in progress</span>
    <span><strong>${counts["false-failure"]}</strong>false failures</span>
    <span><strong>${counts["escalate"]}</strong>need escalation</span>
  `;
}

function matchesFilter(r) {
  if (activeFilter === "all") return true;
  return r.decoded.category === activeFilter;
}

function matchesSearch(r) {
  if (!searchTerm) return true;
  const haystack = [
    r.requestId, r.requester, r.requestee, r.description, r.application
  ].join(" ").toLowerCase();
  return haystack.includes(searchTerm.toLowerCase());
}

function renderRequestList() {
  const list = document.getElementById("requestList");
  list.innerHTML = "";
  const visible = requests.filter(r => matchesFilter(r) && matchesSearch(r));

  visible.forEach(r => {
    const li = document.createElement("li");
    li.className = "request-item" + (r.requestId === selectedRequestId ? " selected" : "");
    li.dataset.requestId = r.requestId;
    li.innerHTML = `
      <div class="request-item-top">
        <span class="request-item-name">${escapeHtml(r.requestId)}</span>
        <span class="badge ${r.decoded.category}">${escapeHtml(r.decoded.headline)}</span>
      </div>
      <div class="request-item-sub">${escapeHtml(r.requestee)} &middot; ${escapeHtml(r.description)}</div>
    `;
    li.addEventListener("click", () => selectRequest(r.requestId));
    list.appendChild(li);
  });

  if (!visible.length) {
    list.innerHTML = '<li class="request-item"><span class="request-item-sub">No requests match this filter.</span></li>';
  }
}

function selectRequest(requestId) {
  selectedRequestId = requestId;
  renderRequestList();
  renderDetail(requests.find(r => r.requestId === requestId));
}

function renderDetail(r) {
  document.getElementById("detailEmpty").hidden = true;
  const content = document.getElementById("detailContent");
  content.hidden = false;

  document.getElementById("detailTitle").textContent = `${r.requestId} — ${r.description}`;
  document.getElementById("detailSub").textContent =
    `${r.type} · ${r.requester} → ${r.requestee} · ${r.application} · requested ${formatDate(r.requestDate)}`;

  const banner = document.getElementById("statusBanner");
  banner.className = `status-banner ${r.decoded.category}`;
  document.getElementById("statusHeadline").textContent = r.decoded.headline;
  document.getElementById("statusExplanation").textContent = r.decoded.explanation;
  document.getElementById("statusAction").textContent = r.decoded.action;

  renderRawFields(r);
}

function renderRawFields(r) {
  const rows = [
    ["completionStatus", r.completionStatus],
    ["executionStatus", r.executionStatus],
    ["currentStep", r.currentStep],
    ["entitlementConfirmedOnTarget", String(r.entitlementConfirmedOnTarget)],
    ["lastAggregationCheck", r.lastAggregationCheck || "—"],
    ["daysInVerification / maxVerificationDays", `${r.daysInVerification} / ${r.maxVerificationDays}`],
    ["completionDate", r.completionDate || "—"]
  ];
  const el = document.getElementById("rawFieldsTable");
  el.innerHTML = "";
  rows.forEach(([k, v]) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${escapeHtml(k)}</td><td>${escapeHtml(v)}</td>`;
    el.appendChild(tr);
  });
}

function formatDate(iso) {
  return new Date(iso).toISOString().slice(0, 16).replace("T", " ");
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

document.getElementById("searchBox").addEventListener("input", e => {
  searchTerm = e.target.value;
  renderRequestList();
});

document.getElementById("filterChips").addEventListener("click", e => {
  const btn = e.target.closest(".chip");
  if (!btn) return;
  document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
  btn.classList.add("active");
  activeFilter = btn.dataset.filter;
  renderRequestList();
});

loadRequests();
