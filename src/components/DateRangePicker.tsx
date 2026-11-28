// src/components/DateRangePicker.tsx
import type { DateRange } from "../data/types";

const PRESETS: { label: string; days: number }[] = [
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
];

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export function DateRangePicker({ value, onChange }: { value: DateRange; onChange: (r: DateRange) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {PRESETS.map((p) => (
        <button
          key={p.label}
          type="button"
          onClick={() => onChange({ start: isoDaysAgo(p.days), end: new Date().toISOString().slice(0, 10) })}
          className="rounded-md border border-subtle px-3 py-1.5 text-sm text-muted hover:border-accent hover:text-primary"
        >
          {p.label}
        </button>
      ))}
      <label className="flex items-center gap-2 text-sm text-muted">
        From
        <input
          type="date"
          value={value.start}
          onChange={(e) => onChange({ ...value, start: e.target.value })}
          className="rounded-md border border-subtle bg-elevated px-2 py-1 text-primary"
        />
      </label>
      <label className="flex items-center gap-2 text-sm text-muted">
        To
        <input
          type="date"
          value={value.end}
          onChange={(e) => onChange({ ...value, end: e.target.value })}
          className="rounded-md border border-subtle bg-elevated px-2 py-1 text-primary"
        />
      </label>
    </div>
  );
}
