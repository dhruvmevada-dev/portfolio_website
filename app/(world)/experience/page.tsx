import Sheet from "@/components/world/Sheet";
import { experience } from "@/data/portfolio";
import { pageMetadata } from "@/lib/metadata";
import { zoneById } from "@/lib/zones";

export const metadata = pageMetadata(
  "/experience/",
  "Experience",
  experience.map((job) => `${job.role} at ${job.organization} (${job.duration})`).join(". "),
);

export default function ExperiencePage() {
  return (
    <Sheet
      zone="experience"
      colour={zoneById("experience")!.c}
      title="Experience"
      subtitle="Two studios, Flutter and Unity"
    >
      {experience.map((job) => (
        <section className="entry" key={job.organization}>
          <p className="when">{job.duration}</p>
          <div>
            <h2>{job.role}</h2>
            <p>{job.organization}</p>
            <ul>
              {job.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        </section>
      ))}
    </Sheet>
  );
}
