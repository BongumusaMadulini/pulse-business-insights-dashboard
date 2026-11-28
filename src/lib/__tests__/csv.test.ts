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

  it("surfaces Papa Parse's own errors when an unterminated quote swallows lines", () => {
    const csv = `${HEADER}\n2026-11-01,"Thuli Nkosi,Consulting,Session,500,income,completed\n2026-11-02,B,C,D,100,income,completed\n2026-11-03,E,F,G,200,expense,completed`;
    const result = parseTransactionsCsv(csv);
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors.some((e) => /unterminated/i.test(e.message))).toBe(true);
  });

  it("reports a readable error for a short row missing type/status values instead of throwing", () => {
    // Only 5 fields supplied for 7 headers: `type` and `status` are left
    // undefined by Papa Parse, which previously crashed .toLowerCase() calls.
    const csv = `${HEADER}\n2026-11-01,A,B,C,100`;
    expect(() => parseTransactionsCsv(csv)).not.toThrow();
    const result = parseTransactionsCsv(csv);
    expect(result.rows).toHaveLength(0);
    expect(result.errors.length).toBeGreaterThanOrEqual(1);
    expect(result.errors.some((e) => /type/i.test(e.message))).toBe(true);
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
