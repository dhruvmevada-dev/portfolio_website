// Everything on the road: obstacles, coins, signs, name tags and gates.
import * as T from "three";
import { Model, get, rbox } from "./kit";
import { U, ctex, cv, mat } from "./materials";
import { crystal, trophy } from "./props";

/** Font families used on signs. The page sets these before the worlds are built. */
export const fonts = { display: "sans-serif", body: "sans-serif" };

// ---------- things on the road ----------
const frame = (p, b, o = {}) => {
  const k = new Model();
  for (const s of [-1, 1])
    k.add(rbox(0.24, 3.3, 0.3, 0.05), p, [s * 0.94, 1.65, 0]).add(rbox(0.42, 0.26, 0.5, 0.05), b, [
      s * 0.94,
      0.13,
      0,
    ]);
  k.add(rbox(2.3, 0.3, 0.4, 0.07), b, [0, 3.2, 0]);
  if (o.cloth) k.kit(o.cloth, -0.45, 1.42, 0.05, 0.53).kit(o.cloth, 0.45, 1.42, 0.05, 0.53);
  else {
    k.add(rbox(1.82, 1.35, 0.2, 0.08), o.board || "#2c2b45", [0, 2.2, 0]);
    for (let i = 0; i < 7; i++)
      k.add("box", i % 2 ? "#fff3dc" : o.c || "#ff8a3a", [-0.75 + i * 0.25, 1.62, 0.11], [0.25, 0.17, 0.03]);
    for (const y of [2.12, 2.52])
      for (const s of [-1, 1])
        k.glow(rbox(0.6, 0.13, 0.05, 0.02), o.c || "#ffb03a", [s * 0.2, y, 0.12], 1, [0, 0, s * 0.62]);
  }
  return k;
};
const crates = () =>
  new Model()
    .kit("crate_A_big", -0.45, 0, 0, 4.1, 0.1)
    .kit("crate_A_big", 0.46, 0, 0.05, 4, -0.12)
    .kit("sack", -0.4, 0.84, 0, 3.4, 0.4)
    .kit("sack", 0.45, 0.82, 0, 3.2, 1.2);
