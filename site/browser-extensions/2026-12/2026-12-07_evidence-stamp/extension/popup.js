// Popup logic. Runs in the real extension and in the demo harness (index.html).
// Every chrome.* call is guarded; in the demo the page side is content.js running on the mock page.
const inExtension = typeof chrome !== "undefined" && !!chrome?.storage?.local && !!chrome?.tabs;
let state = { captures: {}, records: [] };
let lastRecord = null;

async function loadState() {
  if (inExtension) return (await chrome.storage.local.get("state")).state ?? state;
  return window.EVS_DEMO?.state ?? state; // demo: seeded from sample-data.json
}
async function saveState() {
  if (inExtension) await chrome.storage.local.set({ state });
}

// Where the page lives: the active tab in the extension, the mock page in the demo.
async function getPage() {
  if (inExtension) {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] });
    return { url: tab.url, send: (m) => chrome.tabs.sendMessage(tab.id, m) };
  }
  return { url: window.EVS_DEMO.url, send: async (m) => window.__evsHandle(m) };
}

async function sha256(text) {
  if (globalThis.crypto?.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  return "unavailable"; // insecure context; the record says so instead of faking a hash
}

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function render(findings, prior) {
  const fails = findings.filter((f) => f.status === "fail");
  const drifted = findings.filter((f) => prior[f.id] && f.value !== null && prior[f.id].value !== f.value);
  const sum = $("evs-summary");
  if (fails.length) {
    sum.className = "evs-summary bad";
    sum.textContent = `${fails.length} control${fails.length > 1 ? "s" : ""} would fail an auditor's look` +
      (drifted.length ? `, ${drifted.length} changed since last capture` : "");
  } else {
    sum.className = "evs-summary ok";
    sum.textContent = "All visible controls match what you expect to show.";
  }
  $("evs-list").innerHTML = findings.map((f) => {
    const p = prior[f.id];
    const drift = p && f.value !== null && p.value !== f.value
      ? `<div class="drift">Was “${esc(p.value)}” on ${esc(p.at.slice(0, 10))}</div>` : "";
    const val = f.value === null ? "Not on this page" : esc(f.value);
    return `<li class="${f.status}"><div class="row1"><strong>${esc(f.label)}</strong><span class="ctl">${esc(f.control)}</span></div>` +
      `<div class="val">${val} <span class="ctl">(want: ${esc(f.expect)})</span></div>${drift}</li>`;
  }).join("");
}

function download(record) {
  const blob = new Blob([JSON.stringify(record, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `evidence-${record.capturedAtUtc.replace(/[:.]/g, "-")}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

async function init() {
  if (!inExtension && window.EVS_DEMO_READY) await window.EVS_DEMO_READY;
  state = await loadState();
  const page = await getPage();
  const u = new URL(page.url);
  $("evs-url").textContent = u.host + u.pathname; // query strings can hold tokens, so they are dropped
  const { findings } = await page.send({ type: "scan", rules: window.EVS_RULES });
  render(findings, state.captures);
  document.dispatchEvent(new CustomEvent("evs:scanned", { detail: findings }));

  $("evs-stamp").onclick = async () => {
    const now = new Date().toISOString();
    const record = {
      schema: "evidence-stamp/1",
      capturedAtUtc: now,
      page: u.origin + u.pathname,
      controls: findings.filter((f) => f.value !== null).map(({ id, control, label, value, status }) => ({ id, control, label, value, status })),
    };
    record.sha256 = await sha256(JSON.stringify(record));
    const text = `EVIDENCE STAMP\n${now}\n${record.page}\nsha256 ${record.sha256.slice(0, 16)}…`;
    await page.send({ type: "stamp", text });
    for (const c of record.controls) state.captures[c.id] = { value: c.value, at: now };
    state.records.push(record);
    await saveState();
    lastRecord = record;
    $("evs-download").disabled = false;
    $("evs-note").textContent = `Stamped. Screenshot the page now. Record ${record.sha256.slice(0, 12)} saved.`;
  };
  $("evs-download").onclick = () => lastRecord && download(lastRecord);
}

document.addEventListener("DOMContentLoaded", init);
