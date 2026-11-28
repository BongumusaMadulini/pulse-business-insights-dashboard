// src/pages/Reports.tsx
import { useTransactions } from "../state/TransactionsContext";
import { computeDashboardMetrics, categoryBreakdown, filterByRange } from "../lib/metrics";
import { transactionsToCsv } from "../lib/csv";
import { formatCurrencyZAR, formatDateDisplay } from "../lib/format";
import { DateRangePicker } from "../components/DateRangePicker";
import { Printer, Download } from "lucide-react";

export function Reports() {
  const { transactions, dateRange, setDateRange } = useTransactions();
  const scoped = filterByRange(transactions, dateRange);
  const metrics = computeDashboardMetrics(transactions, dateRange);
  const categories = categoryBreakdown(transactions, dateRange, "income");

  function exportCsv() {
    const csv = transactionsToCsv(scoped);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pulse-report-${dateRange.start}-to-${dateRange.end}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-6 print:gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <h1 className="text-2xl font-semibold text-primary">Reports</h1>
        <div className="flex items-center gap-3">
          <DateRangePicker value={dateRange} onChange={setDateRange} />
          <button type="button" onClick={exportCsv} className="flex items-center gap-2 rounded-md border border-subtle px-3 py-2 text-sm text-muted hover:text-primary">
            <Download size={16} /> Export CSV
          </button>
          <button type="button" onClick={() => window.print()} className="flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-medium text-app">
            <Printer size={16} /> Print
          </button>
        </div>
      </div>

      <div className="hidden print:block">
        <h1 className="text-xl font-semibold">Pulse business report</h1>
        <p className="text-sm">{formatDateDisplay(dateRange.start)} to {formatDateDisplay(dateRange.end)}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 print:grid-cols-4">
        {[
          ["Revenue", metrics.revenue.current],
          ["Expenses", metrics.expenses.current],
          ["Net profit", metrics.netProfit.current],
        ].map(([label, value]) => (
          <div key={label as string} className="rounded-card border border-subtle bg-surface p-4 print:border-black print:bg-white">
            <p className="text-sm text-muted print:text-black">{label}</p>
            <p className="text-xl font-semibold text-primary print:text-black">{formatCurrencyZAR(value as number)}</p>
          </div>
        ))}
        <div className="rounded-card border border-subtle bg-surface p-4 print:border-black print:bg-white">
          <p className="text-sm text-muted print:text-black">Orders</p>
          <p className="text-xl font-semibold text-primary print:text-black">{metrics.orders.current}</p>
        </div>
      </div>
      <p className="text-xs text-muted print:text-black">Totals exclude pending and cancelled transactions.</p>

      <div className="rounded-card border border-subtle bg-surface p-4 print:border-black print:bg-white">
        <h2 className="mb-2 text-sm font-medium text-muted print:text-black">Revenue by category</h2>
        <table className="w-full text-sm">
          <tbody>
            {categories.length === 0 && (
              <tr>
                <td className="py-1 text-muted print:text-black">No revenue in this period.</td>
              </tr>
            )}
            {categories.map((c) => (
              <tr key={c.category} className="border-b border-subtle last:border-0 print:border-black">
                <td className="py-1 text-primary print:text-black">{c.category}</td>
                <td className="py-1 text-right text-primary print:text-black">{formatCurrencyZAR(c.total)}</td>
                <td className="py-1 pl-3 text-right text-muted print:text-black">{c.pct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
