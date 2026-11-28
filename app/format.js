// HomeLedger formatting helpers — money, dates and small sums.

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function money(amount) {
  return usd.format(amount);
}

export function moneyShort(amount) {
  if (Math.abs(amount) >= 1000) {
    return '$' + Math.round(amount).toLocaleString('en-US');
  }
  return usd.format(amount);
}

export function signedMoney(amount, kind) {
  const sign = kind === 'income' ? '+' : '−';
  return sign + usd.format(amount).slice(0, 1) + usd.format(amount).slice(1);
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function prettyDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${d}, ${y}`;
}

export function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

export function sumBy(list, predicate) {
  return list.filter(predicate).reduce((acc, t) => acc + t.amount, 0);
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
