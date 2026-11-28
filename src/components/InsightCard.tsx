// src/components/InsightCard.tsx
import type { Insight, InsightType } from "../lib/insights";
import { TrendingUp, AlertTriangle, Lightbulb, type LucideIcon } from "lucide-react";

const TYPE_META: Record<InsightType, { icon: LucideIcon; color: string; border: string; label: string }> = {
  positive: { icon: TrendingUp, color: "text-positive", border: "border-l-positive", label: "Positive" },
  attention: { icon: AlertTriangle, color: "text-warning", border: "border-l-warning", label: "Attention" },
  opportunity: { icon: Lightbulb, color: "text-accent", border: "border-l-accent", label: "Opportunity" },
};

export function InsightCard({ insight }: { insight: Insight }) {
  const meta = TYPE_META[insight.type];
  const Icon = meta.icon;
  return (
    <div className={`rounded-card border border-subtle border-l-4 bg-surface p-5 ${meta.border}`}>
      <div className={`flex items-center gap-2 text-xs font-medium ${meta.color}`}>
        <Icon size={14} />
        {meta.label}
      </div>
      <h3 className="mt-2 text-base font-semibold text-primary">{insight.headline}</h3>
      <p className="mt-1 text-sm text-muted">{insight.metric}</p>
      <p className="mt-2 text-sm text-primary">{insight.explanation}</p>
      <p className="mt-2 text-sm text-accent">Next step: {insight.action}</p>
    </div>
  );
}
