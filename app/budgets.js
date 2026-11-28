// HomeLedger budgets page — a monthly limit per spending category, with a
// live progress bar and an inline editor. Limits are saved on this device.

import { CATEGORIES, monthOf } from './data.js';
import { money, pct, sumBy } from './format.js';
import { esc } from './shared.js';

export function renderBudgets(ctx) {
  const { store, month } = ctx;
  const tx = store.transactions.filter((t) => monthOf(t.date) === month.key && t.kind === 'expense');

  const rows = CATEGORIES.filter((c) => c.id !== 'income').map((c) => {
    const spent = sumBy(tx, (t) => t.category === c.id);
    const limit = store.budgets[c.id] || 0;
    const left = limit - spent;
    const used = limit ? Math.round((spent / limit) * 100) : 0;
    const cls = spent > limit ? 'over' : used >= 85 ? 'warn' : '';
    const status = spent > limit
      ? `<span class="pill bad">Over by ${money(spent - limit)}</span>`
      : used >= 85
        ? `<span class="pill warn">${used}% used</span>`
        : `<span class="pill good">${used}% used</span>`;
    return { ...c, spent, limit, left, used, cls, status };
  });

  const totalLimit = rows.reduce((a, r) => a + r.limit, 0);
  const totalSpent = rows.reduce((a, r) => a + r.spent, 0);
  const totalLeft = totalLimit - totalSpent;

  return `
  <div class="page-head">
    <h1>Budgets — ${month.label}</h1>
    <p>One limit per category, set at the start of the month and checked every week. Spent <b>${money(totalSpent)}</b> of <b>${money(totalLimit)}</b> budgeted — <b>${money(totalLeft)}</b> still in the envelope${totalLeft < 0 ? ' (over budget overall)' : ''}.</p>
  </div>

  <div class="grid grid-3" style="margin-bottom:16px">
    <div class="card stat">
      <div class="label">Total budgeted</div>
      <div class="value">${money(totalLimit)}</div>
      <div class="sub">Across ${rows.length} categories</div>
    </div>
    <div class="card stat">
      <div class="label">Spent so far</div>
      <div class="value">${money(totalSpent)}</div>
      <div class="sub">${pct(totalSpent, totalLimit)}% of the month's plan</div>
    </div>
    <div class="card stat">
      <div class="label">Remaining</div>
      <div class="value ${totalLeft >= 0 ? 'pos' : 'neg'}">${money(totalLeft)}</div>
      <div class="sub">Left to spend before December</div>
    </div>
  </div>

  <section class="card" aria-labelledby="budget-list">
    <h2 id="budget-list">Category budgets</h2>
    ${rows.map((r) => `
      <div class="budget-row">
        <div class="budget-top">
          <span class="name"><span class="cat-dot" style="background:${r.color}"></span>${esc(r.name)}</span>
          <span class="nums"><b>${money(r.spent)}</b> of ${money(r.limit)} · ${money(Math.abs(r.left))} ${r.left >= 0 ? 'left' : 'over'}</span>
        </div>
        <div class="bar-track"><div class="bar-fill ${r.cls}" style="width:${Math.min(100, r.used)}%"></div></div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:7px">
          ${r.status}
          <button type="button" class="link-btn" data-budget="${r.id}">Change limit</button>
        </div>
      </div>`).join('')}
  </section>

  <div id="budget-edit-slot"></div>

  <section class="card" style="margin-top:16px">
    <h2>How the Alvarez family sets its budgets</h2>
    <p style="margin-top:0">Rent and utilities are fixed, so they are set first and never touched. Groceries get the 50/30/20 treatment: the family aims to keep needs under half of take-home pay, and the grocery limit is reviewed on the first Sunday of every month against the last three months' average (${money(872)}). When a category runs over — groceries did this month, by ${money(rows.find((r) => r.id === 'groceries').spent - rows.find((r) => r.id === 'groceries').limit)} after Thanksgiving — the difference comes out of the category with the most slack, never out of savings.</p>
    <ul class="taglist">
      <li>Needs ≈ 62% of income</li>
      <li>Wants ≈ 18% of income</li>
      <li>Savings ≈ 20% of income</li>
    </ul>
  </section>`;
}

export function mountBudgets(ctx) {
  const { store, save, rerender } = ctx;
  const appEl = document.getElementById('app');
  if (!appEl.dataset.budgetBound) {
    appEl.dataset.budgetBound = '1';
    appEl.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-budget]');
      if (!btn) return;
      const id = btn.dataset.budget;
      const cat = CATEGORIES.find((c) => c.id === id);
      const slot = document.getElementById('budget-edit-slot');
      if (!slot || !cat) return;
      slot.innerHTML = `<form id="budget-form" class="card" style="margin-top:16px;border-color:var(--amber)">
        <h2>Change limit — ${esc(cat.name)}</h2>
        <div class="form-grid">
          <label class="field">Monthly limit (USD)
            <input type="number" id="b-limit" min="0" step="1" value="${store.budgets[id] || 0}" required>
          </label>
          <p class="small muted" style="align-self:end">Current spending this month is shown on the bar above. A lower limit takes effect immediately.</p>
        </div>
        <div class="btn-row" style="margin-top:14px">
          <button class="btn" type="submit">Save limit</button>
          <button class="btn secondary" type="button" id="b-cancel">Cancel</button>
        </div>
      </form>`;
      slot.scrollIntoView({ behavior: 'smooth', block: 'center' });
      document.getElementById('b-cancel').addEventListener('click', () => { slot.innerHTML = ''; });
      document.getElementById('budget-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const value = Number(document.getElementById('b-limit').value);
        if (Number.isFinite(value) && value >= 0) {
          store.budgets[id] = Math.round(value);
          save();
          rerender();
        }
      });
    });
  }
}
