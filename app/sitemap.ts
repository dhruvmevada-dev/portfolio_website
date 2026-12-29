import type { MetadataRoute } from "next";
import { site } from "@/data/portfolio";
import { ROUTES } from "@/lib/api";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return ["/", ...ROUTES.map((route) => `${route}/`), "/skill-range/", "/classic/"].map((path) => ({
    url: new URL(path, site.siteUrl).href,
    lastModified,
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : path.startsWith("/projects/") && path !== "/projects/" ? 0.6 : 0.8,
  }));
}
