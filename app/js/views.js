// Hearthhold views: one render function per section. Each returns the HTML
// for its page; main.js drops it into <main> and wires the buttons through
// data-action attributes, so no view ever touches the DOM itself.

import { CATEGORIES, CATEGORY_BY_ID, CURRENT_MONTH } from './data.js';
import { money, moneySigned, pct, shortDate, monthLabel, esc } from './format.js';
import { donutChart, ringGauge, groupedBarChart, progressBar, sparkline } from './charts.js';
import {
  state,
  monthSummary,
  categorySpent,
  totalBudget,
  overBudget,
  budgetHealth,
  unpaidBills,
  unpaidTotal,
  monthlyHistory,
  CURRENT_YM,
  PREVIOUS_YM,
} from './store.js';

const NAV = [
  ['dashboard', 'Dashboard'],
  ['transactions', 'Transactions'],
  ['budgets', 'Budgets'],
  ['goals', 'Savings Goals'],
  ['bills', 'Bills & Calendar'],
  ['reports', 'Reports'],
];

export function navLinks(active) {
  return NAV.map(
    ([route, label]) =>
      `<a href="#/${route}" class="nav-link${route === active ? ' active' : ''}" aria-current="${route === active ? 'page' : 'false'}">${label}</a>`,
  ).join('');
}

// --- Dashboard ------------------------------------------------------------