const OB = {
  about: {
    low: [
      crates,
      () =>
        new Model()
          .kit("barrel", -0.5, 0, 0, 4.2)
          .kit("barrel", 0.42, 0, 0, 4, 1)
          .kit("sack", 0, 0, 0.5, 3.4, 0.5),
    ],
    high: [
      () => frame("#9a5a36", "#7c4428", { cloth: "banner_patternA_yellow" }),
      () => frame("#9a5a36", "#7c4428", { cloth: "banner_patternA_blue" }),
    ],
    full: [
      () => new Model().kit("crates_stacked", 0, 0, 0, 0.98),
      () => new Model().kit("barrel_large_decorated", 0, 0, 0, 1),
    ],
  },
  skills: {
    low: [
      () =>
        new Model()
          .kit("rock_single_E", 0, 0, 0, 3.9, 0, "#8b98e6")
          .glow("gem", "#3fdcff", [-0.5, 0.6, 0.35], [0.17, 0.42, 0.17], [0, 0, 0.3])
          .glow("gem", "#ff72d2", [0.45, 0.5, 0.4], [0.14, 0.36, 0.14], [0, 0, -0.3])
          .halo(0, 0.6, 0.6, 1.3, "#123b4a"),
    ],
    high: [() => frame("#5a68b8", "#3f4b94", { c: "#3fdcff", board: "#1f2a5e" })],
    full: [() => crystal("#8d7bff").halo(0, 1.6, 1, 2, "#1a1440"), () => crystal("#ff72d2")],
  },
  experience: {
    low: [
      () => {
        const k = new Model();
        for (let i = 0; i < 7; i++)
          k.add(rbox(0.28, 0.38, 0.14, 0.03), i % 2 ? "#fff6e6" : "#ff6a2a", [-0.84 + i * 0.28, 0.68, 0]);
        for (const s of [-1, 1])
          k.add(rbox(0.14, 0.95, 0.5, 0.04), "#e8e4ee", [s * 0.72, 0.48, 0])
            .glow("ball", "#ffb03a", [s * 0.72, 1.02, 0], 0.09)
            .halo(s * 0.72, 1.02, 0.1, 0.6, "#5a3408");
        return k;
      },
      () => new Model().kit("dumpster", 0, 0, 0, 2.9),
    ],
    high: [() => frame("#6d6a88", "#4b4866", { c: "#ffb52e" })],
    full: [
      () => new Model().kit("car_taxi", 0, 0, 0, 4.6),
      () =>
        new Model()
          .kit("box_A", -0.42, 0, 0, 4.6, 0.1)
          .kit("box_A", 0.5, 0, 0, 4.4, -0.1)
          .kit("box_B", 0, 0.8, 0, 5, 0.3)
          .kit("box_A", 0.1, 1.6, 0, 3.6, 0.6),
    ],
  },
  projects: {
    low: [
      () => new Model().kit("wall_straight", 0, 0, 0, 0.92, 0, "#ffe2c4"),
      () => new Model().kit("barrel_small_stack", 0, 0, 0, 0.55 * 1.0),
    ],
    high: [
      () => frame("#8a5a48", "#6a4034", { cloth: "banner_patternA_red" }),
      () => frame("#8a5a48", "#6a4034", { cloth: "banner_patternA_blue" }),
    ],
    full: [
      () => new Model().kit("box_stacked", 0, 0, 0, 0.6),
      () => new Model().kit("box_large", 0, 0, 0, 1.15, 0.1).kit("box_large", 0, 1.7, 0, 0.8, 0.5),
    ],
  },
  education: {
    low: [
      () =>
        new Model()
          .kit("pumpkin_orange", -0.5, 0, 0, 1.15)
          .kit("pumpkin_yellow", 0.5, 0, 0.1, 1.05, 1)
          .kit("pumpkin_orange_small", 0, 0, 0.5, 0.9),
      () => new Model().kit("h_bench", 0, 0, 0, 1).kit("book_set", 0, 0.5, 0, 0.8),
    ],
    high: [() => frame("#a5583c", "#823f2c", { cloth: "banner_patternB_yellow" })],
    full: [
      () => new Model().kit("book_set", 0, 0, 0, 2.4).kit("book_set", 0, 1.2, 0, 2.2, Math.PI),
      () => new Model().kit("shrine", 0, 0, 0, 1.15, 0, "#ffe2c4"),
    ],
  },
  achievements: {
    low: [
      () => new Model().kit("chest_gold", 0, 0, 0, 0.72),
      () => new Model().kit("coin_stack_large", -0.4, 0, 0, 0.72).kit("coin_stack_medium", 0.5, 0, 0, 0.9),
    ],
    high: [() => frame("#c9b7ee", "#8a74c4", { cloth: "banner_patternA_yellow" })],
    full: [() => new Model().kit("pillar_decorated", 0, 0, 0, 0.72, 0, "#d9c8f4"), () => trophy()],
  },
  contact: {
    low: [
      () => new Model().kit("containers_C", 0, 0, 0, 3.6),
      () => new Model().kit("containers_D", 0, 0, 0, 3.6),
    ],
    high: [() => frame("#c5cad9", "#7c839c", { c: "#ff8a3a" })],
    full: [
      () => new Model().kit("cargo_A_stacked", 0, 0, 0, 2.05),
      () => new Model().kit("cargo_B_stacked", 0, 0, 0, 2.05),
    ],
  },
};
export const obstacle = (z, ty, v = 0) => {
  const a = OB[z.id][ty],
    i = v % a.length,
    o = get("o" + z.id + ty + i, a[i]);
  if (z.id == "achievements" && ty == "full" && i == 1) o.scale.setScalar(0.72);
  if (z.id == "skills" && ty == "full") o.scale.setScalar(0.82);
  return o;
};
export const coin = () =>
  get("coin", () =>
    new Model()
      .gold("tube", [0, 0, 0], [0.34, 0.08, 0.34], [Math.PI / 2, 0, 0])
      .gold("tor", [0, 0, 0], [0.31, 0.31, 0.9])
      .gold("gem", [0, 0, 0], [0.14, 0.17, 0.09])
      .halo(0, 0, 0, 0.62, "#3a2606"),
  );
