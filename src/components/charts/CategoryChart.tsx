import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { palette } from "../../lib/theme";
import { formatCurrencyZAR } from "../../lib/format";
import type { CategoryTotal } from "../../lib/metrics";

const BAR_COLORS = [palette.accent, palette.positive, palette.warning, palette.textMuted, palette.negative];

export function CategoryChart({ data }: { data: CategoryTotal[] }) {
  if (data.length === 0) {
    return <p className="p-6 text-sm text-muted">No category data in this period.</p>;
  }
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} layout="vertical" margin={{ left: 16 }}>
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="category" stroke={palette.textMuted} fontSize={12} width={100} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{ background: palette.elevated, border: `1px solid ${palette.border}`, borderRadius: 8 }}
          formatter={(v) => formatCurrencyZAR(Number(v))}
        />
        <Bar dataKey="total" radius={[0, 6, 6, 0]}>
          {data.map((entry, i) => (
            <Cell key={entry.category} fill={BAR_COLORS[i % BAR_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
