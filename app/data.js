// HomeLedger data layer — seed figures for the Alvarez household plus a
// tiny localStorage store. Nothing leaves the browser.

export const CATEGORIES = [
  { id: 'groceries', name: 'Groceries', color: '#15803d' },
  { id: 'housing', name: 'Housing & rent', color: '#0c3a1f' },
  { id: 'utilities', name: 'Utilities', color: '#1d4ed8' },
  { id: 'transport', name: 'Transport', color: '#b45309' },
  { id: 'dining', name: 'Dining out', color: '#be185d' },
  { id: 'health', name: 'Health', color: '#0e7490' },
  { id: 'kids', name: 'Kids & school', color: '#7c3aed' },
  { id: 'entertainment', name: 'Entertainment', color: '#a16207' },
  { id: 'household', name: 'Household', color: '#475569' },
  { id: 'income', name: 'Income', color: '#15803d' },
];

export const MONTHS = [
  { key: '2026-06', label: 'June 2026' },
  { key: '2026-07', label: 'July 2026' },
  { key: '2026-08', label: 'August 2026' },
  { key: '2026-09', label: 'September 2026' },
  { key: '2026-10', label: 'October 2026' },
  { key: '2026-11', label: 'November 2026' },
];

const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', kind: 'income', category: 'income', note: 'Maya — salary, Northside Clinic', amount: 3850 },
  { id: 't02', date: '2026-11-01', kind: 'income', category: 'income', note: 'Daniel — salary, Meridian Logistics', amount: 3420 },
  { id: 't03', date: '2026-11-02', kind: 'expense', category: 'housing', note: 'Monthly rent — Maple Court Apt 4B', amount: 1450 },
  { id: 't04', date: '2026-11-03', kind: 'expense', category: 'groceries', note: 'Weekly shop — GreenMart', amount: 186.40 },
  { id: 't05', date: '2026-11-04', kind: 'expense', category: 'transport', note: 'Fuel — Shell, Daniel’s car', amount: 52.10 },
  { id: 't06', date: '2026-11-05', kind: 'expense', category: 'utilities', note: 'Electricity — City Power', amount: 128.75 },
  { id: 't07', date: '2026-11-06', kind: 'expense', category: 'kids', note: 'Sofia — school lunch plan, November', amount: 95 },
  { id: 't08', date: '2026-11-07', kind: 'expense', category: 'dining', note: 'Family dinner — Nonna’s Trattoria', amount: 74.50 },
  { id: 't09', date: '2026-11-08', kind: 'expense', category: 'groceries', note: 'Weekly shop — GreenMart', amount: 204.15 },
  { id: 't10', date: '2026-11-09', kind: 'expense', category: 'health', note: 'Pharmacy — Leo’s inhaler refill', amount: 38.90 },
  { id: 't11', date: '2026-11-10', kind: 'expense', category: 'household', note: 'Cleaning supplies & light bulbs', amount: 46.20 },
  { id: 't12', date: '2026-11-11', kind: 'expense', category: 'transport', note: 'Bus passes — Sofia & Leo', amount: 60 },
  { id: 't13', date: '2026-11-12', kind: 'expense', category: 'entertainment', note: 'Cinema — family movie night', amount: 42 },
  { id: 't14', date: '2026-11-13', kind: 'expense', category: 'groceries', note: 'Weekly shop — GreenMart', amount: 172.80 },
  { id: 't15', date: '2026-11-14', kind: 'expense', category: 'utilities', note: 'Internet & mobile — NorthTel', amount: 89 },
  { id: 't16', date: '2026-11-15', kind: 'income', category: 'income', note: 'Daniel — weekend delivery shifts', amount: 310 },
  { id: 't17', date: '2026-11-16', kind: 'expense', category: 'dining', note: 'Takeaway — Thai Orchid', amount: 36.75 },
  { id: 't18', date: '2026-11-17', kind: 'expense', category: 'kids', note: 'Leo — football boots', amount: 58.40 },
  { id: 't19', date: '2026-11-18', kind: 'expense', category: 'health', note: 'Dentist check-up — Maya', amount: 85 },
  { id: 't20', date: '2026-11-19', kind: 'expense', category: 'household', note: 'New kettle & pan set', amount: 64.95 },
  { id: 't21', date: '2026-11-20', kind: 'expense', category: 'groceries', note: 'Weekly shop — GreenMart', amount: 198.55 },
  { id: 't22', date: '2026-11-21', kind: 'expense', category: 'transport', note: 'Fuel — Shell, Maya’s car', amount: 48.60 },
  { id: 't23', date: '2026-11-22', kind: 'expense', category: 'entertainment', note: 'Streaming — November (2 services)', amount: 27.98 },
  { id: 't24', date: '2026-11-24', kind: 'expense', category: 'groceries', note: 'Thanksgiving prep — turkey & sides', amount: 132.30 },
  { id: 't25', date: '2026-11-25', kind: 'expense', category: 'dining', note: 'Thanksgiving dinner with grandparents', amount: 96.20 },
  { id: 't26', date: '2026-11-26', kind: 'expense', category: 'kids', note: 'Sofia — art class materials', amount: 34.50 },
  // October 2026 — the previous month, kept in full so the month switcher
  // always lands on a real, complete month.
  { id: 'o01', date: '2026-10-01', kind: 'income', category: 'income', note: 'Maya — salary, Northside Clinic', amount: 3850 },
  { id: 'o02', date: '2026-10-01', kind: 'income', category: 'income', note: 'Daniel — salary, Meridian Logistics', amount: 3420 },
  { id: 'o03', date: '2026-10-02', kind: 'expense', category: 'housing', note: 'Monthly rent — Maple Court Apt 4B', amount: 1450 },
  { id: 'o04', date: '2026-10-03', kind: 'expense', category: 'groceries', note: 'Weekly shop — GreenMart', amount: 178.30 },
  { id: 'o05', date: '2026-10-05', kind: 'expense', category: 'transport', note: 'Fuel — Shell, Daniel’s car', amount: 49.80 },
  { id: 'o06', date: '2026-10-06', kind: 'expense', category: 'utilities', note: 'Electricity — City Power', amount: 121.40 },
  { id: 'o07', date: '2026-10-07', kind: 'expense', category: 'kids', note: 'Sofia — autumn term school fees', amount: 210 },
  { id: 'o08', date: '2026-10-09', kind: 'expense', category: 'groceries', note: 'Weekly shop — GreenMart', amount: 195.60 },
  { id: 'o09', date: '2026-10-11', kind: 'expense', category: 'dining', note: 'Family dinner — Nonna’s Trattoria', amount: 68.20 },
  { id: 'o10', date: '2026-10-12', kind: 'expense', category: 'transport', note: 'Car insurance — half-year premium', amount: 320 },
  { id: 'o11', date: '2026-10-14', kind: 'expense', category: 'health', note: 'Dentist check-up — Leo', amount: 42 },
  { id: 'o12', date: '2026-10-15', kind: 'expense', category: 'household', note: 'Vacuum bags & filters', amount: 52.10 },
  { id: 'o13', date: '2026-10-16', kind: 'expense', category: 'groceries', note: 'Weekly shop — GreenMart', amount: 186.45 },
  { id: 'o14', date: '2026-10-18', kind: 'expense', category: 'entertainment', note: 'Cinema — family movie night', amount: 39 },
  { id: 'o15', date: '2026-10-20', kind: 'expense', category: 'utilities', note: 'Internet & mobile — NorthTel', amount: 86 },
  { id: 'o16', date: '2026-10-21', kind: 'expense', category: 'kids', note: 'Sofia — school books', amount: 88 },
  { id: 'o17', date: '2026-10-23', kind: 'expense', category: 'dining', note: 'Takeaway — Thai Orchid', amount: 41.30 },
  { id: 'o18', date: '2026-10-25', kind: 'expense', category: 'groceries', note: 'Weekly shop — GreenMart', amount: 172.90 },
  { id: 'o19', date: '2026-10-27', kind: 'expense', category: 'transport', note: 'Fuel — Shell, Maya’s car', amount: 54.25 },
  { id: 'o20', date: '2026-10-29', kind: 'income', category: 'income', note: 'Sold Leo’s old bike', amount: 40 },
];

