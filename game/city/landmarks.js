import * as T from "three";
import { BLUE, DARK, FRAME, GLASS, GOLD, lin } from "./palette";

/* ----- landmarks: separate pieces that hover beside each other and never touch ----- */
const box = (w, h, d) => new T.BoxGeometry(w, h, d),
  cyl = (a, h, n = 56, b = a, open) => new T.CylinderGeometry(a, b, h, n, 1, !!open),
  ball = (q) => new T.SphereGeometry(q, 36, 24),
  arc = (R, t, a = Math.PI * 2) => new T.TorusGeometry(R, t, 14, 90, a).rotateX(Math.PI / 2);
// part: geometry, colour, position, rotation, kind (0 metal, 1 flat glass, 2 light, 3 round glass)
const q = (g, c, p = [0, 0, 0], r = [0, 0, 0], k = 0) => [g, c, p, r, k];
const slab = (w, h, d, g = GLASS) => [
  q(box(w, h, d), g, [0, 0, 0], [0, 0, 0], 1),
  q(box(w + 0.1, 0.1, d + 0.1), FRAME, [0, h / 2, 0]),
  q(box(w + 0.04, 0.07, d + 0.04), GOLD, [0, -h / 2, 0], [0, 0, 0], 2),
];
const drum = (a, h, n = 56, b = a, g = GLASS) => [
  q(cyl(a, h, n, b), g, [0, 0, 0], [0, 0, 0], 3),
  q(cyl(a + 0.07, 0.1, n), FRAME, [0, h / 2, 0]),
  q(cyl(b + 0.05, 0.07, n), GOLD, [0, -h / 2, 0], [0, 0, 0], 2),
];
export const merge = (list) => {
  const P = [],
    N = [],
    C = [],
    K = [],
    m = new T.Matrix4(),
    e = new T.Euler();
  for (const [g0, c, p, rt, k] of list) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone();
    g.applyMatrix4(m.makeRotationFromEuler(e.set(...rt)).setPosition(...p));
    P.push(...g.attributes.position.array);
    N.push(...g.attributes.normal.array);
    const l = lin(c);
    for (let i = 0; i < g.attributes.position.count; i++) {
      C.push(l.r, l.g, l.b);
      K.push(k);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(C, 3));
  g.setAttribute("aK", new T.Float32BufferAttribute(K, 1));
  g.computeBoundingBox();
  return g;
};
/* piece: parts, closed place, drift when opened, spin, tilt */
const X = [-1, 1],
  pc = (parts, c, o, spin = 0, tilt = 0, r0 = 0) => ({ parts, c, o, spin, tilt, r0 });
