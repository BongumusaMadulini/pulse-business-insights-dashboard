# Pulse Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Pulse, a client-only, premium-SaaS-quality business insights dashboard (React + Vite + TS) that derives all KPIs, charts, insights, and reports from one in-memory transaction dataset (demo or CSV-imported), with a protected-branch GitHub workflow and CI.

**Architecture:** Single `Transaction[]` source of truth held in a React context, read by every screen. A pure, UI-free calculation layer (`lib/metrics.ts`, `lib/insights.ts`, `lib/csv.ts`, `lib/storage.ts`) is implemented and unit-tested first; components are thin consumers of that layer. No backend, auth, or network calls.

**Tech Stack:** React 18 + Vite + TypeScript, Tailwind CSS, Recharts, Lucide React, Papa Parse, React Router, Vitest + Testing Library, LocalStorage, GitHub Actions, Vercel.

**Spec:** `docs/superpowers/specs/2026-11-28-pulse-dashboard-design.md`

## Global Constraints

- No backend, authentication, payments, external APIs, or AI/LLM calls (spec §8).
- Single source of truth: one `Transaction[]` array; every screen derives from it + the selected date range (spec §2).
- Pure calculation layer has no UI imports and is unit-tested before being wired to components (spec §2).
- Currency: South African Rand, formatted consistently everywhere (spec §4/§brief-6).
- Cancelled transactions excluded from all metrics; pending excluded from revenue/expense totals by default, with the rule visible in the UI, not silently assumed (spec §3).
- Visual direction is a hard requirement, not a suggestion: dark palette `bg #0B1220 / surface #111C2D / elevated #172438 / border #26364A / text #F4F7FA / muted #91A3B7 / accent #55C2C8 / positive #36B37E / warning #E6A84A / negative #E06C75`; token-driven spacing/radius/type; no gradients, glassmorphism, glow, oversized pill cards, stock icon soup, announcement pills, or em/en dashes in copy (spec §5).
- Every screen has explicit loading / empty / error / success states; no dead buttons, no fake loading states, no console errors (spec §9).
- Responsive at desktop, tablet, and 390px mobile width; sidebar collapses to mobile nav (spec §5).
- Git workflow: `main` and `develop` both protected (PR required, no force-push/delete); one feature branch per build block, merged via PR into `develop`; CI (build + vitest) required on PRs; final `develop` → `main` PR before deploy (spec §6). Never push without re-confirming the GitHub account first.

---

## File Structure

```
pulse-business-insights-dashboard/
  .github/workflows/ci.yml
  public/sample-transactions.csv
  src/
    data/
      types.ts
      demoTransactions.ts
    lib/
      theme.ts
      format.ts
      metrics.ts
      insights.ts
      csv.ts
      storage.ts
      __tests__/
        format.test.ts
        metrics.test.ts
        insights.test.ts
        csv.test.ts
        storage.test.ts
    state/
      TransactionsContext.tsx
    components/
      layout/Sidebar.tsx
      layout/Header.tsx
      layout/AppShell.tsx
      DateRangePicker.tsx
      KPICard.tsx
      charts/RevenueExpenseChart.tsx
      charts/CategoryChart.tsx
      RecentTransactions.tsx
      InsightCard.tsx
      transactions/TransactionsTable.tsx
      transactions/TransactionFilters.tsx
      import/UploadModal.tsx
      EmptyState.tsx
    pages/
      Overview.tsx
      Transactions.tsx
      Insights.tsx
      Reports.tsx
    App.tsx
    main.tsx
    index.css
  tailwind.config.ts
  vite.config.ts
  README.md
```

---

## PR 1 — `feat/shell`

### Task 1: Project scaffold and tooling

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.js`, `.eslintrc.cjs`, `.gitignore`, `src/main.tsx`, `src/App.tsx`, `src/index.css`

**Interfaces:**
- Produces: a running `npm run dev` Vite+React+TS app, `npm run build`, `npm run test` (Vitest), `npm run lint` (ESLint) all working as commands later tasks rely on.

- [ ] **Step 1: Scaffold Vite React-TS app**

```bash
npm create vite@latest . -- --template react-ts
```

(Run inside the already-initialized `pulse-business-insights-dashboard` repo directory; when prompted about a non-empty directory, confirm since `docs/` and `.git/` already exist.)

- [ ] **Step 2: Install dependencies**

```bash
npm install react-router-dom recharts lucide-react papaparse
npm install -D tailwindcss postcss autoprefixer vitest @testing-library/react @testing-library/jest-dom jsdom @types/papaparse
npx tailwindcss init -p
```

- [ ] **Step 3: Configure Tailwind content paths**

Edit `tailwind.config.ts`:

```ts
import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: { extend: {} },
  plugins: [],
} satisfies Config;
```

- [ ] **Step 4: Add Tailwind directives**

Edit `src/index.css` to start with:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 5: Configure Vitest in vite.config.ts**

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test-setup.ts",
  },
});
```

Create `src/test-setup.ts`:

```ts
import "@testing-library/jest-dom";
```

- [ ] **Step 6: Add npm scripts**

Edit `package.json` scripts block:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext ts,tsx",
    "test": "vitest run"
  }
}
```

- [ ] **Step 7: Verify the app builds and runs**

Run: `npm run build`
Expected: completes with no TypeScript errors.

Run: `npm run test`
Expected: passes (no tests yet, Vitest reports 0 tests, exit code 0).

- [ ] **Step 8: Write .gitignore**

```
node_modules
dist
.env
.env.local
*.local
```

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "Scaffold Vite + React + TypeScript + Tailwind + Vitest"
```

---

### Task 2: GitHub repo, branch protection, and CI

**Files:**
- Create: `.github/workflows/ci.yml`

**Interfaces:**
- Consumes: `npm run build`, `npm run test`, `npm run lint` from Task 1.
- Produces: a GitHub repo `pulse-business-insights-dashboard` under account `BongumusaMadulini` with `main` and `develop` branches, both protected; a CI workflow later PRs will be gated on.

- [ ] **Step 1: Re-confirm the GitHub account before any push**

Run: `gh auth status`
Expected: `Logged in to github.com account BongumusaMadulini`. Do not proceed if this shows a different account — stop and ask.

- [ ] **Step 2: Create the remote repo (private, no auto-init)**

```bash
gh repo create BongumusaMadulini/pulse-business-insights-dashboard --private --source=. --remote=origin
```

- [ ] **Step 3: Write the CI workflow**

```yaml
# .github/workflows/ci.yml
name: CI
on:
  pull_request:
    branches: [main, develop]
  push:
    branches: [main, develop]
jobs:
  build-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run test
      - run: npm run build
```

- [ ] **Step 4: Commit and push main**

```bash
git add -A
git commit -m "Add CI workflow"
git branch -M main
git push -u origin main
```

- [ ] **Step 5: Create develop branch and push**

```bash
git checkout -b develop
git push -u origin develop
```

- [ ] **Step 6: Protect main**

```bash
gh api -X PUT repos/BongumusaMadulini/pulse-business-insights-dashboard/branches/main/protection \
  -H "Accept: application/vnd.github+json" \
  -f required_status_checks.strict=true \
  -f 'required_status_checks.contexts[]=build-and-test' \
  -F enforce_admins=true \
  -F required_pull_request_reviews.required_approving_review_count=0 \
  -F restrictions=null \
  -F allow_force_pushes=false \
  -F allow_deletions=false
```

- [ ] **Step 7: Protect develop**

```bash
gh api -X PUT repos/BongumusaMadulini/pulse-business-insights-dashboard/branches/develop/protection \
  -H "Accept: application/vnd.github+json" \
  -f required_status_checks.strict=true \
  -f 'required_status_checks.contexts[]=build-and-test' \
  -F enforce_admins=false \
  -F required_pull_request_reviews.required_approving_review_count=0 \
  -F restrictions=null \
  -F allow_force_pushes=false \
  -F allow_deletions=false
```

- [ ] **Step 8: Verify protection is active**

Run: `gh api repos/BongumusaMadulini/pulse-business-insights-dashboard/branches/main/protection --jq '.required_status_checks, .allow_force_pushes'`
Expected: shows `build-and-test` as a required context and `allow_force_pushes.enabled: false`.

---

### Task 3: Design tokens

**Files:**
- Create: `src/lib/theme.ts`
- Modify: `tailwind.config.ts`

**Interfaces:**
- Produces: `palette` (JS object, consumed directly by Recharts components later) and matching Tailwind color tokens `bg-app`, `bg-surface`, `bg-elevated`, `border-subtle`, `text-primary`, `text-muted`, `text-accent`, `text-positive`, `text-warning`, `text-negative` (and `bg-*` variants of the semantic colors).

- [ ] **Step 1: Define the palette once, in TypeScript**

```ts
// src/lib/theme.ts
export const palette = {
  bg: "#0B1220",
  surface: "#111C2D",
  elevated: "#172438",
  border: "#26364A",
  text: "#F4F7FA",
  textMuted: "#91A3B7",
  accent: "#55C2C8",
  positive: "#36B37E",
  warning: "#E6A84A",
  negative: "#E06C75",
} as const;

export type PaletteKey = keyof typeof palette;
```

- [ ] **Step 2: Wire the same values into Tailwind so classes and chart colors never drift**

```ts
// tailwind.config.ts
import type { Config } from "tailwindcss";
import { palette } from "./src/lib/theme";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        app: palette.bg,
        surface: palette.surface,
        elevated: palette.elevated,
        subtle: palette.border,
        primary: palette.text,
        muted: palette.textMuted,
        accent: palette.accent,
        positive: palette.positive,
        warning: palette.warning,
        negative: palette.negative,
      },
      borderRadius: {
        card: "12px",
      },
    },
  },
  plugins: [],
} satisfies Config;
```

- [ ] **Step 3: Set the app background and base text color globally**

Add to `src/index.css` after the Tailwind directives:

```css
body {
  background-color: #0B1220;
  color: #F4F7FA;
}
```

- [ ] **Step 4: Verify the build still passes**

Run: `npm run build`
Expected: no errors (confirms `tailwind.config.ts` can import from `src/lib/theme.ts` at build time).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add design tokens and wire palette into Tailwind"
```

---

### Task 4: Responsive app shell (Sidebar, Header, routing)

**Files:**
- Create: `src/components/layout/Sidebar.tsx`, `src/components/layout/Header.tsx`, `src/components/layout/AppShell.tsx`, `src/pages/Overview.tsx`, `src/pages/Transactions.tsx`, `src/pages/Insights.tsx`, `src/pages/Reports.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Produces: route paths `/`, `/transactions`, `/insights`, `/reports`; `AppShell` renders `<Outlet />` for page content; `Sidebar` nav items use `NavLink` active-state styling with the `accent` color (not color alone — active item also gets a left border + bold weight, per the no-color-only-signaling rule).

