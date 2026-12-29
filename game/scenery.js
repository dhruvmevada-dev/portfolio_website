// The seven worlds, composed by hand. q is the distance along the world, x is sideways.
import * as T from "three";
import { G, KIT, KM, LIT, M4, Model, lib, make, rbox } from "./kit";
import { clearRoads, KERB, ground, hill, roadMat } from "./ground";
import { ctex, cv, mat, pick, reseed, rs } from "./materials";
import { balloon, college, crystal, shroom, trophy } from "./props";

// grass tufts and flowers
const tuft = (() => {
  const P = [],
    N = [],
    C = [];
  for (let b = 0; b < 5; b++) {
    const a = b * 1.26 + 0.3,
      l = 0.32 + (b % 3) * 0.13,
      x = Math.cos(a) * 0.1,
      z = Math.sin(a) * 0.1,
      lx = Math.cos(a) * 0.17,
      lz = Math.sin(a) * 0.17,
      wx = -Math.sin(a) * 0.035,
      wz = Math.cos(a) * 0.035,
      A = [x - wx, 0, z - wz],
      B = [x + wx, 0, z + wz],
      M = [x + lx * 0.4 - wx * 0.7, l * 0.6, z + lz * 0.4 - wz * 0.7],
      Q = [x + lx * 0.4 + wx * 0.7, l * 0.6, z + lz * 0.4 + wz * 0.7],
      E = [x + lx, l, z + lz];
    for (const [v, k] of [
      [A, 0.5],
      [B, 0.5],
      [Q, 0.9],
      [A, 0.5],
      [Q, 0.9],
      [M, 0.9],
      [M, 0.9],
      [Q, 0.9],
      [E, 1.35],
    ]) {
      P.push(...v);
      N.push(0, 1, 0);
      C.push(k, k, k);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(C, 3));
  return g;
})();
const GR = mat(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), { wind: 0.16 });
function inst(geo, mt, list, cast) {
  const o = new T.InstancedMesh(geo, mt, list.length),
    c = new T.Color();
  list.forEach(([mx, t], i) => {
    o.setMatrixAt(i, mx);
    if (t) o.setColorAt(i, t.isColor ? t : c.set(t));
  });
  o.castShadow = !!cast;
  o.receiveShadow = true;
  o.frustumCulled = false;
  return o;
}
const flower = (() => {
  const k = new Model();
  k.add("cyl", "#5f9f45", [0, 0.16, 0], [0.014, 0.32, 0.014]);
  for (let i = 0; i < 5; i++)
    k.add(
      "ball",
      "#ffffff",
      [Math.cos(i * 1.257) * 0.07, 0.34, Math.sin(i * 1.257) * 0.07],
      [0.06, 0.025, 0.06],
    );
  return k.add("ball", "#ffd24a", [0, 0.355, 0], [0.04, 0.03, 0.04]);
})();

// ---------- composing each world ----------
class Chunk {
  constructor(z) {
    this.z = z;
    this.g = new T.Group();
    this.by = {};
    this.mv = [];
    this.fl = [];
  }
  y(x, q) {
    return hill(this.z, x, q);
  }
  put(n, x, q, s = 1, ry = 0, { tint, y = 0, wind, rx = 0, flat } = {}) {
    if (q < 1 || q > this.z.len - 1) return;
    const k = KIT[n],
      c = new T.Matrix4().makeTranslation(-(k.lo[0] + k.hi[0]) / 2, -k.lo[1], -(k.lo[2] + k.hi[2]) / 2);
    (this.by[n + (wind ? "|w" : "")] ??= []).push([
      M4([x, (flat ? -0.2 : this.y(x, q)) + y, -q], [rx, ry, 0], s)
        .multiply(c)
        .multiply(k.dq),
      tint || "#fff",
    ]);
  }
  own(o, x, q, s = 1, ry = 0, y = 0, fn) {
    o.position.set(x, this.y(x, q) + y, -q);
    o.rotation.y = ry;
    o.scale.setScalar(s);
    this.g.add(o);
    if (fn) this.mv.push([o, fn, o.position.y]);
    return o;
  }
  flame(x, y, q, s = 1, c) {
    this.fl.push([x, y, -q, s, c]);
  }
  done() {
    for (const k in this.by) {
      const [n, w] = k.split("|"),
        q = KIT[n];
      this.g.add(inst(q.g, KM[q.kit + (w || "")], this.by[k], 1));
    }
    if (this.fl.length) {
      const a = new Model();
      for (const [x, y, z, s, c] of this.fl)
        c
          ? a
              .halo(x, y, z + 0.25, s * 1.5, new T.Color(c).multiplyScalar(0.6))
              .glow("ball", c, [x, y, z], [0.2, 0.07, 0.2])
          : a.flame([x, y, z], s * 0.8);
      this.g.add(make(a.done()));
    }
    return this;
  }
}
const face = (s) => -s * (Math.PI / 2 - 0.5);

