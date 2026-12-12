// Coast FI Checkpoint — all math runs in the browser, in integer cents.
// Dollar inputs are converted to cents once; growth factors are applied and
// rounded back to whole cents every month so balances never carry float drift.

// Mirrors sample-data.json. Embedded rather than fetched because fetch() of a
// local file is blocked when index.html is opened straight from file://.
const SAMPLE_PROFILES = [
  { id: "p01", label: "Early-career saver, 26",              age: 26, retireAge: 60, balance: 42000,  monthlyContribution: 900,  annualSpend: 55000,  guaranteedIncome: 0,     withdrawalRate: 4.0, realReturn: 5.0 },
  { id: "p02", label: "Mid-30s couple, two 401(k)s",          age: 35, retireAge: 62, balance: 310000, monthlyContribution: 2400, annualSpend: 80000,  guaranteedIncome: 24000, withdrawalRate: 3.9, realReturn: 5.0 },
  { id: "p03", label: "Already coasting, 38",                 age: 38, retireAge: 65, balance: 420000, monthlyContribution: 1500, annualSpend: 60000,  guaranteedIncome: 18000, withdrawalRate: 4.0, realReturn: 5.0 },
  { id: "p04", label: "Career switcher, 41",                  age: 41, retireAge: 67, balance: 95000,  monthlyContribution: 1100, annualSpend: 52000,  guaranteedIncome: 22000, withdrawalRate: 4.0, realReturn: 4.5 },
  { id: "p05", label: "High spender, late start, 45",         age: 45, retireAge: 65, balance: 180000, monthlyContribution: 2000, annualSpend: 110000, guaranteedIncome: 30000, withdrawalRate: 3.9, realReturn: 5.0 },
  { id: "p06", label: "Lean FIRE planner, 30",                age: 30, retireAge: 50, balance: 150000, monthlyContribution: 2500, annualSpend: 40000,  guaranteedIncome: 0,     withdrawalRate: 3.5, realReturn: 5.0 },
  { id: "p07", label: "Optimist at 7% real (compare to p08)", age: 33, retireAge: 60, balance: 200000, monthlyContribution: 1200, annualSpend: 70000,  guaranteedIncome: 0,     withdrawalRate: 4.0, realReturn: 7.0 },
  { id: "p08", label: "Same person at 4% real",               age: 33, retireAge: 60, balance: 200000, monthlyContribution: 1200, annualSpend: 70000,  guaranteedIncome: 0,     withdrawalRate: 4.0, realReturn: 4.0 },
  { id: "p09", label: "Part-time at 50, pension coming",      age: 50, retireAge: 63, balance: 520000, monthlyContribution: 800,  annualSpend: 72000,  guaranteedIncome: 36000, withdrawalRate: 4.0, realReturn: 4.0 },
  { id: "p10", label: "New grad, nothing saved yet, 23",      age: 23, retireAge: 62, balance: 3000,   monthlyContribution: 500,  annualSpend: 50000,  guaranteedIncome: 0,     withdrawalRate: 4.0, realReturn: 5.0 }
];

const FIELDS = ["age", "retireAge", "balance", "monthlyContribution", "annualSpend", "guaranteedIncome", "withdrawalRate", "realReturn"];
const MAX_AGE = 90; // simulation stops here when searching for a full-FI age
const GRID_RETURNS = [3, 4, 5, 6, 7];
const GRID_RATES = [3.5, 3.9, 4.0, 4.5];

const $ = (id) => document.getElementById(id);
const toCents = (dollars) => Math.round(Number(dollars) * 100);

