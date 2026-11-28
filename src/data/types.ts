export type TransactionType = "income" | "expense";
export type TransactionStatus = "completed" | "pending" | "cancelled";

export interface Transaction {
  id: string;
  date: string; // ISO yyyy-mm-dd
  customer: string;
  category: string;
  description: string;
  amount: number; // always positive
  type: TransactionType;
  status: TransactionStatus;
}

export interface DateRange {
  start: string; // ISO date, inclusive
  end: string; // ISO date, inclusive
}
