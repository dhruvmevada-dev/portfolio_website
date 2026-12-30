import CityShell from "@/components/city/CityShell";
import { cityFonts } from "@/lib/fonts";
import "./city.css";

export const viewport = { themeColor: "#0e1322" };

export default function CityLayout({ children }: { children: React.ReactNode }) {
  return <CityShell className={`city ${cityFonts}`}>{children}</CityShell>;
}
