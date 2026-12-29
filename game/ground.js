// Road surfaces painted on a canvas, and the rolling ground around them.
import * as T from "three";
import { ZONES } from "@/lib/zones";
import { ctex, cv, mat, pick, rs } from "./materials";

// ---------- road surfaces, painted once per world ----------
const RT = {};
export const clearRoads = () => {
  for (const id in RT) delete RT[id];
  detailTexture = undefined;
};
export function roadMat(id) {
  if (RT[id]) return RT[id];
  const S = 1024,
    C = cv(S, S, () => {}),
    B = cv(S, S, () => {}),
    E = cv(S, S, () => {}),
    g = C.getContext("2d"),
    b = B.getContext("2d"),
    e = E.getContext("2d");
  b.fillStyle = "#555";
  b.fillRect(0, 0, S, S);
  e.fillStyle = "#000";
  e.fillRect(0, 0, S, S);
  const speck = (n, a) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = rs() < 0.5 ? `rgba(255,255,255,${a * rs()})` : `rgba(20,10,30,${a * rs()})`;
      const r = 1 + rs() * 3;
      g.fillRect(rs() * S, rs() * S, r, r);
    }
  };
  const stones = (rows, min, max, tints, gap, seam, rad = 14) => {
    g.fillStyle = seam;
    g.fillRect(0, 0, S, S);
    const h = S / rows;
    for (let r = 0; r < rows; r++) {
      let x = -rs() * max;
      while (x < S) {
        const w = min + rs() * (max - min),
          X = x + gap / 2,
          Y = r * h + gap / 2,
          W = w - gap,
          H = h - gap;
        g.fillStyle = pick(tints);
        g.beginPath();
        g.roundRect(X, Y, W, H, rad);
        g.fill();
        const l = g.createLinearGradient(0, Y, 0, Y + H);
        l.addColorStop(0, "rgba(255,255,255,.2)");
        l.addColorStop(0.25, "rgba(255,255,255,0)");
        l.addColorStop(0.8, "rgba(0,0,0,0)");
        l.addColorStop(1, "rgba(30,10,40,.22)");
        g.fillStyle = l;
        g.fill();
        const k = (165 + rs() * 70) | 0;
        b.fillStyle = `rgb(${k},${k},${k})`;
        b.beginPath();
        b.roundRect(X, Y, W, H, rad);
        b.fill();
        b.strokeStyle = `rgb(${k - 55},${k - 55},${k - 55})`;
        b.lineWidth = 6;
        b.stroke();
        x += w;
      }
    }
    speck(9000, 0.09);
  };
  const lanes = (c, w = 9, dash = 1) => {
    for (const x of [S * 0.351, S * 0.649])
      for (let i = 0; i < 4; i++) {
        g.fillStyle = c;
        g.beginPath();
        g.roundRect(x - w / 2, i * 256 + (dash ? 48 : 0), w, dash ? 160 : 256, w / 2);
        g.fill();
      }
  };
  let o = { roughness: 0.85, bumpScale: 3 };
  if (id == "about") {
    stones(9, 90, 190, ["#e3c391", "#d9b583", "#ecd0a2", "#cfa876", "#dfbd8e"], 9, "#a98357", 22);
    lanes("rgba(255,248,228,.8)", 12);
  }
  if (id == "skills") {
    stones(6, 150, 330, ["#39457f", "#33407a", "#414e8c", "#2e3a70"], 8, "#1c2452", 10);
    for (const x of [S * 0.351, S * 0.649]) {
      e.shadowColor = "#2fe6ff";
      e.shadowBlur = 26;
      e.fillStyle = "#46ecff";
      for (let i = 0; i < 4; i++) e.fillRect(x - 5, i * 256 + 40, 10, 176);
    }
    for (let i = 0; i < 5; i++) {
      const x = rs() * S,
        y = 120 + rs() * 780,
        r = 26 + rs() * 30;
      e.strokeStyle = "#2bb6e8";
      e.lineWidth = 4;
      e.beginPath();
      e.arc(x, y, r, 0, 7);
      e.moveTo(x - r, y);
      e.lineTo(x, y - r);
      e.lineTo(x + r, y);
      e.lineTo(x, y + r);
      e.closePath();
      e.stroke();
    }
    o = { roughness: 0.5, bumpScale: 3, emissive: "#fff", emissiveIntensity: 2.2 };
  }
  if (id == "experience") {
    g.fillStyle = "#4a4963";
    g.fillRect(0, 0, S, S);
    speck(26000, 0.13);
    for (let i = 0; i < 900; i++) {
      const k = (60 + rs() * 90) | 0;
      b.fillStyle = `rgb(${k},${k},${k})`;
      b.fillRect(rs() * S, rs() * S, 5, 5);
    }
    lanes("#fff3dc", 15);
    g.fillStyle = "#ffc94a";
    g.fillRect(34, 0, 14, S);
    g.fillRect(S - 48, 0, 14, S);
    o = { roughness: 0.72, bumpScale: 1 };
  }
  if (id == "projects") {
    stones(5, 170, 330, ["#c9b09a", "#bda18c", "#d5bea6", "#b3957f", "#c4a78f"], 10, "#7d6153", 12);
    lanes("rgba(255,226,180,.7)", 12);
  }
  if (id == "education") {
    const h = S / 24;
    g.fillStyle = "#d9b99a";
    g.fillRect(0, 0, S, S);
    for (let r = 0; r < 24; r++)
      for (let c = -1; c < 9; c++) {
        const x = c * 128 + (r % 2) * 64 + 3,
          y = r * h + 3;
        g.fillStyle = pick(["#c56a48", "#b85d3f", "#d07a55", "#a95338", "#c9704c"]);
        g.beginPath();
        g.roundRect(x, y, 122, h - 6, 5);
        g.fill();
        const k = (170 + rs() * 60) | 0;
        b.fillStyle = `rgb(${k},${k},${k})`;
        b.beginPath();
        b.roundRect(x, y, 122, h - 6, 5);
        b.fill();
      }
    speck(9000, 0.1);
    lanes("rgba(255,240,215,.85)", 12);
  }
  if (id == "achievements") {
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 4; x++) {
        g.fillStyle = (x + y) % 2 ? "#efe6f7" : "#cfc2e2";
        g.fillRect(x * 256, y * 256, 256, 256);
      }
    for (let i = 0; i < 60; i++) {
      g.strokeStyle = `rgba(140,120,170,${rs() * 0.25})`;
      g.lineWidth = 1 + rs() * 2;
      g.beginPath();
      let x = rs() * S,
        y = rs() * S;
      g.moveTo(x, y);
      for (let j = 0; j < 5; j++) g.lineTo((x += (rs() - 0.5) * 160), (y += (rs() - 0.5) * 160));
      g.stroke();
    }
    g.fillStyle = "#8f1f3f";
    g.fillRect(110, 0, 804, S);
    g.fillStyle = "#a62a4a";
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 6; x++) {
        g.beginPath();
        const X = 177 + x * 134,
          Y = 64 + y * 128;
        g.moveTo(X, Y - 44);
        g.lineTo(X + 34, Y);
        g.lineTo(X, Y + 44);
        g.lineTo(X - 34, Y);
        g.fill();
      }
    g.fillStyle = "#ffc857";
    for (const x of [118, 892]) g.fillRect(x, 0, 14, S);
    lanes("#ffc857", 8, 0);
    b.fillStyle = "#999";
    b.fillRect(110, 0, 804, S);
    o = { roughness: 0.5, bumpScale: 2 };
  }
  if (id == "contact") {
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 3; x++) {
        const X = x * 341,
          Y = y * 256;
        g.fillStyle = pick(["#a9b0c4", "#9ca4ba", "#b4bacb"]);
        g.fillRect(X, Y, 342, 256);
        g.strokeStyle = "#5a6078";
        g.lineWidth = 8;
        g.strokeRect(X, Y, 341, 256);
        b.fillStyle = "#c4c4c4";
        b.fillRect(X + 6, Y + 6, 330, 244);
        for (const [a, c] of [
          [26, 26],
          [315, 26],
          [26, 230],
          [315, 230],
        ]) {
          g.fillStyle = "#6c7390";
          g.beginPath();
          g.arc(X + a, Y + c, 8, 0, 7);
          g.fill();
        }
      }
    for (const x0 of [0, S - 70]) {
      g.save();
      g.beginPath();
      g.rect(x0, 0, 70, S);
      g.clip();
      g.fillStyle = "#2a2b3c";
      g.fillRect(x0, 0, 70, S);
      g.fillStyle = "#ffb52e";
      for (let y = -70; y < S; y += 128) {
        g.beginPath();
        g.moveTo(x0, y + 70);
        g.lineTo(x0 + 70, y);
        g.lineTo(x0 + 70, y + 64);
        g.lineTo(x0, y + 134);
        g.fill();
      }
      g.restore();
    }
    speck(9000, 0.08);
    for (const x of [S * 0.351, S * 0.649]) {
      e.fillStyle = "#ff8a4a";
      e.shadowColor = "#ff7a30";
      e.shadowBlur = 20;
      for (let i = 0; i < 4; i++) e.fillRect(x - 5, i * 256 + 50, 10, 150);
    }
    o = { roughness: 0.42, metalness: 0.35, bumpScale: 2, emissive: "#fff", emissiveIntensity: 2 };
  }
  const t = [ctex(C), ctex(B, 0), ctex(E)];
  t.forEach((x) => {
    x.wrapS = x.wrapT = T.RepeatWrapping;
  });
  const q = new T.MeshStandardMaterial({ map: t[0], bumpMap: t[1], ...o });
  if (o.emissive) q.emissiveMap = t[2];
  return (RT[id] = mat(q));
}
let detailTexture;
const detail = () =>
  (detailTexture ??= (() => {
    const c = cv(512, 512, (g) => {
      g.fillStyle = "#e2e2e2";
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 5200; i++) {
        const l = rs() < 0.5 ? 255 : 165;
        g.strokeStyle = `rgba(${l},${l},${l},${0.25 * rs()})`;
        g.lineWidth = 1 + rs() * 2;
        const x = rs() * 512,
          y = rs() * 512;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (rs() - 0.5) * 10, y - 4 - rs() * 12);
        g.stroke();
      }
    });
    const t = ctex(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    return t;
  })());
