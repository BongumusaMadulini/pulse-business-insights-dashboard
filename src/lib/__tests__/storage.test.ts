// src/lib/__tests__/storage.test.ts
import { describe, it, expect, beforeEach } from "vitest";
import { loadPersistedState, savePersistedState, clearPersistedState } from "../storage";

beforeEach(() => localStorage.clear());

describe("storage", () => {
  it("returns null when nothing has been saved", () => {
    expect(loadPersistedState()).toBeNull();
  });

  it("round-trips saved state", () => {
    const state = {
      transactions: [{ id: "1", date: "2026-11-01", customer: "A", category: "B", description: "C", amount: 10, type: "income" as const, status: "completed" as const }],
      isDemoData: false,
      dateRange: { start: "2026-11-01", end: "2026-11-30" },
    };
    savePersistedState(state);
    expect(loadPersistedState()).toEqual(state);
  });

  it("clears saved state", () => {
    savePersistedState({ transactions: [], isDemoData: true, dateRange: { start: "2026-11-01", end: "2026-11-30" } });
    clearPersistedState();
    expect(loadPersistedState()).toBeNull();
  });

  it("returns null and does not throw on corrupted JSON", () => {
    localStorage.setItem("pulse:state:v1", "{not json");
    expect(loadPersistedState()).toBeNull();
  });
});
