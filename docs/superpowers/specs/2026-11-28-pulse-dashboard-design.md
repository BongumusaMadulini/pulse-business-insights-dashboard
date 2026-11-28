# Pulse — Business Insights Dashboard — Design Spec

Date: 2026-11-28
Status: Approved by user (pending final sign-off on this document)
Source material: `Pulse_Project_Blueprint.pdf`, `Pulse_Project_Brief_for_Claude_Code.pdf`

## 1. Summary

Pulse is a lightweight, client-only business analytics dashboard for small businesses.
Transaction data (demo or user-imported CSV) drives real, derived KPIs, charts,
rule-based insights, a searchable transaction table, and exportable reports. No
backend, auth, payments, or AI API calls. Built as a 1–2 day portfolio-quality MVP
that must read as a credible, premium SaaS product — not a template or an AI-slop
dashboard.

## 2. Architecture

- **Stack**: React + Vite, TypeScript, Tailwind CSS, Recharts, Lucide React, Papa
  Parse, LocalStorage, Vitest (unit tests for pure logic), Vercel (deploy).
- **Single source of truth**: one `Transaction[]` array in app state (React context
  or a small store), seeded from `data/demoTransactions.ts` or replaced by a parsed
  CSV. Every screen (Overview, Transactions, Insights, Reports) derives its view
  from this one array plus the selected date range — no screen holds its own copy
  of calculated numbers.
- **Pure calculation layer**, no UI imports, unit-testable in isolation:
  - `lib/metrics.ts` — revenue, expenses, net profit, order count, period-over-period
    comparison (handles zero-baseline and "not enough data" cases).
  - `lib/insights.ts` — rule-based insight generation (revenue trend, expense watch,
    top category, low activity). Deterministic, no ML/LLM, never claims causality
    the data doesn't support.
  - `lib/csv.ts` — parsing (Papa Parse) + column alias mapping + per-row validation
    that surfaces readable errors instead of silently dropping rows.
  - `lib/storage.ts` — LocalStorage persistence of imported dataset + settings, plus
    reset-to-demo.
- **Folder layout**:
  ```
  src/
    data/demoTransactions.ts
    lib/{metrics,insights,csv,storage,format}.ts
    lib/__tests__/*.test.ts
    components/{Sidebar,Header,KPICard,RevenueExpenseChart,CategoryChart,
                TransactionsTable,UploadModal,InsightCard,DateRangePicker}.tsx
    pages/{Overview,Transactions,Insights,Reports}.tsx
    App.tsx, main.tsx
  ```
- Calculations are implemented and tested first; components are wired to them
  afterward — never the reverse.

## 3. Data model

```ts
type Transaction = {
  id: string;
  date: string;       // ISO date
  customer: string;
  category: string;
  description: string;
  amount: number;      // positive
  type: "income" | "expense";
  status: "completed" | "pending" | "cancelled";
};
```

CSV required columns: `date, customer, category, description, amount, type, status`.
A small alias map handles common header variants (e.g. `Date`, `txn_date`); unmapped
required columns produce a clear validation message, never a silent drop. Default
rule: cancelled rows excluded from all metrics; pending excluded from revenue/expense
totals by default, with the rule stated in the UI (not silently assumed).

## 4. Screens

| Screen | Content |
|---|---|
| Overview | Sidebar + header shell, date-range control, 4 KPI cards (revenue, expenses, net profit, orders) with period-comparison deltas, revenue-vs-expense trend chart, category distribution chart, recent transactions list, insight preview |
| Transactions | Search, category/status filters, column sorting, paginated/scrollable table, row detail |
| Insights | Full list of generated insights: type (positive/attention/opportunity), headline, supporting metric, explanation, suggested action |
| Reports | Period summary, KPI + chart recap, CSV export, print-friendly layout |
| Import (modal, not a route) | Upload → preview rows → validation feedback → confirm → dashboard refresh; downloadable sample CSV |

Every screen has explicit loading / empty / error / success states — no fake
spinners, no dead buttons.

## 5. Visual direction — premium SaaS, not AI-slop

This is the section the user emphasized most, so it is treated as a hard
requirement, not a style suggestion.

**Target bar**: look and feel like something out of Linear, Stripe, Vercel, or
Apple's own product marketing — restrained, confident, systemized. Concretely:

- **Design tokens, not ad-hoc values**: a real 3-layer token system (primitive →
  semantic → component) for color, spacing (4/8px scale), radius, elevation, and
  type scale. Every component pulls from tokens; nothing is a one-off magic number.
