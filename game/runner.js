// The character, facing +z, and its poses.
import * as T from "three";
import { mat } from "./materials";

export function hero() {
  const mats = {},
    M = (c, r = 0.7) =>
      (mats[c + r] ??= mat(new T.MeshStandardMaterial({ color: c, roughness: r }), { rim: 0.55 }));
  const cap = (r1, r2, h) => {
      const p = [];
      for (let i = 0; i <= 8; i++) {
        const a = -Math.PI / 2 + ((i / 8) * Math.PI) / 2;
        p.push(new T.Vector2(Math.max(0.001, Math.cos(a) * r2), -h + Math.sin(a) * r2));
      }
      for (let i = 0; i <= 8; i++) {
        const a = ((i / 8) * Math.PI) / 2;
        p.push(new T.Vector2(Math.max(0.001, Math.cos(a) * r1), Math.sin(a) * r1));
      }
      return new T.LatheGeometry(p, 24);
    },
    ball = (x, y, z) => {
      const g = new T.SphereGeometry(1, 32, 24);
      g.scale(x, y, z);
      g.computeVertexNormals();
      return g;
    };
  const GL = mat(new T.MeshBasicMaterial({ color: "#57f0ff" }));
  GL.color.multiplyScalar(2.2);
  const put = (par, g, c, p = [0, 0, 0], r, ro) => {
      const q = new T.Mesh(g, c == "glow" ? GL : M(c, ro));
      q.position.set(...p);
      if (r) q.rotation.set(...r);
      q.castShadow = q.receiveShadow = true;
      q.frustumCulled = false;
      par.add(q);
      return q;
    },
    grp = (par, x, y, z) => {
      const g = new T.Group();
      g.position.set(x, y, z);
      par.add(g);
      return g;
    };
  const root = new T.Group(),
    body = grp(root, 0, 0.92, 0),
    tor = grp(body, 0, 0, 0),
    skin = "#e0a072",
    B = "#2f7bf5",
    B2 = "#2160cf",
    DK = "#38407a",
    OR = "#ff6d33",
    CR = "#fff3e2",
    H = "#3a2428";
  put(tor, ball(0.36, 0.42, 0.27), B, [0, 0.36, 0]);
  put(tor, ball(0.345, 0.14, 0.262), B2, [0, 0.04, 0]);
  put(tor, ball(0.29, 0.12, 0.25), CR, [0, 0.7, -0.01]);
  put(tor, ball(0.28, 0.13, 0.25), B2, [0, 0.73, -0.12]);
  put(tor, new T.BoxGeometry(0.022, 0.5, 0.02), CR, [0, 0.38, 0.263], 0, 0.4);
  put(tor, ball(0.2, 0.1, 0.05), B2, [0, 0.18, 0.236]);
  for (const s of [-1, 1]) {
    put(tor, cap(0.014, 0.014, 0.15), CR, [s * 0.085, 0.6, 0.245]);
    put(tor, ball(0.022, 0.03, 0.022), OR, [s * 0.085, 0.43, 0.27], 0, 0.3);
  }
  const bag = grp(tor, 0, 0.4, -0.3);
  put(bag, ball(0.29, 0.36, 0.19), DK);
  put(bag, ball(0.215, 0.16, 0.1), OR, [0, -0.1, -0.13]);
  put(bag, new T.BoxGeometry(0.3, 0.02, 0.02), CR, [0, -0.03, -0.225], 0, 0.3);
  put(bag, ball(0.075, 0.075, 0.03), "glow", [0, 0.17, -0.175]);
  for (const s of [-1, 1])
    put(tor, new T.TorusGeometry(0.2, 0.036, 10, 20, Math.PI), DK, [s * 0.2, 0.5, 0.08], [0, Math.PI / 2, 0]);
  const head = grp(tor, 0, 1.12, 0.02);
  put(head, ball(0.36, 0.345, 0.34), skin, [0, 0, 0], 0, 0.55);
  for (const s of [-1, 1]) {
    put(head, ball(0.07, 0.1, 0.07), skin, [s * 0.355, -0.02, 0], 0, 0.55);
    const e = grp(head, s * 0.135, -0.005, 0.306);
    put(e, ball(0.066, 0.09, 0.03), "#ffffff", [0, 0, 0], 0, 0.2);
    put(e, ball(0.05, 0.07, 0.024), "#3a2014", [0, -0.004, 0.014], 0, 0.15);
    put(e, ball(0.028, 0.042, 0.016), "#0c0810", [0, -0.004, 0.029], 0, 0.1);
    put(e, ball(0.016, 0.02, 0.01), "#ffffff", [0.016, 0.026, 0.042], 0, 0.1);
    (head.eyes ??= []).push(e);
    put(head, ball(0.075, 0.019, 0.02), H, [s * 0.14, 0.135, 0.322], [0, 0, s * 0.12]);
    put(head, ball(0.05, 0.028, 0.012), "#e8775f", [s * 0.215, -0.105, 0.277], [0, s * 0.6, 0]);
  }
  put(head, ball(0.034, 0.028, 0.034), "#c27a50", [0, -0.065, 0.342], 0, 0.5);
  put(
    head,
    new T.TorusGeometry(0.075, 0.015, 8, 18, Math.PI),
    "#5a2028",
    [0, -0.122, 0.322],
    [0, 0, Math.PI],
  );
  put(head, ball(0.385, 0.27, 0.375), H, [0, 0.16, -0.06], 0, 0.95);
  [
    [-0.2, 0.3, 0.2, 0.16, 0.4],
    [-0.02, 0.36, 0.24, 0.17, 0.1],
    [0.17, 0.32, 0.22, 0.15, -0.35],
    [0.28, 0.24, 0.12, 0.13, -0.7],
    [-0.3, 0.22, 0.1, 0.14, 0.7],
    [0, 0.42, -0.02, 0.18, 0],
    [-0.14, 0.38, -0.18, 0.16, 0.4],
    [0.16, 0.38, -0.17, 0.16, -0.4],
    [-0.26, 0.2, -0.2, 0.15, 0.6],
    [0.26, 0.2, -0.2, 0.15, -0.6],
    [0, 0.2, -0.32, 0.16, 0],
  ].forEach(([x, y, z, s, r]) =>
    put(head, ball(s * 1.02, s * 1.02, s * 1.02), H, [x * 0.9, y * 0.9, z * 0.9], [0.35, 0, r], 0.95),
  );
  put(head, new T.TorusGeometry(0.415, 0.032, 12, 32, Math.PI), CR, [0, 0.05, -0.04], 0, 0.3);
  for (const s of [-1, 1]) {
    put(head, ball(0.075, 0.13, 0.13), OR, [s * 0.41, 0.01, -0.03], 0, 0.35);
    put(head, new T.TorusGeometry(0.07, 0.016, 8, 24), "glow", [s * 0.47, 0.01, -0.03], [0, Math.PI / 2, 0]);
  }
  const legs = [-1, 1].map((s) => {
    const h = grp(body, s * 0.155, -0.02, 0);
    put(h, cap(0.155, 0.13, 0.34), DK, [0, 0, 0], 0, 0.85);
    const k = grp(h, 0, -0.38, 0);
    put(k, cap(0.13, 0.105, 0.26), DK, [0, 0, 0], 0, 0.85);
    put(k, ball(0.115, 0.05, 0.115), CR, [0, -0.31, 0]);
    const f = grp(k, 0, -0.42, 0.05);
    put(f, ball(0.135, 0.105, 0.22), OR, [0, 0, 0.02], 0, 0.4);
    put(f, ball(0.142, 0.05, 0.238), CR, [0, -0.07, 0.02], 0, 0.5);
    put(f, ball(0.05, 0.02, 0.07), CR, [0, 0.09, 0.08]);
    return { h, k, f };
  });
  const arms = [-1, 1].map((s) => {
    const h = grp(tor, s * 0.37, 0.58, 0);
    put(h, cap(0.115, 0.1, 0.24), B);
    const k = grp(h, 0, -0.27, 0);
    put(k, cap(0.1, 0.09, 0.2), B);
    put(k, ball(0.1, 0.045, 0.1), B2, [0, -0.24, 0]);
    put(k, ball(0.095, 0.105, 0.095), skin, [0, -0.33, 0], 0, 0.55);
    return { h, k, s };
  });
  const lerp = (o, k, v, a) => (o[k] += (v - o[k]) * a);
  function pose(st, ph, t, dt) {
    const a = Math.min(1, dt * (st == "run" ? 22 : 13)),
      R = {
        bx: 0,
        bz: 0,
        by: 0.92,
        hx: 0,
        hy: 0,
        l: [
          [0, 0],
          [0, 0],
        ],
        r: [
          [0, 0, 0],
          [0, 0, 0],
        ],
      };
    if (st == "idle") {
      R.by = 0.92 + Math.sin(t * 2.2) * 0.012;
      R.hx = Math.sin(t * 2.2) * 0.03;
      R.hy = Math.sin(t * 0.7) * 0.18;
      R.bz = Math.sin(t * 1.1) * 0.02;
      R.l = [
        [-0.03, 0.05],
        [0.02, 0.04],
      ];
      const w = Math.sin(t * 0.55) > -0.2;
      R.r = [
        [0.12, -0.25, -0.22 + Math.sin(t * 2.2) * 0.03],
        w ? [-0.15, -0.55 + Math.sin(t * 9) * 0.35, 2.45 + Math.sin(t * 9) * 0.1] : [0.1, -0.3, 0.22],
      ];
    }
    if (st == "run") {
      const s = Math.sin(ph),
        c = Math.cos(ph);
      R.by = 0.88 + Math.abs(c) * 0.11;
      R.bx = 0.2;
      R.hx = -0.12;
      R.bz = s * 0.05;
      R.l = [
        [-s * 1.05 - 0.18, 0.3 + 1.35 * Math.max(0, c)],
        [s * 1.05 - 0.18, 0.3 + 1.35 * Math.max(0, -c)],
      ];
      R.r = [
        [s * 1.05, -1.55, -0.2],
        [-s * 1.05, -1.55, 0.2],
      ];
    }
    if (st == "jump") {
      R.by = 1;
      R.bx = 0.05;
      R.l = [
        [-1.25, 1.5],
        [-0.1, 0.9],
      ];
      R.r = [
        [-0.5, -0.7, -1.9],
        [-0.5, -0.7, 1.9],
      ];
    }
    if (st == "slide") {
      R.by = 0.3;
      R.bx = -1.05;
      R.hx = 0.7;
      R.l = [
        [-0.52, 0.15],
        [-0.75, 0.75],
      ];
      R.r = [
        [0.7, -0.35, -0.75],
        [0.4, -0.3, 1],
      ];
    }
    if (st == "trip") {
      R.by = 0.86;
      R.bx = 0.55;
      R.bz = Math.sin(t * 22) * 0.2;
      R.hx = -0.3;
      R.l = [
        [-0.7 + Math.sin(t * 20) * 0.5, 0.9],
        [0.3 - Math.sin(t * 20) * 0.5, 0.8],
      ];
      R.r = [
        [-1.1, -0.4, -1.3 + Math.sin(t * 25) * 0.5],
        [-1.1, -0.4, 1.3 + Math.sin(t * 21) * 0.5],
      ];
    }
    lerp(body.position, "y", R.by, a);
    lerp(body.rotation, "x", R.bx, a);
    lerp(body.rotation, "z", R.bz, a);
    lerp(head.rotation, "x", R.hx, a);
    lerp(head.rotation, "y", R.hy, a);
    tor.rotation.y += ((st == "run" ? -Math.sin(ph) * 0.2 : 0) - tor.rotation.y) * a;
    legs.forEach((l, i) => {
      lerp(l.h.rotation, "x", R.l[i][0], a);
      lerp(l.k.rotation, "x", R.l[i][1], a);
      lerp(l.f.rotation, "x", st == "run" ? R.l[i][1] * 0.25 : -R.l[i][0] * 0.5, a);
    });
    arms.forEach((q, i) => {
      lerp(q.h.rotation, "x", R.r[i][0], a);
      lerp(q.k.rotation, "x", R.r[i][1], a);
      lerp(q.h.rotation, "z", R.r[i][2], a);
    });
    const bl = t % 3.4 < 0.11 ? 0.12 : 1;
    head.eyes.forEach((e) => (e.scale.y = bl));
  }
  return { root, body, pose, arms, head };
}
