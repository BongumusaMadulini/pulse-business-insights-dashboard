import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Transaction, DateRange } from "../data/types";
import { demoTransactions } from "../data/demoTransactions";
import { loadPersistedState, savePersistedState, clearPersistedState } from "../lib/storage";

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
  resetToDemo: () => void;
}

const TransactionsContext = createContext<TransactionsContextValue | null>(null);

export function TransactionsProvider({ children }: { children: ReactNode }) {
  const persisted = loadPersistedState();
  const [transactions, setTransactions] = useState<Transaction[]>(persisted?.transactions ?? demoTransactions);
  const [isDemoData, setIsDemoData] = useState<boolean>(persisted?.isDemoData ?? true);
  const [dateRange, setDateRange] = useState<DateRange>(persisted?.dateRange ?? defaultRange());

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
  }

  function resetToDemo() {
    clearPersistedState();
    setTransactions(demoTransactions);
    setIsDemoData(true);
    setDateRange(defaultRange());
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
