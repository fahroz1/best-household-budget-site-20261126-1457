// HomeLedger savings goals — three named goals with progress bars and a
// working "add money" action that moves cash from this month's surplus.

import { money, pct } from './format.js';
import { esc } from './shared.js';

export function renderGoals(ctx) {
  const { store } = ctx;
  const totalSaved = store.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = store.goals.reduce((a, g) => a + g.target, 0);

  return `
  <div class="page-head">
    <h1>Savings goals</h1>
    <p>${money(totalSaved)} saved toward ${money(totalTarget)} of goals — ${pct(totalSaved, totalTarget)}% of the way there. Every dollar is earmarked for one goal and one goal only.</p>
  </div>

  <div class="grid grid-3">
    ${store.goals.map((g) => {
      const used = pct(g.saved, g.target);
      const remaining = g.target - g.saved;
      return `<section class="card goal-card" aria-label="${esc(g.name)}">
        <h2>${esc(g.name)}</h2>
        <div class="goal-amounts"><span><b>${money(g.saved)}</b> saved</span><span class="muted">of ${money(g.target)}</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, used)}%"></div></div>
        <p class="goal-meta">${used}% funded · <b>${money(remaining)}</b> to go</p>
        <p class="small muted">${esc(g.note)}</p>
        <form class="add-money" data-goal="${g.id}">
          <div class="btn-row">
            <input type="number" min="1" step="1" placeholder="Amount" aria-label="Amount to add to ${esc(g.name)}" required style="width:130px">
            <button class="btn small" type="submit">Add money</button>
          </div>
        </form>
      </section>`;
    }).join('')}
  </div>

  <section class="card" style="margin-top:16px">
    <h2>How the goals get funded</h2>
    <p style="margin-top:0">On payday the family moves money in a fixed order, before any spending happens: <b>$400</b> to the emergency fund, <b>$250</b> to the holiday, <b>$200</b> to the car. Whatever is left at the end of the month — this month's surplus is on the dashboard — is split the same way. The emergency fund is the only goal that may be raided, and only for a real emergency: a broken boiler in March took $620 out of it, and the family rebuilt it by July.</p>
    <p class="small muted" style="margin-bottom:0">Adding money here records it against the goal on this device. It does not move money between bank accounts — that happens in the family's banking app on payday.</p>
  </section>`;
}

export function mountGoals(ctx) {
  const { store, save, rerender } = ctx;
  document.querySelectorAll('form.add-money').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const input = form.querySelector('input');
      const amount = Number(input.value);
      if (!amount || amount <= 0) return;
      const goal = store.goals.find((g) => g.id === form.dataset.goal);
      if (!goal) return;
      goal.saved = Math.round((goal.saved + amount) * 100) / 100;
      save();
      rerender();
    });
  });
}