- [ ] **Step 1: Build the Sidebar with keyboard-accessible nav links**

```tsx
// src/components/layout/Sidebar.tsx
import { NavLink } from "react-router-dom";
import { LayoutDashboard, Receipt, Lightbulb, FileText } from "lucide-react";

const items = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/transactions", label: "Transactions", icon: Receipt, end: false },
  { to: "/insights", label: "Insights", icon: Lightbulb, end: false },
  { to: "/reports", label: "Reports", icon: FileText, end: false },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Primary" className="flex flex-col gap-1 p-4">
      <span className="px-2 pb-4 text-lg font-semibold tracking-tight text-primary">
        Pulse
      </span>
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            [
              "flex items-center gap-3 rounded-lg border-l-2 px-3 py-2 text-sm transition-colors",
              isActive
                ? "border-accent bg-elevated font-semibold text-primary"
                : "border-transparent text-muted hover:bg-elevated hover:text-primary",
            ].join(" ")
          }
        >
          <Icon size={18} aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
```

- [ ] **Step 2: Build the Header with a mobile menu toggle**

```tsx
// src/components/layout/Header.tsx
import { Menu } from "lucide-react";

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  return (
    <header className="flex items-center justify-between border-b border-subtle bg-surface px-4 py-3 md:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="rounded-md p-2 text-muted hover:bg-elevated hover:text-primary md:hidden"
      >
        <Menu size={20} />
      </button>
      <span className="text-sm text-muted">Demo data</span>
    </header>
  );
}
```

- [ ] **Step 3: Build the AppShell combining both, with a mobile drawer for Sidebar**

```tsx
// src/components/layout/AppShell.tsx
import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

export function AppShell() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-app text-primary">
      <aside className="hidden w-60 shrink-0 border-r border-subtle bg-surface md:block">
        <Sidebar />
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="w-64 bg-surface" role="dialog" aria-modal="true">
            <Sidebar onNavigate={() => setMobileNavOpen(false)} />
          </div>
          <button
            type="button"
            aria-label="Close navigation"
            className="flex-1 bg-black/60"
            onClick={() => setMobileNavOpen(false)}
          />
        </div>
      )}

      <div className="flex min-h-screen flex-1 flex-col">
        <Header onMenuClick={() => setMobileNavOpen(true)} />
        <main className="flex-1 overflow-x-hidden p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Add placeholder pages**

```tsx
// src/pages/Overview.tsx (and Transactions.tsx, Insights.tsx, Reports.tsx — same shape, different heading)
export function Overview() {
  return <h1 className="text-2xl font-semibold">Overview</h1>;
}
```

- [ ] **Step 5: Wire routing in App.tsx**

```tsx
// src/App.tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { Overview } from "./pages/Overview";
import { Transactions } from "./pages/Transactions";
import { Insights } from "./pages/Insights";
import { Reports } from "./pages/Reports";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Overview />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="insights" element={<Insights />} />
          <Route path="reports" element={<Reports />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

- [ ] **Step 6: Manually verify in the browser**

Run: `npm run dev`
Expected: four nav items switch pages, active item is visually distinct (border + bold, not color alone), resizing to ~390px width hides the sidebar and shows the hamburger menu which opens a drawer.

- [ ] **Step 7: Commit, push, and open PR #1 into develop**

```bash
git checkout -b feat/shell
git add -A
git commit -m "Build responsive app shell with sidebar navigation and routing"
git push -u origin feat/shell
gh pr create --base develop --head feat/shell --title "Responsive app shell" --body "Design tokens, sidebar/header shell, routing for Overview/Transactions/Insights/Reports."
```

Wait for CI to pass, then:

```bash
gh pr merge feat/shell --squash --delete-branch
```

---

## PR 2 — `feat/dashboard-metrics`

### Task 5: Core types, demo dataset, and transactions context

**Files:**
- Create: `src/data/types.ts`, `src/data/demoTransactions.ts`, `src/state/TransactionsContext.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Produces:
  ```ts
  export type TransactionType = "income" | "expense";
  export type TransactionStatus = "completed" | "pending" | "cancelled";
  export interface Transaction {
    id: string; date: string; customer: string; category: string;
    description: string; amount: number; type: TransactionType; status: TransactionStatus;
  }
  export interface DateRange { start: string; end: string; }
  ```
  and `useTransactions()` returning `{ transactions, setTransactions, isDemoData, setIsDemoData, dateRange, setDateRange }`.

- [ ] **Step 1: Define shared types**

```ts
// src/data/types.ts
export type TransactionType = "income" | "expense";
export type TransactionStatus = "completed" | "pending" | "cancelled";

export interface Transaction {
  id: string;
  date: string; // ISO yyyy-mm-dd
  customer: string;
  category: string;
  description: string;
  amount: number; // always positive
  type: TransactionType;
  status: TransactionStatus;
}

export interface DateRange {
  start: string; // ISO date, inclusive
  end: string; // ISO date, inclusive
}
```

- [ ] **Step 2: Write a realistic multi-month ZAR demo dataset**

```ts
// src/data/demoTransactions.ts
import type { Transaction } from "./types";

let seq = 0;
const id = () => `demo-${(seq++).toString().padStart(4, "0")}`;

function t(
  date: string, customer: string, category: string, description: string,
  amount: number, type: Transaction["type"], status: Transaction["status"] = "completed",
): Transaction {
  return { id: id(), date, customer, category, description, amount, type, status };
}

export const demoTransactions: Transaction[] = [
  t("2026-09-03", "Thuli Nkosi", "Consulting", "Strategy workshop", 8500, "income"),
  t("2026-09-05", "Signal Supplies", "Software", "Design tool subscription", 1200, "expense"),
  t("2026-09-08", "Mandla Dube", "Retail", "Bulk stationery order", 3400, "income"),
  t("2026-09-12", "Metro Logistics", "Shipping", "Courier batch", 980, "expense"),
  t("2026-09-18", "Lebo Mahlangu", "Consulting", "Monthly retainer", 12000, "income"),
  t("2026-09-21", "Thuli Nkosi", "Consulting", "Follow-up session", 2600, "income", "pending"),
  t("2026-09-27", "Office Rentals Ltd", "Rent", "Studio rent", 9500, "expense"),
  t("2026-10-02", "Naledi Botha", "Retail", "Custom order", 5200, "income"),
  t("2026-10-06", "Signal Supplies", "Software", "Design tool subscription", 1200, "expense"),
  t("2026-10-09", "Mandla Dube", "Retail", "Reorder, cancelled", 3400, "income", "cancelled"),
  t("2026-10-14", "Lebo Mahlangu", "Consulting", "Monthly retainer", 12000, "income"),
  t("2026-10-17", "City Power Co", "Utilities", "Electricity", 2100, "expense"),
  t("2026-10-22", "Zanele Khumalo", "Retail", "Wholesale order", 7600, "income"),
  t("2026-10-25", "Metro Logistics", "Shipping", "Courier batch", 1040, "expense"),
  t("2026-10-29", "Office Rentals Ltd", "Rent", "Studio rent", 9500, "expense"),
  t("2026-11-03", "Thuli Nkosi", "Consulting", "Quarterly review", 9200, "income"),
  t("2026-11-07", "Naledi Botha", "Retail", "Custom order", 4800, "income"),
  t("2026-11-11", "Signal Supplies", "Software", "Design tool subscription", 1350, "expense"),
  t("2026-11-15", "Zanele Khumalo", "Retail", "Wholesale order", 6100, "income"),
  t("2026-11-18", "Marketing Collective", "Marketing", "Ad campaign", 4600, "expense"),
  t("2026-11-21", "Lebo Mahlangu", "Consulting", "Monthly retainer", 12000, "income"),
  t("2026-11-24", "City Power Co", "Utilities", "Electricity", 2300, "expense"),
  t("2026-11-26", "Mandla Dube", "Retail", "Bulk stationery order", 3900, "income", "pending"),
];
```

- [ ] **Step 3: Build the shared context**

```tsx
// src/state/TransactionsContext.tsx
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { Transaction, DateRange } from "../data/types";
import { demoTransactions } from "../data/demoTransactions";

function defaultRange(): DateRange {
  return { start: "2026-11-01", end: "2026-11-30" };
}

interface TransactionsContextValue {
  transactions: Transaction[];
  setTransactions: (t: Transaction[]) => void;
  isDemoData: boolean;
  setIsDemoData: (v: boolean) => void;
  dateRange: DateRange;
  setDateRange: (r: DateRange) => void;
}

const TransactionsContext = createContext<TransactionsContextValue | null>(null);

export function TransactionsProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(demoTransactions);
  const [isDemoData, setIsDemoData] = useState(true);
  const [dateRange, setDateRange] = useState<DateRange>(defaultRange());

  const value = useMemo(
    () => ({ transactions, setTransactions, isDemoData, setIsDemoData, dateRange, setDateRange }),
    [transactions, isDemoData, dateRange],
  );

  return <TransactionsContext.Provider value={value}>{children}</TransactionsContext.Provider>;
}

export function useTransactions() {
  const ctx = useContext(TransactionsContext);
  if (!ctx) throw new Error("useTransactions must be used within TransactionsProvider");
  return ctx;
}
```

(Task 16 will replace the bare `useState` initializer with LocalStorage-backed load/save — this task only establishes the shape every later task relies on.)

- [ ] **Step 4: Wrap the router in the provider**

Edit `src/App.tsx`: wrap `<Routes>` with `<TransactionsProvider>`.

- [ ] **Step 5: Verify build**

Run: `npm run build`
Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git checkout develop && git pull && git checkout -b feat/dashboard-metrics
git add -A
git commit -m "Add transaction types, demo dataset, and shared transactions context"
```

---

### Task 6: Formatting utilities

**Files:**
- Create: `src/lib/format.ts`, `src/lib/__tests__/format.test.ts`

**Interfaces:**
- Produces: `formatCurrencyZAR(amount: number): string`, `formatDateDisplay(iso: string): string`, `formatPercent(value: number): string`.

- [ ] **Step 1: Write the failing tests**

```ts
// src/lib/__tests__/format.test.ts
import { describe, it, expect } from "vitest";
import { formatCurrencyZAR, formatDateDisplay, formatPercent } from "../format";

describe("formatCurrencyZAR", () => {
  it("formats positive amounts with R prefix and thousands separators", () => {
    expect(formatCurrencyZAR(12000)).toBe("R12,000.00");
  });
  it("formats zero", () => {
    expect(formatCurrencyZAR(0)).toBe("R0.00");
  });
});

describe("formatDateDisplay", () => {
  it("formats an ISO date as a readable day/month/year", () => {
    expect(formatDateDisplay("2026-11-07")).toBe("07 Nov 2026");
  });
});

describe("formatPercent", () => {
  it("formats a ratio as a signed percentage", () => {
    expect(formatPercent(0.125)).toBe("+12.5%");
    expect(formatPercent(-0.04)).toBe("-4.0%");
  });
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npm run test -- format`
Expected: FAIL, `format.ts` does not exist.

