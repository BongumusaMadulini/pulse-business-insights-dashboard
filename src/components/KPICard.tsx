// src/components/KPICard.tsx
import type { PeriodComparison } from "../lib/metrics";
import { formatPercent } from "../lib/format";

interface KPICardProps {
  label: string;
  comparison: PeriodComparison;
  format: (n: number) => string;
  /** When true, flips the positive/negative color logic (e.g. for metrics where a decrease is good, like Expenses). */
  invertColor?: boolean;
}

export function KPICard({ label, comparison, format, invertColor = false }: KPICardProps) {
  const rising = (comparison.changePct ?? 0) >= 0;
  const positive = invertColor ? !rising : rising;
  return (
    <div className="rounded-card border border-subtle bg-surface p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-primary">{format(comparison.current)}</p>
      <p className="mt-1 text-sm">
        {comparison.changePct === null ? (
          <span className="text-muted">Not enough data</span>
        ) : (
          <span className={positive ? "text-positive" : "text-negative"}>
            {formatPercent(comparison.changePct)} vs previous period
          </span>
        )}
      </p>
    </div>
  );
}
