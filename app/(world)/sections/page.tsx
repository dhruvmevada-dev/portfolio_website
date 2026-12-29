import Link from "next/link";
import { ZoneIcon } from "@/components/world/icons";
import Sheet from "@/components/world/Sheet";
import { vars } from "@/components/world/theme";
import { pageMetadata } from "@/lib/metadata";
import { ZONES, zoneById } from "@/lib/zones";

export const metadata = pageMetadata("/sections/", "All sections", "Every section of the portfolio.");

export default function SectionsPage() {
  return (
    <Sheet title="All sections" subtitle="Go straight to any part of the portfolio">
      <nav className="tiles" aria-label="Sections">
        {ZONES.map((zone) => (
          <Link className="tile" key={zone.id} href={`/${zone.id}/`} style={vars({ "--w": zone.c })}>
            {zone.name}
            <ZoneIcon id={zone.id} />
          </Link>
        ))}
        <Link className="tile" href="/skill-range/" style={vars({ "--w": zoneById("skills")!.c })}>
          Skill range
          <ZoneIcon id="skills" />
        </Link>
        <a className="tile" href="/classic/" style={vars({ "--w": "#dee1d9" })}>
          Classic one-page site
        </a>
      </nav>
    </Sheet>
  );
}
