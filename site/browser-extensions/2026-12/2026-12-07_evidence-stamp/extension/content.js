// Page side of Evidence Stamp: reads label/value rows and draws the stamp banner.
// In the demo harness this same file runs against the mock page (window.__EVS_ROOT).
(() => {
  if (window.__evsLoaded) return; // guard against double injection
  window.__evsLoaded = true;

  const root = () => window.__EVS_ROOT || document.body;
  const clean = (s) => s.trim().replace(/\s+/g, " ");

  // A label is a leaf element whose text matches; its value is the next sibling.
  function readValue(labelRe) {
    const re = new RegExp(labelRe, "i");
    for (const el of root().querySelectorAll("th, td, dt, label, span, div, p, strong")) {
      if (el.children.length === 0 && re.test(clean(el.textContent))) {
        const v = el.nextElementSibling;
        if (v) return clean(v.textContent);
      }
    }
    return null;
  }

  function scan(rules) {
    return rules.map((r) => {
      const value = readValue(r.labelRe);
      const status = value === null ? "missing" : new RegExp(r.passRe, "i").test(value) ? "pass" : "fail";
      return { id: r.id, control: r.control, label: r.label, expect: r.expect, value, status };
    });
  }

  function stamp(text) {
    const old = root().querySelector(".evs-stamp");
    if (old) old.remove();
    const b = document.createElement("div");
    b.className = "evs-stamp";
    b.setAttribute("role", "note");
    b.style.cssText =
      "position:" + (window.__EVS_ROOT ? "absolute" : "fixed") + ";right:12px;bottom:12px;z-index:2147483647;" +
      "max-width:340px;padding:8px 10px;background:#0f2a2a;color:#e8fff6;border:1px solid #2fd6a1;" +
      "border-radius:6px;font:11px/1.45 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;";
    b.textContent = text;
    const x = document.createElement("button");
    x.textContent = "×";
    x.setAttribute("aria-label", "Remove stamp");
    x.style.cssText = "float:right;margin-left:8px;background:none;border:0;color:#e8fff6;cursor:pointer;font-size:14px;";
    x.onclick = () => b.remove();
    b.prepend(x);
    root().appendChild(b);
    return { ok: true };
  }

  function handle(msg) {
    if (msg.type === "scan") return { findings: scan(msg.rules) };
    if (msg.type === "stamp") return stamp(msg.text);
    return null;
  }

  window.__evsHandle = handle;
  if (typeof chrome !== "undefined" && chrome.runtime?.onMessage) {
    chrome.runtime.onMessage.addListener((msg, _sender, reply) => { reply(handle(msg)); });
  }
})();
