// src/lib/storage.ts
import type { Transaction, DateRange } from "../data/types";

const KEY = "pulse:state:v1";

export interface PersistedState {
  transactions: Transaction[];
  isDemoData: boolean;
  dateRange: DateRange;
}

export function loadPersistedState(): PersistedState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedState;
  } catch {
    return null;
  }
}

export function savePersistedState(state: PersistedState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full (QuotaExceededError) or blocked (SecurityError): skip persisting
    // rather than throwing from a React effect and unmounting the app.
  }
}

export function clearPersistedState(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Storage unavailable: nothing to clear.
  }
}