- **Palette** (dark SaaS base per brief): background `#0B1220`, surface `#111C2D`,
  elevated surface `#172438`, border `#26364A`, text `#F4F7FA` / muted `#91A3B7`,
  accent teal `#55C2C8`, positive `#36B37E`, warning `#E6A84A`, negative `#E06C75`.
  Accent used sparingly (active nav state, key CTAs, positive deltas) — not washed
  across every card.
- **Typography**: one clear type scale, strong hierarchy between KPI numbers,
  section headings, and body/table text. No more than two font weights doing real
  work per screen.
- **No AI-slop tells**: no decorative gradients, no glassmorphism, no glowing card
  borders, no oversized rounded-pill cards, no generic stock-dashboard icon soup,
  no announcement/launch pills, no em/en dashes in copy (per standing preference).
  Every visual element earns its place — if removing it doesn't lose information,
  it doesn't belong.
- **Density and fit**: content must fit the viewport without feeling cramped or
  sparse — correct card sizing relative to information weight, consistent gutters,
  no orphaned whitespace, no horizontal scroll on desktop. Tables and charts adapt
  (not just shrink) on tablet/mobile; sidebar collapses to a mobile nav.
  Tested at common breakpoints (desktop, tablet, 390px mobile) the same way prior
  work on this account has verified responsive CSS (computed-style checks, not
  just eyeballing screenshots).
- **Accessible by construction**: visible focus states, no color-only signaling
  (status badges use icon + color + text), contrast checked against the palette
  above.
- **Research-first execution**: implementation will use the refero-design /
  design-reference methodology (shipped-product pattern references, e.g. Linear,
  Stripe, Vercel, Notion DESIGN.md system breakdowns) to ground specific component
  decisions — nav structure, KPI card anatomy, table density, chart legends —
  rather than improvising generic layouts. Live Mobbin research is unavailable
  this session (not yet authorized); the offline DESIGN.md reference library and
  refero-design's bundled craft knowledge substitute for it.

## 6. Git / GitHub workflow

- `main` — protected (PR required, up to date before merge, no force-push/delete).
  Tracks production; Vercel deploys from here.
- `develop` — protected, PR required, integration branch for all feature work.
- Feature branches off `develop`, one per build block: `feat/shell`,
  `feat/dashboard-metrics`, `feat/insights`, `feat/transactions-import`,
  `feat/reports-polish`, `feat/release`.
- GitHub Actions CI (build + `vitest`) runs on PRs into `develop` and `main`,
  required to pass before merge once the workflow exists (added in the first PR).
- Conventional, descriptive commit messages per the blueprint's examples.
- `.gitignore` excludes `node_modules`, build output, `.env*`; no secrets exist
  in this project (no backend), but the check still applies.
- Repo created under the confirmed GitHub account **BongumusaMadulini**, pushed
  only after explicit re-confirmation of that account at push time.

## 7. Build sequence (maps to blueprint's 6 blocks, each = one PR into `develop`)

1. `feat/shell` — Vite/Tailwind/TS scaffold, design tokens, responsive app shell
   (sidebar, header), CI workflow.
2. `feat/dashboard-metrics` — demo dataset, `lib/metrics.ts` (+ tests), KPI cards,
   trend + category charts, recent transactions.
3. `feat/insights` — `lib/insights.ts` (+ tests), insight cards, dashboard preview.
4. `feat/transactions-import` — transactions table (search/filter/sort), CSV
   upload/validation/preview, LocalStorage persistence, reset-to-demo.
5. `feat/reports-polish` — reports screen, CSV export, print view, full responsive
   QA, empty/error states.
6. `feat/release` — README (overview, features, stack, setup, sample CSV,
   screenshots, live URL, limitations), final `develop` → `main` PR, Vercel deploy,
   verify in a fresh browser session.

## 8. Explicitly out of scope

User accounts/auth/roles, payments, live bank/accounting integrations, LLM-based
analysis, complex forecasting, BI query builder, extensive settings. Matches
blueprint exactly.

## 9. Acceptance checklist (from blueprint + brief, combined)

- Responsive at desktop/tablet/mobile; no horizontal scroll, no cramped layout.
- All KPIs/charts/insights recalculate from current data + selected range.
- CSV import validates, previews, gives readable errors, updates all analytics.
- Transactions search/filter/sort work.
- Insights carry evidence, recalculate on data change, no causal overreach.
- Reports export/print correctly, no stale data.
- Reset-to-demo restores demo data after an import.
- No dead buttons, console errors, fake loading states, or AI-slop visual tells.
- README is complete; public demo verified in a fresh browser session.
