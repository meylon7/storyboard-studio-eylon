import type { Config } from "tailwindcss";

// Forge theme — כתום-דארק. ה-tokens מוגדרים כ-CSS variables ב-src/index.css
// וממופים כאן כדי לאפשר שימוש ב-classes כמו bg-surface / text-accent.
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        bg2: "var(--bg2)",
        surface: "var(--surface)",
        surface2: "var(--surface2)",
        border: "var(--border)",
        borderSoft: "var(--border-soft)",
        accent: "var(--accent)",
        accentBright: "var(--accent-bright)",
        accentDeep: "var(--accent-deep)",
        onAccent: "var(--on-accent)",
        text: "var(--text)",
        textMuted: "var(--text-muted)",
        textFaint: "var(--text-faint)",
        green: "var(--green)",
      },
      fontFamily: {
        sans: ["Heebo", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "Menlo", "monospace"],
      },
      borderRadius: {
        card: "20px",
      },
      boxShadow: {
        glow: "0 6px 20px var(--accent-glow)",
      },
    },
  },
  plugins: [],
} satisfies Config;
