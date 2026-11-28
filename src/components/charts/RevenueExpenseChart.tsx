import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { palette } from "../../lib/theme";
import { formatDateDisplay, formatCurrencyZAR } from "../../lib/format";

export function RevenueExpenseChart({ data }: { data: { date: string; revenue: number; expenses: number }[] }) {
  if (data.length === 0) {
    return <p className="p-6 text-sm text-muted">No transactions in this period.</p>;
  }
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke={palette.border} strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={formatDateDisplay}
          stroke={palette.textMuted}
          fontSize={12}
          tickLine={false}
        />
        <YAxis stroke={palette.textMuted} fontSize={12} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{ background: palette.elevated, border: `1px solid ${palette.border}`, borderRadius: 8 }}
          labelFormatter={(d) => formatDateDisplay(d as string)}
          formatter={(v) => formatCurrencyZAR(Number(v))}
        />
        <Area type="monotone" dataKey="revenue" stroke={palette.positive} fill={palette.positive} fillOpacity={0.15} name="Revenue" />
        <Area type="monotone" dataKey="expenses" stroke={palette.negative} fill={palette.negative} fillOpacity={0.12} name="Expenses" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