const SEED_BUDGETS = {
  groceries: 850,
  housing: 1450,
  utilities: 260,
  transport: 240,
  dining: 220,
  health: 180,
  kids: 260,
  entertainment: 120,
  household: 150,
};

const SEED_GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4250, note: 'Six months of essentials, kept in the high-yield savings account.' },
  { id: 'g2', name: 'Summer holiday — Lake Como', target: 2800, saved: 1140, note: 'Flights and a week by the lake for the four of us, July 2027.' },
  { id: 'g3', name: 'Replace Maya’s car', target: 9000, saved: 2310, note: 'The 2014 hatchback is on its last legs; aiming for a 2021 hybrid.' },
];

const SEED_HISTORY = {
  '2026-06': { income: 7120, spent: 3284 },
  '2026-07': { income: 7265, spent: 3412 },
  '2026-08': { income: 7190, spent: 3658 },
  '2026-09': { income: 7440, spent: 3305 },
  '2026-10': { income: 7310, spent: 3355.30 },
  '2026-11': { income: 7580, spent: 3423 },
};

const KEY = 'homeledger-v1';

function seed() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...SEED_BUDGETS },
    goals: SEED_GOALS.map((g) => ({ ...g })),
    history: JSON.parse(JSON.stringify(SEED_HISTORY)),
  };
}

export function loadStore() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch (_) { /* corrupted storage: fall back to seed */ }
  const fresh = seed();
  saveStore(fresh);
  return fresh;
}

export function saveStore(store) {
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (_) { /* storage full or blocked */ }
}

export function resetStore() {
  const fresh = seed();
  saveStore(fresh);
  return fresh;
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, name: id, color: '#475569' };
}

export function monthOf(dateStr) {
  return dateStr.slice(0, 7);
}
