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

function isQualifying(t: Transaction): boolean {
  return t.status !== "cancelled" && t.status !== "pending";
}

function qualifying(transactions: Transaction[], type: Transaction["type"]): Transaction[] {
  return transactions.filter((t) => t.type === type && isQualifying(t));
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
    if (!isQualifying(t)) continue;
    const entry = byDate.get(t.date) ?? { revenue: 0, expenses: 0 };
    if (t.type === "income") entry.revenue += t.amount;
    else entry.expenses += t.amount;
    byDate.set(t.date, entry);
  }
  return [...byDate.entries()]
    .map(([date, v]) => ({ date, ...v }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
