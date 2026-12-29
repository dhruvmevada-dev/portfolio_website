import { education, experience, projects, site, skillCategories } from "@/data/portfolio";

/** One world per section. The track, menus, terminal and sitemap are all built from this list. */
export type ZoneId =
  "about" | "skills" | "experience" | "projects" | "education" | "achievements" | "contact";

/** Something the runner picks up on the track. */
export type Item = { id: string; zone: number; title: string; detail: string };

export type Zone = {
  id: ZoneId;
  i: number;
  name: string;
  line: string;
  /** Theme colour */
  c: string;
  items: Item[];
  /** Two roadside billboards: [headline, small text] */
  signs: [string, string][];
  /** Rows of obstacles */
  steps: number;
  /** Length in world units, and where the zone starts within a lap */
  len: number;
  at: number;
};

type ZoneInput = Omit<Zone, "i" | "items" | "steps" | "len" | "at"> & { items: [string, string][] };

// Shorter wording for the floating name tags. Anything not listed keeps its full name.
const SHORT_SKILL: Record<string, string> = {
  "Flutter & Dart Programming": "Flutter & Dart",
  "API Integration": "API integration",
  "Firebase & Google Services": "Firebase & Google",
  "State Management": "State management",
  "Unity & C# Programming": "Unity & C#",
  "2D/3D Game Design": "2D/3D game design",
  "Game Physics & UI": "Game physics & UI",
  "Particles & Animations": "Particles & animation",
  "Scene Management": "Scene management",
  "Time Management": "Time management",
  "Creativity & Adaptability": "Creativity",
};

const zones: ZoneInput[] = [
  {
    id: "about",
    name: "About",
    line: "Meet the runner",
    c: "#ffd23f",
    items: [
      ["1.5+ years", "building apps and games"],
      ["Flutter + Unity", "both, shipped"],
      ["Ahmedabad", "where I work from"],
    ],
    signs: [
      ["Hi, I am Dhruv", "App and game developer"],
      ["3,000+ downloads", "across published apps"],
    ],
  },
  {
    id: "skills",
    name: "Skills",
    line: "Crystal forest",
    c: "#3fe0e8",
    items: skillCategories.flatMap((group) =>
      group.items.map((skill): [string, string] => [
        SHORT_SKILL[skill] ?? skill,
        group.category === "Technical" ? "Technical" : "Soft skill",
      ]),
    ),
    signs: [
      ["Collect them all", `${skillCategories.flatMap((g) => g.items).length} skills ahead`],
      ["Apps and games", "one developer"],
    ],
  },
  {
    id: "experience",
    name: "Experience",
    line: "Studio city",
    c: "#ff8fb1",
    items: experience.map((job): [string, string] => [job.shortName, job.role]),
    signs: experience.slice(0, 2).map((job): [string, string] => [job.shortName, job.duration]),
  },
  {
    id: "projects",
    name: "Projects",
    line: "Castle road",
    c: "#ff9a4d",
    items: projects.map((p): [string, string] => [p.title, p.category]),
    signs: [
      ["Two castles", "Unity and Flutter"],
      ["Locked gate ahead", "check your inbox"],
    ],
  },
  {
    id: "education",
    name: "Education",
    line: "Campus in autumn",
    c: "#c5ea6a",
    items: education.map((e): [string, string] => [
      e.degree.replace(" (", ", ").replace(")", ""),
      e.shortName,
    ]),
    signs: education.slice(0, 2).map((e): [string, string] => [e.degree.split(" ")[0], e.duration]),
  },
  {
    id: "achievements",
    name: "Achievements",
    line: "Hall of fame",
    c: "#8fc1ff",
    items: [
      ["3,000+ downloads", "apps and games"],
      ["Live & maintained", "Play Store and App Store"],
      ["Employee of the Month", "delivery and code quality"],
    ],
    signs: [
      ['"The game is awesome"', "Cannon Colors player"],
      ['"Amazing!"', "Puck Fight player"],
    ],
  },
  {
    id: "contact",
    name: "Contact",
    line: "Base camp, Mars",
    c: "#ff8a78",
    items: [
      ["Email", site.email],
      ["Phone", site.phone],
      ["GitHub", site.github.split("/").pop() ?? ""],
      ["LinkedIn", site.linkedin.split("/").pop() ?? ""],
    ],
    signs: [
      ["Open to work", "Flutter and Unity"],
      ["Freelance too", "and collaborations"],
    ],
  },
];

let offset = 0;
export const ZONES: Zone[] = zones.map((zone, i) => {
  const items = zone.items.map(([title, detail], n) => ({ id: `${zone.id}${n}`, zone: i, title, detail }));
  const steps = Math.max(6, items.length);
  const len = 48 + 14 * steps;
  const at = offset;
  offset += len;
  return { ...zone, i, items, steps, len, at };
});

/** Length of one full lap through every world. */
export const LAP = offset;
export const ITEMS = ZONES.flatMap((zone) => zone.items);

export const zoneById = (id: string) => ZONES.find((zone) => zone.id === id);
