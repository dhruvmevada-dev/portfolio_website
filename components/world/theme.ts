import type { CSSProperties } from "react";
import type { ProjectCategory } from "@/data/portfolio";

export const CASTLE_COLOUR: Record<ProjectCategory, string> = { Unity: "#ff9a4d", Flutter: "#7db5ff" };

/** Set CSS custom properties from React, e.g. style={vars({ "--w": zone.c })} */
export const vars = (values: Record<`--${string}`, string>) => values as CSSProperties;
