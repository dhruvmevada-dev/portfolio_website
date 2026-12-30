import { achievements } from "@/data/portfolio";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "/achievements/",
  "Achievements",
  achievements.map((a) => a.description).join(" "),
);

/** The map, the side panel and the full pages live in the layout, so the city keeps running between pages. */
export default function AchievementsPage() {
  return null;
}
