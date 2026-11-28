import { useState } from "react";
import type { Transaction } from "../../data/types";
import { formatCurrencyZAR, formatDateDisplay } from "../../lib/format";
import { ArrowUp, ArrowDown } from "lucide-react";
import { EmptyState } from "../EmptyState";

type SortKey = "date" | "amount";

export function TransactionsTable({ transactions }: { transactions: Transaction[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  if (transactions.length === 0) {
    return <EmptyState title="No matching transactions" description="Try clearing your search or filters." />;
  }

  const sorted = [...transactions].sort((a, b) => {
    const dir = sortDir === "asc" ? 1 : -1;
    if (sortKey === "date") return a.date.localeCompare(b.date) * dir;
    return (a.amount - b.amount) * dir;
  });

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  function headerButton(key: SortKey, label: string) {
    const active = sortKey === key;
    return (
      <button
        type="button"
        onClick={() => toggleSort(key)}
        className="flex items-center gap-1 text-left text-xs font-medium uppercase tracking-wide text-muted hover:text-primary"
      >
        {label}
        {active && (sortDir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
      </button>
    );
  }

  return (
    <div className="overflow-x-auto rounded-card border border-subtle bg-surface">
      <table className="min-w-full divide-y divide-subtle text-sm">
        <thead>
          <tr>
            <th className="px-4 py-3">{headerButton("date", "Date")}</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">Customer</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">Category</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">Status</th>
            <th className="px-4 py-3">{headerButton("amount", "Amount")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-subtle">
          {sorted.map((t) => (
            <tr key={t.id}>
              <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDateDisplay(t.date)}</td>
              <td className="whitespace-nowrap px-4 py-3 text-primary">{t.customer}</td>
              <td className="whitespace-nowrap px-4 py-3 text-muted">{t.category}</td>
              <td className="whitespace-nowrap px-4 py-3 capitalize text-muted">{t.status}</td>
              <td className={`whitespace-nowrap px-4 py-3 text-right font-medium ${t.type === "income" ? "text-positive" : "text-negative"}`}>
                {t.type === "income" ? "+" : "-"}{formatCurrencyZAR(t.amount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
