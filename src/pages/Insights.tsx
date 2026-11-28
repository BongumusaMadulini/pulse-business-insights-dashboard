// src/pages/Insights.tsx
import { useTransactions } from "../state/TransactionsContext";
import { generateInsights } from "../lib/insights";
import { InsightCard } from "../components/InsightCard";

export function Insights() {
  const { transactions, dateRange } = useTransactions();
  const insights = generateInsights(transactions, dateRange);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold text-primary">Insights</h1>
      {insights.length === 0 ? (
        <p className="text-sm text-muted">No insights yet for this period. Try a wider date range.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {insights.map((i) => (
            <InsightCard key={i.id} insight={i} />
          ))}
        </div>
      )}
    </div>
  );
}
