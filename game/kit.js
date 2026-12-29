// 3D models: KayKit by Kay Lousberg (CC0), plus a small builder for the shapes the kits do not have.
import * as T from "three";
import { V, haloT, mat } from "./materials";

const MODELS_SIZE = 1214382;
export const LIT = mat(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 })),
  GOLD = mat(
    new T.MeshStandardMaterial({
      color: "#ffd35c",
      roughness: 0.26,
      metalness: 0.85,
      emissive: "#c97a00",
      emissiveIntensity: 0.42,
    }),
  ),
  GLOW = mat(new T.MeshBasicMaterial({ vertexColors: true }));
GLOW.color.setScalar(2.4);
const FLAME = mat(new T.MeshBasicMaterial({ vertexColors: true }), { wind: 0.012 });
FLAME.color.setScalar(1.35);
const SOFT = mat(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3 }), { soft: 0.75 });
const HALO = new T.MeshBasicMaterial({
  vertexColors: true,
  map: haloT,
  blending: T.AdditiveBlending,
  depthWrite: false,
  transparent: true,
  side: T.DoubleSide,
});
HALO.userData.nofog = 1;
mat(HALO);
// kit models
export const KIT = {},
  KM = {};
/** Download and unpack the scenery. onProgress receives 0 to 1. */
export async function load(onProgress) {
  const r = await fetch("/game/models.bin");
  if (!r.ok || !r.body) throw new Error("models.bin: " + r.status);
  let n = 0;
  const total = MODELS_SIZE,
    rd = r.body.getReader();
  const counted = new ReadableStream({
    async pull(c) {
      const { done, value } = await rd.read();
      if (done) return c.close();
      n += value.length;
      onProgress(Math.min(1, n / total));
      c.enqueue(value);
    },
  });
  const all = await new Response(counted.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const len = new DataView(all).getUint32(0, true),
    index = JSON.parse(new TextDecoder().decode(new Uint8Array(all, 4, len))),
    bin = all.slice(4 + len);
  for (const [k, [kit, o, v, ix, lo, q, hi]] of Object.entries(index)) {
    const g = new T.BufferGeometry();
    g.setAttribute(
      "position",
      new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Uint16Array(bin, o, v * 4), 4), 3, 0),
    );
    g.setAttribute(
      "normal",
      new T.InterleavedBufferAttribute(
        new T.InterleavedBuffer(new Int8Array(bin, o + v * 8, v * 4), 4),
        3,
        0,
        true,
      ),
    );
    g.setAttribute("uv", new T.BufferAttribute(new Uint16Array(bin, o + v * 12, v * 2), 2, true));
    g.setIndex(new T.BufferAttribute(new Uint16Array(bin, o + v * 16, ix), 1));
    KIT[k] = { g, kit, dq: new T.Matrix4().makeScale(q, q, q).setPosition(...lo), lo, hi };
  }
  await Promise.all(
    [..."CMDHSF"].map(async (k) => {
      const t = await new T.TextureLoader().loadAsync("/game/kit" + k + ".png");
      t.flipY = false;
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 4;
      const o = { map: t, roughness: 0.78, metalness: 0 };
      KM[k] = mat(new T.MeshStandardMaterial(o));
      KM[k + "w"] = mat(new T.MeshStandardMaterial(o), { wind: 0.012 });
    }),
  );
}
// simple shapes merged into one mesh, for the few things the kits do not have
export const G = {
  box: new T.BoxGeometry(1, 1, 1),
  cyl: new T.CylinderGeometry(1, 1, 1, 12),
  tube: new T.CylinderGeometry(1, 1, 1, 28),
  cone: new T.ConeGeometry(1, 1, 16),
  py: new T.ConeGeometry(1, 1, 4),
  gem: new T.OctahedronGeometry(1, 0),
  ball: new T.SphereGeometry(1, 28, 20),
  dode: new T.DodecahedronGeometry(1, 0),
  tor: new T.TorusGeometry(1, 0.09, 10, 36),
  hexa: new T.CylinderGeometry(0.62, 1, 1, 6),
};
const FG = new T.LatheGeometry(
  [
    [0.001, -0.14],
    [0.1, -0.09],
    [0.15, 0.02],
    [0.13, 0.16],
    [0.07, 0.34],
    [0.025, 0.5],
    [0.001, 0.6],
  ].map((a) => new T.Vector2(...a)),
  14,
);
const rc = {};
export function rbox(w, h, d, r = 0.08) {
  const k = [w, h, d, r] + "";
  if (rc[k]) return rc[k];
  const s = new T.Shape(),
    x = w / 2 - r,
    y = h / 2 - r;
  s.moveTo(-x, -y);
  s.lineTo(x, -y);
  s.lineTo(x, y);
  s.lineTo(-x, y);
  s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelThickness: r, bevelSize: r, bevelSegments: 3 });
  g.translate(0, 0, -(d - 2 * r) / 2);
  return (rc[k] = g);
}
export const M4 = (p, r, s) =>
  new T.Matrix4().compose(
    V(...p),
    new T.Quaternion().setFromEuler(new T.Euler(...r)),
    Array.isArray(s) ? V(...s) : V(s, s, s),
  );
