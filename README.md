# Pulse (Business Insights Dashboard)

Pulse is a lightweight business analytics dashboard that turns sales and expense transactions into clear performance metrics, interactive visualizations, and rule-based insights. Built as a responsive React application, it supports CSV imports, transaction exploration, period comparisons, and report exports, helping small businesses make more informed decisions from their data.

**Live demo:** https://bongumusamadulini.github.io/pulse-business-insights-dashboard/

![Overview](docs/screenshots/overview.jpg)

## Features

- **Overview dashboard**: four KPI cards (revenue, expenses, net profit, orders) with period-over-period comparisons, a revenue-vs-expenses trend chart, a revenue-by-category breakdown, and a recent-transactions feed, all computed live from the active dataset and selected date range.
- **CSV import**: upload your own transaction data with a live preview, per-row validation (readable, row-numbered errors, nothing is ever silently dropped), and column-alias support for common header variants.
- **Rule-based insights**: deterministic observations (revenue trend, top category, expense watch, low activity) with supporting evidence and a suggested next step. No AI/LLM involved; insights never claim more than the data supports.
- **Transactions**: searchable (customer + description), filterable (category, status), and sortable (date, amount) table.
- **Reports**: period summary, category breakdown, CSV export scoped to the selected date range, and a print-friendly layout.
- **Persistence**: imported data and date-range selection are saved to LocalStorage (guarded against quota/disabled-storage errors) and survive a page refresh. A "Reset to demo data" control restores the original demo dataset at any time.
- **Responsive, accessible design**: collapsible mobile navigation, keyboard-accessible controls (visible focus states, no color-only status signaling), and empty/loading/error states throughout.

## Tech stack

- React 19 + Vite + TypeScript
- Tailwind CSS
- Recharts (charts)
- Lucide React (icons)
- Papa Parse (CSV parsing)
- Vitest + Testing Library (unit tests for the calculation layer)
- LocalStorage (client-side persistence, no backend)
- GitHub Actions (CI + deployment) + GitHub Pages (hosting; the original plan targeted Vercel, but deployment was switched to GitHub Pages after losing access to the Vercel account)

## Getting started

```bash
npm install
npm run dev       # start the dev server
npm run test      # run the unit test suite
npm run build     # type-check and build for production
npm run lint      # lint the codebase
```

## Sample CSV

A downloadable sample file is available in the app itself (**Sample CSV** link in the header) and at [`public/sample-transactions.csv`](public/sample-transactions.csv). Required columns:

| Column | Type | Notes |
|---|---|---|
| `date` | ISO date (`yyyy-mm-dd`) | |
| `customer` | string | |
| `category` | string | |
| `description` | string | |
| `amount` | number | always positive |
| `type` | `income` \| `expense` | |
| `status` | `completed` \| `pending` \| `cancelled` | cancelled rows are excluded from all metrics; pending rows are excluded from revenue/expense totals by default |

A small set of common header aliases (e.g. `Date`, `txn_date`, `Amount`, `Client`) is accepted automatically.

## Screenshots

| Overview | Transactions |
|---|---|
| ![Overview](docs/screenshots/overview.jpg) | ![Transactions](docs/screenshots/transactions.jpg) |

| Insights | Reports |
|---|---|
| ![Insights](docs/screenshots/insights.jpg) | ![Reports](docs/screenshots/reports.jpg) |

## Known limitations

- This is a portfolio/assessment prototype, **not accounting or financial advice**. Sample numbers are illustrative demo data, not real business results.
- No backend, authentication, or payments. All data lives in the browser (demo dataset or an imported CSV), persisted via LocalStorage only.
- Insights are rule-based and deterministic, not AI/LLM-generated, and are scoped to what the imported data can actually support.
- "Net profit" is a simplified operating result (revenue minus expenses), not formal accounting profit.
- Interactive narrow-viewport (mobile) testing in this build's initial QA pass was completed via code review of the responsive Tailwind breakpoints rather than a live device check. A later review pass found and fixed a real horizontal-overflow bug (missing `min-w-0` on the app shell's content column) via live headless Chromium testing at 390px, 834px, and 1440px; still worth a quick manual pass on a real phone before relying on it for a client demo.
- The transactions table does not yet support full row detail or click-to-expand (search still covers description); this is an accepted scope cut for this MVP pass.
- Reports does not yet include a chart recap or explicit period-over-period comparison numbers beyond the KPI summary; this is an accepted scope cut for this MVP pass.

## Project background

Built to a two-day MVP blueprint demonstrating product thinking, frontend engineering, data handling, and clear communication of insights. See [`docs/superpowers/specs/`](docs/superpowers/specs/) and [`docs/superpowers/plans/`](docs/superpowers/plans/) for the full design spec and implementation plan this project was built from.
