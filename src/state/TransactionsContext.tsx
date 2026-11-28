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
  importTransactions: (rows: Transaction[]) => void;
}

const TransactionsContext = createContext<TransactionsContextValue | null>(null);

export function TransactionsProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(demoTransactions);
  const [isDemoData, setIsDemoData] = useState(true);
  const [dateRange, setDateRange] = useState<DateRange>(defaultRange());

  function importTransactions(rows: Transaction[]) {
    setTransactions(rows);
    setIsDemoData(false);
  }

  const value = useMemo(
    () => ({ transactions, setTransactions, isDemoData, setIsDemoData, dateRange, setDateRange, importTransactions }),
    [transactions, isDemoData, dateRange],
  );

  return <TransactionsContext.Provider value={value}>{children}</TransactionsContext.Provider>;
}

export function useTransactions() {
  const ctx = useContext(TransactionsContext);
  if (!ctx) throw new Error("useTransactions must be used within TransactionsProvider");
  return ctx;
}
