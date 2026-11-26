// Hearthhold main: the router and the event wiring. Hash routes keep every
// section one link away (#/dashboard, #/transactions, ...) and work from a
// plain file server with no build step. All clicks go through one delegated
// listener, so re-rendered pages never lose their buttons.

import { CATEGORIES } from './data.js';
import { esc } from './format.js';
import {
  state,
  addTransaction,
  updateTransaction,
  deleteTransaction,
  setLimit,
  toggleBill,
  contributeToGoal,
  resetState,
  saveState,
} from './store.js';
import {
  navLinks,
  renderDashboard,
  renderTransactions,
  renderBudgets,
  renderGoals,
  renderBills,
  renderReports,
  setReportMonth,
  txnFilter,
} from './views.js';

const app = document.getElementById('app');
const nav = document.getElementById('nav');

const ROUTES = {
  dashboard: renderDashboard,
  transactions: renderTransactions,
  budgets: renderBudgets,
  goals: renderGoals,
  bills: renderBills,
  reports: renderReports,
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return ROUTES[hash] ? hash : 'dashboard';
}

export function render() {
  const route = currentRoute();
  nav.innerHTML = navLinks(route);
  app.innerHTML = ROUTES[route]();
  window.scrollTo(0, 0);
}

function rerender() {
  render();
}

// --- transaction editing --------------------------------------------------
// Editing swaps a row for a small inline form; saving writes through the
// store, which persists to localStorage and re-renders the list.

function startEdit(row, id) {
  const txn = state.transactions.find((t) => t.id === id);
  if (!txn) return;
  row.outerHTML = `<li class="txn-row editing"><form class="edit-form" data-edit-id="${id}">
    <input type="date" name="date" value="${txn.date}" required>
    <input type="text" name="desc" value="${esc(txn.desc)}" required maxlength="80">
    <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}"${c.id === txn.category ? ' selected' : ''}>${c.name}</option>`).join('')}</select>
    <select name="type"><option value="expense"${txn.type === 'expense' ? ' selected' : ''}>Expense</option><option value="income"${txn.type === 'income' ? ' selected' : ''}>Income</option></select>
    <input type="number" name="amount" min="0.01" step="0.01" value="${txn.amount}" required>
    <button type="submit" class="btn small primary">Save</button>
    <button type="button" class="btn small" data-action="cancel-edit">Cancel</button>
  </form></li>`;
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;

  if (action === 'delete-txn') {
    const row = button.closest('.txn-row');
    const desc = row?.querySelector('.txn-desc')?.textContent ?? 'this transaction';
    if (window.confirm(`Delete "${desc}"?`)) {
      deleteTransaction(id);
      rerender();
    }
  } else if (action === 'edit-txn') {
    startEdit(button.closest('.txn-row'), id);
  } else if (action === 'cancel-edit') {
    rerender();
  } else if (action === 'toggle-bill') {
    toggleBill(id);
    rerender();
  } else if (action === 'contribute') {
    contributeToGoal(id, Number(button.dataset.amount));
    rerender();
  } else if (action === 'contribute-custom') {
    const input = document.querySelector(`[data-custom-goal="${id}"]`);
    const amount = Number(input?.value);
    if (amount > 0) {
      contributeToGoal(id, amount);
      rerender();
    } else {
      input?.focus();
    }
  } else if (action === 'report-month') {
    setReportMonth(button.dataset.month);
    rerender();
  }
});

document.addEventListener('submit', (event) => {
  const form = event.target;
  event.preventDefault();
  if (form.id === 'add-txn') {
    const data = new FormData(form);
    addTransaction({
      date: String(data.get('date')),
      desc: String(data.get('desc')).trim(),
      category: String(data.get('category')),
      type: String(data.get('type')),
      amount: Number(data.get('amount')),
    });
    rerender();
  } else if (form.dataset.editId) {
    const data = new FormData(form);
    updateTransaction(form.dataset.editId, {
      date: String(data.get('date')),
      desc: String(data.get('desc')).trim(),
      category: String(data.get('category')),
      type: String(data.get('type')),
      amount: Number(data.get('amount')),
    });
    rerender();
  }
});

document.addEventListener('input', (event) => {
  const el = event.target;
  if (el.id === 'txn-search') {
    txnFilter.q = el.value;
    // Re-render only the list area, keeping the search box focused.
    const pos = el.selectionStart;
    render();
    const box = document.getElementById('txn-search');
    if (box) {
      box.focus();
      box.setSelectionRange(pos, pos);
    }
  }
});

document.addEventListener('change', (event) => {
  const el = event.target;
  if (el.id === 'txn-type') {
    txnFilter.type = el.value;
    rerender();
  } else if (el.id === 'txn-category') {
    txnFilter.category = el.value;
    rerender();
  } else if (el.id === 'txn-sort') {
    txnFilter.sort = el.value;
    rerender();
  } else if (el.dataset.action === 'set-limit') {
    setLimit(el.dataset.category, Number(el.value));
    rerender();
  }
});

// The footer reset button is static HTML; wire it once at boot.
document.getElementById('reset-data')?.addEventListener('click', () => {
  if (window.confirm('Reset everything back to the November 2026 starting figures? Your edits will be lost.')) {
    resetState();
    rerender();
  }
});

window.addEventListener('hashchange', render);
saveState();
render();
