// Demo harness. REAL here: extension/content.js and extension/popup.js run unmodified.
// SIMULATED here: the browser frame, the admin console page, and the chrome.tabs plumbing
// (the popup talks to content.js directly instead of through chrome.tabs.sendMessage).
(() => {
  const mock = document.getElementById("mock-page");
  window.__EVS_ROOT = mock; // content.js reads and stamps this element instead of document.body

  async function loadData() {
    try { return await fetch("sample-data.json").then((r) => r.json()); }
    catch (e) { return JSON.parse(document.getElementById("inline-data").textContent); } // file://
  }

  window.EVS_DEMO_READY = loadData().then((data) => {
    window.EVS_DEMO = { url: data.url, state: data.state };
    document.getElementById("url").textContent = data.url.split("?")[0];
    const s = data.site;
    mock.innerHTML =
      `<header class="mp-head"><strong>${s.console}</strong><span>${s.org} · signed in as ${s.signedInAs}</span></header>` +
      `<h2>Security settings</h2>` +
      s.sections.map((sec) => `<section class="mp-sec"><h3>${sec.title}</h3>` +
        sec.rows.map(([k, v]) => `<div class="mp-row"><span>${k}</span><span>${v}</span></div>`).join("") + `</section>`).join("");
  });

  // The toolbar badge counts failing controls, as the real action badge would.
  document.addEventListener("evs:scanned", (e) => {
    const n = e.detail.filter((f) => f.status === "fail").length;
    const b = document.getElementById("badge");
    b.textContent = n; b.hidden = n === 0;
  });

  const btn = document.getElementById("toolbtn");
  const panel = document.getElementById("popup-panel");
  btn.addEventListener("click", () => {
    const open = panel.hidden;
    panel.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
  });
})();
