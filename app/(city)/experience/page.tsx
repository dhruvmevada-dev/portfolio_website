import { experience } from "@/data/portfolio";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "/experience/",
  "Experience",
  experience.map((job) => `${job.role} at ${job.organization} (${job.duration})`).join(". "),
);

/** The map, the side panel and the full pages live in the layout, so the city keeps running between pages. */
export default function ExperiencePage() {
  return null;
}
