import { worldFonts } from "@/lib/fonts";
import "./world.css";

export const viewport = { themeColor: "#1a1636" };

export default function RangeLayout({ children }: { children: React.ReactNode }) {
  return <div className={`world ${worldFonts}`}>{children}</div>;
}
