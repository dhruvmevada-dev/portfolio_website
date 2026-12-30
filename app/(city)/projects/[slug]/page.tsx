import { placeById, spotById } from "@/lib/city";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => placeById("projects")!.spots.map(({ id }) => ({ slug: id }));

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const spot = spotById(slug);
  return spot ? pageMetadata(`/projects/${slug}/`, spot.name, spot.text) : {};
}

/** The map, the side panel and the full pages live in the layout, so the city keeps running between pages. */
export default function ProjectPage() {
  return null;
}