const label = (t, s, o) =>
  ctex(
    cv(o.w, o.h, (g, w, h) => {
      if (o.bg) {
        const p = 10;
        g.beginPath();
        g.roundRect(p, p, w - 2 * p, h - 2 * p, o.r ?? 46);
        g.fillStyle = o.bg;
        g.fill();
        if (o.line) {
          g.lineWidth = 9;
          g.strokeStyle = o.line;
          g.stroke();
        }
      }
      g.textAlign = "center";
      g.textBaseline = "middle";
      let f = o.fs;
      const F = (x) => `700 ${x}px ${fonts.display},sans-serif`;
      g.font = F(f);
      while (g.measureText(t).width > w - 90 && f > 20) g.font = F((f -= 3));
      g.fillStyle = o.ink || "#fff";
      g.fillText(t, w / 2, s ? h * 0.4 : h * 0.53);
      if (s) {
        g.font = `700 ${o.fs * 0.46}px ${fonts.body},sans-serif`;
        g.globalAlpha = 0.85;
        g.fillText(s, w / 2, h * 0.72, w - 70);
      }
    }),
  );
const plane = (t, w, h, k = 1) => {
  const q = new T.MeshBasicMaterial({ map: t, transparent: true, side: T.DoubleSide });
  q.color.setScalar(k);
  const o = new T.Mesh(new T.PlaneGeometry(w, h), mat(q));
  o.frustumCulled = false;
  o.renderOrder = 2;
  return o;
};
const cache = {};
export function sign(s, z, side) {
  const o = new T.Group();
  o.add(
    get("sg" + z.id, () => {
      const k = new Model(),
        w = ["about", "projects", "education"].includes(z.id)
          ? ["#8a4f2f", "#b9774a"]
          : z.id == "experience"
            ? ["#5d5a78", "#7a7796"]
            : z.id == "contact"
              ? ["#8d94ab", "#e2e5ee"]
              : ["#4a4a8a", "#7f86c8"];
      for (const x of [-1.9, 1.9])
        k.add(rbox(0.24, 3.7, 0.24, 0.05), w[0], [x, 1.85, -0.12]).add(rbox(0.5, 0.3, 0.5, 0.05), w[0], [
          x,
          0.12,
          -0.12,
        ]);
      return k
        .add(rbox(5.4, 2.4, 0.22, 0.09), w[1], [0, 2.95, -0.12])
        .add(rbox(5.75, 0.26, 0.6, 0.08), w[0], [0, 4.2, -0.1]);
    }),
  );
  const p = plane(
    (cache[s] ??= label(...s, { w: 768, h: 320, fs: 86, bg: "#fff6e6", ink: "#2b2440", r: 20 })),
    4.95,
    2.06,
  );
  p.position.set(0, 2.95, 0.02);
  o.add(p);
  o.rotation.y = -side * 0.42;
  return o;
}
export function token(it, z) {
  const o = new T.Group();
  o.add(
    get("ln" + z.id, () =>
      new Model()
        .glow(rbox(6.9, 0.05, 0.16, 0.02), z.c, [0, 0.05, 0])
        .glow("gem", z.c, [-3.86, 0.95, 0], [0.17, 0.34, 0.17])
        .glow("gem", z.c, [3.86, 0.95, 0], [0.17, 0.34, 0.17])
        .halo(-3.86, 0.95, 0.1, 0.9, new T.Color(z.c).multiplyScalar(0.35))
        .halo(3.86, 0.95, 0.1, 0.9, new T.Color(z.c).multiplyScalar(0.35)),
    ),
  );
  const c = new T.Mesh((cur.g ??= new T.PlaneGeometry(7.2, 1.8)), cur(z.c));
  c.position.y = 0.95;
  c.frustumCulled = false;
  o.add(c);
  const p = plane(
    (cache["t" + it.id] ??= label(it.t, it.s, {
      w: 640,
      h: 220,
      fs: 72,
      bg: "rgba(24,20,52,.93)",
      line: z.c,
      r: 60,
    })),
    3.7,
    1.27,
    1.1,
  );
  p.position.y = 3.15;
  o.add(p);
  o.userData.mv = [
    [
      p,
      (q, t) => {
        q.position.y = 3.15 + Math.sin(t * 3) * 0.12;
        q.rotation.y = Math.sin(t * 2) * 0.12;
      },
    ],
  ];
  return o;
}
const cm = {};
const cur = (c) =>
  (cm[c] ??= (() => {
    const q = new T.MeshBasicMaterial({
      color: c,
      transparent: true,
      opacity: 0.55,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
      map: (cur.t ??= ctex(
        cv(4, 64, (g) => {
          const r = g.createLinearGradient(0, 0, 0, 64);
          r.addColorStop(0, "#000");
          r.addColorStop(1, "#bbb");
          g.fillStyle = r;
          g.fillRect(0, 0, 4, 64);
        }),
      )),
    });
    q.userData.nofog = 1;
    return mat(q);
  })());
