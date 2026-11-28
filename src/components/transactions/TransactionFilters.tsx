import type { TransactionStatus } from "../../data/types";

export interface TransactionFilterState {
  search: string;
  category: string;
  status: TransactionStatus | "all";
}

export function TransactionFilters({
  value, onChange, categories,
}: { value: TransactionFilterState; onChange: (v: TransactionFilterState) => void; categories: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <input
        type="search"
        placeholder="Search customer or description"
        value={value.search}
        onChange={(e) => onChange({ ...value, search: e.target.value })}
        className="w-full rounded-md border border-subtle bg-elevated px-3 py-2 text-sm text-primary sm:w-64"
        aria-label="Search transactions"
      />
      <select
        value={value.category}
        onChange={(e) => onChange({ ...value, category: e.target.value })}
        className="rounded-md border border-subtle bg-elevated px-3 py-2 text-sm text-primary"
        aria-label="Filter by category"
      >
        <option value="all">All categories</option>
        {categories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
      <select
        value={value.status}
        onChange={(e) => onChange({ ...value, status: e.target.value as TransactionFilterState["status"] })}
        className="rounded-md border border-subtle bg-elevated px-3 py-2 text-sm text-primary"
        aria-label="Filter by status"
      >
        <option value="all">All statuses</option>
        <option value="completed">Completed</option>
        <option value="pending">Pending</option>
        <option value="cancelled">Cancelled</option>
      </select>
    </div>
  );
}
