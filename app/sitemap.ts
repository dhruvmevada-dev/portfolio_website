import type { MetadataRoute } from "next";
import { site } from "@/data/portfolio";
import { ROUTES } from "@/lib/api";
import { FULL_PAGES } from "@/lib/city";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    ...new Set(["/", ...ROUTES.map((route) => `${route}/`), ...FULL_PAGES, "/skill-range/", "/classic/"]),
  ].map((path) => ({
    url: new URL(path, site.siteUrl).href,
    lastModified,
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : path.startsWith("/projects/") && path !== "/projects/" ? 0.6 : 0.8,
  }));
}
