// src/lib/storage.ts
import type { Transaction, DateRange } from "../data/types";

const KEY = "pulse:state:v1";

export interface PersistedState {
  transactions: Transaction[];
  isDemoData: boolean;
  dateRange: DateRange;
}

export function loadPersistedState(): PersistedState | null {
  const raw = localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PersistedState;
  } catch {
    return null;
  }
}

export function savePersistedState(state: PersistedState): void {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function clearPersistedState(): void {
  localStorage.removeItem(KEY);
}
