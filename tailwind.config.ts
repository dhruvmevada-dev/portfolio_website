import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F6F7F4",
        ink: "#10131C",
        muted: "#5B6270",
        line: "#DEE1D9",
        panel: "#EDEEE9",
        flutter: "#2F6FED",
        unity: "#FF7A45",
        "flutter-dim": "#E7EEFD",
        "unity-dim": "#FFE8DC",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      backgroundImage: {
        blueprint:
          "linear-gradient(rgba(47,111,237,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(47,111,237,0.10) 1px, transparent 1px)",
        "blueprint-dark":
          "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "32px 32px",
      },
      maxWidth: {
        content: "1180px",
      },
      boxShadow: {
        glow: "0 8px 30px rgba(47,111,237,0.18)",
        soft: "0 1px 2px rgba(16,19,28,0.04), 0 12px 24px -12px rgba(16,19,28,0.12)",
      },
      borderRadius: {
        xl2: "1.1rem",
      },
    },
  },
  plugins: [],
};
export default config;
