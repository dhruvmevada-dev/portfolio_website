import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F5F6F3",
        panel: "#EDEEE9",
        ink: "#10131A",
        muted: "#5B6270",
        line: "#D8DAD3",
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
          "linear-gradient(#D8DAD3 1px, transparent 1px), linear-gradient(90deg, #D8DAD3 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "32px 32px",
      },
      maxWidth: {
        content: "1180px",
      },
    },
  },
  plugins: [],
};
export default config;
