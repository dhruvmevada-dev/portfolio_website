import type { Metadata } from "next";
import { classicFonts } from "@/lib/fonts";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/data/portfolio";

export const metadata: Metadata = pageMetadata("/classic/", "Classic site", site.tagline);

export const viewport = { themeColor: "#F6F7F4" };

/** The original one-page design. */
export default function ClassicLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${classicFonts} font-body`}>{children}</div>;
}
