# HomeLedger — Household Budget Site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/fahroz1/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/fahroz1/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeLedger is a household budget site for the Alvarez family — a working,
offline-first budget you open in a browser and use: track income and
spending, keep a monthly limit per category, fund savings goals, and read a
plain-written monthly report. Everything runs from static files under
`app/` with no network request, and every figure is stored on the device
(localStorage), never uploaded.

## What it does

- **Dashboard** (`#/`) — the month at a glance: money in, money out, what
  is left to save, savings-goal progress, a donut of spending by category,
  a six-month income-vs-spending bar chart, budget health, and the latest
  transactions.
- **Transactions** (`#/transactions`) — every transaction in the month,
  filterable by type, category, and search. Add a new income or expense,
  edit any entry, or delete one. October and November 2026 are kept in
  full detail; earlier months appear in the charts as history totals.
- **Budgets** (`#/budgets`) — a monthly limit per spending category with a
  live progress bar and a status pill (on track / near limit / over). Any
  limit can be changed inline.
- **Savings goals** (`#/goals`) — three named goals (emergency fund, Lake
  Como holiday, replacing the car) with progress bars and a working
  "add money" action.
- **Reports** (`#/reports`) — the monthly report: income vs spending, a
  spending-by-category table, the six-month trend, a month-by-month table,
  and written insights the family acts on.

A month switcher in the header moves between October and November 2026;
the layout is responsive down to a phone (390 px).

## Run it

Serve `app/` with any static server and open `index.html`:

```sh
cd app && python3 -m http.server 8080
# open http://localhost:8080
```

No build step, no dependencies, no network requests. The charts are
hand-drawn canvas; the design, text, and figures are original.

## Hand in

`main.ts` (Node 22, standard library only) copies `app/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored make.fun library (`vendor/makefun-frontend.ts`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

| Path | Job |
| --- | --- |
| `main.ts` | Hand-in program: copies the site, writes the dossier |
| `app/index.html` | Front page: header, nav, month switcher, footer |
| `app/style.css` | The whole design: pine-green paper theme, responsive |
| `app/main.js` | Hash router, month state, store wiring |
| `app/data.js` | Seed figures + localStorage store |
| `app/format.js` | Money, date, and percentage formatting |
| `app/charts.js` | Hand-drawn canvas donut and bar charts |
| `app/shared.js` | Transaction table, add form, escaping |
| `app/views.js` | Dashboard page |
| `app/transactions.js` | Transactions page: filter, add, edit, delete |
| `app/budgets.js` | Budgets page: limits and progress |
| `app/goals.js` | Savings goals page |
| `app/reports.js` | Monthly report page |
| `vendor/makefun-frontend.ts` | make.fun dossier library, kit copy unchanged |
| `screenshots/` | Renders of the site running |

## License

MIT — see [LICENSE](LICENSE).
