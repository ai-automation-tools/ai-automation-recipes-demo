# Evidence Stamp — Requirements

## Goals

- A settings screenshot taken after stamping shows its own UTC time and page URL.
- A control that changed since the last capture is visible before the auditor sees it.
- No standing access to any site; nothing leaves the browser.

## Primary user

Security or IT lead running a SOC 2 audit by hand. Sits in an admin console, collecting settings evidence for the observation period, and wants each capture to be defensible.

## Functional requirements

- FR1: On toolbar click, inject the content script into the active tab only.
- FR2: Read label/value rows by matching a rule's `labelRe` against leaf elements and taking the next sibling's text.
- FR3: Classify each rule as pass, fail, or not on this page, using `passRe`.
- FR4: Show the control reference and the expected value for each rule.
- FR5: Compare each value to the last stored capture and show the old value and date when it differs.
- FR6: Show a summary line counting failing controls and changed controls.
- FR7: On "Stamp page", draw a dismissible banner with UTC time, URL (origin + path only), and a short hash.
- FR8: Save a record (schema, time, page, controls, SHA-256) to local storage and update the stored values.
- FR9: Download the last record as JSON.
- FR10: Drop the query string and fragment from every stored or displayed URL.
- FR11: If `crypto.subtle` is unavailable, record `"unavailable"` for the hash rather than a fake value.
- FR12: Inject the stamp at most once per page; a new stamp replaces the old one.

## User stories

- As a security lead, I want a changed setting flagged against my last capture, so that I fix it before the auditor asks.
- As an IT admin, I want the stamp on the page, so that my screenshot has a date and URL without extra editing.
- As a GRC analyst, I want a JSON record per capture, so that I can attach it to the request ticket.
- As a founder on a first audit, I want to see which control each setting supports, so that I capture the right pages.
- As a privacy-minded admin, I want no host permissions and no network calls, so that I can approve it on admin pages.

## Extension surfaces

- Toolbar popup — results list, stamp and download buttons.
- Content script (injected on click) — reads rows, draws the stamp banner.
- `chrome.storage.local` — last value per control, saved records.

## Non-functional requirements

- Permissions limited to `activeTab`, `scripting`, `storage`; no `host_permissions`.
- No network requests, no remote code, no `eval`.
- Prefixed class names (`evs-`); banner removable by the user.
- Popup usable by keyboard; status not conveyed by colour alone (text labels present).

## Out of scope (for the prototype)

- Rule editing UI and shared rule packs
- Signing, tamper-proofing beyond a content hash
- Full-page screenshot capture, paginated user-list capture

## Open questions

- Which consoles do compliance platforms skip often enough to justify per-console packs?
- Would auditors accept the JSON record alongside a screenshot, or only the screenshot?
- Is label/next-sibling matching robust on real admin consoles that render settings in tables or shadow DOM?