const portal = (c) =>
  new T.ShaderMaterial({
    uniforms: { uB: U.uB, t: U.uT, c: { value: new T.Color(c) } },
    side: T.DoubleSide,
    vertexShader:
      "uniform vec2 uB;varying vec2 v;void main(){v=position.xy;vec4 p=modelViewMatrix*vec4(position,1.);float b=p.z*p.z;p.x+=b*uB.x;p.y-=b*uB.y;gl_Position=projectionMatrix*p;}",
    fragmentShader:
      "uniform float t;uniform vec3 c;varying vec2 v;void main(){vec2 p=vec2(v.x,(v.y-1.9)*.7);float r=length(p),a=atan(p.y,p.x);float s=.5+.5*sin(a*3.+r*8.-t*4.),q=.5+.5*sin(a*5.-r*12.+t*3.);vec3 k=c*(.35+.9*s*s+.5*q*q*q)+vec3(1.,.95,.85)*2.2*exp(-r*3.2);gl_FragColor=vec4(k*1.25,1.);}",
  });
export function gate(z) {
  const o = new T.Group(),
    cs = z.id == "projects",
    tint = {
      about: "#ffe6c8",
      skills: "#a9b4ff",
      experience: "#e6dcf4",
      projects: "#ffe2c4",
      education: "#ffe2c4",
      achievements: "#d9c8f4",
      contact: "#f4f4ff",
    }[z.id];
  o.add(
    get("gate" + z.id, () => {
      const k = new Model();
      for (const s of [-1, 1]) {
        if (cs)
          k.kit(s < 0 ? "tower_A_red" : "tower_A_blue", s * 6.1, -0.2, 0, 4.6, 0, tint).kit(
            "barrier_half",
            s * 4.3,
            0,
            -1,
            0.1,
          );
        else
          k.kit("pillar_decorated", s * 4.75, -0.1, 0, 1.62, 0, tint)
            .halo(s * 4.75, 6.8, 1.6, 2.4, "#5a3510")
            .flame([s * 4.75, 6.75, 0.1], 1.9)
            .gold("hexa", [s * 4.75, 6.5, 0], [0.62, 0.34, 0.62], [Math.PI, 0, 0]);
        k.kit("torch_mounted", s * 1.85, 2, 0.35, 0.9)
          .flame([s * 1.85, 2.95, 0.55], 0.7)
          .halo(s * 1.85, 3.05, 0.8, 1.2, "#5a3008");
      }
      k.kit("arch", 0, 0, 0, 0.93, 0, tint)
        .add(rbox(cs ? 9.6 : 9, 1.75, 0.9, 0.14), "#2a2450", [0, 6.05, 0])
        .gold(rbox(cs ? 9.8 : 9.3, 0.2, 1.1, 0.05), [0, 6.98, 0])
        .gold(rbox(cs ? 9.8 : 9.3, 0.2, 1.1, 0.05), [0, 5.12, 0]);
      for (const s of [-1, 1])
        k.kit(
          s < 0
            ? "banner_patternA_" + (cs ? "red" : "yellow")
            : "banner_patternA_" + (cs ? "blue" : "yellow"),
          s * 3.15,
          3.1,
          0.5,
          0.62,
        ).gold("gem", [s * (cs ? 4.3 : 4), 6.05, 0.5], [0.2, 0.3, 0.14]);
      return k;
    }),
  );
  const s = new T.Shape();
  s.moveTo(-1.25, 0);
  s.lineTo(-1.25, 2.2);
  s.absarc(0, 2.2, 1.25, Math.PI, 0, true);
  s.lineTo(1.25, 0);
  const p = new T.Mesh(new T.ShapeGeometry(s, 24), (cache["pm" + z.id] ??= portal(z.c)));
  p.position.z = -0.05;
  p.frustumCulled = false;
  o.add(p);
  const n = plane(
    (cache["g" + z.id] ??= label(z.name, "", { w: 1024, h: 190, fs: 138, ink: "#ffe9c4" })),
    7.4,
    1.38,
    1.25,
  );
  n.position.set(0, 6.03, 0.48);
  o.add(n);
  return o;
}
