import type { Config } from "tailwindcss";
import { palette } from "./src/lib/theme";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        app: palette.bg,
        surface: palette.surface,
        elevated: palette.elevated,
        subtle: palette.border,
        primary: palette.text,
        muted: palette.textMuted,
        accent: palette.accent,
        positive: palette.positive,
        warning: palette.warning,
        negative: palette.negative,
      },
      borderRadius: {
        card: "12px",
      },
    },
  },
  plugins: [],
} satisfies Config;
