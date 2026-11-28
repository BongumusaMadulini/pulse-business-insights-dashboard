export function formatCurrencyZAR(amount: number): string {
  const formatted = Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${amount < 0 ? "-" : ""}R${formatted}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDateDisplay(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day.toString().padStart(2, "0")} ${MONTHS[month - 1]} ${year}`;
}

export function formatPercent(ratio: number): string {
  const pct = ratio * 100;
  const sign = pct >= 0 ? "+" : "-";
  return `${sign}${Math.abs(pct).toFixed(1)}%`;
}
