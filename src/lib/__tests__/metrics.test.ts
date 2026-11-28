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

  it("yields previous 0 (not null) when prior period has only cancelled rows", () => {
    const txs = [
      tx({ date: "2026-11-05", amount: 500, type: "income", status: "completed" }),
      tx({ date: "2026-10-15", amount: 800, type: "income", status: "cancelled" }),
    ];
    const m = computeDashboardMetrics(txs, range);
    expect(m.revenue.previous).toBe(0);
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