export const PLANS = {
  projects: [
    pc(slab(3.3, 4.6, 3.3), [0.3, 3.4, 0], [0.4, 0.3, 0], 0, 0, 0.2),
    pc(slab(1.15, 5.2, 2.7, "#23408f"), [-2.55, 5.2, 0.5], [-1.9, 0.9, 0.6], 0, 0, 0.2),
    pc(slab(1.25, 3.3, 2.5, "#23408f"), [2.85, 4.9, -0.3], [1.9, -0.5, 0.7], 0, 0, 0.2),
    pc(slab(2.7, 2.7, 2.7), [-0.35, 7.7, 0], [-0.9, 1.5, 0], 0, 0, 0.75),
    pc(slab(1.7, 1.9, 1.7, "#2b52bd"), [0.75, 10.6, 0], [1.5, 2.3, 0], 0, 0, 0.3),
    pc(
      [
        q(arc(3.5, 0.09, 2.2), GOLD, [0, 0, 0], [0, 0, 0], 2),
        q(arc(3.5, 0.17, 1.3), FRAME, [0, 0, 0], [0, 2.7, 0]),
        q(arc(3.5, 0.17, 1.1), BLUE, [0, 0, 0], [0, 4.6, 0], 2),
      ],
      [0, 9.2, 0],
      [0, 1.4, 0],
      0.32,
      0.16,
    ),
    pc(
      [q(arc(4.3, 0.06, 1.7), FRAME), q(arc(4.3, 0.06, 1.7), BLUE, [0, 0, 0], [0, 3.1, 0], 2)],
      [0, 6.5, 0],
      [0, 0.6, 0],
      -0.22,
      -0.12,
    ),
    pc([q(new T.OctahedronGeometry(0.62), GOLD, [0, 0, 0], [0, 0, 0], 2)], [0, 13, 0], [0, 2.9, 0], 0.7),
  ],
  skills: [
    pc(drum(1.35, 6.4, 6), [0, 4.2, 0], [0, 0.2, 0], 0, 0, 0.3),
    pc(drum(1, 4.3, 6, 1, "#23408f"), [-2.4, 3.4, 0.7], [-1.9, 1.3, 0.4], 0, 0, 0.1),
    pc(drum(1.05, 5, 6, 1.05, "#23408f"), [2.35, 5, -0.5], [2, 0.7, 0.2], 0, 0, 0.5),
    pc(drum(0.8, 2.5, 6), [1.3, 2.3, 2.2], [1.2, -0.3, 1.5], 0, 0, 0.2),
    pc(drum(0.75, 3, 6, 0.75, "#2b52bd"), [-1.1, 8.2, -1.7], [-1.7, 1.9, 0], 0, 0, 0.8),
    pc(drum(0.85, 1.7, 6, 0.85, "#2b52bd"), [0.5, 9.2, 0.2], [0.9, 1.9, 0], 0.25),
    pc(
      [q(new T.TorusGeometry(2.5, 0.07, 6, 6).rotateX(Math.PI / 2), GOLD, [0, 0, 0], [0, 0, 0], 2)],
      [0, 7.9, 0],
      [0, 0.9, 0],
      -0.18,
      0.12,
    ),
    pc([q(new T.IcosahedronGeometry(0.5), GOLD, [0, 0, 0], [0, 0, 0], 2)], [0.4, 11.4, 0], [0, 2.4, 0], 0.6),
  ],
  experience: [
    pc(slab(2.3, 7.6, 2.7), [-1.75, 4.9, 0], [-1.3, 0.2, 0], 0, 0, 0.25),
    pc(slab(2.1, 5.2, 2.5, "#23408f"), [1.75, 3.8, 0.3], [1.4, -0.1, 0.4], 0, 0, 0.25),
    pc(slab(2.1, 2.5, 2.5, "#2b52bd"), [1.95, 8.2, 0.1], [2.1, 1.7, 0], 0, 0, 0.5),
    pc(
      [q(box(3.2, 0.5, 1), FRAME), q(box(3.24, 0.09, 1.04), GOLD, [0, -0.12, 0], [0, 0, 0], 2)],
      [0, 7, 1.75],
      [0, 0.8, 1.7],
      0,
      0,
      0.25,
    ),
    pc(
      [q(box(2.9, 0.14, 3.3), FRAME), q(box(2.94, 0.06, 3.34), GOLD, [0, -0.1, 0], [0, 0, 0], 2)],
      [-1.8, 9.5, 0],
      [-1.8, 1.4, 0],
      0,
      0,
      0.55,
    ),
    pc(
      [q(box(1.9, 0.14, 2.2), FRAME), q(box(1.94, 0.06, 2.24), BLUE, [0, -0.1, 0], [0, 0, 0], 2)],
      [-1.5, 10.6, 0],
      [-1, 2.4, 0],
      0,
      0,
      0.9,
    ),
    pc(
      [
        q(arc(3.8, 0.07, 2.6), GOLD, [0, 0, 0], [0, 0, 0], 2),
        q(arc(3.8, 0.12, 1.4), FRAME, [0, 0, 0], [0, 3.2, 0]),
      ],
      [0, 6, 0],
      [0, 0.4, 0],
      0.24,
      -0.13,
    ),
  ],
  education: [
    pc(drum(2.6, 2.6), [0, 2.6, 0], [0, -0.1, 0]),
    pc(
      [
        ...Array.from({ length: 14 }, (_, k) =>
          q(cyl(0.13, 1.9, 14), FRAME, [
            Math.sin((k * Math.PI) / 7) * 2.5,
            0,
            Math.cos((k * Math.PI) / 7) * 2.5,
          ]),
        ),
        q(cyl(1.5, 1.7), GLASS, [0, 0, 0], [0, 0, 0], 3),
        q(arc(2.5, 0.13), FRAME, [0, 1.05, 0]),
        q(arc(2.5, 0.08), GOLD, [0, -1.02, 0], [0, 0, 0], 2),
      ],
      [0, 5.5, 0],
      [0, 0.9, 0],
      0.08,
    ),
    ...X.map((a) =>
      pc(
        [
          q(
            new T.SphereGeometry(2.1, 40, 20, a > 0 ? 0 : Math.PI, Math.PI, 0, Math.PI / 2),
            "#2b52bd",
            [0, 0, 0],
            [0, Math.PI / 2, 0],
          ),
          q(arc(2.12, 0.06, Math.PI), GOLD, [0, 0, 0], [0, a > 0 ? Math.PI / 2 : -Math.PI / 2, 0], 2),
        ],
        [a * 0.16, 7.2, 0],
        [a * 2.3, 2.1, 0],
        0,
        0,
        0,
      ),
    ),
    pc([q(ball(0.75), GOLD, [0, 0, 0], [0, 0, 0], 2)], [0, 8, 0], [0, 2.2, 0]),
    pc(
      [
        q(arc(3.5, 0.06, 2), BLUE, [0, 0, 0], [0, 0, 0], 2),
        q(arc(3.5, 0.1, 1.5), FRAME, [0, 0, 0], [0, 2.9, 0]),
      ],
      [0, 4.1, 0],
      [0, 0.4, 0],
      -0.25,
      0.1,
    ),
  ],
  achievements: [
    pc(drum(1.2, 1.8, 56, 1.6), [0, 2, 0], [0, -0.1, 0]),
    ...[
      [1.7, 2.5, 3.9, 0.9],
      [2.4, 3.3, 5.5, 1.9],
      [3.1, 4.1, 7.2, 3],
    ].flatMap(([b, a, y, up], i) =>
      X.map((k) =>
        pc(
          [
            q(
              new T.CylinderGeometry(a, b, 1, 56, 1, true, k > 0 ? 0.2 : Math.PI + 0.2, Math.PI - 0.4),
              i == 1 ? "#2b52bd" : GLASS,
              [0, 0, 0],
              [0, 0, 0],
              3,
            ),
            q(
              arc(a, 0.08, Math.PI - 0.4),
              i == 1 ? BLUE : GOLD,
              [0, 0.52, 0],
              [0, k > 0 ? Math.PI / 2 - 0.2 : -Math.PI / 2 - 0.2, 0],
              2,
            ),
            q(
              arc(b, 0.07, Math.PI - 0.4),
              FRAME,
              [0, -0.5, 0],
              [0, k > 0 ? Math.PI / 2 - 0.2 : -Math.PI / 2 - 0.2, 0],
            ),
          ],
          [k * 0.14, y, 0],
          [k * (1.1 - i * 0.12), up * 0.75, (i - 1) * 0.4],
          0,
        ),
      ),
    ),
    pc(
      [
        q(cyl(0.85, 1.1, 40, 0.32), GOLD, [0, 0.5, 0], [0, 0, 0], 2),
        q(cyl(0.13, 0.7, 20), FRAME, [0, -0.4, 0]),
        q(cyl(0.55, 0.16, 32), FRAME, [0, -0.8, 0]),
      ],
      [0, 9.4, 0],
      [0, 3.2, 0],
      0.4,
    ),
  ],
  about: [
    pc(drum(1.5, 3.8, 56, 1.9), [0, 3, 0], [0, -0.1, 0]),
    pc(drum(1.15, 1.5, 56, 1.15, "#2b52bd"), [0.5, 6.1, 0], [1.7, 0.5, 0]),
    pc(
      [q(cyl(1.7, 0.14), FRAME), q(cyl(1.72, 0.06), GOLD, [0, -0.1, 0], [0, 0, 0], 2)],
      [-0.4, 7.4, 0],
      [-1.8, 0.9, 0],
    ),
    pc([q(ball(1.05), GOLD, [0, 0, 0], [0, 0, 0], 2)], [0, 10, 0], [0, 1.5, 0]),
    pc([q(arc(1.9, 0.1), FRAME)], [0, 10, 0], [0, 1.5, 0], 0.5, 1.1),
    pc([q(arc(2.45, 0.07, 4.6), BLUE, [0, 0, 0], [0, 0, 0], 2)], [0, 10, 0], [0, 1.5, 0], -0.4, 0.6),
    pc(
      [q(arc(3, 0.09, 5.2), FRAME), q(ball(0.24), GOLD, [3, 0, 0], [0, 0, 0], 2)],
      [0, 10, 0],
      [0, 1.5, 0],
      0.3,
      -0.35,
    ),
  ],
  contact: [
    pc(drum(0.95, 5.4, 56, 1.5), [0, 3.8, 0], [0, 0, 0]),
    pc(
      [q(cyl(1.6, 0.2, 56, 1.2), FRAME), q(cyl(1.63, 0.07), GOLD, [0, 0.12, 0], [0, 0, 0], 2)],
      [0, 6.9, 0],
      [0, 0.6, 0],
    ),
    pc(drum(0.95, 1.3, 56, 0.95, "#2b52bd"), [0, 8.1, 0], [0, 1.2, 0]),
    pc([q(new T.ConeGeometry(1.35, 0.9, 56), FRAME)], [0, 9.6, 0], [0, 2.3, 0]),
    pc([q(ball(0.36), GOLD, [0, 0, 0], [0, 0, 0], 2)], [0, 10.9, 0], [0, 2.7, 0]),
    ...X.flatMap((a) =>
      [1.5, 2.3, 3.1].map((R, i) =>
        pc(
          [
            q(
              new T.TorusGeometry(R, 0.075, 12, 50, 1.5).rotateZ(-0.75 + (a < 0 ? Math.PI : 0)),
              i == 1 ? FRAME : i ? BLUE : GOLD,
              [0, 0, 0],
              [0, 0, 0],
              i == 1 ? 0 : 2,
            ),
          ],
          [a * 0.2, 10.9, 0],
          [a * (0.7 + i * 0.55), 2.7, 0],
        ),
      ),
    ),
  ],
};

export const plinth = () =>
  merge([
    q(cyl(3.9, 0.24, 72), DARK, [0, 0.12, 0]),
    q(arc(3.9, 0.06), GOLD, [0, 0.24, 0], [0, 0, 0], 2),
    q(arc(2.9, 0.03), BLUE, [0, 0.25, 0], [0, 0, 0], 2),
  ]);
