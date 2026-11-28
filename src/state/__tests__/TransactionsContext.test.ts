import { describe, it, expect } from "vitest";
import { rangeCoveringLatest } from "../TransactionsContext";
import type { Transaction } from "../../data/types";

function tx(date: string): Transaction {
  return {
    id: `t-${date}`,
    date,
    customer: "C",
    category: "General",
    description: "d",
    amount: 100,
    type: "income",
    status: "completed",
  };
}

function toLocalIso(d: Date): string {
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, "0");
  const day = d.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${day}`;
}

describe("rangeCoveringLatest", () => {
  it("falls back to a range ending today when the array is empty", () => {
    const range = rangeCoveringLatest([], 30);
    expect(range.end).toBe(toLocalIso(new Date()));
    const start = new Date(range.start + "T00:00:00");
    const end = new Date(range.end + "T00:00:00");
    const diffDays = Math.round((end.getTime() - start.getTime()) / 86400000);
    expect(diffDays).toBe(29);
  });

  it("anchors a 30-day window to the latest transaction date, regardless of array order", () => {
    const txs = [tx("2026-09-03"), tx("2026-11-26"), tx("2026-10-14")];
    const range = rangeCoveringLatest(txs, 30);
    expect(range.end).toBe("2026-11-26");
    expect(range.start).toBe("2026-10-28");
  });

  it("supports a different window size (e.g. 7 days) anchored to the max date", () => {
    const txs = [tx("2026-11-01"), tx("2026-11-05")];
    const range = rangeCoveringLatest(txs, 7);
    expect(range.end).toBe("2026-11-05");
    expect(range.start).toBe("2026-10-30");
  });
});
