// HomeLedger transactions page — filterable list of every transaction in
// the month, with add, edit and delete. Edits open the same form prefilled.

import { CATEGORIES, categoryById, monthOf } from './data.js';
import { money, sumBy } from './format.js';
import { transactionTable, addFormHTML, categoryOptions, esc } from './shared.js';

export function renderTransactions(ctx) {
  const { store, month, filter } = ctx;
  const tx = store.transactions.filter((t) => monthOf(t.date) === month.key);
  const income = sumBy(tx, (t) => t.kind === 'income');
  const spent = sumBy(tx, (t) => t.kind === 'expense');

  let visible = [...tx].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  if (filter.kind && filter.kind !== 'all') visible = visible.filter((t) => t.kind === filter.kind);
  if (filter.category && filter.category !== 'all') visible = visible.filter((t) => t.category === filter.category);
  if (filter.search) {
    const q = filter.search.toLowerCase();
    visible = visible.filter((t) => t.note.toLowerCase().includes(q));
  }
  const visIncome = sumBy(visible, (t) => t.kind === 'income');
  const visSpent = sumBy(visible, (t) => t.kind === 'expense');

  return `
  <div class="page-head">
    <h1>Transactions — ${month.label}</h1>
    <p>${tx.length} entries this month: ${money(income)} in, ${money(spent)} out. Filter, search, edit or delete anything — every change is saved on this device.</p>
  </div>

  <div class="toolbar card" style="padding:12px 16px">
    <label class="field" style="flex-direction:row;align-items:center;gap:6px">Type
      <select id="flt-kind">
        <option value="all"${filter.kind === 'all' ? ' selected' : ''}>All</option>
        <option value="income"${filter.kind === 'income' ? ' selected' : ''}>Income</option>
        <option value="expense"${filter.kind === 'expense' ? ' selected' : ''}>Expenses</option>
      </select>
    </label>
    <label class="field" style="flex-direction:row;align-items:center;gap:6px">Category
      <select id="flt-cat">
        <option value="all">All categories</option>
        ${CATEGORIES.map((c) => `<option value="${c.id}"${filter.category === c.id ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}
      </select>
    </label>
    <label class="field" style="flex-direction:row;align-items:center;gap:6px">Search
      <input type="text" id="flt-search" placeholder="e.g. GreenMart" value="${esc(filter.search || '')}">
    </label>
    <span class="small muted" style="margin-left:auto">Showing <b>${visible.length}</b> · in ${money(visIncome)} · out ${money(visSpent)}</span>
  </div>

  <section class="card" aria-labelledby="tx-list">
    <h2 id="tx-list" class="small muted" style="text-transform:uppercase;letter-spacing:.5px">All transactions</h2>
    ${transactionTable(visible, { showActions: true })}
  </section>

  <div id="edit-slot"></div>
  ${addFormHTML()}`;
}

let live = null;

export function mountTransactions(ctx) {
  live = ctx;
  const { store, save, rerender } = ctx;

  const kindSel = document.getElementById('flt-kind');
  const catSel = document.getElementById('flt-cat');
  const searchInput = document.getElementById('flt-search');
  const apply = () => {
    ctx.filter.kind = kindSel.value;
    ctx.filter.category = catSel.value;
    ctx.filter.search = searchInput.value.trim();
    rerender();
  };
  kindSel.addEventListener('change', apply);
  catSel.addEventListener('change', apply);
  searchInput.addEventListener('input', () => {
    clearTimeout(searchInput._t);
    searchInput._t = setTimeout(apply, 250);
  });

  const form = document.getElementById('add-form');
  const kindField = document.getElementById('f-kind');
  const catField = document.getElementById('f-category');
  kindField.addEventListener('change', () => {
    if (kindField.value === 'income') {
      catField.innerHTML = '<option value="income" selected>Income</option>';
    } else {
      catField.innerHTML = categoryOptions('groceries');
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const amount = Number(document.getElementById('f-amount').value);
    const note = document.getElementById('f-note').value.trim();
    const date = document.getElementById('f-date').value;
    if (!amount || amount <= 0 || !note || !date) return;
    const kind = kindField.value;
    store.transactions.push({
      id: 'u' + Date.now().toString(36),
      date,
      kind,
      category: kind === 'income' ? 'income' : catField.value,
      note,
      amount: Math.round(amount * 100) / 100,
    });
    save();
    rerender();
    const head = document.querySelector('.page-head');
    if (head) head.scrollIntoView();
  });

  const appEl = document.getElementById('app');
  if (!appEl.dataset.txBound) {
    appEl.addEventListener('click', onRowClick);
    appEl.dataset.txBound = '1';
  }
}

function onRowClick(event) {
  if (!live) return;
  const { store, save, rerender } = live;
  const del = event.target.closest('[data-delete]');
  const edit = event.target.closest('[data-edit]');
  if (del) {
    const t = store.transactions.find((x) => x.id === del.dataset.delete);
    if (t && window.confirm(`Delete “${t.note}” (${money(t.amount)})?`)) {
      store.transactions = store.transactions.filter((x) => x.id !== del.dataset.delete);
      save();
      rerender();
    }
    return;
  }
  if (edit) {
    const t = store.transactions.find((x) => x.id === edit.dataset.edit);
    if (!t) return;
    const slot = document.getElementById('edit-slot');
    slot.innerHTML = `<form id="edit-form" class="card" style="margin-top:16px;border-color:var(--amber)">
      <h2>Edit transaction</h2>
      <div class="form-grid">
        <label class="field">Type
          <select id="e-kind">
            <option value="expense"${t.kind === 'expense' ? ' selected' : ''}>Expense</option>
            <option value="income"${t.kind === 'income' ? ' selected' : ''}>Income</option>
          </select>
        </label>
        <label class="field">Amount (USD)
          <input type="number" id="e-amount" min="0.01" step="0.01" value="${t.amount}" required>
        </label>
        <label class="field">Date
          <input type="date" id="e-date" value="${t.date}" required>
        </label>
        <label class="field">Category
          <select id="e-category">${categoryOptions(t.category)}</select>
        </label>
        <label class="field full">What was it?
          <input type="text" id="e-note" maxlength="120" value="${esc(t.note)}" required>
        </label>
      </div>
      <div class="btn-row" style="margin-top:14px">
        <button class="btn" type="submit">Save changes</button>
        <button class="btn secondary" type="button" id="e-cancel">Cancel</button>
      </div>
    </form>`;
    slot.scrollIntoView({ behavior: 'smooth', block: 'center' });
    document.getElementById('e-cancel').addEventListener('click', () => { slot.innerHTML = ''; });
    document.getElementById('edit-form').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const amount = Number(document.getElementById('e-amount').value);
      const note = document.getElementById('e-note').value.trim();
      const date = document.getElementById('e-date').value;
      if (!amount || amount <= 0 || !note || !date) return;
      const kind = document.getElementById('e-kind').value;
      Object.assign(t, {
        kind,
        amount: Math.round(amount * 100) / 100,
        note,
        date,
        category: kind === 'income' ? 'income' : document.getElementById('e-category').value,
      });
      save();
      rerender();
    });
  }
}
