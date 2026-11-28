let data = null;

// State
let state = {
  platform: 'youtube',
  deliverable: null,
  followers: 85000,
  engagementRate: 3.5,
  niche: 'lifestyle',
  extras: new Set()
};

async function init() {
  try {
    const res = await fetch('sample-data.json');
    data = await res.json();
  } catch {
    // Inline fallback if running from file://
    data = window._sampleData;
  }
  if (!data) { document.body.innerHTML = '<p style="padding:40px;color:#f87171">Could not load sample-data.json</p>'; return; }

  buildPlatforms();
  buildNicheOptions();
  buildExtras();
  selectPlatform('youtube');
  buildPipeline();
  bindEvents();
  updateRate();
}

// ── Tab nav ──
function bindEvents() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === target));
      document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === target));
    });
  });

  document.getElementById('followers-input').addEventListener('input', e => {
    state.followers = parseInt(e.target.value.replace(/\D/g,''), 10) || 0;
    updateRate();
  });

  document.getElementById('engagement-input').addEventListener('input', e => {
    state.engagementRate = parseFloat(e.target.value) || 0;
    updateRate();
  });

  document.getElementById('niche-select').addEventListener('change', e => {
    state.niche = e.target.value;
    updateNicheMeta();
    updateRate();
  });

  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-overlay').addEventListener('click', e => {
    if (e.target === document.getElementById('modal-overlay')) closeModal();
  });
}

// ── Platforms ──
function buildPlatforms() {
  const container = document.getElementById('platform-grid');
  container.innerHTML = '';
  data.platforms.forEach(p => {
    const btn = document.createElement('button');
    btn.className = 'platform-btn';
    btn.dataset.pid = p.id;
    btn.innerHTML = `<span>${p.icon}</span>${p.name}`;
    btn.addEventListener('click', () => selectPlatform(p.id));
    container.appendChild(btn);
  });
}

function selectPlatform(pid) {
  state.platform = pid;
  document.querySelectorAll('.platform-btn').forEach(b => b.classList.toggle('active', b.dataset.pid === pid));

  const platform = data.platforms.find(p => p.id === pid);
  buildDeliverables(platform);

  // Update engagement label for newsletters (open rate)
  const engLabel = document.getElementById('engagement-label');
  engLabel.textContent = pid === 'newsletter' ? 'Open Rate (%)' : 'Engagement Rate (%)';
}

