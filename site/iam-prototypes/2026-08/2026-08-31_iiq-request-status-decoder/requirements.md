# Requirements — IIQ Request Status Decoder

## Purpose

A read-only, single-page app that translates IdentityIQ `IdentityRequest` completion/execution
status pairs into a plain-English answer for the two questions a help desk agent or end user
actually asks: "did I get the access?" and "do I need to escalate this?" It also flags the one
state where those two statuses lie to each other — a request stuck in `Terminated` execution
after `maxVerificationDays` even though the entitlement already landed on the target system.

## Functional requirements

1. **Load data.** On page load, `fetch("sample-data.json")` and parse into an array of
   `IdentityRequest`-shaped records. No build step, no bundler, no CDN dependency.
2. **Request list.**
   - Render every request as a row: Request ID, requestee, description, application, request
     date, and a decoded status pill (see decoding rules below) instead of the raw
     `completionStatus` string.
   - Filter chips: `All`, `In Progress`, `Needs Escalation`, `False Failure (no action)`,
     `Done`. Exactly one filter active at a time.
   - Free-text search box matches Request ID, requester, requestee, description, and
     application (case-insensitive substring match).
   - Clicking a row selects it and loads the detail panel. The first request in the list is
     selected by default on load.
3. **Decoding rules** (implemented once in `script.js`, not duplicated in the DOM layer):
   - `completionStatus: "Completed"` → **Done**. "Access is active on \<application\>."
   - `completionStatus: "Pending"` → **In Progress**. "Waiting on \<currentStep\>." No
     escalation.
   - `completionStatus: "Rejected"` → **Done (denied)**. "\<currentStep\> denied the request."
   - `completionStatus: "Cancelled"` → **Done (cancelled)**. "Requester cancelled before
     provisioning."
   - `completionStatus: "Completed Pending Verification"` with `executionStatus: "Verifying"`
     and `daysInVerification < maxVerificationDays` → **In Progress**. "Provisioned; IIQ is
     confirming the read-back on \<application\>. Normal — should clear within
     \<maxVerificationDays - daysInVerification\> day(s)."
   - `completionStatus: "Completed Pending Verification"` with `executionStatus: "Terminated"`
     (i.e. the verification window in the Identity Request Maintenance task's
     `maxVerificationDays` elapsed) and `entitlementConfirmedOnTarget: true` → **False Failure,
     no action**. "Access IS present on \<application\> — verification timed out on the
     read-back, not the grant. Do not re-provision; close the ticket with this explanation."
   - Same `Terminated` case but `entitlementConfirmedOnTarget: false` → **Needs Escalation**.
     "Access was NOT found on \<application\> after the verification window closed. Escalate
     to IAM engineering with this Request ID — provisioning likely failed silently."
4. **Detail panel.**
   - Header: Request ID, type, requester → requestee, application, request date.
   - Decoded status banner (large, colored by category: in-progress = blue, done = green,
     false-failure = amber, needs-escalation = red) with the full explanation sentence from the
     decoding rules.
   - Raw fields table: `completionStatus`, `executionStatus`, `currentStep`,
     `entitlementConfirmedOnTarget`, `lastAggregationCheck`, `daysInVerification` /
     `maxVerificationDays` — so an agent who wants the underlying IIQ values can still see them
     next to the plain-English read.
   - Suggested action line, one sentence, tied to the category (e.g. "No action — reply to the
     requester with the explanation above" vs. "Escalate to IAM engineering, priority high").
5. **Summary bar** above the list: total requests, count in each of the four filter categories.
   Recomputed from the currently loaded dataset, not hard-coded.
6. **No auth, no network calls beyond the local `fetch`.** The app must open directly via
   `file://` (falling back to `python3 -m http.server` if the browser blocks local `fetch`)
   with no login, no API key, and no external endpoint.

## Non-functional requirements

- Vanilla HTML/CSS/JS only. No frameworks, no CDN scripts.
- Dark theme, consistent with the rest of the IAM-Ideas App folders.
- All rendering paths must escape user-visible strings pulled from JSON (see `escapeHtml` in
  `script.js`) since descriptions and requester/requestee names could, in a real deployment,
  contain characters someone typed into a free-text field.
- The dataset must include at least one record in each decoded category — Done, In Progress
  (both plain-pending and mid-verification), False Failure, and Needs Escalation — so every
  branch in the decoding rules is exercised by `sample-data.json`.

## What this app is not

- It does not connect to a live IdentityIQ instance. Production wiring would poll the
  `IdentityRequest` REST resource (or a scheduled export) plus a `Link`/aggregation read-back
  to populate `entitlementConfirmedOnTarget` — neither is in scope for this prototype.
- It cannot cancel a request, resend a reminder, or reassign a work item — those already exist
  on IIQ's native "Track My Access Requests" quicklink. This app is a triage lens on top of
  that data, not a replacement for it.
- The `entitlementConfirmedOnTarget` field simulates what an aggregation/read-back cross-check
  would report. It is not sourced from a real target-system query in this prototype — see
  `Unverified assumptions` in `metadata.md`.