export function renderDashboard() {
  const s = monthSummary(CURRENT_YM);
  const spent = categorySpent(CURRENT_YM);
  const health = budgetHealth(CURRENT_YM);
  const over = overBudget(CURRENT_YM);
  const budget = totalBudget();
  const remaining = Math.max(0, budget - s.spent);
  const slices = CATEGORIES.map((c) => ({ label: c.name, value: spent[c.id], color: c.color }));
  const recent = [...state.transactions]
    .filter((t) => t.date.startsWith('2026-11'))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 6);
  const unpaid = unpaidBills();
  const paceNote =
    over.length === 0
      ? `All ${CATEGORIES.length} envelopes on track — ${money(remaining)} of the ${money(budget)} monthly budget is still unspent with ${CURRENT_MONTH.days - CURRENT_MONTH.today} days to go.`
      : `${over.map((c) => c.name).join(', ')} ${over.length === 1 ? 'is' : 'are'} over budget — ${money(remaining)} of the ${money(budget)} monthly budget is still unspent with ${CURRENT_MONTH.days - CURRENT_MONTH.today} days to go.`;

  return `
  <section class="page-head">
    <h1>November at a glance</h1>
    <p class="lede">Your household's money for ${monthLabel(CURRENT_YM)} — income, spending, bills and savings in one place.</p>
  </section>
  <section class="stat-grid" aria-label="November summary">
    <div class="stat-card"><span class="stat-label">Income</span><span class="stat-value">${money(s.income)}</span><span class="stat-note">2 paychecks + freelance</span></div>
    <div class="stat-card"><span class="stat-label">Spent</span><span class="stat-value">${money(s.spent)}</span><span class="stat-note">${state.transactions.filter((t) => t.date.startsWith('2026-11') && t.type === 'expense').length} expenses</span></div>
    <div class="stat-card highlight"><span class="stat-label">Left to spend</span><span class="stat-value">${money(s.left)}</span><span class="stat-note">of ${money(s.income)} earned</span></div>
    <div class="stat-card"><span class="stat-label">Savings rate</span><span class="stat-value">${pct(s.savingsRate * 100)}</span><span class="stat-note">${money(s.left)} kept this month</span></div>
  </section>
  <div class="two-col">
    <section class="card" aria-label="Budget health">
      <h2>Budget health</h2>
      <div class="ring-wrap">${ringGauge(health, 'health score')}</div>
      <p class="pace-note">${esc(paceNote)}</p>
      <p class="muted">Health is 10 points per envelope on track, plus 5 for saving at least 40% of income.</p>
    </section>
    <section class="card" aria-label="Spending by category">
      <h2>Where November's money went</h2>
      <div class="donut-wrap">${donutChart(slices)}
        <ul class="legend">
          ${slices.map((x) => `<li><span class="swatch" style="background:${x.color}"></span>${esc(x.label)}<b>${money(x.value)}</b></li>`).join('')}
        </ul>
      </div>
    </section>
  </div>
  <div class="two-col">
    <section class="card" aria-label="Recent activity">
      <h2>Recent activity</h2>
      <ul class="activity">
        ${recent.map((t) => `<li><span class="dot" style="background:${CATEGORY_BY_ID[t.category]?.color ?? '#888'}"></span><span class="act-desc">${esc(t.desc)}</span><span class="act-date">${shortDate(t.date)}</span><b class="${t.type}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</b></li>`).join('')}
      </ul>
      <p><a class="text-link" href="#/transactions">See all transactions →</a></p>
    </section>
    <section class="card" aria-label="Unpaid bills">
      <h2>Unpaid bills</h2>
      ${unpaid.length === 0
        ? '<p class="good">All bills are paid for November. Nice work.</p>'
        : `<p class="big-number">${money(unpaidTotal())} <span>still to pay</span></p>
           <ul class="bill-mini">${unpaid.map((b) => `<li>${esc(b.name)} — due Nov ${b.day}<b>${money(b.amount)}</b></li>`).join('')}</ul>`}
      <p><a class="text-link" href="#/bills">Open bills &amp; calendar →</a></p>
    </section>
  </div>`;
}

// --- Transactions ---------------------------------------------------------

export const txnFilter = { q: '', type: 'all', category: 'all', sort: 'date-desc' };

function sortTransactions(rows) {
  const sorted = [...rows];
  switch (txnFilter.sort) {
    case 'date-asc': sorted.sort((a, b) => (a.date < b.date ? -1 : 1)); break;
    case 'amount-desc': sorted.sort((a, b) => b.amount - a.amount); break;
    case 'amount-asc': sorted.sort((a, b) => a.amount - b.amount); break;
    default: sorted.sort((a, b) => (a.date < b.date ? 1 : -1));
  }
  return sorted;
}

export function renderTransactions() {
  const q = txnFilter.q.trim().toLowerCase();
  let rows = state.transactions.filter((t) => {
    if (txnFilter.type !== 'all' && t.type !== txnFilter.type) return false;
    if (txnFilter.category !== 'all' && t.category !== txnFilter.category) return false;
    if (q && !t.desc.toLowerCase().includes(q)) return false;
    return true;
  });
  rows = sortTransactions(rows);
  const income = rows.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const spent = rows.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  return `
  <section class="page-head">
    <h1>Transactions</h1>
    <p class="lede">Every dollar in and out, October and November 2026. Search, filter, sort — or add your own.</p>
  </section>
  <section class="card">
    <form id="add-txn" class="add-form">
      <label>Date <input type="date" name="date" value="2026-11-26" required></label>
      <label class="grow">Description <input type="text" name="desc" placeholder="e.g. Weekly shop — FreshMart" required maxlength="80"></label>
      <label>Category <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select></label>
      <label>Type <select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label>
      <label>Amount <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <button type="submit" class="btn primary">Add transaction</button>
    </form>
  </section>
  <section class="card">
    <div class="filters">
      <label class="grow">Search <input type="search" id="txn-search" placeholder="Search descriptions…" value="${esc(txnFilter.q)}"></label>
      <label>Type <select id="txn-type">
        <option value="all"${txnFilter.type === 'all' ? ' selected' : ''}>All types</option>
        <option value="expense"${txnFilter.type === 'expense' ? ' selected' : ''}>Expenses</option>
        <option value="income"${txnFilter.type === 'income' ? ' selected' : ''}>Income</option>
      </select></label>
      <label>Category <select id="txn-category">
        <option value="all">All categories</option>
        ${CATEGORIES.map((c) => `<option value="${c.id}"${txnFilter.category === c.id ? ' selected' : ''}>${c.name}</option>`).join('')}
      </select></label>
      <label>Sort <select id="txn-sort">
        <option value="date-desc"${txnFilter.sort === 'date-desc' ? ' selected' : ''}>Newest first</option>
        <option value="date-asc"${txnFilter.sort === 'date-asc' ? ' selected' : ''}>Oldest first</option>
        <option value="amount-desc"${txnFilter.sort === 'amount-desc' ? ' selected' : ''}>Largest amount</option>
        <option value="amount-asc"${txnFilter.sort === 'amount-asc' ? ' selected' : ''}>Smallest amount</option>
      </select></label>
    </div>
    <p class="totals-line" aria-live="polite">Showing <b>${rows.length}</b> transactions — income <b class="income">${money(income)}</b> · spent <b class="expense">${money(spent)}</b> · net <b>${moneySigned(income - spent)}</b></p>
    <ul class="txn-list">
      ${rows.map((t) => `
      <li class="txn-row" data-id="${t.id}">
        <span class="dot" style="background:${CATEGORY_BY_ID[t.category]?.color ?? '#888'}"></span>
        <span class="txn-main"><span class="txn-desc">${esc(t.desc)}</span><span class="txn-meta">${shortDate(t.date)} · ${esc(CATEGORY_BY_ID[t.category]?.name ?? t.category)}</span></span>
        <b class="${t.type}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</b>
        <span class="row-actions"><button class="btn small" data-action="edit-txn" data-id="${t.id}">Edit</button><button class="btn small danger" data-action="delete-txn" data-id="${t.id}">Delete</button></span>
      </li>`).join('') || '<li class="empty">No transactions match these filters.</li>'}
    </ul>
  </section>`;
}

// --- Budgets --------------------------------------------------------------

export function renderBudgets() {
  const ym = CURRENT_YM;
  const spent = categorySpent(ym);
  const budget = totalBudget();
  const totalSpent = Object.values(spent).reduce((s, v) => s + v, 0);
  return `
  <section class="page-head">
    <h1>Budgets — November envelopes</h1>
    <p class="lede">Ten envelopes, one per category. Tap a limit to change it; the bars and the totals follow at once.</p>
  </section>
  <section class="card">
    <p class="big-number">${money(totalSpent)} <span>of ${money(budget)} budgeted</span></p>
    ${progressBar(totalSpent, budget, totalSpent > budget)}
    <p class="muted">${money(Math.max(0, budget - totalSpent))} left across all envelopes.</p>
  </section>
  <section class="envelope-grid">
    ${CATEGORIES.map((c) => {
      const limit = state.limits[c.id] ?? c.limit;
      const used = spent[c.id];
      const over = used > limit;
      return `<article class="card envelope${over ? ' over' : ''}">
        <div class="env-head"><span class="dot" style="background:${c.color}"></span><h2>${c.name}</h2>${over ? '<span class="badge warn">Over budget</span>' : ''}</div>
        <p class="env-numbers"><b>${money(used)}</b> of <label class="limit-edit">$<input type="number" min="0" step="1" value="${limit}" data-action="set-limit" data-category="${c.id}" aria-label="${c.name} monthly limit"></label></p>
        ${progressBar(used, limit, over)}
        <p class="muted">${over ? `${money(used - limit)} over the limit — move money from another envelope or trim a dinner out.` : `${money(Math.max(0, limit - used))} left · ${pct((used / limit) * 100)} used`}</p>
      </article>`;
    }).join('')}
  </section>`;
}

// --- Savings goals --------------------------------------------------------

export function renderGoals() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <section class="page-head">
    <h1>Savings goals</h1>
    <p class="lede">Four things the household is saving for — ${money(totalSaved)} of ${money(totalTarget)} put aside so far.</p>
  </section>
  <section class="goal-grid">
    ${state.goals.map((g) => {
      const done = g.saved >= g.target;
      const ratio = g.saved / g.target;
      return `<article class="card goal${done ? ' done' : ''}">
        <div class="goal-head"><h2>${esc(g.name)}</h2>${done ? '<span class="badge good">Reached!</span>' : ''}</div>
        <p class="muted">${esc(g.note)}</p>
        <p class="big-number">${money(g.saved)} <span>of ${money(g.target)}</span></p>
        ${progressBar(g.saved, g.target)}
        <p class="muted">${pct(ratio * 100)} saved · ${done ? 'Fully funded — time to book it.' : `${money(g.target - g.saved)} to go`}</p>
        ${done ? '' : `<div class="contribute">
          <button class="btn small" data-action="contribute" data-id="${g.id}" data-amount="25">+$25</button>
          <button class="btn small" data-action="contribute" data-id="${g.id}" data-amount="50">+$50</button>
          <label class="custom-amount">$<input type="number" min="1" step="1" placeholder="Amount" data-custom-goal="${g.id}" aria-label="Custom contribution to ${esc(g.name)}"></label>
          <button class="btn small primary" data-action="contribute-custom" data-id="${g.id}">Add</button>
        </div>`}
      </article>`;
    }).join('')}
  </section>`;
}

