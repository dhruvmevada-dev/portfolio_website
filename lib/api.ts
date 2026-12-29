import {
  achievements,
  education,
  experience,
  projects,
  site,
  skillCategories,
  testimonials,
} from "@/data/portfolio";
import { ZONES } from "./zones";

/** Page paths the terminal understands. Each one also exists as JSON under /api. */
export const PROJECT_ROUTES = projects.map((p) => `/projects/${p.slug}`);
export const ROUTES = [...ZONES.map((zone) => `/${zone.id}`), ...PROJECT_ROUTES];

/** /projects/smart-bunny -> /api/projects/smart-bunny.json */
export const apiPath = (route: string) => `/api${route}.json`;

const collections: Record<string, () => unknown> = {
  "/about": () => ({
    name: site.name,
    role: site.role,
    location: site.location,
    summary: site.aboutDescription,
  }),
  "/skills": () =>
    Object.fromEntries(
      skillCategories.map((group) => [group.category.toLowerCase().replace(" ", "_"), group.items]),
    ),
  "/experience": () =>
    experience.map((job) => ({
      company: job.organization,
      role: job.role,
      period: job.duration,
      highlights: job.points,
    })),
  "/projects": () => ({
    count: projects.length,
    projects: projects.map((p) => ({ title: p.title, type: p.category, url: `/projects/${p.slug}` })),
  }),
  "/education": () =>
    education.map((e) => ({ institute: e.institute, degree: e.degree, period: e.duration })),
  "/achievements": () => ({
    achievements: achievements.map((a) => ({
      title: a.title,
      ...(a.metric ? { metric: a.metric } : {}),
      detail: a.description,
    })),
    testimonials: testimonials.map((t) => ({ from: t.name, about: t.role, quote: t.quote })),
  }),
  "/contact": () => ({
    email: site.email,
    phone: site.phone,
    github: site.github,
    linkedin: site.linkedin,
  }),
};

/** The JSON body for a route, or null when there is no such page. */
export function getPayload(route: string): unknown {
  if (collections[route]) return collections[route]();
  const project = projects.find((p) => `/projects/${p.slug}` === route);
  if (!project) return null;
  return {
    title: project.title,
    type: project.category,
    description: project.description,
    stack: project.techStack,
    ...(project.myRole ? { role: project.myRole } : {}),
    ...(project.highlights?.length ? { highlights: project.highlights } : {}),
    ...(project.link ? { link: project.link } : {}),
    ...(project.githubUrl ? { github: project.githubUrl } : {}),
  };
}