- [ ] **Step 3: Implement**

```ts
// src/lib/format.ts
export function formatCurrencyZAR(amount: number): string {
  const formatted = Math.abs(amount).toLocaleString("en-ZA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${amount < 0 ? "-" : ""}R${formatted}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDateDisplay(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day.toString().padStart(2, "0")} ${MONTHS[month - 1]} ${year}`;
}

export function formatPercent(ratio: number): string {
  const pct = ratio * 100;
  const sign = pct >= 0 ? "+" : "-";
  return `${sign}${Math.abs(pct).toFixed(1)}%`;
}
```

- [ ] **Step 4: Run to verify pass**

Run: `npm run test -- format`
Expected: PASS (4 tests).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add currency, date, and percent formatting utilities"
```

---

### Task 7: Metrics engine

**Files:**
- Create: `src/lib/metrics.ts`, `src/lib/__tests__/metrics.test.ts`

**Interfaces:**
- Consumes: `Transaction`, `DateRange` from `src/data/types.ts`.
- Produces:
  ```ts
  export interface PeriodComparison {
    current: number;
    previous: number | null;
    changeAbs: number | null;
    changePct: number | null; // null when previous is null or 0
  }
  export interface DashboardMetrics {
    revenue: PeriodComparison;
    expenses: PeriodComparison;
    netProfit: PeriodComparison;
    orders: PeriodComparison;
  }
  export interface CategoryTotal { category: string; total: number; pct: number; }

  export function filterByRange(transactions: Transaction[], range: DateRange): Transaction[]
  export function previousRange(range: DateRange): DateRange
  export function computeDashboardMetrics(transactions: Transaction[], range: DateRange): DashboardMetrics
  export function categoryBreakdown(transactions: Transaction[], range: DateRange, type: "income" | "expense"): CategoryTotal[]
  export function dailyTotals(transactions: Transaction[], range: DateRange): { date: string; revenue: number; expenses: number }[]
  ```

- [ ] **Step 1: Write the failing tests**

```ts
// src/lib/__tests__/metrics.test.ts
import { describe, it, expect } from "vitest";
import {
  filterByRange, previousRange, computeDashboardMetrics, categoryBreakdown,
} from "../metrics";
import type { Transaction, DateRange } from "../../data/types";

function tx(overrides: Partial<Transaction>): Transaction {
  return {
    id: "x", date: "2026-11-01", customer: "C", category: "General",
    description: "d", amount: 100, type: "income", status: "completed",
    ...overrides,
  };
}

const range: DateRange = { start: "2026-11-01", end: "2026-11-30" };

describe("filterByRange", () => {
  it("includes only dates within the inclusive range", () => {
    const txs = [tx({ date: "2026-10-31" }), tx({ date: "2026-11-01" }), tx({ date: "2026-11-30" }), tx({ date: "2026-12-01" })];
    expect(filterByRange(txs, range)).toHaveLength(2);
  });
});

describe("previousRange", () => {
  it("returns an immediately preceding range of equal duration", () => {
    const prev = previousRange({ start: "2026-11-01", end: "2026-11-30" });
    expect(prev).toEqual({ start: "2026-10-02", end: "2026-10-31" });
  });
});

describe("computeDashboardMetrics", () => {
  it("sums income as revenue and expense as expenses, excluding cancelled rows", () => {
    const txs = [
      tx({ date: "2026-11-05", amount: 1000, type: "income", status: "completed" }),
      tx({ date: "2026-11-06", amount: 9999, type: "income", status: "cancelled" }),
      tx({ date: "2026-11-07", amount: 400, type: "expense", status: "completed" }),
    ];
    const m = computeDashboardMetrics(txs, range);
    expect(m.revenue.current).toBe(1000);
    expect(m.expenses.current).toBe(400);
    expect(m.netProfit.current).toBe(600);
  });

  it("excludes pending transactions from revenue by default", () => {
    const txs = [tx({ date: "2026-11-05", amount: 500, type: "income", status: "pending" })];
    const m = computeDashboardMetrics(txs, range);
    expect(m.revenue.current).toBe(0);
  });

  it("returns null previous/changePct when there is no prior-period data", () => {
    const txs = [tx({ date: "2026-11-05", amount: 500, type: "income" })];
    const m = computeDashboardMetrics(txs, range);
    expect(m.revenue.previous).toBeNull();
    expect(m.revenue.changePct).toBeNull();
  });

  it("counts qualifying income transactions as orders", () => {
    const txs = [
      tx({ date: "2026-11-05", type: "income", status: "completed" }),
      tx({ date: "2026-11-06", type: "income", status: "completed" }),
      tx({ date: "2026-11-07", type: "expense", status: "completed" }),
    ];
    expect(computeDashboardMetrics(txs, range).orders.current).toBe(2);
  });
});

describe("categoryBreakdown", () => {
  it("aggregates income by category with percentage share", () => {
    const txs = [
      tx({ date: "2026-11-05", category: "Consulting", amount: 750, type: "income" }),
      tx({ date: "2026-11-06", category: "Retail", amount: 250, type: "income" }),
    ];
    const breakdown = categoryBreakdown(txs, range, "income");
    expect(breakdown).toEqual([
      { category: "Consulting", total: 750, pct: 75 },
      { category: "Retail", total: 250, pct: 25 },
    ]);
  });
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npm run test -- metrics`
Expected: FAIL, `metrics.ts` does not exist.

- [ ] **Step 3: Implement**

```ts
// src/lib/metrics.ts
import type { Transaction, DateRange } from "../data/types";

export interface PeriodComparison {
  current: number;
  previous: number | null;
  changeAbs: number | null;
  changePct: number | null;
}

export interface DashboardMetrics {
  revenue: PeriodComparison;
  expenses: PeriodComparison;
  netProfit: PeriodComparison;
  orders: PeriodComparison;
}

export interface CategoryTotal {
  category: string;
  total: number;
  pct: number;
}

export function filterByRange(transactions: Transaction[], range: DateRange): Transaction[] {
  return transactions.filter((t) => t.date >= range.start && t.date <= range.end);
}

export function previousRange(range: DateRange): DateRange {
  const start = new Date(range.start + "T00:00:00Z");
  const end = new Date(range.end + "T00:00:00Z");
  const durationMs = end.getTime() - start.getTime();
  const prevEnd = new Date(start.getTime() - 86400000);
  const prevStart = new Date(prevEnd.getTime() - durationMs);
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  return { start: iso(prevStart), end: iso(prevEnd) };
}

function qualifying(transactions: Transaction[], type: Transaction["type"]): Transaction[] {
  return transactions.filter((t) => t.type === type && t.status !== "cancelled" && t.status !== "pending");
}

function sumAmount(transactions: Transaction[]): number {
  return transactions.reduce((sum, t) => sum + t.amount, 0);
}

function comparison(currentTxs: Transaction[], previousTxs: Transaction[] | null, valueFn: (txs: Transaction[]) => number): PeriodComparison {
  const current = valueFn(currentTxs);
  if (previousTxs === null || previousTxs.length === 0) {
    return { current, previous: null, changeAbs: null, changePct: null };
  }
  const previous = valueFn(previousTxs);
  const changeAbs = current - previous;
  const changePct = previous === 0 ? null : changeAbs / previous;
  return { current, previous, changeAbs, changePct };
}

export function computeDashboardMetrics(transactions: Transaction[], range: DateRange): DashboardMetrics {
  const current = filterByRange(transactions, range);
  const prevRangeValue = previousRange(range);
  const previous = filterByRange(transactions, prevRangeValue);
  const hasPrevious = previous.length > 0;

  const revenueFn = (txs: Transaction[]) => sumAmount(qualifying(txs, "income"));
  const expensesFn = (txs: Transaction[]) => sumAmount(qualifying(txs, "expense"));
  const ordersFn = (txs: Transaction[]) => qualifying(txs, "income").length;
  const profitFn = (txs: Transaction[]) => revenueFn(txs) - expensesFn(txs);

  return {
    revenue: comparison(current, hasPrevious ? previous : null, revenueFn),
    expenses: comparison(current, hasPrevious ? previous : null, expensesFn),
    netProfit: comparison(current, hasPrevious ? previous : null, profitFn),
    orders: comparison(current, hasPrevious ? previous : null, ordersFn),
  };
}

export function categoryBreakdown(
  transactions: Transaction[],
  range: DateRange,
  type: "income" | "expense",
): CategoryTotal[] {
  const txs = qualifying(filterByRange(transactions, range), type);
  const totals = new Map<string, number>();
  for (const t of txs) {
    totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount);
  }
  const grandTotal = sumAmount(txs);
  return [...totals.entries()]
    .map(([category, total]) => ({
      category,
      total,
      pct: grandTotal === 0 ? 0 : Math.round((total / grandTotal) * 1000) / 10,
    }))
    .sort((a, b) => b.total - a.total);
}

export function dailyTotals(
  transactions: Transaction[],
  range: DateRange,
): { date: string; revenue: number; expenses: number }[] {
  const txs = filterByRange(transactions, range);
  const byDate = new Map<string, { revenue: number; expenses: number }>();
  for (const t of txs) {
    if (t.status === "cancelled" || t.status === "pending") continue;
    const entry = byDate.get(t.date) ?? { revenue: 0, expenses: 0 };
    if (t.type === "income") entry.revenue += t.amount;
    else entry.expenses += t.amount;
    byDate.set(t.date, entry);
  }
  return [...byDate.entries()]
    .map(([date, v]) => ({ date, ...v }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
```

- [ ] **Step 4: Run to verify pass**

Run: `npm run test -- metrics`
Expected: PASS (all cases above).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Implement dashboard metrics engine with period comparison"
```

---

### Task 8: KPI cards + DateRangePicker on Overview

**Files:**
- Create: `src/components/KPICard.tsx`, `src/components/DateRangePicker.tsx`
- Modify: `src/pages/Overview.tsx`

**Interfaces:**
- Consumes: `useTransactions()` (Task 5), `computeDashboardMetrics` (Task 7), `formatCurrencyZAR`/`formatPercent` (Task 6).
- Produces: `<KPICard label value comparison format />` reusable by any future KPI; `<DateRangePicker value onChange />` reusable by Reports (Task 17).

- [ ] **Step 1: Build KPICard**

```tsx
// src/components/KPICard.tsx
import type { PeriodComparison } from "../lib/metrics";
import { formatPercent } from "../lib/format";

interface KPICardProps {
  label: string;
  comparison: PeriodComparison;
  format: (n: number) => string;
}

