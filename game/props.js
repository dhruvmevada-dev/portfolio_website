// Hand-built models: trophy, balloon, crystals, mushrooms and the college.
import * as T from "three";
import { Model, rbox } from "./kit";

export const trophy = () =>
  new Model()
    .add(rbox(2.4, 1.3, 2.4, 0.1), "#f4ecff", [0, 0.65, 0])
    .add(rbox(2.8, 0.3, 2.8, 0.08), "#cdbfe6", [0, 0.15, 0])
    .gold(
      new T.LatheGeometry(
        [
          [0.02, 0],
          [0.75, 0.02],
          [0.7, 0.18],
          [0.2, 0.42],
          [0.16, 0.85],
          [0.45, 1.15],
          [1.02, 1.6],
          [1.22, 2.5],
          [1.3, 2.62],
          [1.2, 2.66],
          [1.08, 2.5],
          [0.7, 1.6],
          [0.02, 1.35],
        ].map((a) => new T.Vector2(...a)),
        36,
      ),
      [0, 1.3, 0],
    )
    .gold("tor", [-1.2, 3.25, 0], [0.42, 0.52, 1])
    .gold("tor", [1.2, 3.25, 0], [0.42, 0.52, 1]);
export const balloon = (c) =>
  new Model()
    .add(
      new T.LatheGeometry(
        [
          [0.02, -2.1],
          [0.5, -1.9],
          [1.35, -0.9],
          [1.95, 0.3],
          [1.9, 1.2],
          [1.3, 2],
          [0.02, 2.35],
        ]
          .map((a) => new T.Vector2(...a))
          .flatMap((p, i, a) => (i < a.length - 1 ? [p, p.clone().lerp(a[i + 1], 0.5)] : [p])),
        24,
      ),
      c,
    )
    .add("tor", "#fff3dc", [0, 0.5, 0], [1.9, 1.9, 1.1], [Math.PI / 2, 0, 0])
    .add("tor", "#fff3dc", [0, -1.1, 0], [1.22, 1.22, 1], [Math.PI / 2, 0, 0])
    .kit("crate_A_big", 0, -3.8, 0, 3.6)
    .add("cyl", "#6b4632", [-0.33, -2.6, 0], [0.02, 1.5, 0.02])
    .add("cyl", "#6b4632", [0.33, -2.6, 0], [0.02, 1.5, 0.02]);
export const crystal = (c) => {
  const k = new Model();
  [
    [0, 0, 0.62, 3.6, 0, 0],
    [0.85, 0.25, 0.4, 2.3, -0.38, 1],
    [-0.8, 0.2, 0.44, 2.6, 0.34, 2],
    [0.25, 0.75, 0.3, 1.5, 0.3, 3],
    [-0.3, -0.7, 0.34, 1.9, -0.2, 4],
  ].forEach(([x, z, r, h, t, i]) => {
    k.soft("hexa", c, [x, h * 0.36, z], [r, h * 0.8, r], [0, i, t]).glow(
      new T.CylinderGeometry(0.001, 0.62, 1, 6),
      c,
      [x - Math.sin(t) * h * 0.55, h * 0.36 + Math.cos(t) * h * 0.55, z],
      [r, h * 0.32, r],
      [0, i, t],
    );
  });
  return k.halo(0, 1.8, 0.9, 3.6, new T.Color(c).multiplyScalar(0.22));
};
export const shroom = (c) =>
  new Model()
    .add("cyl", "#dfe8ff", [0, 0.35, 0], [0.09, 0.7, 0.09])
    .glow(new T.SphereGeometry(1, 16, 8, 0, 6.3, 0, 1.6), c, [0, 0.62, 0], [0.42, 0.34, 0.42])
    .halo(0, 0.7, 0.35, 1.1, new T.Color(c).multiplyScalar(0.3));
export const college = () => {
  const k = new Model();
  k.add(rbox(17, 7, 7, 0.06), "#e8c9a4", [0, 3.5, -2.5]).add(
    rbox(18.4, 0.7, 10, 0.08),
    "#d6b48e",
    [0, 0.35, -1],
  );
  for (let i = 0; i < 4; i++)
    k.add(rbox(9 - i * 0.2, 0.24, 0.9, 0.04), "#f0dfc6", [0, 0.6 - i * 0.17, 4 + i * 0.75]);
  for (let i = 0; i < 6; i++)
    k.add("tube", "#fff6e6", [-4 + i * 1.6, 3.8, 3.2], [0.36, 6.2, 0.36])
      .add(rbox(1.05, 0.32, 1.05, 0.05), "#fff6e6", [-4 + i * 1.6, 6.8, 3.2])
      .add(rbox(1.05, 0.3, 1.05, 0.05), "#fff6e6", [-4 + i * 1.6, 0.85, 3.2]);
  const s = new T.Shape();
  s.moveTo(-5.4, 0);
  s.lineTo(5.4, 0);
  s.lineTo(0, 2.4);
  k.add(
    new T.ExtrudeGeometry(s, { depth: 1.2, bevelSize: 0.1, bevelThickness: 0.1 }),
    "#fff6e6",
    [0, 7.4, 2.6],
  )
    .add(rbox(10.8, 0.6, 1.8, 0.06), "#f3e2c8", [0, 7.2, 3.2])
    .add(rbox(17.8, 0.6, 7.6, 0.08), "#b5533c", [0, 7.2, -2.6])
    .add("ball", "#4d86b8", [0, 8.4, -2.5], [3, 2.9, 3])
    .add("tube", "#fff6e6", [0, 7.8, -2.5], [3.2, 1.2, 3.2])
    .gold("cone", [0, 12, -2.5], [0.14, 1.7, 0.14])
    .gold("tube", [0, 8.4, 3.95], [0.62, 0.12, 0.62], [Math.PI / 2, 0, 0]);
  for (const x of [-6.9, -5.3, 5.3, 6.9])
    for (const y of [2.3, 5.1])
      k.add(rbox(1.15, 1.75, 0.2, 0.05), "#fff6e6", [x, y, 1.02]).glow(
        "box",
        "#d08a3e",
        [x, y, 1.13],
        [0.82, 1.4, 0.05],
      );
  return k.add(rbox(2.2, 3.8, 0.3, 0.06), "#6b3a2a", [0, 2.6, 1.1]);
};