// --- Bills & calendar -----------------------------------------------------

function renderCalendar() {
  const { days, today } = CURRENT_MONTH;
  const firstWeekday = new Date(Date.UTC(2026, 10, 1)).getUTCDay(); // Nov 1, 2026 is a Sunday
  const cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push('<td class="empty-cell"></td>');
  for (let d = 1; d <= days; d++) {
    const due = state.bills.filter((b) => b.day === d);
    const isToday = d === today;
    cells.push(`<td class="${isToday ? 'today' : ''}">${isToday ? '<span class="today-mark">Today</span>' : ''}<span class="cal-day">${d}</span>${due.map((b) => `<span class="cal-bill${b.paid ? ' paid' : ''}" title="${esc(b.name)} — ${money(b.amount)}${b.paid ? ' (paid)' : ' (unpaid)'}">${esc(b.name.split(' — ')[0])}</span>`).join('')}</td>`);
  }
  while (cells.length % 7 !== 0) cells.push('<td class="empty-cell"></td>');
  const rows = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(`<tr>${cells.slice(i, i + 7).join('')}</tr>`);
  return `<table class="calendar" aria-label="November 2026 calendar">
    <thead><tr><th>Sun</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th></tr></thead>
    <tbody>${rows.join('')}</tbody>
  </table>`;
}

