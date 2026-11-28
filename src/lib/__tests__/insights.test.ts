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
