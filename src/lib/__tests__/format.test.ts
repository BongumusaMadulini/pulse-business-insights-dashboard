import { describe, it, expect } from "vitest";
import { formatCurrencyZAR, formatDateDisplay, formatPercent } from "../format";

describe("formatCurrencyZAR", () => {
  it("formats positive amounts with R prefix and thousands separators", () => {
    expect(formatCurrencyZAR(12000)).toBe("R12,000.00");
  });
  it("formats zero", () => {
    expect(formatCurrencyZAR(0)).toBe("R0.00");
  });
});

describe("formatDateDisplay", () => {
  it("formats an ISO date as a readable day/month/year", () => {
    expect(formatDateDisplay("2026-11-07")).toBe("07 Nov 2026");
  });
});

describe("formatPercent", () => {
  it("formats a ratio as a signed percentage", () => {
    expect(formatPercent(0.125)).toBe("+12.5%");
    expect(formatPercent(-0.04)).toBe("-4.0%");
  });
});