export function KPICard({ label, comparison, format }: KPICardProps) {
  const positive = (comparison.changePct ?? 0) >= 0;
  return (
    <div className="rounded-card border border-subtle bg-surface p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-primary">{format(comparison.current)}</p>
      <p className="mt-1 text-sm">
        {comparison.changePct === null ? (
          <span className="text-muted">Not enough data</span>
        ) : (
          <span className={positive ? "text-positive" : "text-negative"}>
            {formatPercent(comparison.changePct)} vs previous period
          </span>
        )}
      </p>
    </div>
  );
}
```

- [ ] **Step 2: Build DateRangePicker (two native date inputs plus quick presets)**

```tsx
// src/components/DateRangePicker.tsx
import type { DateRange } from "../data/types";

const PRESETS: { label: string; days: number }[] = [
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
];

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export function DateRangePicker({ value, onChange }: { value: DateRange; onChange: (r: DateRange) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {PRESETS.map((p) => (
        <button
          key={p.label}
          type="button"
          onClick={() => onChange({ start: isoDaysAgo(p.days), end: new Date().toISOString().slice(0, 10) })}
          className="rounded-md border border-subtle px-3 py-1.5 text-sm text-muted hover:border-accent hover:text-primary"
        >
          {p.label}
        </button>
      ))}
      <label className="flex items-center gap-2 text-sm text-muted">
        From
        <input
          type="date"
          value={value.start}
          onChange={(e) => onChange({ ...value, start: e.target.value })}
          className="rounded-md border border-subtle bg-elevated px-2 py-1 text-primary"
        />
      </label>
      <label className="flex items-center gap-2 text-sm text-muted">
        To
        <input
          type="date"
          value={value.end}
          onChange={(e) => onChange({ ...value, end: e.target.value })}
          className="rounded-md border border-subtle bg-elevated px-2 py-1 text-primary"
        />
      </label>
    </div>
  );
}
```

- [ ] **Step 3: Wire Overview to real metrics**

```tsx
// src/pages/Overview.tsx
import { useTransactions } from "../state/TransactionsContext";
import { computeDashboardMetrics } from "../lib/metrics";
import { formatCurrencyZAR } from "../lib/format";
import { KPICard } from "../components/KPICard";
import { DateRangePicker } from "../components/DateRangePicker";

