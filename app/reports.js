// HomeLedger reports — the monthly table, the six-month trend and plain
// written insights the family actually acts on.

import { CATEGORIES, categoryById, monthOf } from './data.js';
import { money, moneyShort, monthLabel, pct, sumBy } from './format.js';
import { drawBars } from './charts.js';
import { esc } from './shared.js';

export function renderReports(ctx) {
  const { store, month } = ctx;
  const tx = store.transactions.filter((t) => monthOf(t.date) === month.key);
  const income = sumBy(tx, (t) => t.kind === 'income');
  const spent = sumBy(tx, (t) => t.kind === 'expense');
  const balance = income - spent;

  const catRows = CATEGORIES.filter((c) => c.id !== 'income').map((c) => {
    const value = sumBy(tx, (t) => t.kind === 'expense' && t.category === c.id);
    const limit = store.budgets[c.id] || 0;
    const last = store.history['2026-10'];
    return { ...c, value, limit, share: pct(value, spent) };
  }).sort((a, b) => b.value - a.value);

  const months = ctx.months.map((m) => {
    if (m.key === month.key) return { label: m.label.slice(0, 3), income, spent };
    const h = store.history[m.key] || { income: 0, spent: 0 };
    return { label: m.label.slice(0, 3), income: h.income, spent: h.spent };
  });

  const monthPos = ctx.months.findIndex((m) => m.key === month.key);
  const prevKey = monthPos > 0 ? ctx.months[monthPos - 1].key : null;
  const prev = prevKey ? store.history[prevKey] : null;
  const prevLabel = prevKey ? monthLabel(prevKey) : '';
  const spentChange = prev ? Math.round(((spent - prev.spent) / prev.spent) * 100) : 0;
  const incomeChange = prev ? Math.round(((income - prev.income) / prev.income) * 100) : 0;
  const topCat = catRows[0];
  const avgSpent = Math.round(months.reduce((a, m) => a + m.spent, 0) / months.length);

  const insights = month.key === '2026-10' ? [
    `<b>Transport ran ${money(catRows.find((c) => c.id === 'transport').value - store.budgets.transport)} over budget.</b> The half-year car insurance premium (${money(320)}) landed in October — a planned cost, not overspending. November carries no premium, so the transport limit stays at ${money(store.budgets.transport)}.`,
    `<b>Groceries stayed on plan at ${money(catRows.find((c) => c.id === 'groceries').value)} of ${money(store.budgets.groceries)}.</b> Four weekly shops averaged ${money(183)} with no waste week. The pattern to copy into November.`,
    `<b>The savings rate is ${pct(balance, income)}%, above the 20% target.</b> The family still funds goals at its fixed payday pace — $400 a month to the emergency fund — so it reaches ${money(6000)} in April.`,
    `<b>One change for November:</b> set aside ${money(60)} extra for groceries — Thanksgiving week always runs hot, and the last two Novembers both ran over on the holiday shop.`,
  ] : [
    `<b>Groceries overshot by ${money(catRows.find((c) => c.id === 'groceries').value - store.budgets.groceries)}.</b> The Thanksgiving shop was the cause, not everyday spending — the four weekly shops averaged ${money(190)}, right on plan. Next November, raise the grocery limit by ${money(60)} for the holiday week instead of borrowing from transport.`,
    `<b>Transport came in ${money(store.budgets.transport - catRows.find((c) => c.id === 'transport').value)} under budget.</b> Maya worked from home two extra days a week. If that pattern holds, the transport limit can drop to ${money(200)} and the ${money(40)} can go to the car fund.`,
    `<b>The savings rate is ${pct(balance, income)}%, above the 20% target.</b> The family still funds goals at its fixed payday pace — $400 a month to the emergency fund — so it reaches ${money(6000)} in April, even though this month's surplus alone could finish it.`,
    `<b>One change for December:</b> set the dining limit to ${money(180)} — December has two family birthdays, and the last two Decembers both ran ${money(45)} over on dining.`,
  ];

  return `
  <div class="page-head">
    <h1>Monthly report — ${month.label}</h1>
    <p>The full month in one place: what came in, what went out, where it went, and what to change next month. Figures are the Alvarez household's own.</p>
  </div>

  <div class="grid grid-4" style="margin-bottom:16px">
    <div class="card stat">
      <div class="label">Income</div>
      <div class="value pos">${moneyShort(income)}</div>
      <div class="sub">${incomeChange >= 0 ? '+' : ''}${incomeChange}% vs ${prevLabel}</div>
    </div>
    <div class="card stat">
      <div class="label">Spending</div>
      <div class="value">${moneyShort(spent)}</div>
      <div class="sub">${spentChange >= 0 ? '+' : ''}${spentChange}% vs ${prevLabel} · avg ${moneyShort(avgSpent)}/mo</div>
    </div>
    <div class="card stat">
      <div class="label">Saved</div>
      <div class="value ${balance >= 0 ? 'pos' : 'neg'}">${moneyShort(balance)}</div>
      <div class="sub">${pct(balance, income)}% savings rate</div>
    </div>
    <div class="card stat">
      <div class="label">Biggest category</div>
      <div class="value" style="font-size:24px">${esc(topCat.name)}</div>
      <div class="sub">${money(topCat.value)} · ${topCat.share}% of spending</div>
    </div>
  </div>

  <div class="grid grid-2" style="margin-bottom:16px">
    <section class="card">
      <h2>Spending by category</h2>
      <div class="scroll-x"><table>
        <thead><tr><th>Category</th><th class="amount">Spent</th><th class="amount">Budget</th><th class="amount">Share</th><th>Status</th></tr></thead>
        <tbody>
          ${catRows.map((c) => `<tr>
            <td><span class="cat-dot" style="background:${c.color}"></span>${esc(c.name)}</td>
            <td class="amount">${money(c.value)}</td>
            <td class="amount">${money(c.limit)}</td>
            <td class="amount">${c.share}%</td>
            <td>${c.value > c.limit ? '<span class="pill bad">Over</span>' : c.value >= c.limit * 0.85 ? '<span class="pill warn">Near limit</span>' : '<span class="pill good">On track</span>'}</td>
          </tr>`).join('')}
          <tr><td><b>Total</b></td><td class="amount"><b>${money(spent)}</b></td><td class="amount"><b>${money(Object.values(store.budgets).reduce((a, b) => a + b, 0))}</b></td><td class="amount"><b>100%</b></td><td></td></tr>
        </tbody>
      </table></div>
    </section>

    <section class="card">
      <h2>Six-month trend</h2>
      <canvas id="bars-report" width="520" height="260" role="img" aria-label="Bar chart of income and spending, June to November 2026"></canvas>
      <p class="small muted" style="margin:10px 0 0">Spending peaked in August at ${money(store.history['2026-08'].spent)} — the summer holiday — and has stayed under ${money(3600)} every month since.</p>
    </section>
  </div>

  <section class="card">
    <h2>What this month taught us</h2>
    ${insights.map((s) => `<div class="insight">${s}</div>`).join('')}
  </section>

  <section class="card" style="margin-top:16px">
    <h2>Month by month</h2>
    <div class="scroll-x"><table>
      <thead><tr><th>Month</th><th class="amount">Income</th><th class="amount">Spending</th><th class="amount">Saved</th><th class="amount">Savings rate</th></tr></thead>
      <tbody>
        ${[...ctx.months].reverse().map((m) => {
          const h = m.key === month.key ? { income, spent } : (store.history[m.key] || { income: 0, spent: 0 });
          const saved = h.income - h.spent;
          return `<tr><td>${monthLabel(m.key)}</td><td class="amount">${money(h.income)}</td><td class="amount">${money(h.spent)}</td><td class="amount ${saved >= 0 ? 'in' : ''}">${money(saved)}</td><td class="amount">${pct(saved, h.income)}%</td></tr>`;
        }).join('')}
      </tbody>
    </table></div>
  </section>`;
}

export function mountReports(ctx) {
  const { store, month } = ctx;
  const tx = store.transactions.filter((t) => monthOf(t.date) === month.key);
  const income = sumBy(tx, (t) => t.kind === 'income');
  const spent = sumBy(tx, (t) => t.kind === 'expense');
  const canvas = document.getElementById('bars-report');
  if (canvas) {
    const months = ctx.months.map((m) => {
      if (m.key === month.key) return { label: m.label.slice(0, 3), income, spent };
      const h = store.history[m.key] || { income: 0, spent: 0 };
      return { label: m.label.slice(0, 3), income: h.income, spent: h.spent };
    });
    drawBars(canvas, months);
  }
}