const MAKE = {
  about(c) {
    const L = c.z.len,
      homes = ["home_B_red", "home_A_blue", "home_B_yellow", "home_A_red", "home_B_blue", "home_A_yellow"];
    let h = 0;
    for (const s of [-1, 1]) {
      for (let q = 3; q < L; q += 3.35)
        if ((q + s * 9) % 30 > 7) c.put("fence_wood_straight", s * 4.85, q, 2.9, 0, { flat: 1, y: 0.02 });
      for (let q = s > 0 ? 8 : 14, i = 0; q < L - 6; q += 12.5, i++) {
        const big = (i + (s > 0)) % 4 == 2;
        c.put(
          big
            ? pick(["windmill_red", "windmill_blue"])
            : i % 4 == 0
              ? pick(["market_red", "tavern_yellow", "lumbermill_red"])
              : homes[h++ % 6],
          s * (big ? 14.5 : 11 + rs() * 1.5),
          q,
          big ? 7.4 : i % 4 == 0 ? 4.6 : 5.4,
          face(s) + (rs() - 0.5) * 0.3,
        );
        c.put(
          pick(["tree_single_A", "tree_single_B"]),
          s * (8.2 + rs()),
          q + 6.4,
          4.4 + rs() * 1.6,
          rs() * 6,
          { wind: 1 },
        );
        c.put(
          pick(["barrel", "sack", "crate_open", "wheelbarrow"]),
          s * (6.3 + rs() * 0.6),
          q + 3.8,
          3.4,
          rs() * 6,
        );
        c.put(pick(["rock_single_C", "rock_single_E"]), s * 7.2, q + 8.5, 3, rs() * 6);
      }
      for (let q = 4; q < L; q += 8.5) {
        c.put(
          pick(["trees_B_large", "trees_A_medium", "trees_B_medium"]),
          s * (21 + rs() * 6),
          q,
          5 + rs() * 2,
          rs() * 6,
          { wind: 1 },
        );
        c.put(
          pick(["trees_A_large", "hills_A_trees", "trees_B_large"]),
          s * (34 + rs() * 9),
          q + 3,
          7 + rs() * 3,
          rs() * 6,
        );
      }
      for (let q = 10; q < L; q += 30)
        c.put(
          pick(["mountain_A_grass_trees", "mountain_B_grass_trees", "mountain_C_grass_trees"]),
          s * (64 + rs() * 18),
          q,
          16 + rs() * 7,
          rs() * 6,
        );
    }
    c.put("well_red", -7.6, 26, 3.4, 0.5);
    c.put("church_blue", -19, 72, 8, face(-1));
    c.own(make(balloon("#f0603c").done()), -19, 60, 1.1, 0.4, 17, (o, t, y) => {
      o.position.y = y + Math.sin(t * 0.6) * 0.8;
      o.rotation.y = t * 0.15;
    });
    c.own(make(balloon("#3f8fe0").done()), 24, 96, 1.2, 0, 21, (o, t, y) => {
      o.position.y = y + Math.sin(t * 0.5 + 2) * 0.9;
      o.rotation.y = -t * 0.12;
    });
  },
  skills(c) {
    const L = c.z.len,
      cs = ["#3fdcff", "#ff72d2", "#8d7bff", "#4dffc3"];
    let i = 0;
    for (const s of [-1, 1])
      for (let q = s > 0 ? 6 : 11; q < L - 4; q += 11, i++) {
        const k = cs[i % 4];
        c.own(
          make((lib["cr" + (i % 4)] ??= crystal(k).done())),
          s * (7.4 + rs() * 1.6),
          q,
          0.85 + rs() * 0.5,
          rs() * 6,
        );
        for (let j = 0; j < 3; j++)
          c.own(
            make((lib["sh" + ((i + j) % 4)] ??= shroom(cs[(i + j) % 4]).done())),
            s * (5 + rs() * 1.8),
            q + 2 + j * 2.4,
            0.7 + rs() * 0.9,
            rs() * 6,
          );
        c.put(pick(["tree_single_A", "tree_single_B"]), s * (9.5 + rs() * 3), q + 5, 6 + rs() * 3, rs() * 6, {
          wind: 1,
          tint: pick(["#4a7fd6", "#5a68d8", "#3f97c4"]),
        });
        c.put(
          pick(["rock_single_E", "rock_single_C", "rock_single_D"]),
          s * (6.4 + rs() * 1.4),
          q + 7,
          4.5,
          rs() * 6,
          { tint: "#8b98e6" },
        );
        if (i % 2)
          (c.put("post_lantern", s * 4.9, q + 4.6, 1.2, s > 0 ? Math.PI / 2 : -Math.PI / 2, { flat: 1 }),
            c.flame(s * 4.2, 2.25, q + 4.6, 1.3, "#ffa03a"));
        if (i % 3 == 0) c.put("h_pillar", s * 5.6, q + 4, 0.95, 0, { tint: "#8b98e6" });
        if (i % 4 == 1) c.put("arch", s * 13, q + 2, 1.7, face(s), { tint: "#8b98e6" });
        c.put(pick(["trees_A_large", "trees_A_medium"]), s * (18 + rs() * 5), q, 6.5 + rs() * 2, rs() * 6, {
          wind: 1,
          tint: pick(["#3f62c4", "#4a55b8"]),
        });
        c.put("trees_A_large", s * (30 + rs() * 9), q + 4, 9 + rs() * 3, rs() * 6, { tint: "#3a50a8" });
        if (i % 3 == 1) {
          c.put(
            pick(["mountain_A", "mountain_B", "mountain_C"]),
            s * (48 + rs() * 16),
            q,
            15 + rs() * 7,
            rs() * 6,
            { tint: "#6f7fd8" },
          );
          c.own(
            make((lib["cr" + ((i + 1) % 4)] ??= crystal(cs[(i + 1) % 4]).done())),
            s * (20 + rs() * 5),
            q + 6,
            3,
            rs() * 6,
          );
        }
      }
  },
  experience(c) {
    const L = c.z.len,
      B = ["A", "B", "C", "D", "E", "F", "G", "H"];
    let b = 0;
    const pv = ctex(
      cv(256, 256, (g) => {
        g.fillStyle = "#a9a3b8";
        g.fillRect(0, 0, 256, 256);
        for (let y = 0; y < 2; y++)
          for (let x = 0; x < 2; x++) {
            g.fillStyle = pick(["#dcd5e2", "#d3ccda", "#e2dce6"]);
            g.beginPath();
            g.roundRect(x * 128 + 4, y * 128 + 4, 120, 120, 7);
            g.fill();
          }
      }),
    );
    pv.wrapS = pv.wrapT = T.RepeatWrapping;
    pv.repeat.set(2, L / 2.5);
    const walk = mat(new T.MeshStandardMaterial({ map: pv, roughness: 0.9 })),
      str = mat(new T.MeshStandardMaterial({ color: "#3f3e58", roughness: 0.85 }));
    for (const s of [-1, 1]) {
      const w = new T.Mesh(new T.BoxGeometry(5, 0.3, L), walk);
      w.position.set(s * 6.6, -0.18, -L / 2);
      w.receiveShadow = true;
      w.frustumCulled = false;
      c.g.add(w);
      const r = new T.Mesh(new T.PlaneGeometry(8, L), str);
      r.rotation.x = -Math.PI / 2;
      r.position.set(s * 13, -0.15, -L / 2);
      r.receiveShadow = true;
      r.frustumCulled = false;
      c.g.add(r);
      const w2 = w.clone();
      w2.position.x = s * 22;
      w2.scale.x = 2;
      c.g.add(w2);
      for (let q = 4; q < L; q += 6) {
        const d = new T.Mesh(G.box, w.material);
        d.scale.set(0.18, 0.02, 2.4);
        d.position.set(s * 13, -0.14, -q);
        c.g.add(d);
      }
      for (let q = 4; q < L;) {
        const n = B[b++ % 8],
          k = KIT[n],
          S = 6.3,
          wd = (k.hi[0] - k.lo[0]) * S;
        c.put(n, s * 22.5, q + wd / 2, S, (-s * Math.PI) / 2);
        q += wd + 0.25;
      }
      for (let q = 7; q < L; q += 15) {
        const n = B[(b++ * 3) % 8];
        c.put(n, s * (36 + rs() * 4), q, 9.5 + rs() * 4, (-s * Math.PI) / 2);
      }
      for (let q = 10; q < L; q += 21)
        c.put(pick(["H", "G", "F"]), s * (56 + rs() * 8), q, 16 + rs() * 6, (-s * Math.PI) / 2);
      for (let q = s > 0 ? 5 : 11; q < L; q += 13) {
        c.put("streetlight", s * 5.1, q, 5.2, s > 0 ? 0 : Math.PI);
        c.flame(s * 4.55, 4.6, q, 1.7, "#ffd08a");
        c.put(pick(["bush", "bush", "firehydrant", "trash_A"]), s * 6.6, q + 4, 3.8, rs() * 6);
        c.put("bench", s * 7.6, q + 7, 4.6, (-s * Math.PI) / 2);
        c.put("bush", s * 8.3, q + 9.5, 4.4, rs() * 6);
      }
      c.put("trafficlight_A", s * 4.8, L - 16, 5.4, 0);
      c.put("watertower", s * 30, 40, 9, 0, { y: 14 });
      ["car_taxi", "car_sedan", "car_hatchback", "car_police", "car_stationwagon"].forEach((n, i) => {
        for (const d of [-1, 1]) {
          const o = make(
            (lib[n] ??= new Model()
              .kit(n, 0, 0, 0, 4.1)
              .halo(-0.5, 0.75, 2, 0.7, "#6a5a30")
              .halo(0.5, 0.75, 2, 0.7, "#6a5a30")
              .done()),
          );
          c.own(o, s * (13 + d * 1.9), 10, 1, d * s > 0 ? Math.PI : 0, 0.06, (o, t) => {
            const v = (t * (5 + (i % 3)) + i * 29 + (d + 1) * 17) % (L - 6);
            o.position.z = -3 - (d * s > 0 ? v : L - 6 - v);
          });
        }
      });
    }
  },
  projects(c) {
    const L = c.z.len;
    for (const s of [-1, 1]) {
      const col = s < 0 ? "red" : "blue";
      for (let q = 4; q < L; q += 6.1)
        if (q % 36 > 9) c.put("wall_straight", s * 7.6, q, 3, Math.PI / 2, { tint: "#ffe9d2", flat: 1 });
      for (let q = s > 0 ? 9 : 15, i = 0; q < L; q += 18, i++) {
        c.put(i % 2 ? "tower_A_" + col : "tower_B_" + col, s * 8.6, q, 4.3, face(s), { tint: "#fff0e0" });
        c.put("torch_lit", s * 5.3, q + 5, 1.5, 0, { y: 1.15 });
        c.put("column", s * 5.3, q + 5, 0.85, 0, { tint: "#ffe0c4" });
        c.flame(s * 5.3, 2.5, q + 5, 1.5);
        c.put("flag_" + col, s * 5.2, q + 12, 7.5, s > 0 ? Math.PI : 0);
        c.put(pick(["tent", "weaponrack", "target", "barrel", "wheelbarrow"]), s * 11.6, q + 9, 4.6, face(s));
      }
      for (let q = s > 0 ? 26 : 44, i = 0; q < L; q += 46, i++)
        c.put("castle_" + col, s * (23 + rs() * 3), q, 8.4, face(s), { tint: "#fff0e0", y: -0.4 });
      for (let q = s > 0 ? 48 : 24; q < L; q += 46)
        c.put("barracks_" + col, s * 19, q, 6, face(s), { tint: "#fff0e0" });
      for (let q = 5; q < L; q += 9) {
        c.put(pick(["trees_A_medium", "trees_B_medium"]), s * (32 + rs() * 8), q, 6 + rs() * 2, rs() * 6, {
          wind: 1,
          tint: "#ffd9a0",
        });
        c.put(
          pick(["tree_single_A", "tree_single_B"]),
          s * (12.5 + rs() * 2),
          q + 2,
          4 + rs() * 2,
          rs() * 6,
          { wind: 1, tint: "#ffe0a8" },
        );
      }
      for (let q = 14; q < L; q += 32)
        c.put(
          pick(["mountain_A", "mountain_B_grass", "mountain_C"]),
          s * (60 + rs() * 14),
          q,
          17 + rs() * 7,
          rs() * 6,
          { tint: "#ffd2b0" },
        );
    }
    c.put("castle_yellow", -52, 120, 15, 0.6, { tint: "#fff0e0" });
  },
  education(c) {
    const L = c.z.len,
      T1 = [
        "tree_pine_orange_large",
        "tree_pine_yellow_large",
        "tree_pine_orange_medium",
        "tree_pine_yellow_medium",
      ];
    for (const s of [-1, 1]) {
      for (let q = 4; q < L; q += 4.05)
        if ((q + s * 5) % 34 > 8)
          c.put("fence", s * 5.2, q, 0.62 * 1.6, Math.PI / 2, { flat: 1, tint: "#f2dcc4" });
      for (let q = s > 0 ? 6 : 12; q < L; q += 12) {
        c.put(pick(T1), s * (8.2 + rs() * 1.6), q, 0.85 + rs() * 0.35, rs() * 6, { wind: 1 });
        c.put("post_lantern", s * 4.9, q + 5, 1.25, s > 0 ? Math.PI / 2 : -Math.PI / 2, { flat: 1 });
        c.flame(s * 4.15, 2.35, q + 5, 1.2, "#ffa03a");
        c.put("h_bench", s * 6.8, q + 8, 1.05, (-s * Math.PI) / 2, { tint: "#ffe2c4" });
        for (let j = 0; j < 2; j++)
          c.put(
            pick(["pumpkin_orange", "pumpkin_yellow", "pumpkin_orange_small"]),
            s * (6 + rs() * 1.4),
            q + 2 + j * 1.3,
            0.8 + rs() * 0.5,
            rs() * 6,
          );
      }
      c.own(make((lib.college ??= college().done())), s * 20, s > 0 ? 38 : 88, 1, face(s) * 0.95);
      c.put("book_set", s * 13, s > 0 ? 70 : 56, 6.2, face(s));
      c.put("book_single", s * 15.4, s > 0 ? 74 : 52, 6, face(s) + 0.4);
      c.put("church_yellow", s * 21, s > 0 ? 92 : 30, 8, face(s));
      for (let q = 5; q < L; q += 6) {
        c.put(pick(T1), s * (27 + rs() * 9), q, 1 + rs() * 0.5, rs() * 6, { wind: 1 });
        c.put(pick(T1), s * (41 + rs() * 12), q + 2, 1.3 + rs() * 0.6, rs() * 6);
      }
      for (let q = 12; q < L; q += 34)
        c.put("mountain_B_grass", s * (74 + rs() * 10), q, 18, rs() * 6, { tint: "#ffd9a8" });
    }
  },
  achievements(c) {
    const L = c.z.len;
    for (const s of [-1, 1]) {
      const col = s < 0 ? "blue" : "yellow";
      for (let q = 4, i = 0; q < L; q += 8, i++) {
        c.put(i % 2 ? "pillar_decorated" : "pillar", s * 6.2, q, 1.55, face(s) * 0.6, {
          tint: "#d9c8f4",
          flat: 1,
        });
        if (i % 2 == 0) {
          c.put("torch_mounted", s * 5.35, q, 1.3, (-s * Math.PI) / 2, { y: 3.1 });
          c.flame(s * 5.2, 4.25, q, 1.5);
        }
        c.put(
          i % 3 == 0 ? "banner_shield_" + col : "banner_patternA_" + col,
          s * 11.6,
          q + 4,
          1.55,
          face(s) * 1.2,
          { y: 2.1 },
        );
        c.put(i % 2 ? "wall_arched" : "wall", s * 12.6, q + 4, 2, (-s * Math.PI) / 2, { tint: "#9f8fd0" });
        if (i % 4 == 1) c.own(make((lib.trophy ??= trophy().done())), s * 8.9, q + 4, 0.95, face(s));
        else
          c.put(
            ["chest_gold", "coin_stack_large", "trunk_large_A", "coin_stack_medium"][i % 4],
            s * (8.6 + rs() * 0.6),
            q + 4,
            1.35,
            face(s),
          );
      }
      for (let q = 10; q < L; q += 22) {
        c.put(pick(["tower_A_", "tower_B_"]) + pick(["blue", "red"]), s * (20 + rs() * 4), q, 7, face(s), {
          tint: "#b9a8e8",
        });
        c.put("castle_yellow", s * (36 + rs() * 8), q + 10, 8, face(s), { tint: "#a594dc" });
      }
    }
  },
  contact(c) {
    const L = c.z.len,
      A = [
        "basemodule_A",
        "basemodule_E",
        "basemodule_B",
        "basemodule_garage",
        "basemodule_D",
        "cargodepot_A",
      ];
    let a = 0;
    for (const s of [-1, 1]) {
      for (let q = s > 0 ? 9 : 16, i = 0; q < L - 5; q += 14, i++) {
        c.put(A[a++ % 6], s * (11.6 + rs()), q, 3.6, face(s));
        if (i % 2 == 0) c.put("roofmodule_solarpanels", s * 11.8, q, 3.4, face(s), { y: 3.5 });
        c.put("lights", s * 5.3, q + 4, 4.6, rs() * 6);
        c.flame(s * 5.3, 4.4, q + 4, 1.4, "#cfe4ff");
        c.put(
          pick(["containers_A", "containers_C", "containers_D", "solarpanel", "cargo_A_packed"]),
          s * (6.7 + rs()),
          q + 7,
          3.4,
          face(s),
        );
        c.put(pick(["rocks_A", "rock_B", "rock_A"]), s * (6.4 + rs() * 1.6), q + 10, 2.6, rs() * 6);
        if (i % 3 == 1) c.put(pick(["spacetruck", "spacetruck_large"]), s * 8.2, q + 7, 4.2, face(s) + 1);
      }
      for (let q = 12, i = 0; q < L; q += 26, i++) {
        c.put("landingpad_large", s * 23, q, 4.4, 0);
        c.own(
          make(
            (lib["ld" + (i % 2)] ??= new Model().kit(i % 2 ? "lander_B" : "lander_A", 0, 0, 0, 4.6).done()),
          ),
          s * 23,
          q,
          1,
          face(s),
          2.3,
          (o, t, y) => {
            o.position.y = y + Math.max(0, Math.sin(t * 0.35 + i * 2 + s)) * 5;
            o.rotation.y = face(s) + Math.sin(t * 0.2) * 0.3;
          },
        );
        c.put("windturbine_tall", s * (17 + rs() * 3), q + 11, 4, face(s));
        c.put(pick(["drill_structure", "structure_tall"]), s * (34 + rs() * 5), q + 6, 5.5, rs() * 6);
      }
      for (let q = 4; q < L; q += 9) {
        c.put("rocks_B", s * (28 + rs() * 22), q, 4 + rs() * 4, rs() * 6);
        c.put("mountain_" + pick(["A", "B", "C"]), s * (58 + rs() * 20), q, 13 + rs() * 9, rs() * 6, {
          tint: "#ff9a62",
        });
      }
    }
  },
};
/**
 * Forget everything built so far. Call it before building the worlds again: a cached road or model skips
 * its random draws, which shifts the sequence and asks for models that are not in models.bin.
 */
