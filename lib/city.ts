import {
  achievements,
  education,
  experience,
  projects,
  site,
  skillCategories,
  type Project,
} from "@/data/portfolio";
import type { ZoneId } from "./zones";

/** A light on a landmark: one project, job, skill and so on. */
export type Spot = {
  id: string;
  name: string;
  /** Small second line on its card */
  sub: string;
  text: string;
  place: ZoneId;
  /** Address of its full page, when it has one */
  page?: string;
  /** Where a contact spot leads */
  link?: string;
  project?: Project;
  job?: (typeof experience)[number];
};

/** A landmark on the map: one section of the portfolio. */
export type Place = {
  id: ZoneId;
  name: string;
  /** Position on the map */
  at: [x: number, z: number];
  title: string;
  text: string;
  page?: string;
  spots: Spot[];
};

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const WORDS = "zero one two three four five six seven eight nine ten eleven twelve".split(" ");
const word = (n: number) => WORDS[n] ?? String(n);
const Word = (n: number) => word(n).replace(/^./, (c) => c.toUpperCase());
const years = (text: string) => text.replace(" - ", " – ");

const unity = projects.filter((p) => p.category === "Unity").length;
const [technical, soft] = skillCategories.map((group) => group.items);
const downloads = achievements.find((a) => a.metric)?.metric ?? "";
const handle = (url: string) => url.split("/").pop() ?? "";

type Input = Omit<Place, "spots"> & { spots: Omit<Spot, "place">[] };

const places: Input[] = [
  {
    id: "about",
    name: "About",
    at: [-25, 25],
    title: "Building Flutter apps and Unity games",
    text: "App developer with 1.5+ years of hands-on experience. I've taken projects from concept through to publishing on the Play Store and App Store.",
    page: "/about/more/",
    spots: [
      {
        id: "years",
        name: "1.5+ years",
        sub: "Hands-on experience",
        text: "Building cross-platform apps in Flutter and interactive games in Unity.",
      },
      {
        id: "stores",
        name: "Both app stores",
        sub: "Publishing",
        text: "Projects taken from concept through to the Play Store and App Store.",
      },
      {
        id: "toolkits",
        name: "Flutter and Unity",
        sub: "Two toolkits",
        text: "Mobile apps on one side, games on the other.",
      },
      { id: "ahmedabad", name: "Ahmedabad", sub: "Based in", text: `${site.location}.` },
    ],
  },
  {
    id: "skills",
    name: "Skills",
    at: [-39, -13],
    title: "What I work with",
    text: `${Word(technical.length)} technical skills across Flutter and Unity, and ${word(soft.length)} that matter in any team.`,
    spots: [
      ...technical.map((name) => ({
        name,
        sub: "Technical",
        text: `One of ${word(technical.length)} technical skills.`,
      })),
      ...soft.map((name) => ({ name, sub: "Soft skills", text: `One of ${word(soft.length)} soft skills.` })),
    ].map((skill) => ({ id: slug(skill.name), ...skill })),
  },
  {
    id: "experience",
    name: "Experience",
    at: [43, -14],
    title: `${Word(experience.length)} studios, apps and games`,
    text: "Flutter apps at one, children's Unity games at the other. Both from first build to the stores.",
    spots: experience.map((job) => ({
      id: slug(job.shortName),
      name: job.shortName,
      sub: years(job.duration),
      text: `${job.role}. ${job.summary}`,
      page: `/experience/${slug(job.shortName)}/`,
      job,
    })),
  },
  {
    id: "projects",
    name: "Projects",
    at: [3, -3],
    title: `${Word(projects.length)} things I built`,
    text: `${Word(unity)} in Unity and ${word(projects.length - unity)} in Flutter. Each light on this landmark is one of them.`,
    spots: projects.map((project) => ({
      id: project.slug,
      name: project.title,
      sub: project.category,
      text: project.description,
      page: `/projects/${project.slug}/`,
      project,
    })),
  },
  {
    id: "education",
    name: "Education",
    at: [-19, -52],
    title: "B.Tech done, M.Tech in progress",
    text: `${Word(education.length)} colleges, both in engineering.`,
    spots: education.map((entry) => ({
      id: slug(entry.shortName),
      name: entry.shortName,
      sub: years(entry.duration),
      text: `${entry.degree} at ${entry.institute}.`,
    })),
  },
  {
    id: "achievements",
    name: "Achievements",
    at: [28, -60],
    title: `${downloads} downloads so far`,
    text: "Combined across published apps and games.",
    spots: achievements.map((a) => ({
      id: slug(a.title),
      name: a.metric ? `${a.metric} downloads` : a.title,
      sub: a.metric ? "All apps and games" : a.isSpotlight ? "Team award" : "Both stores",
      text: a.description,
    })),
  },
  {
    id: "contact",
    name: "Contact",
    at: [17, 25],
    title: "Get in touch",
    text: `Open to Flutter and Unity roles, freelance projects and collaborations. Based in ${site.location}.`,
    spots: [
      { id: "email", name: "Email", sub: site.email, text: site.email, link: `mailto:${site.email}` },
      {
        id: "phone",
        name: "Phone",
        sub: site.phone,
        text: site.phone,
        link: `tel:${site.phone.replace(/\s/g, "")}`,
      },
      {
        id: "github",
        name: "GitHub",
        sub: handle(site.github),
        text: "Code and repositories.",
        link: site.github,
      },
      {
        id: "linkedin",
        name: "LinkedIn",
        sub: handle(site.linkedin),
        text: "Work history and messages.",
        link: site.linkedin,
      },
    ],
  },
];

export const PLACES: Place[] = places.map((place) => ({
  ...place,
  spots: place.spots.map((spot) => ({ ...spot, place: place.id })),
}));
export const SPOTS = PLACES.flatMap((place) => place.spots);
export type Target = Place | Spot;

export const placeById = (id: string | undefined) => PLACES.find((p) => p.id === id);
export const spotById = (id: string | undefined) => SPOTS.find((s) => s.id === id);
export const targetById = (id: string): Target | undefined => placeById(id) ?? spotById(id);
export const isSpot = (target: Target): target is Spot => "place" in target;

/** Address on the map: /projects/ for a landmark, /projects/#smart-bunny for one of its lights. */
export const hrefOf = (target: Target | null | undefined) =>
  !target ? "/" : isSpot(target) ? `/${target.place}/#${target.id}` : `/${target.id}/`;

/** What a page address shows. "full" means the full page instead of the side panel. */
export function read(pathname: string): { target: Target | null; full: boolean } {
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const full = [...PLACES, ...SPOTS].find((t) => t.page === path);
  return full ? { target: full, full: true } : { target: placeById(path.split("/")[1]) ?? null, full: false };
}

/** Full pages that belong to a light, for the static export and the sitemap. */
export const FULL_PAGES = [...PLACES, ...SPOTS].flatMap((t) => (t.page ? [t.page] : []));
