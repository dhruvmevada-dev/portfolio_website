import { Color } from "three";

export const HAZE = "#2b2d4e",
  GOLD = "#ff8b38",
  BLUE = "#3f6dff",
  GLASS = "#16244f",
  FRAME = "#8a9ccb",
  DARK = "#161c30";
/** A hex colour in the linear values that lights and shaders work with. */
export const lin = (c) => new Color(c);
/** The same colour, written as GLSL. */
export const glsl = (c) => {
  const q = lin(c);
  return `vec3(${q.r.toFixed(4)},${q.g.toFixed(4)},${q.b.toFixed(4)})`;
};
export const smooth = (a, b, x) => {
  x = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