export function clearWorlds() {
  clearRoads();
  for (const key in lib) delete lib[key];
}
export function chunk(z, lite) {
  reseed(101 + z.i * 977);
  const c = new Chunk(z),
    L = z.len;
  c.g.add(ground(z));
  const g = new T.PlaneGeometry(7.4, L, 1, Math.ceil(L / 3));
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0, -L / 2);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * Math.round(L / 7.4));
  const r = new T.Mesh(g, roadMat(z.id));
  r.receiveShadow = true;
  r.frustumCulled = false;
  c.g.add(r);
  const ks = [],
    base = new T.Color(KERB[z.id]);
  for (const s of [-1, 1])
    for (let q = 0.65; q < L; q += 1.3)
      ks.push([
        M4([s * 3.86, -0.06 + rs() * 0.03, -q], [(rs() - 0.5) * 0.03, (rs() - 0.5) * 0.05, 0], 1),
        base.clone().multiplyScalar(0.86 + rs() * 0.24),
      ]);
  c.g.add(inst(rbox(0.5, 0.5, 1.24, 0.07), KERBM, ks, 1));
  MAKE[z.id](c);
  const GD = {
    about: [2.3, ["#7fc04a", "#95d158", "#69ae45"]],
    skills: [1.5, ["#2f6fb8", "#3f8fd0", "#4a5fd0"]],
    projects: [1.5, ["#b5a650", "#cdb860", "#9c9a4c"]],
    education: [1.5, ["#d8a640", "#ecc05a", "#c98d38"]],
    achievements: [1, ["#4a9462", "#5aa56e"]],
  }[z.id];
  if (GD) {
    const n = Math.round(L * 21 * GD[0] * (lite ? 0.35 : 1)),
      l = [],
      cs = GD[1].map((x) => new T.Color(x));
    for (let i = 0; i < n; i++) {
      const s = rs() < 0.5 ? -1 : 1,
        x = s * (4.25 + Math.pow(rs(), 1.7) * 17),
        q = rs() * L,
        k = 0.75 + rs() * 0.95;
      l.push([
        M4([x, hill(z, x, q) - 0.03, -q], [0, rs() * 6, 0], [k, k * (0.8 + rs() * 0.7), k]),
        pick(cs)
          .clone()
          .multiplyScalar(0.85 + rs() * 0.3),
      ]);
    }
    const o = inst(tuft, GR, l, 0);
    c.g.add(o);
    const fc = {
      about: ["#ff7f9f", "#ffffff", "#ffd24a", "#8fa8ff"],
      projects: ["#ffb84a", "#ffffff"],
      education: ["#ff8a4a", "#ffe08a"],
      skills: null,
      achievements: ["#ffe08a", "#ffffff"],
    }[z.id];
    if (fc && !lite) {
      const f = [];
      for (let i = 0; i < L * 3; i++) {
        const s = rs() < 0.5 ? -1 : 1,
          x = s * (4.4 + rs() * 6),
          q = rs() * L;
        f.push([M4([x, hill(z, x, q), -q], [0, rs() * 6, 0], 0.9 + rs() * 0.7), pick(fc)]);
      }
      c.g.add(inst(flower.done()[0][0], LIT, f, 0));
    }
  }
  c.done();
  c.g.visible = false;
  return c;
}
const KERBM = mat(new T.MeshStandardMaterial({ roughness: 0.82 }));
