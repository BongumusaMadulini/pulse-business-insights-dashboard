// src/pages/Overview.tsx
import { useTransactions } from "../state/TransactionsContext";
import { computeDashboardMetrics } from "../lib/metrics";
import { formatCurrencyZAR } from "../lib/format";
import { KPICard } from "../components/KPICard";
import { DateRangePicker } from "../components/DateRangePicker";

export function Overview() {
  const { transactions, dateRange, setDateRange } = useTransactions();
  const metrics = computeDashboardMetrics(transactions, dateRange);
  const count = (n: number) => n.toString();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-primary">Overview</h1>
        <DateRangePicker value={dateRange} onChange={setDateRange} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPICard label="Revenue" comparison={metrics.revenue} format={formatCurrencyZAR} />
        <KPICard label="Expenses" comparison={metrics.expenses} format={formatCurrencyZAR} />
        <KPICard label="Net profit" comparison={metrics.netProfit} format={formatCurrencyZAR} />
        <KPICard label="Orders" comparison={metrics.orders} format={count} />
      </div>
    </div>
  );
}
