# Hearthhold — Household Budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/arifsaputra03/best-household-budget-site-20261126-1457-v2/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/arifsaputra03/best-household-budget-site-20261126-1457-v2/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A complete, fully offline household budget site for the make.fun bounty
[“Make the best household budget site”](https://make.fun/bounty/best-household-budget-site-20261126-1457).
Plain static files — no build step, no framework, no network requests — that
work in a desktop browser and on a phone.

## What a household gets

- **Dashboard** — November 2026 at a glance: income $6,970.00, spent
  $3,623.67, left to spend $3,346.33, a 48% savings rate, a 95% budget-health
  ring with a pace note, a category donut with legend, recent activity, and
  the $135.50 of bills still to pay.
- **Transactions** — add, edit and delete entries; text search, type and
  category filters, four sort orders and live totals. Seeded with realistic
  October and November 2026 ledgers (79 entries).
- **Budgets** — ten category envelopes with editable limits and progress
  bars; Dining Out shows its over-budget state ($25.15 over its limit).
- **Savings Goals** — four goals with progress and one-click contributions
  (+$25 / +$50 / custom amount); the Bali vacation goal is already reached.
- **Bills & Calendar** — eight recurring bills with paid/unpaid toggles and
  a November 2026 calendar grid with today (Thu Nov 26) outlined and bill
  markers on their due dates.
- **Reports** — a June–November grouped bar chart of income vs spending, an
  October/November month switcher, a category breakdown, and vs-last-month
  deltas for income, spending and savings.

Everything is stored in the browser's localStorage, and the footer has a
reset button that restores the November 2026 starting figures.

## How it is built

- `app/index.html` + `app/style.css` — the shell and the whole look
  (warm hearth-green on cream, system fonts only).
- `app/js/data.js` — the seed ledgers, bills, goals and monthly history.
  Every dashboard figure is derived from these rows, so the totals always
  agree with the ledger.
- `app/js/store.js` — state, localStorage persistence, and derived totals.
- `app/js/format.js` — money and date formatting.
- `app/js/charts.js` — hand-rolled SVG: donut, health ring, grouped bars,
  progress bars, sparkline.
- `app/js/views.js` — one render function per section.
- `app/js/main.js` — hash router (`#/dashboard`, `#/transactions`, …) and
  the single delegated event listener.
- `main.ts` (Node 22, standard library only) — copies `app/` and
  `screenshots/` to the output directory and writes `dossier.json` with the
  vendored `vendor/makefun-frontend.ts` library.

## Run it

Serve `app/` with any static server and open `index.html`:

```sh
cd app && python3 -m http.server 8080
```

Then open http://localhost:8080 — no network requests are made.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` runs twice in grading and must write identical bytes both times;
it starts from an empty output directory so nothing stale can leak in.
