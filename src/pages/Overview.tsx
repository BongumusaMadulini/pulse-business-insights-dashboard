// src/pages/Overview.tsx
import { useTransactions } from "../state/TransactionsContext";
import { computeDashboardMetrics, dailyTotals, categoryBreakdown } from "../lib/metrics";
import { formatCurrencyZAR } from "../lib/format";
import { KPICard } from "../components/KPICard";
import { DateRangePicker } from "../components/DateRangePicker";
import { RevenueExpenseChart } from "../components/charts/RevenueExpenseChart";
import { CategoryChart } from "../components/charts/CategoryChart";
import { RecentTransactions } from "../components/RecentTransactions";
import { generateInsights } from "../lib/insights";
import { InsightCard } from "../components/InsightCard";

export function Overview() {
  const { transactions, dateRange, setDateRange } = useTransactions();
  const metrics = computeDashboardMetrics(transactions, dateRange);
  const trend = dailyTotals(transactions, dateRange);
  const categories = categoryBreakdown(transactions, dateRange, "income");
  const insightPreview = generateInsights(transactions, dateRange).slice(0, 2);
  const count = (n: number) => n.toString();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-primary">Overview</h1>
        <DateRangePicker value={dateRange} onChange={setDateRange} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPICard label="Revenue" comparison={metrics.revenue} format={formatCurrencyZAR} />
        <KPICard label="Expenses" comparison={metrics.expenses} format={formatCurrencyZAR} invertColor />
        <KPICard label="Net profit" comparison={metrics.netProfit} format={formatCurrencyZAR} />
        <KPICard label="Orders" comparison={metrics.orders} format={count} />
      </div>
      <p className="text-xs text-muted">Totals exclude pending and cancelled transactions.</p>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-card border border-subtle bg-surface p-5">
          <h2 className="mb-2 text-sm font-medium text-muted">Revenue vs expenses</h2>
          <RevenueExpenseChart data={trend} />
        </div>
        <div className="rounded-card border border-subtle bg-surface p-5">
          <h2 className="mb-2 text-sm font-medium text-muted">Revenue by category</h2>
          <CategoryChart data={categories} />
        </div>
      </div>
      <div className="rounded-card border border-subtle bg-surface p-5">
        <h2 className="mb-2 text-sm font-medium text-muted">Recent transactions</h2>
        <RecentTransactions transactions={transactions} />
      </div>
      {insightPreview.length > 0 && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {insightPreview.map((i) => (
            <InsightCard key={i.id} insight={i} />
          ))}
        </div>
      )}
    </div>
  );
}
