import Sheet from "@/components/world/Sheet";
import { education } from "@/data/portfolio";
import { pageMetadata } from "@/lib/metadata";
import { zoneById } from "@/lib/zones";

export const metadata = pageMetadata(
  "/education/",
  "Education",
  education.map((e) => `${e.degree}, ${e.institute}`).join(". "),
);

export default function EducationPage() {
  return (
    <Sheet
      zone="education"
      colour={zoneById("education")!.c}
      title="Education"
      subtitle="Engineering, from B.Tech to M.Tech"
    >
      {education.map((entry) => (
        <section className="entry" key={entry.institute}>
          <p className="when">{entry.duration}</p>
          <div>
            <h2>{entry.degree}</h2>
            <p>{entry.institute}</p>
          </div>
        </section>
      ))}
    </Sheet>
  );
}