function buildDeliverables(platform) {
  const container = document.getElementById('deliverable-grid');
  container.innerHTML = '';
  platform.deliverables.forEach((d, i) => {
    const btn = document.createElement('button');
    btn.className = 'deliverable-btn' + (i === 0 ? ' active' : '');
    btn.dataset.did = d.id;
    btn.textContent = d.label;
    btn.addEventListener('click', () => {
      document.querySelectorAll('.deliverable-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.deliverable = d.id;
      updateRate();
    });
    container.appendChild(btn);
  });
  state.deliverable = platform.deliverables[0].id;
  updateRate();
}

// ── Niche ──
function buildNicheOptions() {
  const sel = document.getElementById('niche-select');
  sel.innerHTML = '';
  data.nicheMultipliers.forEach(n => {
    const opt = document.createElement('option');
    opt.value = n.id;
    opt.textContent = `${n.label} (${n.multiplier}×)`;
    sel.appendChild(opt);
  });
  sel.value = 'lifestyle';
  updateNicheMeta();
}

function updateNicheMeta() {
  const niche = data.nicheMultipliers.find(n => n.id === state.niche);
  const el = document.getElementById('niche-meta');
  if (niche) {
    el.innerHTML = `<span class="niche-multiplier">${niche.multiplier}× multiplier</span> — ${niche.description}`;
  }
}

// ── Extras ──
function buildExtras() {
  const container = document.getElementById('extras-list');
  container.innerHTML = '';
  data.extras.forEach(ex => {
    const item = document.createElement('label');
    item.className = 'extra-item';
    item.innerHTML = `
      <input type="checkbox" value="${ex.id}">
      <span class="extra-label">${ex.label}</span>
      <span class="extra-fee">+${Math.round(ex.feePercent * 100)}%</span>
    `;
    const cb = item.querySelector('input');
    cb.addEventListener('change', () => {
      item.classList.toggle('checked', cb.checked);
      if (cb.checked) state.extras.add(ex.id);
      else state.extras.delete(ex.id);
      updateRate();
    });
    container.appendChild(item);
  });
}

// ── Rate calculation ──
function calcRate() {
  if (!data || !state.followers || !state.deliverable) return { low: 0, mid: 0, high: 0, breakdown: [] };

  const platform = data.platforms.find(p => p.id === state.platform);
  const deliverable = platform?.deliverables.find(d => d.id === state.deliverable);
  const niche = data.nicheMultipliers.find(n => n.id === state.niche);

  if (!deliverable || !niche) return { low: 0, mid: 0, high: 0, breakdown: [] };

  const baseCPM = deliverable.baseCPM;
  const nicheMultiplier = niche.multiplier;

  // Engagement bonus
  const er = state.engagementRate;
  const engRecord = data.engagementBonuses.find(e => er >= e.minRate && er < e.maxRate)
    || data.engagementBonuses[data.engagementBonuses.length - 1];
  const engBonus = engRecord.bonus;

  // Extras
  let extrasTotal = 0;
  const activeExtras = data.extras.filter(ex => state.extras.has(ex.id));
  activeExtras.forEach(ex => { extrasTotal += ex.feePercent; });

  // Base mid rate
  const audienceK = state.followers / 1000;
  const base = audienceK * baseCPM;
  const afterNiche = base * nicheMultiplier;
  const afterEngagement = afterNiche * (1 + engBonus);
  const afterExtras = afterExtras2(afterEngagement, extrasTotal);

  const mid = Math.max(afterExtras, 50);
  const low = Math.round(mid * 0.75);
  const high = Math.round(mid * 1.35);
  const midRound = Math.round(mid);

  const breakdown = [
    { label: `Audience (${fmtNum(state.followers)} followers × $${baseCPM} CPM)`, value: `$${fmt(base)}` },
    { label: `Niche multiplier (${niche.label}, ${nicheMultiplier}×)`, value: `$${fmt(afterNiche)}` },
    { label: `Engagement ${engRecord.label} (${engBonus >= 0 ? '+' : ''}${Math.round(engBonus*100)}%)`, value: `$${fmt(afterEngagement)}` },
  ];

  if (extrasTotal > 0) {
    breakdown.push({ label: `Add-ons (+${Math.round(extrasTotal*100)}% total)`, value: `$${fmt(afterExtras)}` });
  }

  breakdown.push({ label: 'Suggested mid-point', value: `$${fmt(midRound)}`, total: true });

  return { low, mid: midRound, high, breakdown };
}

function afterExtras2(base, rate) { return base * (1 + rate); }
function fmt(n) { return Math.round(n).toLocaleString(); }
function fmtNum(n) { return n >= 1000 ? (n/1000).toFixed(1).replace(/\.0$/, '') + 'K' : n; }

function updateRate() {
  const { low, mid, high, breakdown } = calcRate();
  document.getElementById('rate-low').textContent = `$${fmt(low)}`;
  document.getElementById('rate-high').textContent = `$${fmt(high)}`;
  document.getElementById('rate-mid').textContent = `$${fmt(mid)}`;

  const bkEl = document.getElementById('breakdown-rows');
  bkEl.innerHTML = '';
  breakdown.forEach(row => {
    const div = document.createElement('div');
    div.className = 'breakdown-row' + (row.total ? ' total' : '');
    div.innerHTML = `<span class="bk-label">${row.label}</span><span class="bk-value">${row.value}</span>`;
    bkEl.appendChild(div);
  });
}

// ── Pipeline ──
function buildPipeline() {
  const board = document.getElementById('pipeline-board');
  board.innerHTML = '';

  data.statusConfig.forEach(status => {
    const deals = data.sampleDeals.filter(d => d.status === status.id);
    const lane = document.createElement('div');
    lane.className = 'lane';
    lane.innerHTML = `
      <div class="lane-header">
        <div class="lane-dot" style="background:${status.color}"></div>
        <div class="lane-name">${status.label}</div>
        <div class="lane-count">${deals.length}</div>
      </div>
      <div class="lane-deals"></div>
    `;

    const dealsEl = lane.querySelector('.lane-deals');
    if (deals.length === 0) {
      dealsEl.innerHTML = '<div class="lane-empty">—</div>';
    } else {
      deals.forEach(deal => dealsEl.appendChild(buildDealCard(deal)));
    }

    board.appendChild(lane);
  });

  updateRevenueSummary();
}

function buildDealCard(deal) {
  const platform = data.platforms.find(p => p.id === deal.platform);
  const deliverable = platform?.deliverables.find(d => d.id === deal.deliverable);

  const card = document.createElement('div');
  card.className = 'deal-card';

  const offeredVal = deal.offeredRate > 0 ? `$${fmt(deal.offeredRate)}` : '—';
  const offeredClass = deal.offeredRate > 0
    ? (deal.offeredRate < deal.suggestedRate * 0.85 ? 'offered below' : 'offered fair')
    : 'offered none';

  const underpay = deal.offeredRate > 0 && deal.offeredRate < deal.suggestedRate * 0.85;

  card.innerHTML = `
    <div class="deal-brand">${deal.brand}</div>
    <div class="deal-meta">${platform?.name} · ${deliverable?.label || deal.deliverable}</div>
    <div class="deal-rates">
      <div class="deal-rate-row">
        <span class="deal-rate-label">Suggested</span>
        <span class="deal-rate-val suggested">$${fmt(deal.suggestedRate)}</span>
      </div>
      <div class="deal-rate-row">
        <span class="deal-rate-label">Offered</span>
        <span class="deal-rate-val ${offeredClass}">${offeredVal}</span>
      </div>
    </div>
    ${underpay ? '<div class="underpay-warning">⚠ Below market rate</div>' : ''}
  `;

  card.addEventListener('click', () => openModal(deal));
  return card;
}

function updateRevenueSummary() {
  const active = data.sampleDeals.filter(d => ['signed','delivered','paid'].includes(d.status));
  const total = active.reduce((sum, d) => sum + (d.offeredRate || d.suggestedRate), 0);
  const count = active.length;

  document.getElementById('rev-total').textContent = `$${fmt(total)}`;
  document.getElementById('rev-count').textContent = count;

  const paidDeals = data.sampleDeals.filter(d => d.status === 'paid');
  const paidTotal = paidDeals.reduce((sum, d) => sum + (d.offeredRate || 0), 0);
  document.getElementById('rev-paid').textContent = `$${fmt(paidTotal)}`;
}

// ── Modal ──
function openModal(deal) {
  const platform = data.platforms.find(p => p.id === deal.platform);
  const deliverable = platform?.deliverables.find(d => d.id === deal.deliverable);
  const status = data.statusConfig.find(s => s.id === deal.status);

  document.getElementById('modal-brand').textContent = deal.brand;
  document.getElementById('modal-status').innerHTML =
    `<span class="status-pill" style="background:${status.bg};color:${status.color}">${status.label}</span>`;
  document.getElementById('modal-platform').textContent = `${platform?.name} — ${deliverable?.label}`;
  document.getElementById('modal-suggested').textContent = `$${fmt(deal.suggestedRate)}`;
  document.getElementById('modal-offered').textContent =
    deal.offeredRate > 0 ? `$${fmt(deal.offeredRate)}` : 'No offer yet';
  document.getElementById('modal-note').textContent = deal.note || '—';
  document.getElementById('modal-date').textContent = deal.createdDate;

  document.getElementById('modal-overlay').classList.add('open');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
}

init();
