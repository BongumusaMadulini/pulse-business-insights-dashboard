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