export function renderBills() {
  const unpaid = unpaidTotal();
  const total = state.bills.reduce((s, b) => s + b.amount, 0);
  return `
  <section class="page-head">
    <h1>Bills &amp; calendar</h1>
    <p class="lede">Eight recurring bills for November — ${money(total)} in all, ${money(unpaid)} still to pay. Tap a bill to mark it paid.</p>
  </section>
  <section class="card">
    <p class="big-number">${money(unpaid)} <span>still to pay · ${unpaidBills().length} of ${state.bills.length} bills open</span></p>
    ${progressBar(total - unpaid, total)}
    <ul class="bill-list">
      ${state.bills.map((b) => `
      <li class="bill-row${b.paid ? ' paid' : ''}">
        <button class="bill-toggle" data-action="toggle-bill" data-id="${b.id}" aria-pressed="${b.paid}" aria-label="Mark ${esc(b.name)} ${b.paid ? 'unpaid' : 'paid'}">${b.paid ? '✓' : ''}</button>
        <span class="bill-main"><span class="bill-name">${esc(b.name)}</span><span class="bill-meta">Due Nov ${b.day} · ${esc(CATEGORY_BY_ID[b.category]?.name ?? '')}</span></span>
        <b>${money(b.amount)}</b>
        <span class="bill-state">${b.paid ? 'Paid' : 'Unpaid'}</span>
      </li>`).join('')}
    </ul>
  </section>
  <section class="card">
    <h2>November 2026</h2>
    <p class="muted">Today, Thursday Nov 26, is outlined. Bill names sit on their due dates; struck-through ones are paid.</p>
    ${renderCalendar()}
  </section>`;
}