function fmt(cents) {
  return (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

function fmtShort(cents) {
  const d = cents / 100;
  if (Math.abs(d) >= 1e6) return "$" + (d / 1e6).toFixed(d >= 1e7 ? 0 : 1) + "M";
  if (Math.abs(d) >= 1e3) return "$" + Math.round(d / 1e3) + "k";
  return "$" + Math.round(d);
}

function fmtAge(months) {
  const y = Math.floor(months / 12);
  const m = months % 12;
  return m === 0 ? String(y) : `${y} yr ${m} mo`;
}

// ---- core math ---------------------------------------------------------

function fiNumberCents(spendCents, incomeCents, wrPct) {
  const gap = Math.max(0, spendCents - incomeCents);
  return Math.round(gap / (wrPct / 100));
}

function coastNumberCents(fiCents, realPct, years) {
  return Math.round(fiCents / Math.pow(1 + realPct / 100, years));
}

// Month-by-month projection from today until MAX_AGE (or retirement, whichever
// is later). Contributions land at the end of each month and stop at retirement.
function project(input) {
  const r = input.realReturn / 100;
  const g = Math.pow(1 + r, 1 / 12);
  const startMonth = input.age * 12;
  const retireMonth = input.retireAge * 12;
  const endMonth = Math.max(retireMonth, MAX_AGE * 12);
  const contrib = toCents(input.monthlyContribution);
  const fi = fiNumberCents(toCents(input.annualSpend), toCents(input.guaranteedIncome), input.withdrawalRate);

  let withContrib = toCents(input.balance);
  let stopToday = withContrib;
  let coastAgeMonth = null;
  let fiAgeMonth = null;
  const yearly = [];

  for (let m = startMonth; m <= endMonth; m++) {
    const monthsLeft = retireMonth - m;
    const coastLine = monthsLeft >= 0 ? Math.round(fi / Math.pow(g, monthsLeft)) : null;

    if (coastAgeMonth === null && coastLine !== null && withContrib >= coastLine) coastAgeMonth = m;
    if (fiAgeMonth === null && fi > 0 && withContrib >= fi) fiAgeMonth = m;
    if (fi === 0 && fiAgeMonth === null) { fiAgeMonth = m; coastAgeMonth = m; }

    if (m % 12 === 0 && m <= retireMonth) {
      yearly.push({ age: m / 12, withContrib, stopToday, coastLine });
    }
    if (m >= retireMonth && fiAgeMonth !== null) break;

    withContrib = Math.round(withContrib * g) + (m < retireMonth ? contrib : 0);
    stopToday = Math.round(stopToday * g);
  }

  const years = input.retireAge - input.age;
  return {
    fi,
    coastToday: coastNumberCents(fi, input.realReturn, years),
    stopAtRetire: yearly[yearly.length - 1].stopToday,
    contribAtRetire: yearly[yearly.length - 1].withContrib,
    coastAgeMonth,
    fiAgeMonth,
    yearly,
    years,
    retireMonth,
    contrib
  };
}

// ---- input handling ----------------------------------------------------

function readInputs() {
  const v = {};
  FIELDS.forEach((f) => { v[f] = Number($(f).value); });
  return v;
}

function validate(v) {
  if (!Number.isInteger(v.age) || !Number.isInteger(v.retireAge)) return "Ages must be whole numbers.";
  if (v.age < 16 || v.retireAge > 85) return "Use a current age of 16 or more and a retirement age of 85 or less.";
  if (v.retireAge <= v.age) return "Retirement age has to be later than your current age.";
  if (v.balance < 0 || v.monthlyContribution < 0 || v.annualSpend < 0 || v.guaranteedIncome < 0) return "Dollar amounts can't be negative.";
  if (!(v.withdrawalRate > 0)) return "Withdrawal rate must be above 0%.";
  if (v.realReturn < 0 || v.realReturn > 10) return "Keep the real return between 0% and 10%.";
  return null;
}

function fillProfile(p) {
  FIELDS.forEach((f) => { $(f).value = p[f]; });
  render();
}

// ---- rendering ---------------------------------------------------------

function render() {
  const v = readInputs();
  const err = validate(v);
  const verdict = $("verdict");
  if (err) {
    verdict.className = "verdict warn";
    verdict.textContent = err;
    return;
  }

  const res = project(v);
  const balance = toCents(v.balance);
  renderVerdict(v, res, balance);
  renderTiles(v, res);
  renderChart(v, res);
  renderTable(res);
  renderGrid(v, balance);
}

function renderVerdict(v, res, balance) {
  const el = $("verdict");
  if (res.fi === 0) {
    el.className = "verdict good";
    el.innerHTML = "<strong>✓ Guaranteed income covers your spending.</strong> By these numbers you don't need a portfolio to fund the gap.";
    return;
  }
  const diff = balance - res.coastToday;
  const freed = res.contrib * 12;
  if (diff >= 0) {
    el.className = "verdict good";
    el.innerHTML = `<strong>✓ You're past your coast number by ${fmt(diff)}.</strong> ` +
      `With zero new contributions, ${fmt(balance)} grows to about ${fmt(res.stopAtRetire)} by age ${v.retireAge}, ` +
      `against an FI number of ${fmt(res.fi)}. Your ${fmt(freed)}/yr of contributions is now optional, if a ${v.realReturn}% real return holds.`;
  } else {
    el.className = "verdict short";
    const when = res.coastAgeMonth !== null && res.coastAgeMonth <= res.retireMonth
      ? `At ${fmt(res.contrib)}/month you cross it at age ${fmtAge(res.coastAgeMonth)}.`
      : "At your current contribution you don't cross it before retirement age.";
    el.innerHTML = `<strong>△ ${fmt(-diff)} short of your coast number today.</strong> ${when} ` +
      `Stopping now would leave about ${fmt(res.stopAtRetire)} at ${v.retireAge}, ${Math.round((res.stopAtRetire / res.fi) * 100)}% of the ${fmt(res.fi)} target.`;
  }
}

function renderTiles(v, res) {
  $("t-fi").textContent = fmt(res.fi);
  $("t-fi-note").textContent = `(${fmt(toCents(v.annualSpend))} − ${fmt(toCents(v.guaranteedIncome))}) ÷ ${v.withdrawalRate}%`;
  $("t-coast").textContent = fmt(res.coastToday);
  $("t-coast-note").textContent = `FI number ÷ ${(1 + v.realReturn / 100).toFixed(3)}^${res.years}`;

  if (res.coastAgeMonth !== null && res.coastAgeMonth <= res.retireMonth) {
    $("t-coast-age").textContent = res.coastAgeMonth === v.age * 12 ? "Now" : fmtAge(res.coastAgeMonth);
    $("t-coast-age-note").textContent = res.coastAgeMonth === v.age * 12 ? "Already there" : `${fmtAge(res.coastAgeMonth - v.age * 12)} from now`;
  } else {
    $("t-coast-age").textContent = "Not by " + v.retireAge;
    $("t-coast-age-note").textContent = "Raise contributions, spend less, or retire later";
  }

  if (res.fiAgeMonth !== null) {
    $("t-fi-age").textContent = fmtAge(res.fiAgeMonth);
    $("t-fi-age-note").textContent = res.fiAgeMonth <= res.retireMonth
      ? "Balance reaches the FI number"
      : "Later than your target; contributions stop at retirement";
  } else {
    $("t-fi-age").textContent = `Not by ${MAX_AGE}`;
    $("t-fi-age-note").textContent = "The gap never closes on these numbers";
  }
}

const COLORS = { contrib: "#059669", stop: "#4f46e5", coast: "#d97706" };

function renderChart(v, res) {
  const svg = $("chart");
  const W = 720, H = 340, pad = { l: 64, r: 120, t: 16, b: 36 };
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const pts = res.yearly;
  const maxY = Math.max(...pts.map((p) => Math.max(p.withContrib, p.stopToday, p.coastLine))) * 1.08 || 1;
  const x = (age) => pad.l + ((age - v.age) / Math.max(1, v.retireAge - v.age)) * (W - pad.l - pad.r);
  const y = (c) => H - pad.b - (c / maxY) * (H - pad.t - pad.b);

  let out = "";
  // gridlines + y labels
  const step = niceStep(maxY / 5);
  for (let c = 0; c <= maxY; c += step) {
    out += `<line class="grid-line" x1="${pad.l}" x2="${W - pad.r}" y1="${y(c)}" y2="${y(c)}"/>`;
    out += `<text class="axis-label" x="${pad.l - 8}" y="${y(c) + 4}" text-anchor="end">${fmtShort(c)}</text>`;
  }
  // x labels
  const xEvery = Math.max(1, Math.ceil((v.retireAge - v.age) / 8));
  pts.forEach((p, i) => {
    if (i % xEvery === 0 || i === pts.length - 1) {
      out += `<text class="axis-label" x="${x(p.age)}" y="${H - pad.b + 18}" text-anchor="middle">${p.age}</text>`;
    }
  });
  out += `<text class="axis-label" x="${(pad.l + W - pad.r) / 2}" y="${H - 2}" text-anchor="middle">Age</text>`;

  const path = (key) => pts.map((p, i) => `${i ? "L" : "M"}${x(p.age).toFixed(1)},${y(p[key]).toFixed(1)}`).join(" ");
  out += `<path d="${path("coastLine")}" stroke="${COLORS.coast}" class="series dashed"/>`;
  out += `<path d="${path("stopToday")}" stroke="${COLORS.stop}" class="series"/>`;
  out += `<path d="${path("withContrib")}" stroke="${COLORS.contrib}" class="series"/>`;

  // direct labels at the right end, nudged apart so they don't collide
  const last = pts[pts.length - 1];
  const labels = [
    { text: "Keep contributing", c: last.withContrib },
    { text: "Stop today", c: last.stopToday },
    { text: "Coast line", c: last.coastLine }
  ].map((l) => ({ ...l, y: y(l.c) })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < labels.length; i++) {
    if (labels[i].y - labels[i - 1].y < 14) labels[i].y = labels[i - 1].y + 14;
  }
  labels.forEach((l) => {
    out += `<text class="direct-label" x="${W - pad.r + 8}" y="${l.y + 4}">${l.text}</text>`;
  });

  // coast-age marker
  if (res.coastAgeMonth !== null && res.coastAgeMonth > v.age * 12 && res.coastAgeMonth <= res.retireMonth) {
    const ca = res.coastAgeMonth / 12;
    out += `<line class="marker-line" x1="${x(ca)}" x2="${x(ca)}" y1="${pad.t}" y2="${H - pad.b}"/>`;
    out += `<text class="marker-label" x="${x(ca) + 4}" y="${pad.t + 12}">Coast age</text>`;
  }

  out += `<line id="crosshair" class="crosshair" y1="${pad.t}" y2="${H - pad.b}" visibility="hidden"/>`;
  out += `<rect class="hit" x="${pad.l}" y="${pad.t}" width="${W - pad.l - pad.r}" height="${H - pad.t - pad.b}"/>`;
  svg.innerHTML = out;

  const tip = $("tooltip");
  const hit = svg.querySelector(".hit");
  const cross = svg.querySelector("#crosshair");
  hit.addEventListener("mousemove", (e) => {
    const box = svg.getBoundingClientRect();
    const sx = ((e.clientX - box.left) / box.width) * W;
    const age = Math.round(v.age + ((sx - pad.l) / (W - pad.l - pad.r)) * (v.retireAge - v.age));
    const p = pts.find((q) => q.age === Math.min(v.retireAge, Math.max(v.age, age)));
    if (!p) return;
    cross.setAttribute("x1", x(p.age));
    cross.setAttribute("x2", x(p.age));
    cross.setAttribute("visibility", "visible");
    tip.hidden = false;
    tip.innerHTML = `<b>Age ${p.age}</b>` +
      `<div><span class="swatch s-contrib"></span>Keep contributing ${fmt(p.withContrib)}</div>` +
      `<div><span class="swatch s-stop"></span>Stop today ${fmt(p.stopToday)}</div>` +
      `<div><span class="swatch s-line dashed"></span>Coast line ${fmt(p.coastLine)}</div>`;
    const px = (x(p.age) / W) * box.width;
    tip.style.left = Math.min(px + 12, box.width - 220) + "px";
    tip.style.top = "8px";
  });
  hit.addEventListener("mouseleave", () => { tip.hidden = true; cross.setAttribute("visibility", "hidden"); });
}

function niceStep(raw) {
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
}

function renderTable(res) {
  let html = "<thead><tr><th>Age</th><th>Keep contributing</th><th>Stop today</th><th>Coast line</th><th>Coasting?</th></tr></thead><tbody>";
  res.yearly.forEach((p) => {
    html += `<tr><td>${p.age}</td><td>${fmt(p.withContrib)}</td><td>${fmt(p.stopToday)}</td><td>${fmt(p.coastLine)}</td>` +
      `<td>${p.withContrib >= p.coastLine ? "✓ yes" : "no"}</td></tr>`;
  });
  $("year-table").innerHTML = html + "</tbody>";
}

function renderGrid(v, balance) {
  const spend = toCents(v.annualSpend);
  const income = toCents(v.guaranteedIncome);
  const years = v.retireAge - v.age;
  let html = "<thead><tr><th>Real return ↓ / Withdrawal rate →</th>" + GRID_RATES.map((w) => `<th>${w.toFixed(1)}%</th>`).join("") + "</tr></thead><tbody>";
  GRID_RETURNS.forEach((r) => {
    html += `<tr><th>${r}%</th>`;
    GRID_RATES.forEach((w) => {
      const coast = coastNumberCents(fiNumberCents(spend, income, w), r, years);
      const ok = balance >= coast;
      const mine = Math.abs(r - v.realReturn) < 0.01 && Math.abs(w - v.withdrawalRate) < 0.01;
      html += `<td class="${ok ? "ok" : "no"}${mine ? " mine" : ""}">${ok ? "✓ " : ""}${fmt(coast)}</td>`;
    });
    html += "</tr>";
  });
  $("grid").innerHTML = html + "</tbody>";
}

// ---- boot --------------------------------------------------------------

function init() {
  const sel = $("profile-select");
  SAMPLE_PROFILES.forEach((p, i) => {
    const o = document.createElement("option");
    o.value = i;
    o.textContent = p.label;
    sel.appendChild(o);
  });
  sel.addEventListener("change", () => fillProfile(SAMPLE_PROFILES[Number(sel.value)]));
  FIELDS.forEach((f) => $(f).addEventListener("input", render));
  document.querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => {
    $("withdrawalRate").value = b.dataset.wr;
    render();
  }));
  fillProfile(SAMPLE_PROFILES[0]);
}

if (typeof document !== "undefined") document.addEventListener("DOMContentLoaded", init);
if (typeof module !== "undefined") module.exports = { project, fiNumberCents, coastNumberCents, SAMPLE_PROFILES };
