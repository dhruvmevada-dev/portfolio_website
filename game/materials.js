// Shared shader changes, canvas textures and repeatable random numbers.
import * as T from "three";

// Uniforms shared by every material, so one update moves the whole world.
export const U = {
  uB: { value: new T.Vector2(0, 0.00075) },
  uT: { value: 0 },
  uFC: { value: new T.Color() },
  uSC: { value: new T.Color() },
  uSV: { value: new T.Vector3(0, 0, -1) },
  uFD: { value: 0.01 },
  uHo: { value: new T.Color() },
  uMi: { value: new T.Color() },
  uCW: { value: new T.Matrix3() },
  uRim: { value: new T.Color("#fff") },
};
// shared shader changes: rolling horizon, wind, sun-tinted haze, rim light
export function mat(m, { wind = 0, rim = 0, soft = 0 } = {}) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader =
      "uniform vec2 uB;uniform float uT;varying vec3 vVP;\n" +
      s.vertexShader.replace(
        "#include <project_vertex>",
        `vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;
#endif
${wind ? `{float k=min(max(mvPosition.y,0.),6.)*${wind.toFixed(3)};mvPosition.x+=(sin(uT*1.7+mvPosition.x*.35+mvPosition.z*.27)+.4*sin(uT*4.1+mvPosition.z*1.3))*k;}` : ""}
mvPosition=modelViewMatrix*mvPosition;float bz=mvPosition.z*mvPosition.z;mvPosition.x+=bz*uB.x;mvPosition.y-=bz*uB.y;vVP=mvPosition.xyz;gl_Position=projectionMatrix*mvPosition;`,
      );
    s.fragmentShader =
      "uniform vec3 uFC,uSC,uSV,uRim,uHo,uMi;uniform mat3 uCW;uniform float uFD;varying vec3 vVP;\n" +
      s.fragmentShader.replace(
        "#include <fog_fragment>",
        `${m.userData.nofog ? "" : `{float f=1.-exp(-pow(length(vVP)*uFD,1.8));vec3 vd=normalize(vVP);vec3 sk=mix(uHo,uMi,smoothstep(-.02,.3,(uCW*vd).y));vec3 fc=mix(mix(uFC,sk,smoothstep(.25,.9,f)),uSC,pow(max(dot(vd,uSV),0.),9.)*.55);gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,f);}`}`,
      );
    if (soft)
      s.fragmentShader = s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `outgoingLight+=diffuseColor.rgb*${soft.toFixed(2)};\n#include <opaque_fragment>`,
      );
    if (rim)
      s.fragmentShader = s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `outgoingLight+=uRim*pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.)*${rim.toFixed(2)}*(.45+.55*normal.y);\n#include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => "k" + wind + "|" + rim + "|" + soft + !!m.userData.nofog;
  return m;
}
export const cv = (w, h, f) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  f(c.getContext("2d"), w, h);
  return c;
};
export const ctex = (c, srgb = 1) => {
  const t = new T.CanvasTexture(c);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = T.SRGBColorSpace;
  return t;
};
let seed = 7;
/** Restart the repeatable random sequence, so a world looks the same on every visit. */
export const reseed = (n) => {
  seed = n;
};
export const rs = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
export const pick = (a) => a[Math.floor(rs() * a.length)];
export const V = (x, y, z) => new T.Vector3(x, y, z);
export const haloT = ctex(
  cv(64, 64, (g) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "#fff");
    r.addColorStop(0.2, "#888");
    r.addColorStop(0.5, "#2a2a2a");
    r.addColorStop(1, "#000");
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
  }),
);
