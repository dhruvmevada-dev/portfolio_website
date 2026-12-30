import { education } from "@/data/portfolio";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "/education/",
  "Education",
  education.map((e) => `${e.degree}, ${e.institute}`).join(". "),
);

/** The map, the side panel and the full pages live in the layout, so the city keeps running between pages. */
export default function EducationPage() {
  return null;
}
