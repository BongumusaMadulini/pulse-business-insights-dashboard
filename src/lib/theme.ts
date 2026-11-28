export const palette = {
  bg: "#0B1220",
  surface: "#111C2D",
  elevated: "#172438",
  border: "#26364A",
  text: "#F4F7FA",
  textMuted: "#91A3B7",
  accent: "#55C2C8",
  positive: "#36B37E",
  warning: "#E6A84A",
  negative: "#E06C75",
} as const;

export type PaletteKey = keyof typeof palette;
