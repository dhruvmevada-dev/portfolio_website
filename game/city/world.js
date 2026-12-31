import * as T from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { merge, PLANS, plinth } from "./landmarks";
import { BLUE, glsl, HAZE, lin, smooth } from "./palette";

/* A quiet city at night where only the landmarks carry colour. */
const SCALE = 1.28;

/** Builds the whole scene once. `lite` leaves out the glow for weak graphics chips. */
export function buildWorld(places, { lite, coarse }) {
  // The same seed every time, so the city never changes between visits.
  let seed = 9;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const at = (id) => places.find((p) => p.id == id).at;
  const ROADS = [
    [at("about"), [-9, 15], at("projects"), [14, -28], at("achievements")],
    [at("skills"), [-19, -9], at("projects"), [24, -6], at("experience")],
    [at("skills"), [-40, -36], at("education"), [8, -61], at("achievements")],
    [at("about"), [-4, 31], at("contact"), [38, 12], at("experience")],
    [at("about"), [-39, 10], at("skills")],
    [at("skills"), [-90, -20], [-240, -52]],
    [at("experience"), [96, -26], [250, -40]],
    [at("about"), [-40, 64], [-52, 170]],
    [at("contact"), [38, 62], [44, 170]],
    [at("education"), [-36, -110], [-30, -260]],
    [at("achievements"), [52, -118], [70, -260]],
  ];
  const SEGS = ROADS.flatMap((r) => r.slice(1).map((p, i) => [...r[i], ...p]));
  const toRoad = (x, z) =>
    Math.min(
      ...SEGS.map(([a, b, c, d]) => {
        const t = Math.min(
          1,
          Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)),
        );
        return Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t);
      }),
    );
  const river = (x, z) => Math.abs(x + z * 0.35 + 8 * Math.sin(z * 0.045) - 80) / 1.06;

  const post = !lite,
    r = new T.WebGLRenderer({ antialias: !post, powerPreference: "high-performance" }),
    towers = {};
  let buffer = [];
  const s = new T.Scene();
  s.background = lin(HAZE);
  s.fog = new T.Fog(lin(HAZE), 80, 240);
  const cam = new T.PerspectiveCamera(38, 1, 1, 1100);
  s.add(new T.HemisphereLight(lin("#8fa2e8"), lin("#3b2b3a"), 0.6 * Math.PI));
  const moon = new T.DirectionalLight(lin("#b9c9ff"), 0.6 * Math.PI);
  moon.position.set(-60, 70, 50);
  s.add(moon);
  const warm = new T.DirectionalLight(lin("#ffb27a"), 0.55 * Math.PI);
  warm.position.set(70, 14, -30);
  s.add(warm);
  const lamp = new T.PointLight(lin("#ffc890"), 0, 34, 2);
  s.add(lamp);
  // sky: deep blue overhead, city glow at the horizon, a few stars
  const tint = (geo, f) => {
    const a = geo.attributes.position,
      c = [];
    for (let i = 0; i < a.count; i++) {
      const q = f(a.getX(i), a.getY(i), a.getZ(i));
      c.push(q.r, q.g, q.b);
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    return geo;
  };
  const sky = (x, y) =>
    lin("#5a4a72")
      .lerp(lin("#1a2148"), smooth(10, 150, y))
      .lerp(lin("#070b1a"), smooth(110, 430, y))
      .lerp(lin(HAZE), 1 - smooth(-14, 34, y));
  s.add(
    new T.Mesh(
      tint(new T.SphereGeometry(760, 40, 60), sky),
      new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false }),
    ),
  );
  {
    const P = [];
    for (let i = 0; i < 420; i++) {
      const a = rnd() * 6.283,
        e = 0.1 + rnd() * 1.1;
      P.push(Math.cos(a) * Math.cos(e) * 700, Math.sin(e) * 700, Math.sin(a) * Math.cos(e) * 700);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
    s.add(
      new T.Points(
        g,
        new T.PointsMaterial({
          color: lin("#cfd9ff"),
          size: 1.5,
          sizeAttenuation: false,
          transparent: true,
          opacity: 0.55,
          fog: false,
        }),
      ),
    );
  }
  {
    const R = 380,
      g = new T.CylinderGeometry(R, R, 1, 200, 1, true),
      a = g.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const an = Math.atan2(a.getZ(i), a.getX(i)),
        up = a.getY(i) > 0;
      a.setY(
        i,
        up
          ? 34 * (0.5 + 0.28 * Math.sin(an * 5 + 1) + 0.2 * Math.sin(an * 13 + 3) + 0.1 * Math.sin(an * 31))
          : -1,
      );
    }
    s.add(
      new T.Mesh(
        tint(g, (x, y) => lin(HAZE).lerp(lin("#191d3a"), smooth(0, 20, y))),
        new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false }),
      ),
    );
  }
  // reflections for glass and pins
  const room = new T.Scene();
  room.add(
    new T.Mesh(
      tint(new T.SphereGeometry(50, 24, 24), (x, y) =>
        lin("#41406e")
          .lerp(lin("#0a1026"), smooth(-4, 30, y))
          .lerp(lin("#1a1624"), 1 - smooth(-26, 0, y)),
      ),
      new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }),
    ),
  );
  const glow = (c, k) => {
    const q = lin(c).multiplyScalar(k);
    return new T.MeshBasicMaterial({ color: q, side: T.DoubleSide });
  };
  for (const [w, h, x, y, z, c, k] of [
    [16, 26, -34, 14, 14, "#dfe7ff", 5],
    [10, 16, 32, 10, 16, "#ffc48c", 6],
    [40, 5, 0, 34, 8, "#cfdcff", 3],
    [14, 8, 8, 6, -36, "#ff9f8a", 3],
  ]) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), glow(c, k));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  }
  const pm = new T.PMREMGenerator(r),
    env = pm.fromScene(room, 0.03).texture;
  pm.dispose();

  // streets with lamps, dark blocks, river and a lit circle under every landmark
  const U = {
    spots: { value: places.map((p) => new T.Vector4(...p.at, 0, 0)) },
    seg: { value: SEGS.map((q) => new T.Vector4(...q)) },
    time: { value: 0 },
  };
  const N3 =
    "float h2(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*41.7);}\n";
  const ground = new T.MeshBasicMaterial();
  ground.onBeforeCompile = (o) => {
    Object.assign(o.uniforms, U);
    o.vertexShader =
      "varying vec3 vP;\n" +
      o.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz;",
      );
    o.fragmentShader =
      `varying vec3 vP;uniform vec4 spots[7];uniform vec4 seg[${SEGS.length}];uniform float time;\n` +
      N3 +
      `
      float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
      float line(float d,float w,float px){return (1.-smoothstep(w-px*.5,w+px*.8,abs(d)))*min(1.,w*2.5/px+.15);}
      ` +
      o.fragmentShader.replace(
        "#include <color_fragment>",
        `
      vec2 p=vP.xz;float px=length(fwidth(p))*.7;
      vec2 r=mat2(.978,.208,-.208,.978)*p,g=r+4.,c=floor(g/8.),l=fract(g/8.)*8.;
      vec3 warm=${glsl("#ffb56b")};float k=h2(c+7.);
      vec3 col=mix(${glsl("#141a2d")},${glsl("#1a2136")},k);
      vec2 e=min(l,8.-l);float st=min(e.x,e.y);
      col=mix(${glsl("#222a42")},col,smoothstep(.62,.62+px,st));col=mix(${glsl("#0c101d")},col,smoothstep(.45,.45+px,st));
      vec2 q0=fract(g/vec2(4.)+.5)-.5;float pool=exp(-dot(q0*4.,q0*4.)*1.3)*exp(-st*st*1.6);
      col+=warm*pool*.13*(.4+.6*h2(floor(g/4.+.5)));
      float w=abs(p.x+p.y*.35+8.*sin(p.y*.045)-80.)/1.06;
      float shore=1.-smoothstep(8.,8.+px,w);vec3 water=${glsl("#0b1228")}+vec3(.012,.016,.035)*vn(p*vec2(.6,2.)+time*.3);
      water+=mix(warm,${glsl("#6f8fff")},step(.6,h2(floor(vec2(p.y*.35,1.)))))*pow(vn(vec2(p.y*2.4,p.x*.35+time*.25)),5.)*.34*smoothstep(1.,8.,w);
      col=mix(col,water,shore);col+=warm*line(w-8.4,.12,px)*.5;
      float d=99.,al=0.;for(int i=0;i<${SEGS.length};i++){vec2 a=seg[i].xy,b=seg[i].zw-a,q=p-a;float L=length(b),t=clamp(dot(q,b)/(L*L),0.,1.),m=length(q-b*t);if(m<d-.002){d=m;al=t*L;}}
      col=mix(col,${glsl("#29314b")},1.-smoothstep(1.75,1.75+px,d));col=mix(col,${glsl("#0f1423")},1.-smoothstep(1.45,1.45+px,d));
      col+=vec3(.55,.6,.75)*line(d,.03,px)*step(.5,fract(al*.5))*.35;
      float sp=fract(al/5.)*5.-2.5;col+=warm*exp(-sp*sp*.55-(d-1.5)*(d-1.5)*2.6)*.5;col+=warm*exp(-d*d*.09)*.045;
      for(int i=0;i<7;i++){vec2 q=p-spots[i].xy;float R=length(q),on=max(spots[i].z,spots[i].w);if(R<34.){
        vec3 tone=mix(${glsl("#4d7dff")},${glsl("#ff9a4a")},spots[i].w);
        col=mix(col,${glsl("#10172d")},1.-smoothstep(8.6,8.6+px,R));
        col+=tone*exp(-R*R*.0065)*(.10+.03*spots[i].z)*(1.-.45*spots[i].w);col+=tone*line(R-8.6,.09,px)*(1.+.5*on)+tone*line(R-7.4,.03,px)*.55+tone*line(R-10.2,.03,px)*.35;
        float wave=mod(time*2.4,12.)+5.;col+=tone*line(R-wave,.05,px)*spots[i].w*(1.-smoothstep(9.,17.,wave))*1.2;}}
      diffuseColor.rgb=col;`,
      );
  };
  const plane = new T.Mesh(new T.PlaneGeometry(1500, 1500), ground);
  plane.rotation.x = -Math.PI / 2;
  s.add(plane);
  // the rest of the city: dark, softly lit, never brighter than our landmarks
  const blocks = [],
    lights = [];
  for (let i = -30; i <= 30; i++)
    for (let j = -36; j <= 16; j++) {
      const n = rnd() < 0.42 ? 1 : 2;
      for (let k = 0; k < n; k++) {
        const wide = n == 1,
          u = i * 8 + (wide ? 0 : (k - 0.5) * 3.1),
          v = j * 8 + (wide ? 0 : (rnd() - 0.5) * 1.6),
          x = 0.978 * u - 0.208 * v,
          z = 0.208 * u + 0.978 * v,
          w = wide ? 3.6 + rnd() * 2.2 : 2.2 + rnd() * 0.7,
          d = wide ? 3.4 + rnd() * 2.4 : 3 + rnd() * 2,
          far = Math.hypot(x * 0.85, z + 10);
        if (
          toRoad(x, z) < 1.9 + Math.max(w, d) * 0.62 ||
          river(x, z) < 11.5 ||
          places.some((p) => Math.hypot(x - p.at[0], z - p.at[1]) < 13.5)
        )
          continue;
        const front = places.some((p) => z > p.at[1] && z - p.at[1] < 42 && Math.abs(x - p.at[0]) < 15);
        let h = 0.7 + rnd() * (front ? 1.3 : 2.9);
        if (far > 74) h += rnd() * rnd() * (z < 0 ? 20 : 7);
        blocks.push([x, h / 2, z, w, h, d]);
        if (h > 3 && rnd() < 0.6)
          blocks.push([x + (rnd() - 0.5) * 0.6, h + h * 0.14, z, w * 0.62, h * 0.28, d * 0.6]);
        if (h > 10 && rnd() < 0.5) lights.push([x, h * 1.3 + 0.4, z]);
      }
    }
  const city = new T.MeshBasicMaterial();
  city.onBeforeCompile = (o) => {
    o.vertexShader =
      "varying vec3 vL,vS,vN;varying float vR;\n" +
      o.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvL=position;vN=normal;vS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vR=fract(sin(dot(instanceMatrix[3].xz,vec2(12.98,78.23)))*4375.5);",
      );
    o.fragmentShader =
      "varying vec3 vL,vS,vN;varying float vR;\n" +
      N3 +
      o.fragmentShader.replace(
        "#include <color_fragment>",
        `
      // On a wall seen edge-on, y can be read far outside the wall. Unclamped, the glow below becomes a huge flash.
      vec3 P=vL*vS;float y=clamp(P.y+vS.y*.5,0.,vS.y),side=step(abs(vN.y),.5);
      float face=vN.x<-.5?1.25:vN.z>.5?.95:.62;vec3 base=mix(${glsl("#1a2138")},${glsl("#262e49")},vR);
      vec3 col=base*mix(1.35,face,side);
      float u=abs(vN.x)>.5?P.z:P.x;bool strip=vR>.62;vec2 z=strip?vec2(1.15,.44):vec2(.4,.46);
      vec2 q=vec2(u+30.,y)/z,cl=floor(q),f=fract(q),fw=max(fwidth(q),1e-4);
      float id=h2(cl+floor(vR*97.)+(abs(vN.x)>.5?19.:0.)),lit=step(1.-(.2+.24*fract(vR*7.)),id);
      vec2 a=smoothstep(vec2(.16),vec2(.16)+fw,f)*(1.-smoothstep(vec2(.84)-fw,vec2(.84),f));
      float near=clamp(1.5-max(fw.x,fw.y)*1.6,0.,1.),pane=mix(.075,lit*a.x*a.y,near);
      vec3 tone=mix(${glsl("#ffbd7a")},${glsl("#8ea6e8")},step(.8,fract(id*37.)));
      col+=side*step(.3,y)*tone*pane*(.3+.5*fract(id*91.));
      col+=side*${glsl("#ffab63")}*exp(-y*1.5)*.1;
      vec2 ed=(.5-abs(vL.xz))*vS.xz;col+=(1.-side)*.02*(1.-smoothstep(.05,.12,min(ed.x,ed.y)));
      diffuseColor.rgb=col;`,
      );
  };
  const o = new T.Object3D(),
    inst = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), city, blocks.length);
  blocks.forEach(([x, y, z, w, h, d], i) => {
    o.position.set(x, y, z);
    o.rotation.set(0, -0.2095, 0);
    o.scale.set(w, h, d);
    o.updateMatrix();
    inst.setMatrixAt(i, o.matrix);
  });
  inst.frustumCulled = false;
  s.add(inst);
  const dots = (P, c, k, size) => {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(P.flat(), 3));
    s.add(
      new T.Points(g, new T.PointsMaterial({ color: lin(c).multiplyScalar(k), size, transparent: true })),
    );
  };
  const lampsAt = [];
  for (const [a, b, c, d] of SEGS) {
    const L = Math.hypot(c - a, d - b),
      nx = -(d - b) / L,
      nz = (c - a) / L;
    for (let t = 2.5; t < Math.min(L, 130); t += 5) {
      const x = a + ((c - a) * t) / L,
        z = b + ((d - b) * t) / L;
      if (places.some((p) => Math.hypot(x - p.at[0], z - p.at[1]) < 9)) continue;
      for (const k of [-1.6, 1.6]) lampsAt.push([x + nx * k, 0.95, z + nz * k]);
    }
  }
  dots(lampsAt, "#ffc58a", 2.4, 0.34);
  dots(lights, "#ff5a4a", 2.6, 0.7);

  const skin = () => {
    const m = new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.34,
      metalness: 0.5,
      envMap: env,
      envMapIntensity: 1.15,
      emissive: lin(BLUE),
      emissiveIntensity: 0,
      side: T.DoubleSide,
    });
    m.onBeforeCompile = (o) => {
      o.vertexShader =
        "attribute float aK;varying float vK;varying vec3 vQ,vM;\n" +
        o.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nvK=aK;vQ=position;vM=normal;",
        );
      o.fragmentShader =
        "varying float vK;varying vec3 vQ,vM;\n" +
        N3 +
        o.fragmentShader.replace(
          "#include <emissivemap_fragment>",
          `
        if(vK>1.5&&vK<2.5)totalEmissiveRadiance+=diffuseColor.rgb*mix(1.75,.95,step(diffuseColor.b,diffuseColor.r));
        else if(vK>.5&&abs(vM.y)<.75){float u=vK>2.?atan(vQ.x,vQ.z)*length(vQ.xz):abs(vM.x)>.5?vQ.z:vQ.x;vec2 q=vec2(u+20.,vQ.y+20.)/vec2(.34,.4),c=floor(q),f=fract(q),w=fwidth(q);if(w.x>3.)w.x=.1;
          vec2 a=smoothstep(vec2(.12),vec2(.12)+w,f)*(1.-smoothstep(vec2(.88)-w,vec2(.88),f));float id=h2(c),n=clamp(1.5-max(w.x,w.y)*1.5,0.,1.);
          vec3 tone=mix(${glsl("#ffc684")},${glsl("#6b93ff")},step(.5,fract(id*53.)));
          totalEmissiveRadiance+=mix(vec3(.13,.14,.26),tone*step(.34,id)*(.4+.75*fract(id*17.))*a.x*a.y,n)+${glsl("#2447b8")}*.13;}`,
        );
    };
    m.customProgramCacheKey = () => "skin";
    return m;
  };
  // a small light on the landmark for every project, job, skill and so on
  const bead = new T.SphereGeometry(0.17, 20, 14),
    halo = new T.TorusGeometry(0.36, 0.028, 8, 40),
    eye = new T.Raycaster(),
    from = new T.Vector3(),
    dir = new T.Vector3();
  const base0 = plinth();
  for (const p of places) {
    const g = new T.Group();
    g.position.set(p.at[0], 0, p.at[1]);
    g.scale.setScalar(SCALE);
    s.add(g);
    const base = new T.Mesh(base0, skin());
    base.userData = { p };
    g.add(base);
    let h0 = 0,
      h1 = 0;
    const list = PLANS[p.id].map((f, i) => {
      const m = new T.Mesh(merge(f.parts), skin());
      m.userData = { p };
      g.add(m);
      const t = m.geometry.boundingBox.max.y;
      h0 = Math.max(h0, (f.c[1] + t) * SCALE);
      h1 = Math.max(h1, (f.c[1] + f.o[1] + t) * SCALE);
      return { ...f, m, i, e: 0, v: 0 };
    });
    // open the landmark once, find visible spots on its solid pieces, and give each subsection one on its own side
    for (const f of list) {
      f.m.position.set(f.c[0] + f.o[0], f.c[1] + f.o[1], f.c[2] + f.o[2]);
      f.m.rotation.set(f.tilt, f.r0 + (f.i % 2 ? 0.22 : -0.22), 0);
    }
    g.updateMatrixWorld(true);
    const rows = Math.ceil(p.spots.length / 2),
      all = list.map((f) => f.m),
      spots = [],
      used = [];
    dir.set(0, -0.16, -1).normalize();
    for (let x = -8; x <= 8; x += 0.35)
      for (let y = 1.4; y < h1; y += 0.4) {
        eye.set(from.set(p.at[0] + x, y + 3.2, p.at[1] + 20), dir);
        const hit = eye.intersectObjects(all)[0];
        if (
          hit &&
          hit.object.geometry.attributes.aK.getX(hit.face.a) % 2 == 1 &&
          !list.find((f) => f.m == hit.object).spin
        )
          spots.push([x, hit.point.y, hit]);
      }
    const lights = p.spots.map((t, i) => {
      const row = Math.floor(i / 2),
        k = i % 2 ? 1 : -1,
        y0 = h1 * (rows > 1 ? 0.82 - (0.64 * row) / (rows - 1) : 0.5);
      let best,
        cost = 1e9;
      for (const s of spots) {
        const [x, y, hit] = s,
          near = used.length ? Math.min(...used.map((u) => u.distanceTo(hit.point))) : 9,
          c = Math.abs(y - y0) - Math.min(k * x, 4) * 0.2 + (k * x < 0.3 ? 4 : 0) + (near < 1.7 ? 6 : 0);
        if (c < cost) {
          cost = c;
          best = hit;
        }
      }
      const at = best.point.clone().addScaledVector(dir, -0.14);
      used.push(best.point);
      const m = new T.Group(),
        core = new T.Mesh(bead, new T.MeshBasicMaterial({ color: lin("#dfe8ff").multiplyScalar(1.8) })),
        ring = new T.Mesh(halo, core.material);
      m.add(core, ring);
      core.userData = { p, t };
      s.add(m);
      return {
        m,
        ring,
        core,
        t,
        i,
        k,
        f: list.find((f) => f.m == best.object),
        rest: at,
        off: best.object.worldToLocal(at.clone()),
        e: 0,
        v: 0,
        s: 0,
      };
    });
    towers[p.id] = { p, g, list, lights, h0, h1, open: 0, top: h0 };
  }
  // traffic: white lights ahead, red behind, driving on the left
  const run = new T.InstancedMesh(new T.BoxGeometry(0.62, 0.13, 0.24), new T.MeshBasicMaterial(), 180);
  run.frustumCulled = false;
  s.add(run);
  const long = ROADS.map((r) => r.slice(1).map((b, i) => Math.hypot(b[0] - r[i][0], b[1] - r[i][1]))),
    cars = Array.from({ length: 90 }, (_, i) => {
      const n = i % ROADS.length,
        L = long[n].reduce((a, b) => a + b);
      return { r: ROADS[n], l: long[n], L, t: rnd() * L, v: (3 + rnd() * 3.4) * (rnd() < 0.5 ? -1 : 1) };
    });
  cars.forEach((c, i) => {
    run.setColorAt(i * 2, lin("#fff0d8").multiplyScalar(2.6));
    run.setColorAt(i * 2 + 1, lin("#ff3b30").multiplyScalar(2.2));
  });
  // bloom, then a soft filmic finish
  let comp = null;
  if (post) {
    comp = new EffectComposer(
      r,
      new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: coarse ? 2 : 4 }),
    );
    comp.addPass(new RenderPass(s, cam));
    comp.addPass(new UnrealBloomPass(new T.Vector2(4, 4), 0.5, 0.7, 0.66));
    comp.addPass(
      new ShaderPass({
        uniforms: { tDiffuse: { value: null } },
        vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position,1.);}",
        fragmentShader: `uniform sampler2D tDiffuse;varying vec2 v;void main(){vec3 c=max(texture2D(tDiffuse,v).rgb,0.)*1.24;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));vec2 q=v-.5;c*=1.-dot(q,q)*.42;c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/255.;gl_FragColor=vec4(c,1.);}`,
      }),
    );
  }
  return {
    towers,
    renderer: r,
    scene: s,
    cam,
    U,
    run,
    cars,
    o,
    lamp,
    ray: new T.Raycaster(),
    gold: lin("#ff8a2e").multiplyScalar(1.7),
    cool: lin("#dfe8ff").multiplyScalar(1.8),
    meshes: Object.values(towers).flatMap((t) => t.g.children),
    size(w, h, k) {
      if (w == buffer[0] && h == buffer[1] && k == buffer[2]) return;
      buffer = [w, h, k];
      r.setPixelRatio(k);
      r.setSize(w, h, false);
      if (comp) {
        comp.setPixelRatio(k);
        comp.setSize(w, h);
      }
    },
    paint() {
      if (comp) comp.render();
      else r.render(s, cam);
    },
    dispose() {
      s.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      env.dispose();
      comp?.dispose();
      r.dispose();
      r.forceContextLoss();
    },
  };
}