export class Model {
  constructor() {
    this.l = [];
    this.g = [];
    this.h = [];
    this.k = [];
    this.o = [];
    this.f = [];
    this.c = [];
  }
  add(geo, c, p = [0, 0, 0], s = 1, r = [0, 0, 0]) {
    this.l.push({
      geo: typeof geo == "string" ? G[geo] : geo,
      c,
      m: M4(p, r, s),
      sm: ["ball", "tor", "tube", "cone", "cyl"].includes(geo),
    });
    return this;
  }
  glow(geo, c, p = [0, 0, 0], s = 1, r = [0, 0, 0]) {
    this.g.push({ geo: typeof geo == "string" ? G[geo] : geo, c, m: M4(p, r, s) });
    return this;
  }
  gold(geo, p = [0, 0, 0], s = 1, r = [0, 0, 0]) {
    this.o.push({ geo: typeof geo == "string" ? G[geo] : geo, c: "#fff", m: M4(p, r, s), sm: 1 });
    return this;
  }
  flame(p, s) {
    this.f.push(
      { geo: FG, c: "#ff7a1e", m: M4(p, [0, 0, 0], s), sm: 1 },
      { geo: FG, c: "#ffd36a", m: M4([p[0], p[1], p[2] + 0.09 * s], [0, 0, 0], s * 0.6), sm: 1 },
    );
    return this.halo(p[0], p[1] + 0.25 * s, p[2] + 0.3 * s, 1.5 * s, "#6a3208");
  }
  soft(geo, c, p = [0, 0, 0], s = 1, r = [0, 0, 0]) {
    this.c.push({ geo: typeof geo == "string" ? G[geo] : geo, c, m: M4(p, r, s) });
    return this;
  }
  halo(x, y, z, s, c) {
    this.h.push([x, y, z, s, c]);
    return this;
  }
  // kit part standing on y, centred on x and z
  kit(n, x = 0, y = 0, z = 0, s = 1, ry = 0, tint = "#fff", rx = 0) {
    const q = KIT[n],
      c = new T.Matrix4().makeTranslation(-(q.lo[0] + q.hi[0]) / 2, -q.lo[1], -(q.lo[2] + q.hi[2]) / 2);
    this.k.push({ q, tint, m: M4([x, y, z], [rx, ry, 0], s).multiply(c).multiply(q.dq) });
    return this;
  }
  done() {
    if (this.t) return this.t;
    const t = [];
    if (this.l.length) t.push([merge(this.l), LIT, 1]);
    if (this.o.length) t.push([merge(this.o), GOLD, 1]);
    if (this.f.length) t.push([merge(this.f), FLAME, 0]);
    if (this.c.length) t.push([merge(this.c), SOFT, 1]);
    if (this.g.length) t.push([merge(this.g), GLOW, 0]);
    if (this.h.length) t.push([quads(this.h), HALO, 0]);
    const by = {};
    for (const a of this.k) (by[a.q.kit] ??= []).push(a);
    for (const k in by) t.push([mergeKit(by[k]), KV(k), 1]);
    return (this.t = t);
  }
}
const KVc = {};
const KV = (k) =>
  (KVc[k] ??= (() => {
    const m = KM[k].clone();
    m.vertexColors = true;
    return mat(m);
  })());
function fill(list, uv) {
  const P = [],
    N = [],
    C = [],
    W = [],
    c = new T.Color(),
    v = V(),
    n = V(),
    nm = new T.Matrix3();
  for (const a of list) {
    let g = a.geo;
    if (!uv) {
      g = g.index ? g.toNonIndexed() : g.clone();
      if (!a.sm) g.computeVertexNormals();
    }
    const p = g.attributes.position,
      q = g.attributes.normal,
      t = g.attributes.uv,
      ix = g.index;
    nm.getNormalMatrix(a.m);
    c.set(a.c);
    const cnt = ix ? ix.count : p.count;
    for (let j = 0; j < cnt; j++) {
      const i = ix ? ix.getX(j) : j;
      v.fromBufferAttribute(p, i).applyMatrix4(a.m);
      n.fromBufferAttribute(q, i).applyMatrix3(nm).normalize();
      P.push(v.x, v.y, v.z);
      N.push(n.x, n.y, n.z);
      C.push(c.r, c.g, c.b);
      if (uv) W.push(t.getX(i), t.getY(i));
    }
  }
  const o = new T.BufferGeometry();
  o.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  o.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
  o.setAttribute("color", new T.Float32BufferAttribute(C, 3));
  if (uv) o.setAttribute("uv", new T.Float32BufferAttribute(W, 2));
  return o;
}
const merge = (l) => fill(l, 0),
  mergeKit = (l) =>
    fill(
      l.map((a) => ({ geo: a.q.g, c: a.tint, m: a.m })),
      1,
    );
function quads(h) {
  const P = [],
    W = [],
    C = [],
    c = new T.Color();
  for (const [x, y, z, s, k] of h) {
    c.set(k);
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      P.push(x + a * s, y + b * s, z);
      W.push(a / 2 + 0.5, b / 2 + 0.5);
      C.push(c.r, c.g, c.b);
    }
  }
  const o = new T.BufferGeometry();
  o.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  o.setAttribute("uv", new T.Float32BufferAttribute(W, 2));
  o.setAttribute("color", new T.Float32BufferAttribute(C, 3));
  return o;
}
export function make(t) {
  const o = new T.Group();
  for (const [g, mt, s] of t) {
    const q = new T.Mesh(g, mt);
    q.castShadow = q.receiveShadow = !!s;
    q.frustumCulled = false;
    if (mt == HALO) q.renderOrder = 3;
    o.add(q);
  }
  return o;
}
export const lib = {};
export const get = (k, f) => make((lib[k] ??= f().done()));
