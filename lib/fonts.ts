import { Fredoka, Inter, JetBrains_Mono, Nunito, Space_Grotesk } from "next/font/google";

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "700"],
  display: "swap",
});

const fredoka = Fredoka({
  subsets: ["latin"],
  variable: "--font-game",
  weight: ["500", "600", "700"],
  display: "swap",
});
const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-text",
  weight: ["600", "700", "800"],
  display: "swap",
});

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
  display: "swap",
});
const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });

/** Class names that make each design's fonts available as CSS variables. */
export const worldFonts = `${mono.variable} ${fredoka.variable} ${nunito.variable}`;
export const classicFonts = `${mono.variable} ${display.variable} ${body.variable}`;
