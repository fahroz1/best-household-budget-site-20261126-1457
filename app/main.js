// HomeLedger boot — hash router, month switcher and store wiring.
// Routes: #/ dashboard, #/transactions, #/budgets, #/goals, #/reports.
// All state lives in localStorage; the month switcher walks June–November 2026.

import { MONTHS, loadStore, saveStore, resetStore } from './data.js';
import { monthLabel } from './format.js';
import { renderDashboard, mountDashboard } from './views.js';
import { renderTransactions, mountTransactions } from './transactions.js';
import { renderBudgets, mountBudgets } from './budgets.js';
import { renderGoals, mountGoals } from './goals.js';
import { renderReports, mountReports } from './reports.js';

const ROUTES = {
  '/': { render: renderDashboard, mount: mountDashboard, nav: 'dashboard', title: 'Dashboard' },
  '/transactions': { render: renderTransactions, mount: mountTransactions, nav: 'transactions', title: 'Transactions' },
  '/budgets': { render: renderBudgets, mount: mountBudgets, nav: 'budgets', title: 'Budgets' },
  '/goals': { render: renderGoals, mount: mountGoals, nav: 'goals', title: 'Savings goals' },
  '/reports': { render: renderReports, mount: mountReports, nav: 'reports', title: 'Reports' },
};

const store = loadStore();
let monthIndex = MONTHS.length - 1;
// Full transaction detail exists for October and November 2026 only;
// earlier months appear in the six-month chart as history totals.
const FIRST_DETAIL_INDEX = MONTHS.findIndex((m) => m.key === '2026-10');
const filter = { kind: 'all', category: 'all', search: '' };

const app = document.getElementById('app');
const monthLabelEl = document.getElementById('month-label');

function currentMonth() {
  return MONTHS[monthIndex];
}

function context() {
  return {
    store,
    months: MONTHS,
    month: currentMonth(),
    filter,
    save: () => saveStore(store),
    reset: () => { Object.assign(store, resetStore()); render(); },
    rerender: render,
  };
}

function route() {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  const path = hash.split('?')[0];
  return ROUTES[path] || ROUTES['/'];
}

function render() {
  const entry = route();
  const ctx = context();
  app.innerHTML = entry.render(ctx);
  document.title = `HomeLedger — ${entry.title} · Alvarez household budget`;
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === entry.nav);
  });
  monthLabelEl.textContent = monthLabel(currentMonth().key);
  if (entry.mount) entry.mount(ctx);
  window.scrollTo(0, 0);
}

function shiftMonth(delta) {
  monthIndex = Math.min(MONTHS.length - 1, Math.max(FIRST_DETAIL_INDEX, monthIndex + delta));
  render();
}

document.getElementById('prev-month').addEventListener('click', () => shiftMonth(-1));
document.getElementById('next-month').addEventListener('click', () => shiftMonth(1));
window.addEventListener('hashchange', render);

render();
