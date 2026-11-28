// HomeLedger shared view helpers — escaping, category options and the
// transaction table used by the dashboard and the transactions page.

import { CATEGORIES, categoryById } from './data.js';
import { money, prettyDate } from './format.js';

export function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function categoryOptions(selectedId) {
  return CATEGORIES.filter((c) => c.id !== 'income')
    .map((c) => `<option value="${c.id}"${c.id === selectedId ? ' selected' : ''}>${esc(c.name)}</option>`)
    .join('');
}

export function transactionRows(list, { showActions = false } = {}) {
  if (!list.length) {
    return `<tr><td colspan="${showActions ? 5 : 4}" class="empty">No transactions match. Add one below or clear the filter.</td></tr>`;
  }
  return list.map((t) => {
    const cat = categoryById(t.category);
    const amountCell = t.kind === 'income'
      ? `<td class="amount in">+${money(t.amount)}</td>`
      : `<td class="amount out">−${money(t.amount)}</td>`;
    const actions = showActions
      ? `<td class="row-actions">
          <button type="button" class="link-btn" data-edit="${t.id}">Edit</button>
          <button type="button" class="link-btn danger" data-delete="${t.id}">Delete</button>
        </td>`
      : '';
    return `<tr>
      <td class="nowrap">${prettyDate(t.date)}</td>
      <td>${esc(t.note)}</td>
      <td><span class="cat-dot" style="background:${cat.color}"></span>${esc(cat.name)}</td>
      ${amountCell}
      ${actions}
    </tr>`;
  }).join('');
}

export function transactionTable(list, { showActions = false, caption = '' } = {}) {
  return `<div class="scroll-x"><table>
    ${caption ? `<caption class="small muted" style="text-align:left;padding-bottom:8px">${esc(caption)}</caption>` : ''}
    <thead><tr>
      <th>Date</th><th>What</th><th>Category</th><th class="amount">Amount</th>
      ${showActions ? '<th>Actions</th>' : ''}
    </tr></thead>
    <tbody>${transactionRows(list, { showActions })}</tbody>
  </table></div>`;
}

export function addFormHTML() {
  return `<form id="add-form" class="card" style="margin-top:16px">
    <h2>Add a transaction</h2>
    <div class="form-grid">
      <label class="field">Type
        <select name="kind" id="f-kind">
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
      </label>
      <label class="field">Amount (USD)
        <input type="number" name="amount" id="f-amount" min="0.01" step="0.01" placeholder="0.00" required>
      </label>
      <label class="field">Date
        <input type="date" name="date" id="f-date" value="2026-11-28" required>
      </label>
      <label class="field">Category
        <select name="category" id="f-category">${categoryOptions('groceries')}</select>
      </label>
      <label class="field full">What was it?
        <input type="text" name="note" id="f-note" maxlength="120" placeholder="e.g. Weekly shop — GreenMart" required>
      </label>
    </div>
    <div class="btn-row" style="margin-top:14px">
      <button class="btn" type="submit">Add transaction</button>
      <span class="kbd-hint">Saved on this device only.</span>
    </div>
  </form>`;
}
