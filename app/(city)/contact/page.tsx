import { site } from "@/data/portfolio";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "/contact/",
  "Contact",
  `Contact ${site.name}, ${site.role} in ${site.location}.`,
);

/** The map, the side panel and the full pages live in the layout, so the city keeps running between pages. */
export default function ContactPage() {
  return null;
}
