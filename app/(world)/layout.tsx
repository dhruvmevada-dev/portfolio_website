import WorldShell from "@/components/world/WorldShell";
import { worldFonts } from "@/lib/fonts";
import "./world.css";

export const viewport = { themeColor: "#1a1636" };

export default function WorldLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`world ${worldFonts}`}>
      <WorldShell>{children}</WorldShell>
    </div>
  );
}
