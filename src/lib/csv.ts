import Papa from "papaparse";
import type { Transaction, TransactionType, TransactionStatus } from "../data/types";

export interface CsvRowError {
  row: number;
  message: string;
}

export interface CsvParseResult {
  rows: Transaction[];
  errors: CsvRowError[];
  totalRows: number;
}

const REQUIRED_FIELDS = ["date", "customer", "category", "description", "amount", "type", "status"] as const;

const ALIASES: Record<string, string> = {
  date: "date", txn_date: "date", transactiondate: "date",
  customer: "customer", client: "customer",
  category: "category",
  description: "description", desc: "description", memo: "description",
  amount: "amount", value: "amount",
  type: "type", kind: "type",
  status: "status",
};

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/[\s_-]/g, "");
}

function mapHeaders(headers: string[]): { mapping: Record<string, string>; missing: string[] } {
  const mapping: Record<string, string> = {};
  for (const raw of headers) {
    const key = normalizeHeader(raw);
    const canonical = ALIASES[key];
    if (canonical) mapping[raw] = canonical;
  }
  const mappedCanonicals = new Set(Object.values(mapping));
  const missing = REQUIRED_FIELDS.filter((f) => !mappedCanonicals.has(f));
  return { mapping, missing };
}

function isValidDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

export function parseTransactionsCsv(csvText: string): CsvParseResult {
  const parsed = Papa.parse<Record<string, string>>(csvText, { header: true, skipEmptyLines: true });
  const headers = parsed.meta.fields ?? [];
  const { mapping, missing } = mapHeaders(headers);

  const errors: CsvRowError[] = [];
  for (const err of parsed.errors) {
    const rowNum = err.row !== undefined ? err.row + 2 : 0;
    errors.push({ row: rowNum, message: `Row ${err.row !== undefined ? rowNum : "?"}: ${err.message}` });
  }
  if (missing.length > 0) {
    errors.push({ row: 0, message: `Missing required column(s): ${missing.join(", ")}` });
    return { rows: [], errors, totalRows: parsed.data.length };
  }

  const rows: Transaction[] = [];
  parsed.data.forEach((raw, index) => {
    const rowNum = index + 2; // +1 for header row, +1 for 1-based
    const canonical: Record<string, string> = {};
    for (const field of REQUIRED_FIELDS) canonical[field] = "";
    for (const [rawHeader, value] of Object.entries(raw)) {
      const mapped = mapping[rawHeader];
      if (mapped) canonical[mapped] = (value ?? "").trim();
    }

    if (!isValidDate(canonical.date)) {
      errors.push({ row: rowNum, message: `Row ${rowNum}: date "${canonical.date}" is not a valid ISO date (yyyy-mm-dd)` });
      return;
    }
    const amount = Number(canonical.amount);
    if (!Number.isFinite(amount) || canonical.amount === "") {
      errors.push({ row: rowNum, message: `Row ${rowNum}: amount "${canonical.amount}" is not numeric` });
      return;
    }
    const type = canonical.type.toLowerCase();
    if (type !== "income" && type !== "expense") {
      errors.push({ row: rowNum, message: `Row ${rowNum}: type "${canonical.type}" must be "income" or "expense"` });
      return;
    }
    const status = canonical.status.toLowerCase();
    const validStatuses: TransactionStatus[] = ["completed", "pending", "cancelled"];
    if (!validStatuses.includes(status as TransactionStatus)) {
      errors.push({ row: rowNum, message: `Row ${rowNum}: status "${canonical.status}" must be completed, pending, or cancelled` });
      return;
    }

    rows.push({
      id: `csv-${rowNum}-${Date.now()}`,
      date: canonical.date,
      customer: canonical.customer,
      category: canonical.category,
      description: canonical.description,
      amount: Math.abs(amount),
      type: type as TransactionType,
      status: status as TransactionStatus,
    });
  });

  return { rows, errors, totalRows: parsed.data.length };
}

export function transactionsToCsv(transactions: Transaction[]): string {
  return Papa.unparse(
    transactions.map((t) => ({
      date: t.date, customer: t.customer, category: t.category,
      description: t.description, amount: t.amount, type: t.type, status: t.status,
    })),
  );
}
