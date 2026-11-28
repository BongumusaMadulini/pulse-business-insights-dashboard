// src/lib/insights.ts
import type { Transaction, DateRange } from "../data/types";
import { computeDashboardMetrics, categoryBreakdown, filterByRange, previousRange } from "./metrics";
import { formatPercent, formatCurrencyZAR } from "./format";

export type InsightType = "positive" | "attention" | "opportunity";

export interface Insight {
  id: string;
  type: InsightType;
  headline: string;
  metric: string;
  explanation: string;
  action: string;
}

const EXPENSE_SHARE_THRESHOLD = 15; // percent, per spec §rule-based insight logic

export function generateInsights(transactions: Transaction[], range: DateRange): Insight[] {
  const current = filterByRange(transactions, range);
  if (current.length === 0) return [];

  const insights: Insight[] = [];
  const metrics = computeDashboardMetrics(transactions, range);

  // Revenue trend
  if (metrics.revenue.changePct === null) {
    insights.push({
      id: "revenue-trend",
      type: "opportunity",
      headline: "Revenue trend",
      metric: "Not enough data",
      explanation: "There is no prior period to compare against yet.",
      action: "Keep tracking; a trend will appear once a full prior period exists.",
    });
  } else {
    const up = metrics.revenue.changePct >= 0;
    insights.push({
      id: "revenue-trend",
      type: up ? "positive" : "attention",
      headline: up ? "Revenue is trending up" : "Revenue is trending down",
      metric: `${formatPercent(metrics.revenue.changePct)} vs previous period`,
      explanation: `Revenue moved from ${formatCurrencyZAR(metrics.revenue.previous ?? 0)} to ${formatCurrencyZAR(metrics.revenue.current)}.`,
      action: up ? "Review which categories drove the increase and reinforce them." : "Review which categories declined and investigate why.",
    });
  }

  // Top category
  const incomeCategories = categoryBreakdown(transactions, range, "income");
  if (incomeCategories.length > 0) {
    const top = incomeCategories[0];
    insights.push({
      id: "top-category",
      type: "positive",
      headline: "Top category",
      metric: `${top.pct}% of revenue`,
      explanation: `${top.category} contributed ${formatCurrencyZAR(top.total)}, the largest share of revenue this period.`,
      action: `Consider whether ${top.category} has capacity for further investment.`,
    });
  }

  // Expense watch
  const expenseCategories = categoryBreakdown(transactions, range, "expense");
  const previousExpenseCategories = categoryBreakdown(transactions, previousRange(range), "expense");
  for (const cat of expenseCategories) {
    const prevCat = previousExpenseCategories.find((c) => c.category === cat.category);
    if (cat.pct >= EXPENSE_SHARE_THRESHOLD || (prevCat && cat.total > prevCat.total * 1.15)) {
      insights.push({
        id: `expense-watch-${cat.category}`,
        type: "attention",
        headline: `Expense watch: ${cat.category}`,
        metric: `${cat.pct}% of expenses`,
        explanation: `${cat.category} is a significant or fast-growing cost this period (${formatCurrencyZAR(cat.total)}).`,
        action: `Review ${cat.category} spend for the period and confirm it is intentional.`,
      });
    }
  }

  // Low activity
  if (metrics.orders.changePct !== null && metrics.orders.changePct <= -0.2) {
    insights.push({
      id: "low-activity",
      type: "attention",
      headline: "Order volume has dropped",
      metric: `${formatPercent(metrics.orders.changePct)} vs previous period`,
      explanation: "Transaction volume fell meaningfully compared to the prior period.",
      action: "Check for seasonality, lost customers, or fulfillment issues.",
    });
  }

  return insights;
}
