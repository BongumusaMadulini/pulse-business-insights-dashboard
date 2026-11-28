// src/components/RecentTransactions.tsx
import type { Transaction } from "../data/types";
import { formatCurrencyZAR, formatDateDisplay } from "../lib/format";
import { CheckCircle2, Clock, XCircle } from "lucide-react";

const STATUS_META = {
  completed: { icon: CheckCircle2, color: "text-positive", label: "Completed" },
  pending: { icon: Clock, color: "text-warning", label: "Pending" },
  cancelled: { icon: XCircle, color: "text-negative", label: "Cancelled" },
} as const;

export function RecentTransactions({ transactions }: { transactions: Transaction[] }) {
  const recent = [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);

  if (recent.length === 0) {
    return <p className="p-6 text-sm text-muted">No transactions yet.</p>;
  }

  return (
    <ul className="divide-y divide-subtle">
      {recent.map((t) => {
        const meta = STATUS_META[t.status];
        const Icon = meta.icon;
        return (
          <li key={t.id} className="flex items-center justify-between gap-4 py-3">
            <div>
              <p className="text-sm font-medium text-primary">{t.customer}</p>
              <p className="text-xs text-muted">
                {t.category} &middot; {formatDateDisplay(t.date)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`flex items-center gap-1 text-xs ${meta.color}`}>
                <Icon size={14} />
                {meta.label}
              </span>
              <span className={`text-sm font-medium ${t.type === "income" ? "text-positive" : "text-negative"}`}>
                {t.type === "income" ? "+" : "-"}{formatCurrencyZAR(t.amount)}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
