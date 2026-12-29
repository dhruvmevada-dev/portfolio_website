import type { ZoneId } from "@/lib/zones";

/** Light and air of one world. Colours blend from world to world while running. */
export type Air = {
  /** Sky gradient from top to horizon, and the glow around the sun */
  top: string;
  mid: string;
  hor: string;
  sun: string;
  /** Sunlight, then light from the sky and light bounced off the ground */
  key: string;
  sky: string;
  gnd: string;
  fog: string;
  dust: string;
  sunDir: [number, number, number];
  keyPower: number;
  fillPower: number;
  hemiPower: number;
  fogDensity: number;
  star: number;
  aur: number;
  cl: number;
  disc: number;
  planet: number;
  exposure: number;
};

export const AIR: Record<ZoneId, Air> = {
  about: {
    top: "#2a78d8",
    mid: "#7fc4f2",
    hor: "#ffe0ae",
    sun: "#ffd79a",
    key: "#ffe0b0",
    sky: "#bfe0ff",
    gnd: "#b9a06a",
    fog: "#cfe4ea",
    dust: "#fff2c4",
    sunDir: [0.55, 0.42, -0.78],
    keyPower: 3.5,
    fillPower: 1.15,
    hemiPower: 1.35,
    fogDensity: 0.0085,
    star: 0,
    aur: 0,
    cl: 1,
    disc: 0.045,
    planet: 0,
    exposure: 1,
  },
  skills: {
    top: "#070a30",
    mid: "#1b3590",
    hor: "#3f9ad6",
    sun: "#a9d0ff",
    key: "#9cc4ff",
    sky: "#5a78e8",
    gnd: "#3a3f9a",
    fog: "#2f63b4",
    dust: "#7df4ff",
    sunDir: [0.42, 0.5, -0.8],
    keyPower: 2.2,
    fillPower: 0.9,
    hemiPower: 2.1,
    fogDensity: 0.0105,
    star: 1,
    aur: 0.7,
    cl: 0.35,
    disc: 0.05,
    planet: 0,
    exposure: 1.1,
  },
  experience: {
    top: "#2b2a78",
    mid: "#a25a9c",
    hor: "#ffab70",
    sun: "#ffb27a",
    key: "#ffbe8c",
    sky: "#b39ae8",
    gnd: "#8a6a90",
    fog: "#e09a90",
    dust: "#ffd9a0",
    sunDir: [0.5, 0.27, -0.85],
    keyPower: 3.2,
    fillPower: 1.35,
    hemiPower: 1.4,
    fogDensity: 0.0085,
    star: 0.25,
    aur: 0,
    cl: 0.8,
    disc: 0.055,
    planet: 0,
    exposure: 1,
  },
  projects: {
    top: "#3c5fa8",
    mid: "#e8a07c",
    hor: "#ffd07a",
    sun: "#ffbe6a",
    key: "#ffc98a",
    sky: "#d8b4c8",
    gnd: "#b08a5a",
    fog: "#f2bd8c",
    dust: "#ffcf80",
    sunDir: [0.52, 0.3, -0.8],
    keyPower: 3.7,
    fillPower: 1.5,
    hemiPower: 1.65,
    fogDensity: 0.0088,
    star: 0,
    aur: 0,
    cl: 1,
    disc: 0.06,
    planet: 0,
    exposure: 1,
  },
  education: {
    top: "#3a86cc",
    mid: "#a8d8ea",
    hor: "#fff0cc",
    sun: "#ffe4b0",
    key: "#ffe6bc",
    sky: "#cfe4f4",
    gnd: "#c09a5a",
    fog: "#eadfc4",
    dust: "#ff9a3a",
    sunDir: [0.58, 0.46, -0.75],
    keyPower: 3.4,
    fillPower: 1.15,
    hemiPower: 1.3,
    fogDensity: 0.0085,
    star: 0,
    aur: 0,
    cl: 0.9,
    disc: 0.045,
    planet: 0,
    exposure: 1,
  },
  achievements: {
    top: "#0b0a2c",
    mid: "#3d2a84",
    hor: "#b0649e",
    sun: "#d8c4ff",
    key: "#c8b8ff",
    sky: "#8a78e0",
    gnd: "#7a4a6a",
    fog: "#7a4f9a",
    dust: "#ffd76a",
    sunDir: [0.4, 0.45, -0.85],
    keyPower: 2.3,
    fillPower: 1.3,
    hemiPower: 1.6,
    fogDensity: 0.0105,
    star: 1.2,
    aur: 0,
    cl: 0.45,
    disc: 0.05,
    planet: 0,
    exposure: 1.1,
  },
  contact: {
    top: "#060718",
    mid: "#2a1f58",
    hor: "#f08a52",
    sun: "#ffd0a4",
    key: "#ffd2a8",
    sky: "#8a86d0",
    gnd: "#c0683c",
    fog: "#c8714e",
    dust: "#ffc49a",
    sunDir: [0.6, 0.32, -0.75],
    keyPower: 3.4,
    fillPower: 1.1,
    hemiPower: 1.15,
    fogDensity: 0.0085,
    star: 1.5,
    aur: 0.25,
    cl: 0,
    disc: 0.035,
    planet: 1,
    exposure: 1,
  },
};
