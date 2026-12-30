import localFont from "next/font/local";

// The font files are kept in the project (Latin characters, variable weight, from Google Fonts), so a
// build never depends on what Google's font server answers.
const mono = localFont({
  src: "../assets/fonts/jetbrains-mono.woff2",
  variable: "--font-mono",
  weight: "400 700",
  display: "swap",
});

const fredoka = localFont({
  src: "../assets/fonts/fredoka.woff2",
  variable: "--font-game",
  weight: "500 700",
  display: "swap",
});
const nunito = localFont({
  src: "../assets/fonts/nunito.woff2",
  variable: "--font-text",
  weight: "600 800",
  display: "swap",
});

const display = localFont({
  src: "../assets/fonts/space-grotesk.woff2",
  variable: "--font-display",
  weight: "500 700",
  display: "swap",
});
const body = localFont({
  src: "../assets/fonts/inter.woff2",
  variable: "--font-body",
  weight: "100 900",
  display: "swap",
});

/** Class names that make each design's fonts available as CSS variables. */
export const worldFonts = `${mono.variable} ${fredoka.variable} ${nunito.variable}`;
export const classicFonts = `${mono.variable} ${display.variable} ${body.variable}`;
export const cityFonts = `${mono.variable} ${body.variable}`;
