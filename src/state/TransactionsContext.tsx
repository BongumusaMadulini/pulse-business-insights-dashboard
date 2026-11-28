import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Transaction, DateRange } from "../data/types";
import { demoTransactions } from "../data/demoTransactions";
import { loadPersistedState, savePersistedState, clearPersistedState } from "../lib/storage";

function toLocalIso(d: Date): string {
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, "0");
  const day = d.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Returns a `days`-wide date range ending on the latest transaction date in
 * `transactions`. Falls back to a range ending today when `transactions` is
 * empty, so the dashboard never anchors to a date no data can ever match.
 */
export function rangeCoveringLatest(transactions: Transaction[], days: number): DateRange {
  let latestIso: string | null = null;
  for (const t of transactions) {
    if (latestIso === null || t.date > latestIso) latestIso = t.date;
  }
  const end = latestIso ? new Date(latestIso + "T00:00:00") : new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - (days - 1));
  return { start: toLocalIso(start), end: toLocalIso(end) };
}

interface TransactionsContextValue {
  transactions: Transaction[];
  setTransactions: (t: Transaction[]) => void;
  isDemoData: boolean;
  setIsDemoData: (v: boolean) => void;
  dateRange: DateRange;
  setDateRange: (r: DateRange) => void;
  importTransactions: (rows: Transaction[]) => void;
  resetToDemo: () => void;
}

const TransactionsContext = createContext<TransactionsContextValue | null>(null);

export function TransactionsProvider({ children }: { children: ReactNode }) {
  const persisted = loadPersistedState();
  const [transactions, setTransactions] = useState<Transaction[]>(persisted?.transactions ?? demoTransactions);
  const [isDemoData, setIsDemoData] = useState<boolean>(persisted?.isDemoData ?? true);
  const [dateRange, setDateRange] = useState<DateRange>(
    persisted?.dateRange ?? rangeCoveringLatest(demoTransactions, 30),
  );

  useEffect(() => {
    if (isDemoData) {
      clearPersistedState();
    } else {
      savePersistedState({ transactions, isDemoData, dateRange });
    }
  }, [transactions, isDemoData, dateRange]);

  function importTransactions(rows: Transaction[]) {
    setTransactions(rows);
    setIsDemoData(false);
    setDateRange(rangeCoveringLatest(rows, 30));
  }

  function resetToDemo() {
    clearPersistedState();
    setTransactions(demoTransactions);
    setIsDemoData(true);
    setDateRange(rangeCoveringLatest(demoTransactions, 30));
  }

  const value = useMemo(
    () => ({ transactions, setTransactions, isDemoData, setIsDemoData, dateRange, setDateRange, importTransactions, resetToDemo }),
    [transactions, isDemoData, dateRange],
  );

  return <TransactionsContext.Provider value={value}>{children}</TransactionsContext.Provider>;
}

export function useTransactions() {
  const ctx = useContext(TransactionsContext);
  if (!ctx) throw new Error("useTransactions must be used within TransactionsProvider");
  return ctx;
}