export const KERB = {
  about: "#e9d3ab",
  skills: "#4a5aa6",
  experience: "#c9c4d4",
  projects: "#d9c3ab",
  education: "#f0dcc0",
  achievements: "#e9d9ff",
  contact: "#c5cad9",
};
const SOIL = {
  about: ["#79b34a", "#93c758", "#5f9f45"],
  skills: ["#22356b", "#2b4a7e", "#1d2c5e"],
  experience: ["#8a86a0", "#8f8ba6", "#85819b"],
  projects: ["#9fae4e", "#bcc05c", "#86984a"],
  education: ["#c99a3f", "#dcb04c", "#b98438"],
  achievements: ["#3f7a52", "#4b8a5a", "#356b4b"],
  contact: ["#cf6a3a", "#dd7a45", "#bd5a33"],
};
const AMP = { about: 7, skills: 8, experience: 0, projects: 6, education: 4, achievements: 1.5, contact: 6 };
const nz = (x, y) =>
  0.5 +
  0.25 * Math.sin(x * 0.19 + y * 0.13) +
  0.15 * Math.sin(x * 0.43 - y * 0.31 + 1.7) +
  0.1 * Math.sin(x * 0.9 + y * 0.77);
export const hill = (z, x, q) => {
  const e = Math.min(1, Math.max(0, Math.abs(x) - 13) / 26),
    k = Math.sin(Math.PI * Math.min(1, Math.max(0, q / z.len)));
  return -0.2 + AMP[z.id] * e * e * (3 - 2 * e) * Math.min(1, k * 2.2) * (0.35 + 1.1 * nz(x, q));
};
export function ground(z) {
  const g = new T.PlaneGeometry(240, z.len, 120, Math.round(z.len / 2)),
    p = g.attributes.position,
    C = [],
    c = new T.Color(),
    cs = SOIL[z.id].map((x) => new T.Color(x)),
    nx = SOIL[ZONES[(z.i + 1) % 7].id].map((x) => new T.Color(x)),
    pv = SOIL[ZONES[(z.i + 6) % 7].id].map((x) => new T.Color(x)),
    uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      q = p.getY(i) + z.len / 2,
      n = nz(x * 1.6, q * 1.6),
      f = (a) => (n < 0.5 ? c.copy(a[2]).lerp(a[0], n * 2) : c.copy(a[0]).lerp(a[1], n * 2 - 1));
    f(cs);
    const e = Math.max(0, (q / z.len - 0.93) / 0.07) * 0.5,
      s = Math.max(0, (0.07 - q / z.len) / 0.07) * 0.5;
    if (e || s) {
      const k = c.clone();
      f(e ? nx : pv);
      c.lerp(k, 1 - Math.max(e, s));
    }
    C.push(c.r, c.g, c.b);
    uv.setXY(i, x / 6, q / 6);
    p.setXYZ(i, x, hill(z, x, q), -q);
  }
  g.setAttribute("color", new T.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  const o = new T.Mesh(
    g,
    (ground.m ??= mat(new T.MeshStandardMaterial({ vertexColors: true, map: detail(), roughness: 0.95 }))),
  );
  o.receiveShadow = true;
  o.frustumCulled = false;
  return o;
}
