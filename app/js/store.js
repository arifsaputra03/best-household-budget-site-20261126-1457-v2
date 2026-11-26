// Hearthhold store: the household's state, kept in localStorage so a refresh
// never loses an edit. The seed data is only the starting point — every
// change below (a new transaction, an edited limit, a paid bill, a goal
// contribution) is written back here and re-derived from the stored rows.

import {
  BILLS,
  CATEGORIES,
  CURRENT_MONTH,
  EARLIER_MONTHS,
  GOALS,
  NOVEMBER_TRANSACTIONS,
  OCTOBER_TRANSACTIONS,
  monthOf,
} from './data.js';

const STORAGE_KEY = 'hearthhold-v1';

function seedState() {
  return {
    transactions: [...OCTOBER_TRANSACTIONS, ...NOVEMBER_TRANSACTIONS],
    bills: BILLS.map((b) => ({ ...b })),
    goals: GOALS.map((g) => ({ ...g })),
    limits: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.limit])),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.bills)) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

export const state = loadState();

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // A full or blocked store keeps the page working in memory.
  }
}

export function resetState() {
  const fresh = seedState();
  state.transactions = fresh.transactions;
  state.bills = fresh.bills;
  state.goals = fresh.goals;
  state.limits = fresh.limits;
  saveState();
}

// --- derived figures -------------------------------------------------------

// Round money to cents after every sum, so 0.1 + 0.2 style drift never shows.
export function cents(amount) {
  return Math.round(amount * 100) / 100;
}

export function monthTransactions(ym) {
  return state.transactions.filter((t) => monthOf(t) === ym);
}

export function monthSummary(ym) {
  const rows = monthTransactions(ym);
  const income = cents(rows.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0));
  const spent = cents(rows.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0));
  return { income, spent, left: cents(income - spent), savingsRate: income > 0 ? (income - spent) / income : 0 };
}

export function categorySpent(ym) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of monthTransactions(ym)) {
    if (t.type === 'expense' && t.category in out) out[t.category] += t.amount;
  }
  return out;
}

export function totalBudget() {
  return CATEGORIES.reduce((s, c) => s + (state.limits[c.id] ?? c.limit), 0);
}

export function overBudget(ym) {
  const spent = categorySpent(ym);
  return CATEGORIES.filter((c) => spent[c.id] > (state.limits[c.id] ?? c.limit)).map((c) => ({
    ...c,
    spent: spent[c.id],
    over: spent[c.id] - (state.limits[c.id] ?? c.limit),
  }));
}

// Budget health: 10 points per envelope on track, plus 5 when the household
// saved at least 40% of its income. November scores 9 x 10 + 5 = 95.
export function budgetHealth(ym) {
  const summary = monthSummary(ym);
  const onTrack = CATEGORIES.length - overBudget(ym).length;
  const bonus = summary.savingsRate >= 0.4 ? 5 : 0;
  return Math.min(100, onTrack * 10 + bonus);
}

export function unpaidBills() {
  return state.bills.filter((b) => !b.paid);
}

export function unpaidTotal() {
  return unpaidBills().reduce((s, b) => s + b.amount, 0);
}

// June–November for the Reports chart: the early months are fixed history,
// October and November are derived live from the ledgers.
export function monthlyHistory() {
  const rows = EARLIER_MONTHS.map((m) => ({ ...m }));
  for (const ym of ['2026-10', '2026-11']) {
    const s = monthSummary(ym);
    rows.push({ month: ym === '2026-10' ? 'Oct' : 'Nov', label: ym === '2026-10' ? 'October 2026' : 'November 2026', income: s.income, spent: s.spent });
  }
  return rows;
}

export const CURRENT_YM = `${CURRENT_MONTH.year}-${String(CURRENT_MONTH.month).padStart(2, '0')}`;
export const PREVIOUS_YM = '2026-10';

// --- edits ----------------------------------------------------------------

let nextId = 1000;

export function addTransaction({ date, desc, category, type, amount }) {
  const txn = { id: `u${nextId++}`, date, desc, category, type, amount: Number(amount) };
  state.transactions.push(txn);
  saveState();
  return txn;
}

export function updateTransaction(id, patch) {
  const txn = state.transactions.find((t) => t.id === id);
  if (!txn) return false;
  Object.assign(txn, patch);
  if (patch.amount !== undefined) txn.amount = Number(patch.amount);
  saveState();
  return true;
}

export function deleteTransaction(id) {
  const index = state.transactions.findIndex((t) => t.id === id);
  if (index === -1) return false;
  state.transactions.splice(index, 1);
  saveState();
  return true;
}

export function setLimit(categoryId, limit) {
  state.limits[categoryId] = Math.max(0, Number(limit) || 0);
  saveState();
}

export function toggleBill(id) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return false;
  bill.paid = !bill.paid;
  saveState();
  return true;
}

export function contributeToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return false;
  goal.saved = Math.min(goal.target, Math.round((goal.saved + Number(amount)) * 100) / 100);
  saveState();
  return true;
}
