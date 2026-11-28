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

  it("does not say fast-growing when expense watch fires on share alone", () => {
    const txs = [
      tx({ date: "2026-11-05", type: "expense", category: "Rent", amount: 900 }),
      tx({ date: "2026-11-06", type: "expense", category: "Fuel", amount: 100 }),
    ];
    const watch = generateInsights(txs, range).find((i) => i.headline === "Expense watch: Rent");
    expect(watch).toBeDefined();
    expect(watch?.explanation).not.toMatch(/fast-growing/i);
    expect(watch?.metric).toMatch(/% of expenses/);
  });

  it("states the actual growth when expense watch fires on growth alone", () => {
    const txs = [
      tx({ date: "2026-10-10", type: "expense", category: "Fuel", amount: 100 }),
      tx({ date: "2026-10-11", type: "expense", category: "Misc", amount: 1000 }),
      tx({ date: "2026-11-05", type: "expense", category: "Fuel", amount: 120 }),
      tx({ date: "2026-11-06", type: "expense", category: "Misc", amount: 1000 }),
    ];
    const watch = generateInsights(txs, range).find((i) => i.headline === "Expense watch: Fuel");
    expect(watch).toBeDefined();
    expect(watch?.explanation).toMatch(/grew \+20\.0% vs the prior period/);
    expect(watch?.explanation).not.toMatch(/significant share/i);
    expect(watch?.metric).toMatch(/\+20\.0%/);
  });

  it("does not say no prior period when prior-period revenue is a known zero", () => {
    const txs = [
      tx({ date: "2026-10-10", type: "expense", amount: 200 }),
      tx({ date: "2026-11-05", type: "income", amount: 500 }),
    ];
    const trend = generateInsights(txs, range).find((i) => i.headline === "Revenue trend");
    expect(trend?.explanation).not.toMatch(/no prior period/i);
    expect(trend?.explanation).toMatch(/R0\.00 in the prior period/);
    expect(trend?.metric).not.toMatch(/not enough data/i);
  });
});