// --- Reports --------------------------------------------------------------

export let reportMonth = CURRENT_YM;

export function setReportMonth(month) {
  reportMonth = month;
}

export function renderReports() {
  const ym = reportMonth;
  const s = monthSummary(ym);
  // October compares against September's fixed history; November against October.
  const prev = ym === CURRENT_YM
    ? monthSummary(PREVIOUS_YM)
    : { income: 6610, spent: 3540, left: 3070 };
  const prevLabel = ym === CURRENT_YM ? 'October 2026' : 'September 2026';
  const history = monthlyHistory();
  const spent = categorySpent(ym);
  const delta = (now, then) => (then === 0 ? 0 : ((now - then) / Math.abs(then)) * 100);
  const incomeDelta = delta(s.income, prev.income);
  const spentDelta = delta(s.spent, prev.spent);
  const savingsDelta = delta(s.left, prev.left);
  const top = [...CATEGORIES]
    .map((c) => ({ ...c, spent: spent[c.id] }))
    .sort((a, b) => b.spent - a.spent);

  return `
  <section class="page-head">
    <h1>Reports</h1>
    <p class="lede">Six months of income against spending, and how ${monthLabel(ym)} compares with ${prevLabel}.</p>
  </section>
  <section class="card">
    <h2>Income vs spending — Jun to Nov 2026</h2>
    ${groupedBarChart(history)}
    <p class="chart-legend"><span class="swatch" style="background:#2e6f5e"></span>Income <span class="swatch" style="background:#c65d3b"></span>Spending</p>
    <p class="muted">Spending trend: ${sparkline(history.map((m) => m.spent))} November is the highest-spending month so far, driven by Thanksgiving groceries and the holiday season.</p>
  </section>
  <section class="card">
    <div class="switcher" role="group" aria-label="Choose a month">
      <button class="btn${ym === PREVIOUS_YM ? ' primary' : ''}" data-action="report-month" data-month="${PREVIOUS_YM}">October 2026</button>
      <button class="btn${ym === CURRENT_YM ? ' primary' : ''}" data-action="report-month" data-month="${CURRENT_YM}">November 2026</button>
    </div>
    <h2>${monthLabel(ym)} in detail</h2>
    <div class="stat-grid three">
      <div class="stat-card"><span class="stat-label">Income</span><span class="stat-value">${money(s.income)}</span><span class="stat-note ${incomeDelta >= 0 ? 'good' : 'bad'}">${incomeDelta >= 0 ? '▲' : '▼'} ${Math.abs(incomeDelta).toFixed(1)}% vs ${prevLabel}</span></div>
      <div class="stat-card"><span class="stat-label">Spending</span><span class="stat-value">${money(s.spent)}</span><span class="stat-note ${spentDelta <= 0 ? 'good' : 'bad'}">${spentDelta >= 0 ? '▲' : '▼'} ${Math.abs(spentDelta).toFixed(1)}% vs ${prevLabel}</span></div>
      <div class="stat-card"><span class="stat-label">Saved</span><span class="stat-value">${money(s.left)}</span><span class="stat-note ${savingsDelta >= 0 ? 'good' : 'bad'}">${savingsDelta >= 0 ? '▲' : '▼'} ${Math.abs(savingsDelta).toFixed(1)}% vs ${prevLabel}</span></div>
    </div>
    <h3>Category breakdown — ${monthLabel(ym)}</h3>
    <ul class="breakdown">
      ${top.map((c) => `<li><span class="dot" style="background:${c.color}"></span><span class="bd-name">${c.name}</span>${progressBar(c.spent, Math.max(...top.map((x) => x.spent)), false)}<b>${money(c.spent)}</b><span class="muted">${pct((c.spent / Math.max(s.spent, 1)) * 100)}</span></li>`).join('')}
    </ul>
  </section>`;
}
