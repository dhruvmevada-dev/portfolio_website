import { projects } from "@/data/portfolio";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "/projects/",
  "Projects",
  `Unity games and Flutter apps: ${projects.map((p) => p.title).join(", ")}.`,
);

/** The map, the side panel and the full pages live in the layout, so the city keeps running between pages. */
export default function ProjectsPage() {
  return null;
}
