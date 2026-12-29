import Castle from "@/components/world/Castle";
import Sheet from "@/components/world/Sheet";
import { projects } from "@/data/portfolio";
import { pageMetadata } from "@/lib/metadata";
import { zoneById } from "@/lib/zones";

export const metadata = pageMetadata(
  "/projects/",
  "Projects",
  `Unity games and Flutter apps: ${projects.map((p) => p.title).join(", ")}.`,
);

export default function ProjectsPage() {
  return (
    <Sheet
      zone="projects"
      colour={zoneById("projects")!.c}
      title="Projects"
      subtitle="Each castle has one lock. Open any project to get a code."
    >
      {(["Unity", "Flutter"] as const).map((type) => (
        <Castle key={type} type={type} projects={projects.filter((p) => p.category === type)} />
      ))}
    </Sheet>
  );
}
