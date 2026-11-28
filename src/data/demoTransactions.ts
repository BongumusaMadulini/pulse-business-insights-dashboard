import type { Transaction } from "./types";

let seq = 0;
const id = () => `demo-${(seq++).toString().padStart(4, "0")}`;

function t(
  date: string, customer: string, category: string, description: string,
  amount: number, type: Transaction["type"], status: Transaction["status"] = "completed",
): Transaction {
  return { id: id(), date, customer, category, description, amount, type, status };
}

export const demoTransactions: Transaction[] = [
  t("2026-09-03", "Thuli Nkosi", "Consulting", "Strategy workshop", 8500, "income"),
  t("2026-09-05", "Signal Supplies", "Software", "Design tool subscription", 1200, "expense"),
  t("2026-09-08", "Mandla Dube", "Retail", "Bulk stationery order", 3400, "income"),
  t("2026-09-12", "Metro Logistics", "Shipping", "Courier batch", 980, "expense"),
  t("2026-09-18", "Lebo Mahlangu", "Consulting", "Monthly retainer", 12000, "income"),
  t("2026-09-21", "Thuli Nkosi", "Consulting", "Follow-up session", 2600, "income", "pending"),
  t("2026-09-27", "Office Rentals Ltd", "Rent", "Studio rent", 9500, "expense"),
  t("2026-10-02", "Naledi Botha", "Retail", "Custom order", 5200, "income"),
  t("2026-10-06", "Signal Supplies", "Software", "Design tool subscription", 1200, "expense"),
  t("2026-10-09", "Mandla Dube", "Retail", "Reorder, cancelled", 3400, "income", "cancelled"),
  t("2026-10-14", "Lebo Mahlangu", "Consulting", "Monthly retainer", 12000, "income"),
  t("2026-10-17", "City Power Co", "Utilities", "Electricity", 2100, "expense"),
  t("2026-10-22", "Zanele Khumalo", "Retail", "Wholesale order", 7600, "income"),
  t("2026-10-25", "Metro Logistics", "Shipping", "Courier batch", 1040, "expense"),
  t("2026-10-29", "Office Rentals Ltd", "Rent", "Studio rent", 9500, "expense"),
  t("2026-11-03", "Thuli Nkosi", "Consulting", "Quarterly review", 9200, "income"),
  t("2026-11-07", "Naledi Botha", "Retail", "Custom order", 4800, "income"),
  t("2026-11-11", "Signal Supplies", "Software", "Design tool subscription", 1350, "expense"),
  t("2026-11-15", "Zanele Khumalo", "Retail", "Wholesale order", 6100, "income"),
  t("2026-11-18", "Marketing Collective", "Marketing", "Ad campaign", 4600, "expense"),
  t("2026-11-21", "Lebo Mahlangu", "Consulting", "Monthly retainer", 12000, "income"),
  t("2026-11-24", "City Power Co", "Utilities", "Electricity", 2300, "expense"),
  t("2026-11-26", "Mandla Dube", "Retail", "Bulk stationery order", 3900, "income", "pending"),
];
