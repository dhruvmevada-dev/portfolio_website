import Sheet from "@/components/world/Sheet";
import { projects, site } from "@/data/portfolio";
import { pageMetadata } from "@/lib/metadata";
import { zoneById } from "@/lib/zones";

export const metadata = pageMetadata("/about/", "About", site.aboutDescription);

export default function AboutPage() {
  return (
    <Sheet
      zone="about"
      colour={zoneById("about")!.c}
      title={site.aboutHeading}
      subtitle={`App and game developer in ${site.location}`}
    >
      <p className="lead">{site.aboutDescription}</p>
      <div className="facts">
        <div>
          <b>1.5+ years</b>building apps and games
        </div>
        <div>
          <b>3,000+</b>combined downloads
        </div>
        <div>
          <b>{projects.length}</b>projects to explore
        </div>
      </div>
    </Sheet>
  );
}
