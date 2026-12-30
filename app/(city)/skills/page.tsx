import { skillCategories } from "@/data/portfolio";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "/skills/",
  "Skills",
  `${skillCategories
    .flatMap((group) => group.items)
    .slice(0, 10)
    .join(", ")}.`,
);

/** The map, the side panel and the full pages live in the layout, so the city keeps running between pages. */
export default function SkillsPage() {
  return null;
}
