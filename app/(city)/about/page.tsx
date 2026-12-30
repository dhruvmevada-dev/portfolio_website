import { site } from "@/data/portfolio";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/about/", "About", site.aboutDescription);

/** The map, the side panel and the full pages live in the layout, so the city keeps running between pages. */
export default function AboutPage() {
  return null;
}