export function Overview() {
  const { transactions, dateRange, setDateRange } = useTransactions();
  const metrics = computeDashboardMetrics(transactions, dateRange);
  const count = (n: number) => n.toString();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-primary">Overview</h1>
        <DateRangePicker value={dateRange} onChange={setDateRange} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPICard label="Revenue" comparison={metrics.revenue} format={formatCurrencyZAR} />
        <KPICard label="Expenses" comparison={metrics.expenses} format={formatCurrencyZAR} />
        <KPICard label="Net profit" comparison={metrics.netProfit} format={formatCurrencyZAR} />
        <KPICard label="Orders" comparison={metrics.orders} format={count} />
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Verify in browser**

Run: `npm run dev`
Expected: four KPI cards show real numbers for November 2026 demo data; changing the date range via presets or date inputs changes all four values.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add KPI cards and date range control wired to real metrics"
```

---

### Task 9: Trend and category charts

**Files:**
- Create: `src/components/charts/RevenueExpenseChart.tsx`, `src/components/charts/CategoryChart.tsx`
- Modify: `src/pages/Overview.tsx`

**Interfaces:**
- Consumes: `dailyTotals`, `categoryBreakdown` from `src/lib/metrics.ts`; `palette` from `src/lib/theme.ts`.
- Produces: `<RevenueExpenseChart data={dailyTotals(...)} />`, `<CategoryChart data={categoryBreakdown(...)} />`.

- [ ] **Step 1: Build the trend chart**

```tsx
// src/components/charts/RevenueExpenseChart.tsx
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { palette } from "../../lib/theme";
import { formatDateDisplay, formatCurrencyZAR } from "../../lib/format";

export function RevenueExpenseChart({ data }: { data: { date: string; revenue: number; expenses: number }[] }) {
  if (data.length === 0) {
    return <p className="p-6 text-sm text-muted">No transactions in this period.</p>;
  }
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke={palette.border} strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={formatDateDisplay}
          stroke={palette.textMuted}
          fontSize={12}
          tickLine={false}
        />
        <YAxis stroke={palette.textMuted} fontSize={12} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{ background: palette.elevated, border: `1px solid ${palette.border}`, borderRadius: 8 }}
          labelFormatter={(d) => formatDateDisplay(d as string)}
          formatter={(v: number) => formatCurrencyZAR(v)}
        />
        <Area type="monotone" dataKey="revenue" stroke={palette.positive} fill={palette.positive} fillOpacity={0.15} name="Revenue" />
        <Area type="monotone" dataKey="expenses" stroke={palette.negative} fill={palette.negative} fillOpacity={0.12} name="Expenses" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
```

- [ ] **Step 2: Build the category chart**

```tsx
// src/components/charts/CategoryChart.tsx
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { palette } from "../../lib/theme";
import { formatCurrencyZAR } from "../../lib/format";
import type { CategoryTotal } from "../../lib/metrics";

const BAR_COLORS = [palette.accent, palette.positive, palette.warning, palette.textMuted, palette.negative];

export function CategoryChart({ data }: { data: CategoryTotal[] }) {
  if (data.length === 0) {
    return <p className="p-6 text-sm text-muted">No category data in this period.</p>;
  }
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} layout="vertical" margin={{ left: 16 }}>
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="category" stroke={palette.textMuted} fontSize={12} width={100} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{ background: palette.elevated, border: `1px solid ${palette.border}`, borderRadius: 8 }}
          formatter={(v: number) => formatCurrencyZAR(v)}
        />
        <Bar dataKey="total" radius={[0, 6, 6, 0]}>
          {data.map((entry, i) => (
            <Cell key={entry.category} fill={BAR_COLORS[i % BAR_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
```

- [ ] **Step 3: Place both charts on Overview, in bordered surface cards matching KPICard styling**

Edit `src/pages/Overview.tsx`, add below the KPI grid:

```tsx
import { dailyTotals, categoryBreakdown } from "../lib/metrics";
import { RevenueExpenseChart } from "../components/charts/RevenueExpenseChart";
import { CategoryChart } from "../components/charts/CategoryChart";

// inside Overview(), after computing metrics:
const trend = dailyTotals(transactions, dateRange);
const categories = categoryBreakdown(transactions, dateRange, "income");

// JSX, below the KPI grid:
<div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
  <div className="rounded-card border border-subtle bg-surface p-5">
    <h2 className="mb-2 text-sm font-medium text-muted">Revenue vs expenses</h2>
    <RevenueExpenseChart data={trend} />
  </div>
  <div className="rounded-card border border-subtle bg-surface p-5">
    <h2 className="mb-2 text-sm font-medium text-muted">Revenue by category</h2>
    <CategoryChart data={categories} />
  </div>
</div>
```

- [ ] **Step 4: Verify in browser**

Run: `npm run dev`
Expected: both charts render with demo data, tooltips show formatted Rand values, empty-period selection shows the "No transactions" message instead of a broken chart.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add revenue/expense trend and category charts to Overview"
```

---

### Task 10: Recent transactions on Overview

**Files:**
- Create: `src/components/RecentTransactions.tsx`
- Modify: `src/pages/Overview.tsx`

**Interfaces:**
- Consumes: `Transaction[]`, `formatCurrencyZAR`, `formatDateDisplay`.
- Produces: `<RecentTransactions transactions={...} />`.

- [ ] **Step 1: Build the component (status shown via icon + color + text, not color alone)**

```tsx
// src/components/RecentTransactions.tsx
import type { Transaction } from "../data/types";
import { formatCurrencyZAR, formatDateDisplay } from "../lib/format";
import { CheckCircle2, Clock, XCircle } from "lucide-react";

const STATUS_META = {
  completed: { icon: CheckCircle2, color: "text-positive", label: "Completed" },
  pending: { icon: Clock, color: "text-warning", label: "Pending" },
  cancelled: { icon: XCircle, color: "text-negative", label: "Cancelled" },
} as const;

export function RecentTransactions({ transactions }: { transactions: Transaction[] }) {
  const recent = [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);

  if (recent.length === 0) {
    return <p className="p-6 text-sm text-muted">No transactions yet.</p>;
  }

  return (
    <ul className="divide-y divide-subtle">
      {recent.map((t) => {
        const meta = STATUS_META[t.status];
        const Icon = meta.icon;
        return (
          <li key={t.id} className="flex items-center justify-between gap-4 py-3">
            <div>
              <p className="text-sm font-medium text-primary">{t.customer}</p>
              <p className="text-xs text-muted">
                {t.category} &middot; {formatDateDisplay(t.date)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`flex items-center gap-1 text-xs ${meta.color}`}>
                <Icon size={14} />
                {meta.label}
              </span>
              <span className={`text-sm font-medium ${t.type === "income" ? "text-positive" : "text-negative"}`}>
                {t.type === "income" ? "+" : "-"}{formatCurrencyZAR(t.amount)}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
```

- [ ] **Step 2: Place it on Overview**

Add below the charts grid:

```tsx
<div className="rounded-card border border-subtle bg-surface p-5">
  <h2 className="mb-2 text-sm font-medium text-muted">Recent transactions</h2>
  <RecentTransactions transactions={transactions} />
</div>
```

- [ ] **Step 3: Verify in browser**

Run: `npm run dev`
Expected: six most recent transactions listed, newest first, status shown with icon + color + label.

- [ ] **Step 4: Commit, push, and open PR #2 into develop**

```bash
git add -A
git commit -m "Add recent transactions list to Overview"
git push -u origin feat/dashboard-metrics
gh pr create --base develop --head feat/dashboard-metrics --title "Dashboard metrics, charts, and recent transactions" --body "Demo dataset, metrics engine with tests, KPI cards, trend/category charts, recent transactions."
```

Wait for CI, then:

```bash
gh pr merge feat/dashboard-metrics --squash --delete-branch
```

---

## PR 3 — `feat/insights`

### Task 11: Rule-based insights engine

**Files:**
- Create: `src/lib/insights.ts`, `src/lib/__tests__/insights.test.ts`

**Interfaces:**
- Consumes: `Transaction`, `DateRange`, `computeDashboardMetrics`, `categoryBreakdown`, `previousRange`, `filterByRange` from `src/lib/metrics.ts`.
- Produces:
  ```ts
  export type InsightType = "positive" | "attention" | "opportunity";
  export interface Insight {
    id: string; type: InsightType; headline: string; metric: string;
    explanation: string; action: string;
  }
  export function generateInsights(transactions: Transaction[], range: DateRange): Insight[]
  ```

- [ ] **Step 1: Write the failing tests**

```ts
// src/lib/__tests__/insights.test.ts
import { describe, it, expect } from "vitest";
import { generateInsights } from "../insights";
import type { Transaction, DateRange } from "../../data/types";

function tx(overrides: Partial<Transaction>): Transaction {
  return {
    id: "x", date: "2026-11-01", customer: "C", category: "General",
    description: "d", amount: 100, type: "income", status: "completed",
    ...overrides,
  };
}

const range: DateRange = { start: "2026-11-01", end: "2026-11-30" };

describe("generateInsights", () => {
  it("flags a positive revenue trend when current period beats the previous one", () => {
    const txs = [
      tx({ date: "2026-10-05", amount: 1000 }),
      tx({ date: "2026-11-05", amount: 1500 }),
    ];
    const insights = generateInsights(txs, range);
    expect(insights.some((i) => i.type === "positive" && /revenue/i.test(i.headline))).toBe(true);
  });

  it("identifies the top revenue category by contribution", () => {
    const txs = [
      tx({ date: "2026-11-05", category: "Consulting", amount: 900 }),
      tx({ date: "2026-11-06", category: "Retail", amount: 100 }),
    ];
    const insights = generateInsights(txs, range);
    const top = insights.find((i) => /top category/i.test(i.headline));
    expect(top?.explanation).toMatch(/Consulting/);
  });

  it("does not fabricate a percentage when there is no prior-period data", () => {
    const txs = [tx({ date: "2026-11-05", amount: 500 })];
    const insights = generateInsights(txs, range);
    const trend = insights.find((i) => /revenue/i.test(i.headline));
    expect(trend?.metric).toMatch(/not enough data/i);
  });

  it("returns an empty list when there are no transactions at all", () => {
    expect(generateInsights([], range)).toEqual([]);
  });
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npm run test -- insights`
Expected: FAIL, `insights.ts` does not exist.

- [ ] **Step 3: Implement**

```ts
// src/lib/insights.ts
import type { Transaction, DateRange } from "../data/types";
import { computeDashboardMetrics, categoryBreakdown, filterByRange, previousRange } from "./metrics";
import { formatPercent, formatCurrencyZAR } from "./format";

export type InsightType = "positive" | "attention" | "opportunity";

export interface Insight {
  id: string;
  type: InsightType;
  headline: string;
  metric: string;
  explanation: string;
  action: string;
}

const EXPENSE_SHARE_THRESHOLD = 15; // percent, per spec §rule-based insight logic

export function generateInsights(transactions: Transaction[], range: DateRange): Insight[] {
  const current = filterByRange(transactions, range);
  if (current.length === 0) return [];

  const insights: Insight[] = [];
  const metrics = computeDashboardMetrics(transactions, range);

  // Revenue trend
  if (metrics.revenue.changePct === null) {
    insights.push({
      id: "revenue-trend",
      type: "opportunity",
      headline: "Revenue trend",
      metric: "Not enough data",
      explanation: "There is no prior period to compare against yet.",
      action: "Keep tracking; a trend will appear once a full prior period exists.",
    });
  } else {
    const up = metrics.revenue.changePct >= 0;
    insights.push({
      id: "revenue-trend",
      type: up ? "positive" : "attention",
      headline: up ? "Revenue is trending up" : "Revenue is trending down",
      metric: `${formatPercent(metrics.revenue.changePct)} vs previous period`,
      explanation: `Revenue moved from ${formatCurrencyZAR(metrics.revenue.previous ?? 0)} to ${formatCurrencyZAR(metrics.revenue.current)}.`,
      action: up ? "Review which categories drove the increase and reinforce them." : "Review which categories declined and investigate why.",
    });
  }

  // Top category
  const incomeCategories = categoryBreakdown(transactions, range, "income");
  if (incomeCategories.length > 0) {
    const top = incomeCategories[0];
    insights.push({
      id: "top-category",
      type: "positive",
      headline: "Top category",
      metric: `${top.pct}% of revenue`,
      explanation: `${top.category} contributed ${formatCurrencyZAR(top.total)}, the largest share of revenue this period.`,
      action: `Consider whether ${top.category} has capacity for further investment.`,
    });
  }

  // Expense watch
  const expenseCategories = categoryBreakdown(transactions, range, "expense");
  const previousExpenseCategories = categoryBreakdown(transactions, previousRange(range), "expense");
  for (const cat of expenseCategories) {
    const prevCat = previousExpenseCategories.find((c) => c.category === cat.category);
    if (cat.pct >= EXPENSE_SHARE_THRESHOLD || (prevCat && cat.total > prevCat.total * 1.15)) {
      insights.push({
        id: `expense-watch-${cat.category}`,
        type: "attention",
        headline: `Expense watch: ${cat.category}`,
        metric: `${cat.pct}% of expenses`,
        explanation: `${cat.category} is a significant or fast-growing cost this period (${formatCurrencyZAR(cat.total)}).`,
        action: `Review ${cat.category} spend for the period and confirm it is intentional.`,
      });
    }
  }

  // Low activity
  if (metrics.orders.changePct !== null && metrics.orders.changePct <= -0.2) {
    insights.push({
      id: "low-activity",
      type: "attention",
      headline: "Order volume has dropped",
      metric: `${formatPercent(metrics.orders.changePct)} vs previous period`,
      explanation: "Transaction volume fell meaningfully compared to the prior period.",
      action: "Check for seasonality, lost customers, or fulfillment issues.",
    });
  }

  return insights;
}
```

- [ ] **Step 4: Run to verify pass**

Run: `npm run test -- insights`
Expected: PASS (all cases).

- [ ] **Step 5: Commit**

```bash
git checkout develop && git pull && git checkout -b feat/insights
git add -A
git commit -m "Implement rule-based insights engine with tests"
```

---

### Task 12: InsightCard, Insights page, Overview preview

**Files:**
- Create: `src/components/InsightCard.tsx`
- Modify: `src/pages/Insights.tsx`, `src/pages/Overview.tsx`

**Interfaces:**
- Consumes: `Insight`, `InsightType` from `src/lib/insights.ts`.
- Produces: `<InsightCard insight={...} />`.

- [ ] **Step 1: Build InsightCard (type shown via icon + label + accent border, not color alone)**

```tsx
// src/components/InsightCard.tsx
import type { Insight } from "../lib/insights";
import { TrendingUp, AlertTriangle, Lightbulb } from "lucide-react";

const TYPE_META = {
  positive: { icon: TrendingUp, color: "text-positive", border: "border-l-positive", label: "Positive" },
  attention: { icon: AlertTriangle, color: "text-warning", border: "border-l-warning", label: "Attention" },
  opportunity: { icon: Lightbulb, color: "text-accent", border: "border-l-accent", label: "Opportunity" },
} as const;

export function InsightCard({ insight }: { insight: Insight }) {
  const meta = TYPE_META[insight.type];
  const Icon = meta.icon;
  return (
    <div className={`rounded-card border border-subtle border-l-4 bg-surface p-5 ${meta.border}`}>
      <div className={`flex items-center gap-2 text-xs font-medium ${meta.color}`}>
        <Icon size={14} />
        {meta.label}
      </div>
      <h3 className="mt-2 text-base font-semibold text-primary">{insight.headline}</h3>
      <p className="mt-1 text-sm text-muted">{insight.metric}</p>
      <p className="mt-2 text-sm text-primary">{insight.explanation}</p>
      <p className="mt-2 text-sm text-accent">Next step: {insight.action}</p>
    </div>
  );
}
```

- [ ] **Step 2: Build the Insights page**

```tsx
// src/pages/Insights.tsx
import { useTransactions } from "../state/TransactionsContext";
import { generateInsights } from "../lib/insights";
import { InsightCard } from "../components/InsightCard";

export function Insights() {
  const { transactions, dateRange } = useTransactions();
  const insights = generateInsights(transactions, dateRange);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold text-primary">Insights</h1>
      {insights.length === 0 ? (
        <p className="text-sm text-muted">No insights yet for this period. Try a wider date range.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {insights.map((i) => (
            <InsightCard key={i.id} insight={i} />
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Add a 2-card preview to Overview**

Edit `src/pages/Overview.tsx`, add near the bottom:

```tsx
import { generateInsights } from "../lib/insights";
import { InsightCard } from "../components/InsightCard";

// inside Overview():
const insightPreview = generateInsights(transactions, dateRange).slice(0, 2);

// JSX:
{insightPreview.length > 0 && (
  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
    {insightPreview.map((i) => (
      <InsightCard key={i.id} insight={i} />
    ))}
  </div>
)}
```

- [ ] **Step 4: Verify in browser**

Run: `npm run dev`
Expected: Insights page shows full list with evidence; Overview shows a 2-card preview; both recalculate when the date range changes.

- [ ] **Step 5: Commit, push, and open PR #3 into develop**

```bash
git add -A
git commit -m "Add insight cards, Insights page, and Overview insight preview"
git push -u origin feat/insights
gh pr create --base develop --head feat/insights --title "Rule-based insights" --body "Insights engine with tests, InsightCard, Insights page, Overview preview."
```

Wait for CI, then:

```bash
gh pr merge feat/insights --squash --delete-branch
```

---

## PR 4 — `feat/transactions-import`

### Task 13: Transactions table with search, filter, sort

**Files:**
- Create: `src/components/transactions/TransactionsTable.tsx`, `src/components/transactions/TransactionFilters.tsx`, `src/components/EmptyState.tsx`
- Modify: `src/pages/Transactions.tsx`

**Interfaces:**
- Consumes: `Transaction[]` from context.
- Produces: `<TransactionFilters value onChange />` emitting `{ search: string; category: string | "all"; status: TransactionStatus | "all" }`; `<TransactionsTable transactions sort onSortChange />`.

- [ ] **Step 1: Build a generic EmptyState**

```tsx
// src/components/EmptyState.tsx
import { Inbox } from "lucide-react";

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-card border border-dashed border-subtle p-10 text-center">
      <Inbox className="text-muted" size={28} aria-hidden="true" />
      <p className="text-sm font-medium text-primary">{title}</p>
      <p className="text-sm text-muted">{description}</p>
    </div>
  );
}
```

- [ ] **Step 2: Build filter controls**

```tsx
// src/components/transactions/TransactionFilters.tsx
import type { TransactionStatus } from "../../data/types";

export interface TransactionFilterState {
  search: string;
  category: string;
  status: TransactionStatus | "all";
}

export function TransactionFilters({
  value, onChange, categories,
}: { value: TransactionFilterState; onChange: (v: TransactionFilterState) => void; categories: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <input
        type="search"
        placeholder="Search customer or description"
        value={value.search}
        onChange={(e) => onChange({ ...value, search: e.target.value })}
        className="w-full rounded-md border border-subtle bg-elevated px-3 py-2 text-sm text-primary sm:w-64"
        aria-label="Search transactions"
      />
      <select
        value={value.category}
        onChange={(e) => onChange({ ...value, category: e.target.value })}
        className="rounded-md border border-subtle bg-elevated px-3 py-2 text-sm text-primary"
        aria-label="Filter by category"
      >
        <option value="all">All categories</option>
        {categories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
      <select
        value={value.status}
        onChange={(e) => onChange({ ...value, status: e.target.value as TransactionFilterState["status"] })}
        className="rounded-md border border-subtle bg-elevated px-3 py-2 text-sm text-primary"
        aria-label="Filter by status"
      >
        <option value="all">All statuses</option>
        <option value="completed">Completed</option>
        <option value="pending">Pending</option>
        <option value="cancelled">Cancelled</option>
      </select>
    </div>
  );
}
```

- [ ] **Step 3: Build the sortable table**

```tsx
// src/components/transactions/TransactionsTable.tsx
import { useState } from "react";
import type { Transaction } from "../../data/types";
import { formatCurrencyZAR, formatDateDisplay } from "../../lib/format";
import { ArrowUp, ArrowDown } from "lucide-react";
import { EmptyState } from "../EmptyState";

type SortKey = "date" | "amount";

export function TransactionsTable({ transactions }: { transactions: Transaction[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  if (transactions.length === 0) {
    return <EmptyState title="No matching transactions" description="Try clearing your search or filters." />;
  }

  const sorted = [...transactions].sort((a, b) => {
    const dir = sortDir === "asc" ? 1 : -1;
    if (sortKey === "date") return a.date.localeCompare(b.date) * dir;
    return (a.amount - b.amount) * dir;
  });

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  function headerButton(key: SortKey, label: string) {
    const active = sortKey === key;
    return (
      <button
        type="button"
        onClick={() => toggleSort(key)}
        className="flex items-center gap-1 text-left text-xs font-medium uppercase tracking-wide text-muted hover:text-primary"
      >
        {label}
        {active && (sortDir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
      </button>
    );
  }

  return (
    <div className="overflow-x-auto rounded-card border border-subtle bg-surface">
      <table className="min-w-full divide-y divide-subtle text-sm">
        <thead>
          <tr>
            <th className="px-4 py-3">{headerButton("date", "Date")}</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">Customer</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">Category</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">Status</th>
            <th className="px-4 py-3">{headerButton("amount", "Amount")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-subtle">
          {sorted.map((t) => (
            <tr key={t.id}>
              <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDateDisplay(t.date)}</td>
              <td className="whitespace-nowrap px-4 py-3 text-primary">{t.customer}</td>
              <td className="whitespace-nowrap px-4 py-3 text-muted">{t.category}</td>
              <td className="whitespace-nowrap px-4 py-3 capitalize text-muted">{t.status}</td>
              <td className={`whitespace-nowrap px-4 py-3 text-right font-medium ${t.type === "income" ? "text-positive" : "text-negative"}`}>
                {t.type === "income" ? "+" : "-"}{formatCurrencyZAR(t.amount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 4: Wire the Transactions page**

```tsx
// src/pages/Transactions.tsx
import { useMemo, useState } from "react";
import { useTransactions } from "../state/TransactionsContext";
import { TransactionFilters, type TransactionFilterState } from "../components/transactions/TransactionFilters";
import { TransactionsTable } from "../components/transactions/TransactionsTable";

export function Transactions() {
  const { transactions } = useTransactions();
  const [filters, setFilters] = useState<TransactionFilterState>({ search: "", category: "all", status: "all" });

  const categories = useMemo(() => [...new Set(transactions.map((t) => t.category))].sort(), [transactions]);

  const filtered = useMemo(() => {
    const search = filters.search.trim().toLowerCase();
    return transactions.filter((t) => {
      if (filters.category !== "all" && t.category !== filters.category) return false;
      if (filters.status !== "all" && t.status !== filters.status) return false;
      if (search && !(t.customer.toLowerCase().includes(search) || t.description.toLowerCase().includes(search))) return false;
      return true;
    });
  }, [transactions, filters]);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold text-primary">Transactions</h1>
      <TransactionFilters value={filters} onChange={setFilters} categories={categories} />
      <TransactionsTable transactions={filtered} />
    </div>
  );
}
```

- [ ] **Step 5: Verify in browser**

Run: `npm run dev`
Expected: search, category filter, status filter, and column sort (date/amount, toggling asc/desc) all work; clearing filters with no matches shows the EmptyState.

- [ ] **Step 6: Commit**

```bash
git checkout develop && git pull && git checkout -b feat/transactions-import
git add -A
git commit -m "Add searchable, filterable, sortable transactions table"
```

---

### Task 14: CSV parsing and validation

**Files:**
- Create: `src/lib/csv.ts`, `src/lib/__tests__/csv.test.ts`, `public/sample-transactions.csv`

**Interfaces:**
- Consumes: `Transaction` type.
- Produces:
  ```ts
  export interface CsvRowError { row: number; message: string; }
  export interface CsvParseResult { rows: Transaction[]; errors: CsvRowError[]; totalRows: number; }
  export function parseTransactionsCsv(csvText: string): CsvParseResult
  export function transactionsToCsv(transactions: Transaction[]): string
  ```

- [ ] **Step 1: Write the failing tests**

```ts
// src/lib/__tests__/csv.test.ts
import { describe, it, expect } from "vitest";
import { parseTransactionsCsv, transactionsToCsv } from "../csv";

const HEADER = "date,customer,category,description,amount,type,status";

describe("parseTransactionsCsv", () => {
  it("parses valid rows into Transaction objects", () => {
    const csv = `${HEADER}\n2026-11-01,Thuli Nkosi,Consulting,Session,500,income,completed`;
    const result = parseTransactionsCsv(csv);
    expect(result.errors).toHaveLength(0);
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]).toMatchObject({ customer: "Thuli Nkosi", amount: 500, type: "income" });
  });

  it("maps common column name aliases", () => {
    const csv = "Date,Customer,Category,Description,Amount,Type,Status\n2026-11-01,A,B,C,100,expense,completed";
    const result = parseTransactionsCsv(csv);
    expect(result.errors).toHaveLength(0);
    expect(result.rows[0].amount).toBe(100);
  });

  it("reports a readable error for a non-numeric amount instead of dropping the row silently", () => {
    const csv = `${HEADER}\n2026-11-01,A,B,C,not-a-number,income,completed`;
    const result = parseTransactionsCsv(csv);
    expect(result.rows).toHaveLength(0);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].message).toMatch(/amount/i);
  });

  it("reports a readable error for an unparseable date", () => {
    const csv = `${HEADER}\nnot-a-date,A,B,C,100,income,completed`;
    const result = parseTransactionsCsv(csv);
    expect(result.errors[0].message).toMatch(/date/i);
  });

  it("reports a readable error for a type outside income/expense", () => {
    const csv = `${HEADER}\n2026-11-01,A,B,C,100,refund,completed`;
    const result = parseTransactionsCsv(csv);
    expect(result.errors[0].message).toMatch(/type/i);
  });

  it("reports missing required columns", () => {
    const csv = "date,customer,category\n2026-11-01,A,B";
    const result = parseTransactionsCsv(csv);
    expect(result.errors.some((e) => /required column/i.test(e.message))).toBe(true);
  });
});

describe("transactionsToCsv", () => {
  it("round-trips a transaction back into a parseable CSV row", () => {
    const csv = transactionsToCsv([
      { id: "1", date: "2026-11-01", customer: "A", category: "B", description: "C", amount: 100, type: "income", status: "completed" },
    ]);
    const reparsed = parseTransactionsCsv(csv);
    expect(reparsed.errors).toHaveLength(0);
    expect(reparsed.rows[0].amount).toBe(100);
  });
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npm run test -- csv`
Expected: FAIL, `csv.ts` does not exist.

- [ ] **Step 3: Implement**

```ts
// src/lib/csv.ts
import Papa from "papaparse";
import type { Transaction, TransactionType, TransactionStatus } from "../data/types";

export interface CsvRowError {
  row: number;
  message: string;
}

export interface CsvParseResult {
  rows: Transaction[];
  errors: CsvRowError[];
  totalRows: number;
}

const REQUIRED_FIELDS = ["date", "customer", "category", "description", "amount", "type", "status"] as const;

const ALIASES: Record<string, string> = {
  date: "date", txn_date: "date", transactiondate: "date",
  customer: "customer", client: "customer",
  category: "category",
  description: "description", desc: "description", memo: "description",
  amount: "amount", value: "amount",
  type: "type", kind: "type",
  status: "status",
};

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/[\s_-]/g, "");
}

function mapHeaders(headers: string[]): { mapping: Record<string, string>; missing: string[] } {
  const mapping: Record<string, string> = {};
  for (const raw of headers) {
    const key = normalizeHeader(raw);
    const canonical = ALIASES[key];
    if (canonical) mapping[raw] = canonical;
  }
  const mappedCanonicals = new Set(Object.values(mapping));
  const missing = REQUIRED_FIELDS.filter((f) => !mappedCanonicals.has(f));
  return { mapping, missing };
}

function isValidDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

export function parseTransactionsCsv(csvText: string): CsvParseResult {
  const parsed = Papa.parse<Record<string, string>>(csvText, { header: true, skipEmptyLines: true });
  const headers = parsed.meta.fields ?? [];
  const { mapping, missing } = mapHeaders(headers);

  const errors: CsvRowError[] = [];
  if (missing.length > 0) {
    errors.push({ row: 0, message: `Missing required column(s): ${missing.join(", ")}` });
    return { rows: [], errors, totalRows: parsed.data.length };
  }

  const rows: Transaction[] = [];
  parsed.data.forEach((raw, index) => {
    const rowNum = index + 2; // +1 for header row, +1 for 1-based
    const canonical: Record<string, string> = {};
    for (const [rawHeader, value] of Object.entries(raw)) {
      const mapped = mapping[rawHeader];
      if (mapped) canonical[mapped] = (value ?? "").trim();
    }

    if (!isValidDate(canonical.date)) {
      errors.push({ row: rowNum, message: `Row ${rowNum}: date "${canonical.date}" is not a valid ISO date (yyyy-mm-dd)` });
      return;
    }
    const amount = Number(canonical.amount);
    if (!Number.isFinite(amount) || canonical.amount === "") {
      errors.push({ row: rowNum, message: `Row ${rowNum}: amount "${canonical.amount}" is not numeric` });
      return;
    }
    const type = canonical.type.toLowerCase();
    if (type !== "income" && type !== "expense") {
      errors.push({ row: rowNum, message: `Row ${rowNum}: type "${canonical.type}" must be "income" or "expense"` });
      return;
    }
    const status = canonical.status.toLowerCase();
    const validStatuses: TransactionStatus[] = ["completed", "pending", "cancelled"];
    if (!validStatuses.includes(status as TransactionStatus)) {
      errors.push({ row: rowNum, message: `Row ${rowNum}: status "${canonical.status}" must be completed, pending, or cancelled` });
      return;
    }

    rows.push({
      id: `csv-${rowNum}-${Date.now()}`,
      date: canonical.date,
      customer: canonical.customer,
      category: canonical.category,
      description: canonical.description,
      amount: Math.abs(amount),
      type: type as TransactionType,
      status: status as TransactionStatus,
    });
  });

  return { rows, errors, totalRows: parsed.data.length };
}

export function transactionsToCsv(transactions: Transaction[]): string {
  return Papa.unparse(
    transactions.map((t) => ({
      date: t.date, customer: t.customer, category: t.category,
      description: t.description, amount: t.amount, type: t.type, status: t.status,
    })),
  );
}
```

- [ ] **Step 4: Run to verify pass**

Run: `npm run test -- csv`
Expected: PASS (all cases).

- [ ] **Step 5: Create the downloadable sample CSV**

```csv
date,customer,category,description,amount,type,status
2026-11-01,Thuli Nkosi,Consulting,Strategy session,8500,income,completed
2026-11-03,Signal Supplies,Software,Design tool subscription,1200,expense,completed
2026-11-07,Naledi Botha,Retail,Custom order,4800,income,completed
2026-11-12,City Power Co,Utilities,Electricity,2300,expense,completed
2026-11-18,Lebo Mahlangu,Consulting,Monthly retainer,12000,income,pending
```

Save as `public/sample-transactions.csv`.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Implement CSV parsing, validation, and alias mapping with tests"
```

---

### Task 15: Upload modal and import flow

**Files:**
- Create: `src/components/import/UploadModal.tsx`
- Modify: `src/components/layout/Header.tsx`, `src/state/TransactionsContext.tsx`

**Interfaces:**
- Consumes: `parseTransactionsCsv` (Task 14), `setTransactions`/`setIsDemoData` (Task 5).
- Produces: a modal with states `idle → previewing → (success | error)`, triggered from the Header, that on confirm replaces `transactions` and sets `isDemoData = false`.

- [ ] **Step 1: Add an import action to the context**

Edit `src/state/TransactionsContext.tsx`, add to the context value:

```ts
importTransactions: (rows: Transaction[]) => void;
```

```ts
function importTransactions(rows: Transaction[]) {
  setTransactions(rows);
  setIsDemoData(false);
}
```

(Include `importTransactions` in the `useMemo` dependency array and provider value.)

- [ ] **Step 2: Build the UploadModal**

```tsx
// src/components/import/UploadModal.tsx
import { useState } from "react";
import { X, UploadCloud, CheckCircle2, AlertCircle } from "lucide-react";
import { parseTransactionsCsv, type CsvParseResult } from "../../lib/csv";
import { useTransactions } from "../../state/TransactionsContext";

type Stage = "idle" | "previewing" | "error";

export function UploadModal({ onClose }: { onClose: () => void }) {
  const { importTransactions } = useTransactions();
  const [stage, setStage] = useState<Stage>("idle");
  const [result, setResult] = useState<CsvParseResult | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  function handleFile(file: File) {
    file.text().then((text) => {
      const parsed = parseTransactionsCsv(text);
      setResult(parsed);
      if (parsed.rows.length === 0) {
        setFileError("No valid rows could be imported. See errors below.");
        setStage("error");
      } else {
        setStage("previewing");
      }
    });
  }

  function confirmImport() {
    if (result) {
      importTransactions(result.rows);
      onClose();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-lg rounded-card border border-subtle bg-surface p-6" role="dialog" aria-modal="true" aria-labelledby="upload-title">
        <div className="flex items-center justify-between">
          <h2 id="upload-title" className="text-lg font-semibold text-primary">Import transactions</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-md p-1 text-muted hover:bg-elevated hover:text-primary">
            <X size={18} />
          </button>
        </div>

        {stage === "idle" && (
          <label className="mt-4 flex cursor-pointer flex-col items-center gap-2 rounded-card border border-dashed border-subtle p-10 text-center hover:border-accent">
            <UploadCloud className="text-muted" size={28} />
            <span className="text-sm text-primary">Click to choose a CSV file</span>
            <span className="text-xs text-muted">Required columns: date, customer, category, description, amount, type, status</span>
            <input
              type="file"
              accept=".csv"
              className="sr-only"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
          </label>
        )}

        {stage === "previewing" && result && (
          <div className="mt-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-sm text-positive">
              <CheckCircle2 size={16} />
              {result.rows.length} of {result.totalRows} rows ready to import
            </div>
            {result.errors.length > 0 && (
              <ul className="max-h-32 overflow-y-auto rounded-md border border-subtle bg-elevated p-3 text-xs text-warning">
                {result.errors.map((e, i) => <li key={i}>{e.message}</li>)}
              </ul>
            )}
            <div className="max-h-48 overflow-y-auto rounded-md border border-subtle">
              <table className="min-w-full text-xs">
                <thead><tr className="text-muted"><th className="px-2 py-1 text-left">Date</th><th className="px-2 py-1 text-left">Customer</th><th className="px-2 py-1 text-right">Amount</th></tr></thead>
                <tbody>
                  {result.rows.slice(0, 5).map((r) => (
                    <tr key={r.id}><td className="px-2 py-1">{r.date}</td><td className="px-2 py-1">{r.customer}</td><td className="px-2 py-1 text-right">{r.amount}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={onClose} className="rounded-md border border-subtle px-4 py-2 text-sm text-muted hover:text-primary">Cancel</button>
              <button type="button" onClick={confirmImport} className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-app">Import {result.rows.length} rows</button>
            </div>
          </div>
        )}

        {stage === "error" && (
          <div className="mt-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-sm text-negative">
              <AlertCircle size={16} />
              {fileError}
            </div>
            <ul className="max-h-40 overflow-y-auto rounded-md border border-subtle bg-elevated p-3 text-xs text-warning">
              {result?.errors.map((e, i) => <li key={i}>{e.message}</li>)}
            </ul>
            <div className="flex justify-end">
              <button type="button" onClick={() => setStage("idle")} className="rounded-md border border-subtle px-4 py-2 text-sm text-muted hover:text-primary">Try another file</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Trigger the modal from the Header, and add a sample-CSV download link**

Edit `src/components/layout/Header.tsx`: add state for `showUpload`, a button "Import CSV" (`UploadCloud` icon) that opens `<UploadModal onClose={...} />`, and a link `<a href="/sample-transactions.csv" download>Sample CSV</a>`.

- [ ] **Step 4: Verify in browser**

Run: `npm run dev`
Expected: uploading the sample CSV shows a preview with row count, confirming replaces the dashboard data and the "Demo data" header label disappears; uploading a CSV with bad rows shows readable per-row errors and does not silently proceed.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add CSV upload modal with preview, validation, and dashboard refresh"
```

---

### Task 16: LocalStorage persistence and reset-to-demo

**Files:**
- Create: `src/lib/storage.ts`, `src/lib/__tests__/storage.test.ts`
- Modify: `src/state/TransactionsContext.tsx`, `src/components/layout/Header.tsx`

**Interfaces:**
- Consumes: `Transaction[]`, `DateRange`.
- Produces:
  ```ts
  export interface PersistedState { transactions: Transaction[]; isDemoData: boolean; dateRange: DateRange; }
  export function loadPersistedState(): PersistedState | null
  export function savePersistedState(state: PersistedState): void
  export function clearPersistedState(): void
  ```

- [ ] **Step 1: Write the failing tests**

```ts
// src/lib/__tests__/storage.test.ts
import { describe, it, expect, beforeEach } from "vitest";
import { loadPersistedState, savePersistedState, clearPersistedState } from "../storage";

beforeEach(() => localStorage.clear());

describe("storage", () => {
  it("returns null when nothing has been saved", () => {
    expect(loadPersistedState()).toBeNull();
  });

  it("round-trips saved state", () => {
    const state = {
      transactions: [{ id: "1", date: "2026-11-01", customer: "A", category: "B", description: "C", amount: 10, type: "income" as const, status: "completed" as const }],
      isDemoData: false,
      dateRange: { start: "2026-11-01", end: "2026-11-30" },
    };
    savePersistedState(state);
    expect(loadPersistedState()).toEqual(state);
  });

  it("clears saved state", () => {
    savePersistedState({ transactions: [], isDemoData: true, dateRange: { start: "2026-11-01", end: "2026-11-30" } });
    clearPersistedState();
    expect(loadPersistedState()).toBeNull();
  });

  it("returns null and does not throw on corrupted JSON", () => {
    localStorage.setItem("pulse:state:v1", "{not json");
    expect(loadPersistedState()).toBeNull();
  });
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npm run test -- storage`
Expected: FAIL, `storage.ts` does not exist.

- [ ] **Step 3: Implement**

```ts
// src/lib/storage.ts
import type { Transaction, DateRange } from "../data/types";

const KEY = "pulse:state:v1";

export interface PersistedState {
  transactions: Transaction[];
  isDemoData: boolean;
  dateRange: DateRange;
}

export function loadPersistedState(): PersistedState | null {
  const raw = localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PersistedState;
  } catch {
    return null;
  }
}

export function savePersistedState(state: PersistedState): void {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function clearPersistedState(): void {
  localStorage.removeItem(KEY);
}
```

- [ ] **Step 4: Run to verify pass**

Run: `npm run test -- storage`
Expected: PASS (all cases).

- [ ] **Step 5: Wire persistence into the context**

Edit `src/state/TransactionsContext.tsx`:
- On initial state, call `loadPersistedState()`; if present, seed `transactions`/`isDemoData`/`dateRange` from it, else fall back to `demoTransactions`/`true`/`defaultRange()`.
- Add a `useEffect` that calls `savePersistedState({ transactions, isDemoData, dateRange })` whenever any of those three change.
- Add `resetToDemo()` to the context value:
  ```ts
  function resetToDemo() {
    clearPersistedState();
    setTransactions(demoTransactions);
    setIsDemoData(true);
    setDateRange(defaultRange());
  }
  ```

- [ ] **Step 6: Add a "Reset to demo" control in the Header, shown only when `isDemoData` is false**

```tsx
{!isDemoData && (
  <button type="button" onClick={resetToDemo} className="text-sm text-muted hover:text-primary">
    Reset to demo data
  </button>
)}
```

- [ ] **Step 7: Verify in browser**

Run: `npm run dev`
Expected: import a CSV, refresh the page — imported data persists; click "Reset to demo data" — demo dataset returns and the control disappears.

- [ ] **Step 8: Commit, push, and open PR #4 into develop**

```bash
git add -A
git commit -m "Add LocalStorage persistence and reset-to-demo"
git push -u origin feat/transactions-import
gh pr create --base develop --head feat/transactions-import --title "Transactions table, CSV import, and persistence" --body "Searchable/filterable/sortable table, CSV parsing with validation and tests, upload modal, LocalStorage persistence, reset-to-demo."
```

Wait for CI, then:

```bash
gh pr merge feat/transactions-import --squash --delete-branch
```

---

## PR 5 — `feat/reports-polish`

### Task 17: Reports page with export and print view

**Files:**
- Create: `src/pages/Reports.tsx` (replace placeholder)

**Interfaces:**
- Consumes: `useTransactions`, `computeDashboardMetrics`, `categoryBreakdown`, `transactionsToCsv`, `DateRangePicker`.
- Produces: a `/reports` screen with working CSV export (scoped to the selected range) and a `@media print` layout.

- [ ] **Step 1: Build the Reports page**

```tsx
// src/pages/Reports.tsx
import { useTransactions } from "../state/TransactionsContext";
import { computeDashboardMetrics, categoryBreakdown, filterByRange } from "../lib/metrics";
import { transactionsToCsv } from "../lib/csv";
import { formatCurrencyZAR, formatDateDisplay } from "../lib/format";
import { DateRangePicker } from "../components/DateRangePicker";
import { Printer, Download } from "lucide-react";

export function Reports() {
  const { transactions, dateRange, setDateRange } = useTransactions();
  const scoped = filterByRange(transactions, dateRange);
  const metrics = computeDashboardMetrics(transactions, dateRange);
  const categories = categoryBreakdown(transactions, dateRange, "income");

  function exportCsv() {
    const csv = transactionsToCsv(scoped);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pulse-report-${dateRange.start}-to-${dateRange.end}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-6 print:gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <h1 className="text-2xl font-semibold text-primary">Reports</h1>
        <div className="flex items-center gap-3">
          <DateRangePicker value={dateRange} onChange={setDateRange} />
          <button type="button" onClick={exportCsv} className="flex items-center gap-2 rounded-md border border-subtle px-3 py-2 text-sm text-muted hover:text-primary">
            <Download size={16} /> Export CSV
          </button>
          <button type="button" onClick={() => window.print()} className="flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-medium text-app">
            <Printer size={16} /> Print
          </button>
        </div>
      </div>

      <div className="hidden print:block">
        <h1 className="text-xl font-semibold">Pulse business report</h1>
        <p className="text-sm">{formatDateDisplay(dateRange.start)} to {formatDateDisplay(dateRange.end)}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 print:grid-cols-4">
        {[
          ["Revenue", metrics.revenue.current],
          ["Expenses", metrics.expenses.current],
          ["Net profit", metrics.netProfit.current],
        ].map(([label, value]) => (
          <div key={label as string} className="rounded-card border border-subtle bg-surface p-4 print:border-black">
            <p className="text-sm text-muted print:text-black">{label}</p>
            <p className="text-xl font-semibold text-primary print:text-black">{formatCurrencyZAR(value as number)}</p>
          </div>
        ))}
        <div className="rounded-card border border-subtle bg-surface p-4 print:border-black">
          <p className="text-sm text-muted print:text-black">Orders</p>
          <p className="text-xl font-semibold text-primary print:text-black">{metrics.orders.current}</p>
        </div>
      </div>

      <div className="rounded-card border border-subtle bg-surface p-4 print:border-black">
        <h2 className="mb-2 text-sm font-medium text-muted print:text-black">Revenue by category</h2>
        <table className="w-full text-sm">
          <tbody>
            {categories.map((c) => (
              <tr key={c.category} className="border-b border-subtle last:border-0 print:border-black">
                <td className="py-1 text-primary print:text-black">{c.category}</td>
                <td className="py-1 text-right text-primary print:text-black">{formatCurrencyZAR(c.total)}</td>
                <td className="py-1 pl-3 text-right text-muted print:text-black">{c.pct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Add print media rules**

Append to `src/index.css`:

```css
@media print {
  body { background: white; color: black; }
}
```

- [ ] **Step 3: Verify in browser**

Run: `npm run dev`
Expected: Export CSV downloads a file containing only the rows in the selected range; Print opens the browser print dialog with a readable, high-contrast layout (no dark backgrounds, no hidden controls bleeding through).

- [ ] **Step 4: Commit**

```bash
git checkout develop && git pull && git checkout -b feat/reports-polish
git add -A
git commit -m "Build Reports page with scoped CSV export and print-friendly layout"
```

---

### Task 18: Empty/loading/error state audit and responsive QA

**Files:**
- Modify: as needed across `src/pages/*.tsx`, `src/components/**/*.tsx` found to be missing a required state.

**Interfaces:**
- No new interfaces; this task verifies existing ones behave correctly at the boundaries listed below.

- [ ] **Step 1: Verify empty states exist and are reachable**

Manually test: filter Transactions to a search term matching nothing (EmptyState renders), select a date range with zero demo transactions (Overview charts show "No transactions"/"No category data", KPI cards show "Not enough data" where applicable, Insights page shows its own empty-state message).

- [ ] **Step 2: Verify CSV error states**

Manually test: upload a CSV missing a required column (clear single error, no partial import), upload a CSV with some bad rows and some good rows (good rows import, bad rows listed with row numbers, nothing silently dropped without a visible error).

- [ ] **Step 3: Responsive QA pass at three widths**

Run: `npm run dev`, then resize the browser (or use devtools device toolbar) to 1440px (desktop), 834px (tablet), and 390px (mobile) on each of the four routes.
Expected at 390px: sidebar is hidden behind the hamburger menu and opens as a drawer; KPI grid stacks to one column; charts remain inside their card (no overflow); the transactions table scrolls horizontally inside its own container, not the whole page; no horizontal scrollbar on `body`.

Verify the no-body-overflow requirement with a computed check rather than eyeballing:

```bash
node -e "console.log('manual check: open devtools console and run document.documentElement.scrollWidth <= document.documentElement.clientWidth at 390px viewport')"
```

(In the browser devtools console at 390px width, run `document.documentElement.scrollWidth <= document.documentElement.clientWidth` — expect `true` on every route.)

- [ ] **Step 4: Keyboard and focus-state pass**

Manually test: Tab through the Sidebar, DateRangePicker, TransactionFilters, and UploadModal controls. Expected: every interactive element shows a visible focus ring (Tailwind's default `focus-visible` outline is sufficient; add `focus-visible:ring-2 focus-visible:ring-accent` to any custom button/input classes found missing one during this pass), and the UploadModal traps focus sensibly (Escape or the close button dismisses it).

- [ ] **Step 5: Console error pass**

Run: `npm run dev`, open devtools console, click through all four routes, open and close the upload modal, import a CSV, reset to demo.
Expected: zero console errors or warnings.

- [ ] **Step 6: Fix anything found, then commit**

```bash
git add -A
git commit -m "Fix empty/error states and responsive issues found in QA pass"
```

---

## PR 6 — `feat/release`

### Task 19: README and sample CSV

**Files:**
- Create: `README.md` (sample CSV already exists at `public/sample-transactions.csv` from Task 14)

**Interfaces:**
- No code interfaces; this is documentation.

- [ ] **Step 1: Write the README**

Include, in order: one-paragraph overview (from spec §1 / the blueprint's "Final project description"), feature list (mirroring the acceptance checklist in spec §9), tech stack, setup commands (`npm install`, `npm run dev`, `npm run test`, `npm run build`), sample CSV schema (the table from spec §3), screenshots (placeholder paths `docs/screenshots/overview.png` etc. — capture these manually after `npm run build && npm run preview`), live demo URL (filled in after Task 20), known limitations (no backend, no real accounting rules, demo/illustrative numbers only, rule-based not AI-based insights), and a "not accounting or financial advice" note per the blueprint's scope note.

- [ ] **Step 2: Capture screenshots**

Run: `npm run build && npm run preview`, then manually screenshot Overview, Transactions, Insights, and Reports at desktop width, saving to `docs/screenshots/`.

- [ ] **Step 3: Commit**

```bash
git checkout develop && git pull && git checkout -b feat/release
git add -A
git commit -m "Add README with setup instructions, sample CSV schema, and screenshots"
```

---

### Task 20: Vercel deployment and final release

**Files:**
- No new files beyond Vercel's own config (created by the Vercel CLI/dashboard, not hand-written).

**Interfaces:**
- No new code interfaces; this is the deployment and release step.

- [ ] **Step 1: Push feat/release and open the PR into develop**

```bash
git push -u origin feat/release
gh pr create --base develop --head feat/release --title "README, sample CSV, release prep" --body "Documentation and screenshots for release."
```

Wait for CI, then:

```bash
gh pr merge feat/release --squash --delete-branch
```

- [ ] **Step 2: Re-confirm the GitHub account before the release PR**

Run: `gh auth status`
Expected: still `BongumusaMadulini`. If not, stop and ask before continuing.

- [ ] **Step 3: Open the final develop → main PR**

```bash
gh pr create --base main --head develop --title "Release: Pulse v1.0 MVP" --body "Full MVP: dashboard, insights, transactions, CSV import, reports, persistence."
```

Wait for CI, then:

```bash
gh pr merge --merge
```

(Use a merge commit, not squash, here, so `main`'s history preserves the PR structure of the release.)

- [ ] **Step 4: Deploy to Vercel**

```bash
npx vercel login
npx vercel link
npx vercel --prod
```

- [ ] **Step 5: Verify the live demo in a fresh browser session**

Open the deployed URL in a private/incognito window. Walk through: Overview loads with demo data, date range changes values, Transactions search/filter/sort work, CSV upload (using the downloaded sample CSV) updates the dashboard, Reports export/print work, refresh persists imported data, Reset to demo restores demo data.

- [ ] **Step 6: Update the README with the live demo URL and push directly to main-via-PR**

```bash
git checkout -b chore/readme-demo-url develop
# edit README.md live demo URL line
git add -A
git commit -m "Add live demo URL to README"
git push -u origin chore/readme-demo-url
gh pr create --base develop --head chore/readme-demo-url --title "Add live demo URL" --body "Fills in the Vercel URL after first deploy."
```

Wait for CI, merge into develop, then open and merge one more `develop` → `main` PR to carry the README update to production, repeating Steps 2–3 above.

---

## Self-Review Notes (completed during authoring)

- **Spec coverage:** Every spec section (§2 architecture, §3 data model, §4 screens, §5 visual direction, §6 git workflow, §7 build sequence, §8 out-of-scope, §9 acceptance checklist) maps to at least one task above. Out-of-scope items (§8) are deliberately not implemented anywhere in this plan.
- **Type consistency:** `Transaction`, `DateRange` (Task 5) are consumed unchanged by Tasks 6–17. `PeriodComparison`/`DashboardMetrics`/`CategoryTotal` (Task 7) are consumed unchanged by Tasks 8, 9, 11, 17. `Insight`/`InsightType` (Task 11) consumed unchanged by Task 12. `CsvParseResult`/`CsvRowError` (Task 14) consumed unchanged by Task 15. `PersistedState` (Task 16) matches the fields the context already holds (Task 5).
- **No placeholders:** every step above contains runnable code or an exact, checkable manual verification instruction — none deferred to "add appropriate X."
