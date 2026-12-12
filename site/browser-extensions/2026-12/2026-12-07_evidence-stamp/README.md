# Evidence Stamp

> Reads the control settings on an admin console page, flags what drifted since your last capture, and stamps the page so a screenshot carries its own date and URL.

**Date**: 2026-12-07
**Form factor**: Browser extension (Manifest V3)
**Browser surface**: toolbar popup + injected content script (via `activeTab` and `chrome.scripting`)
**Status**: Prototype

## What it is

When you open an identity provider or cloud admin settings page, Evidence Stamp reads a handful of labelled settings (MFA for admins, session length, deprovisioning, log retention) and checks each against the value you want to be able to show an auditor. It also compares each value with the one it saw the last time you captured, so a setting that quietly changed gets called out. One click then draws a stamp on the page (UTC time, URL without the query string, a short hash) and saves a JSON record.

## Why it has to be an extension

The settings live in someone else's logged-in admin console, behind your session. A website can't read another origin's DOM, and a separate app would only get a screenshot to work with. The extension reads the rendered rows in place and writes the stamp into the page, so the screenshot you take afterwards already shows when and where it was taken.

## Who it serves

A security or IT lead at a company in its first or second SOC 2 audit, doing evidence by hand without a compliance platform (or with one that can't see a particular console). The recurring pain is the auditor coming back with "this screenshot has no date" or "this is from the wrong period", and nobody noticing that a setting changed between captures.

## Why it could be profitable

Plausible model: free for a few rules and a local record log; a paid tier (per seat, or a small team plan) for shared rule packs per console, a signed monthly evidence bundle, and an export that maps to an auditor request list. Open-core is also reasonable, since the audience reads code before installing something that runs on an admin page.

Demand rationale, with the thin spots named. Evidence guides from compliance vendors describe the same two complaints this targets: Oneleet lists "No date or timestamp" and missing context (URLs, system IDs) as common mistakes, and Bastion lists stale evidence ("outdated or from wrong period") as a pitfall and recommends timestamping everything. Both are vendors selling their own platforms, so treat them as practitioner descriptions rather than neutral data. The same guides prefer system exports over screenshots, which is the main threat to this idea: where a console has a decent export or API, the platforms already cover it. The niche is consoles they don't integrate with. I have not verified how large that niche is, and a stamp does not make a screenshot tamper-proof; it only makes it harder to miss what's wrong with it.

## How to load it in Chrome

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select this folder's `extension/` directory.
3. Open an admin settings page that shows label/value rows, click the toolbar button, and press **Stamp page & save record**. The shipped rules in `extension/rules.js` use example labels; edit the `labelRe` patterns to match your console's wording.

## How to try the demo

1. Open `index.html` in any modern browser. It works from `file://`: if `fetch` is blocked it reads an inline copy of `sample-data.json`.
2. The popup is open on load. Two controls on the fictional console are flagged: MFA for admins is now optional for 3 groups, and session length is 30 days. Each shows the value from the 2026-11-02 capture it replaced.
3. Press **Stamp page & save record** and look at the bottom right of the mock page, then **Download record** for the JSON.

The demo runs the real `content.js` and `popup.js` against a mock page. What is simulated is the browser frame, the console page, and the `chrome.tabs` messaging (the popup calls the content script directly).

## Permissions, and why each one

| Permission | Why it's needed |
|:--|:--|
| `activeTab` | Grants access to the current tab only after you click the toolbar button, so there is no standing host permission. |
| `scripting` | Injects `content.js` into that tab to read the rows and draw the stamp. |
| `storage` | Keeps the previous value per control and the saved records, locally. |

No `host_permissions`, no `<all_urls>`, no background worker.

## What's in this prototype

- Five example rules mapped to SOC 2 criteria (CC6.1, CC6.2, CC6.3, CC7.2). The mapping is illustrative; check it with your auditor.
- Label/value row reader, pass/fail/not-on-page status, and drift against the last capture.
- Stamp banner and a JSON record with a SHA-256 over its contents (the hash shows the file wasn't edited by accident; anyone can recompute it, so it is not a signature).
- Not built: rule editing UI, per-console rule packs, signing, bundle export, full-page capture.

## Roadmap

- Rule editor in the popup, with rule packs per console type
- Monthly bundle export keyed to an auditor's request list
- Optional signing with a key the team controls
- Detect the signed-in user on the page and include it in the stamp
- Population-style capture for user lists, where the page is paginated

## Sources

- https://docs.oneleet.com/guides/what-makes-good-evidence/ — lists missing dates and missing context (URLs, system IDs) as common evidence mistakes; read 2026-12-07.
- https://bastion.tech/learn/soc2/evidence-collection/ — stale evidence as a pitfall, "timestamp everything", and a stated preference for system exports over screenshots; read 2026-12-07.
- https://www.hexnode.com/blogs/uem-data-soc-2-audit-evidence/ — surfaced in search results (not read in full) on screenshots going stale and sampling.
