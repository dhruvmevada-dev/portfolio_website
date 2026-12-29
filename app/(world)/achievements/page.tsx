import Sheet from "@/components/world/Sheet";
import { achievements, testimonials } from "@/data/portfolio";
import { pageMetadata } from "@/lib/metadata";
import { zoneById } from "@/lib/zones";

export const metadata = pageMetadata(
  "/achievements/",
  "Achievements",
  achievements.map((a) => a.description).join(" "),
);

export default function AchievementsPage() {
  return (
    <Sheet
      zone="achievements"
      colour={zoneById("achievements")!.c}
      title="Achievements"
      subtitle="Milestones, and what players say"
    >
      <div className="facts">
        {achievements.map((a) => (
          <div key={a.title}>
            <b>{a.metric || a.title}</b>
            {a.description}
          </div>
        ))}
      </div>
      <div className="quotes">
        {testimonials.map((t) => (
          <blockquote key={t.name}>
            {t.quote}
            <footer>
              {t.name}, {t.role}
            </footer>
          </blockquote>
        ))}
      </div>
    </Sheet>
  );
}
