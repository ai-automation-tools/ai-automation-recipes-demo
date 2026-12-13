# Requirements: Coast FI Checkpoint

## Functional requirements

- **FR-1** User enters current age and target retirement age (whole years). Retirement age must be greater than current age; otherwise the verdict area shows a validation message and no results render.
- **FR-2** User enters invested retirement balance ($) and current monthly contribution ($).
- **FR-3** User enters planned annual retirement spending ($, today's dollars) and guaranteed annual income at retirement ($, today's dollars: Social Security estimate, pension, annuity). Guaranteed income defaults to the sample profile's value and may be 0.
- **FR-4** User enters a withdrawal rate (%) directly or via preset chips: 3.5%, 3.9% (Morningstar's 2026 fixed-spending starting rate), 4.0% (classic rule).
- **FR-5** User enters an expected real (after-inflation) annual return (%), bounded 0–10%.
- **FR-6** App computes **FI number** = max(0, spending − guaranteed income) ÷ withdrawal rate.
- **FR-7** App computes **coast number today** = FI number ÷ (1 + real return)^(retirement age − current age).
- **FR-8** App projects two balances month by month from today to retirement age: (a) with the current monthly contribution added at the end of each month, (b) with no further contributions. Monthly growth factor = (1 + real return)^(1/12).
- **FR-9** App computes a **coast line** for every month: FI number ÷ (monthly growth factor)^(months remaining to retirement).
- **FR-10** **Coast age** = first month where balance (a) ≥ that month's coast line. If none before retirement, show "Not by <retirement age>".
- **FR-11** **Full FI age** = first month where balance (a) ≥ FI number, searching up to age 90. Contributions stop at retirement age; growth continues. If not reached by 90, show "Not by 90".
- **FR-12** Verdict banner states either the surplus over the coast number (and the contribution dollars per year that become optional) or the shortfall, the coast age at current pace, and what stopping today would leave at retirement as a percent of the FI number.
- **FR-13** If guaranteed income ≥ spending, FI number is 0 and the verdict says the portfolio isn't needed to fund the gap.
- **FR-14** An SVG line chart plots balance (a), balance (b), and the coast line (dashed) by age, with a legend, right-edge direct labels, a vertical coast-age marker, and a hover crosshair + tooltip snapped to whole years.
- **FR-15** A collapsible table shows the same three series per year of age, plus a "Coasting?" column.
- **FR-16** A sensitivity grid shows coast number today for real returns {3, 4, 5, 6, 7}% × withdrawal rates {3.5, 3.9, 4.0, 4.5}%. Cells the current balance covers are marked ✓ and tinted; the cell matching the user's current inputs is outlined.
- **FR-17** A sample-profile dropdown loads 10 synthetic profiles from the embedded mirror of `sample-data.json`, including a paired 7%-real vs 4%-real profile for the same person.
- **FR-18** All results recompute on every input change; no "Calculate" button.

## Technical requirements

- **TR-1** `index.html` opens from `file://` in any modern browser. No build step, server, network calls, CDN, login, or API key.
- **TR-2** Money is held as integer cents. Dollar inputs are converted once with `Math.round(x * 100)`; each monthly growth step is rounded back to whole cents. Formatting to dollars happens only at display time.
- **TR-3** Sample profiles are embedded in `script.js` as a mirror of `sample-data.json` because `fetch()` of local files fails under `file://`. The two must stay identical (checked with `JSON.stringify` equality during development).
- **TR-4** Chart series colors (#059669, #4f46e5, #d97706) pass the dataviz palette validator on the light surface; the coast line is also dashed so identity never depends on color alone.
- **TR-5** `script.js` exports `project`, `fiNumberCents`, `coastNumberCents`, and `SAMPLE_PROFILES` under Node (`module.exports`) so the math can be tested without a browser.
- **TR-6** No values are persisted or transmitted; state lives in the form fields only.

## Non-requirements

- No nominal-dollar mode, inflation input, or tax modeling. Everything is in today's dollars with a real return.
- No Monte Carlo or sequence-of-returns simulation; the projection assumes a constant return.
- No account aggregation or import.
- No recommendation of specific funds, securities, or providers.
