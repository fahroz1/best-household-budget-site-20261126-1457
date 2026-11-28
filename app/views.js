// HomeLedger dashboard — the month at a glance: balance, income and
// spending tiles, a donut of spending by category, the six-month trend,
// budget health and the latest transactions.

import { CATEGORIES, categoryById, monthOf } from './data.js';
import { money, moneyShort, pct, sumBy } from './format.js';
import { drawDonut, drawBars } from './charts.js';
import { transactionTable, esc } from './shared.js';

export function renderDashboard(ctx) {
  const { store, month } = ctx;
  const tx = store.transactions.filter((t) => monthOf(t.date) === month.key);
  const income = sumBy(tx, (t) => t.kind === 'income');
  const spent = sumBy(tx, (t) => t.kind === 'expense');
  const balance = income - spent;
  const savedRate = income ? Math.round((balance / income) * 100) : 0;

  const byCat = CATEGORIES.filter((c) => c.id !== 'income').map((c) => ({
    ...c,
    value: sumBy(tx, (t) => t.kind === 'expense' && t.category === c.id),
  })).filter((c) => c.value > 0).sort((a, b) => b.value - a.value);

  const budgetTotal = Object.values(store.budgets).reduce((a, b) => a + b, 0);
  const overBudget = byCat.filter((c) => store.budgets[c.id] && c.value > store.budgets[c.id]).length;
  const goalsSaved = store.goals.reduce((a, g) => a + g.saved, 0);
  const goalsTarget = store.goals.reduce((a, g) => a + g.target, 0);

  const recent = [...tx].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const topCat = byCat[0];

  const groc = byCat.find((c) => c.id === 'groceries');
  const transp = byCat.find((c) => c.id === 'transport');
  const tip = month.key === '2026-10'
    ? `<b>Tip for this month:</b> transport ran ${money((transp?.value || 0) - store.budgets.transport)} over its ${money(store.budgets.transport)} limit — but that is the half-year car insurance premium, a planned cost. Groceries are ${money(store.budgets.groceries - (groc?.value || 0))} under budget, so the month still ends ${money(balance)} ahead.`
    : `<b>Tip for this month:</b> groceries ran ${money((groc?.value || 0) - store.budgets.groceries)} over the ${money(store.budgets.groceries)} budget after the Thanksgiving shop — but transport is ${money(store.budgets.transport - (transp?.value || 0))} under its limit, so the month still ends ${money(balance)} ahead. Move the transport slack to the Lake Como goal to keep the holiday on track for July.`;

  const months = ctx.months.map((m) => {
    if (m.key === month.key) return { label: m.label.slice(0, 3), income, spent };
    const h = store.history[m.key] || { income: 0, spent: 0 };
    return { label: m.label.slice(0, 3), income: h.income, spent: h.spent };
  });

  return `
  <div class="page-head">
    <h1>Good morning, Alvarez family</h1>
    <p>${month.label} is looking healthy: you have kept ${money(balance)} of this month's income. ${topCat ? `Biggest spend so far is ${topCat.name.toLowerCase()} at ${money(topCat.value)}.` : ''} Here is the whole month at a glance.</p>
  </div>

  <div class="grid grid-4" style="margin-bottom:16px">
    <div class="card stat">
      <div class="label">Money in · ${month.label}</div>
      <div class="value pos">${moneyShort(income)}</div>
      <div class="sub">${month.key === '2026-10' ? '2 salaries + <b>$40</b> bike sale' : '2 salaries + <b>$310</b> extra shifts'}</div>
    </div>
    <div class="card stat">
      <div class="label">Money out · ${month.label}</div>
      <div class="value">${moneyShort(spent)}</div>
      <div class="sub">Across <b>${tx.filter((t) => t.kind === 'expense').length} expenses</b> so far</div>
    </div>
    <div class="card stat">
      <div class="label">Left to save</div>
      <div class="value ${balance >= 0 ? 'pos' : 'neg'}">${moneyShort(balance)}</div>
      <div class="sub"><b>${savedRate}%</b> of income kept · goal 20%</div>
    </div>
    <div class="card stat">
      <div class="label">Savings goals</div>
      <div class="value">${moneyShort(goalsSaved)}</div>
      <div class="sub">of <b>${moneyShort(goalsTarget)}</b> total · ${pct(goalsSaved, goalsTarget)}% funded</div>
    </div>
  </div>

  <div class="grid grid-2" style="margin-bottom:16px">
    <section class="card" aria-labelledby="donut-title">
      <h2 id="donut-title">Where the money went</h2>
      <div class="chart-wrap">
        <canvas id="donut" width="220" height="220" role="img" aria-label="Donut chart of spending by category"></canvas>
        <ul class="legend">
          ${byCat.map((c) => `<li><span><span class="swatch" style="background:${c.color}"></span>${esc(c.name)}</span><span class="pct">${money(c.value)} · ${pct(c.value, spent)}%</span></li>`).join('')}
        </ul>
      </div>
      <p class="small muted" style="margin:12px 0 0"><a href="#/transactions">See every transaction</a> · <a href="#/budgets">Check category budgets</a></p>
    </section>

    <section class="card" aria-labelledby="bars-title">
      <h2 id="bars-title">Six months: income vs spending</h2>
      <canvas id="bars" width="520" height="260" role="img" aria-label="Bar chart of income and spending, June to November 2026"></canvas>
      <p class="small muted" style="margin:10px 0 0">Every month since June the household has spent less than it earned — the streak that built the emergency fund.</p>
    </section>
  </div>

  <div class="grid grid-2">
    <section class="card" aria-labelledby="budget-health">
      <h2 id="budget-health">Budget health</h2>
      <p class="muted" style="margin-top:0">Spent <b>${money(spent)}</b> of <b>${money(budgetTotal)}</b> budgeted (${pct(spent, budgetTotal)}%). ${overBudget ? `<span class="pill bad">${overBudget} categor${overBudget === 1 ? 'y' : 'ies'} over budget</span>` : '<span class="pill good">All categories on track</span>'}</p>
      ${byCat.slice(0, 4).map((c) => {
        const limit = store.budgets[c.id] || 0;
        const used = limit ? Math.min(100, Math.round((c.value / limit) * 100)) : 0;
        const cls = c.value > limit ? 'over' : used >= 85 ? 'warn' : '';
        return `<div class="budget-row">
          <div class="budget-top"><span class="name"><span class="cat-dot" style="background:${c.color}"></span>${esc(c.name)}</span><span class="nums"><b>${money(c.value)}</b> of ${money(limit)}</span></div>
          <div class="bar-track"><div class="bar-fill ${cls}" style="width:${used}%"></div></div>
        </div>`;
      }).join('')}
      <p style="margin:12px 0 0"><a class="btn secondary small" href="#/budgets">Manage all budgets</a></p>
    </section>

    <section class="card" aria-labelledby="recent-title">
      <h2 id="recent-title">Latest transactions</h2>
      ${transactionTable(recent)}
      <p style="margin:12px 0 0"><a class="btn small" href="#/transactions">Add a transaction</a></p>
    </section>
  </div>

  <div class="callout" style="margin-top:16px">
    ${tip}
  </div>`;
}

export function mountDashboard(ctx) {
  const { store, month } = ctx;
  const tx = store.transactions.filter((t) => monthOf(t.date) === month.key);
  const spent = sumBy(tx, (t) => t.kind === 'expense');
  const byCat = CATEGORIES.filter((c) => c.id !== 'income').map((c) => ({
    ...c,
    value: sumBy(tx, (t) => t.kind === 'expense' && t.category === c.id),
  })).filter((c) => c.value > 0).sort((a, b) => b.value - a.value);
  const donut = document.getElementById('donut');
  if (donut) drawDonut(donut, byCat);
  const bars = document.getElementById('bars');
  if (bars) {
    const months = ctx.months.map((m) => {
      if (m.key === month.key) {
        return { label: m.label.slice(0, 3), income: sumBy(tx, (t) => t.kind === 'income'), spent };
      }
      const h = store.history[m.key] || { income: 0, spent: 0 };
      return { label: m.label.slice(0, 3), income: h.income, spent: h.spent };
    });
    drawBars(bars, months);
  }
}
