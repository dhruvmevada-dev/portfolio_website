import * as T from "three";

/** The night-time crystal forest around the skill range. */

export const rnd = (min: number, max: number) => min + Math.random() * (max - min);

export function drawn(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Makes soft additive glows that share one texture. */
export function glowMaker() {
  const map = drawn(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "#fff");
    r.addColorStop(0.3, "#ffffff70");
    r.addColorStop(1, "#ffffff00");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
  const glow = (color: string, size: number, opacity = 1) => {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map,
        color,
        opacity,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    );
    sprite.scale.setScalar(size);
    return sprite;
  };
  return { map, glow };
}
export type Glow = ReturnType<typeof glowMaker>["glow"];

function nightSky() {
  return drawn(1024, 1024, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 1024);
    sky.addColorStop(0, "#070a30");
    sky.addColorStop(0.35, "#14256f");
    sky.addColorStop(0.58, "#2a62b4");
    sky.addColorStop(0.72, "#58b4e0");
    sky.addColorStop(1, "#2f63b4");
    g.fillStyle = sky;
    g.fillRect(0, 0, 1024, 1024);
    g.fillStyle = "#e8f6ff";
    for (let i = 0; i < 260; i++) {
      g.globalAlpha = rnd(0.25, 0.95);
      g.beginPath();
      g.arc(rnd(0, 1024), rnd(0, 560), rnd(0.5, 1.7), 0, 7);
      g.fill();
    }
    // Northern lights
    g.globalAlpha = 0.13;
    for (let band = 0; band < 3; band++)
      for (let x = 0; x < 1024; x += 3) {
        const y = 1024 * (0.2 + band * 0.07) + Math.sin(x * 0.008 + band * 2) * 45 + Math.sin(x * 0.021) * 14;
        const height = 130 + Math.sin(x * 0.013 + band) * 50;
        const light = g.createLinearGradient(0, y - height, 0, y);
        light.addColorStop(0, "#3fe0e800");
        light.addColorStop(1, band === 1 ? "#a98bff" : "#4ff0d8");
        g.fillStyle = light;
        g.fillRect(x, y - height, 3, height);
      }
  });
}

export function buildForest(scene: T.Scene, { map, glow }: ReturnType<typeof glowMaker>) {
  scene.background = nightSky();
  scene.fog = new T.FogExp2("#2f63b4", 0.013);

  scene.add(new T.HemisphereLight("#7c98ff", "#3a3f9a", 2.3));
  const key = new T.DirectionalLight("#cfe2ff", 2.6);
  key.position.set(6, 11, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  const back = new T.DirectionalLight("#57f0ff", 1.8);
  back.position.set(-5, 5, -9);
  scene.add(key, back);

  const moonlight = glow("#cfe6ff", 26, 0.55);
  moonlight.position.set(26, 25, -70);
  const moon = new T.Mesh(
    new T.CircleGeometry(3.6, 40),
    new T.MeshBasicMaterial({ color: "#eaf5ff", fog: false, toneMapped: false }),
  );
  moon.position.set(26, 25, -69);
  const floor = new T.Mesh(
    new T.PlaneGeometry(240, 160),
    new T.MeshStandardMaterial({ color: "#27408f", roughness: 0.85 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = -40;
  floor.receiveShadow = true;
  scene.add(moonlight, moon, floor);

  const hill = new T.SphereGeometry(1, 24, 14);
  for (let i = 0; i < 16; i++) {
    const mesh = new T.Mesh(
      hill,
      new T.MeshStandardMaterial({ color: i % 2 ? "#3354ad" : "#2b4a9e", roughness: 1 }),
    );
    mesh.scale.set(rnd(9, 17), rnd(3, 7), 6);
    mesh.position.set(-64 + i * 8.5, -1, rnd(-58, -42));
    scene.add(mesh);
  }

  const colours = ["#3fe0e8", "#7a8cff", "#b07cff", "#45c8ff"];
  const column = new T.CylinderGeometry(0.55, 0.75, 1, 6);
  const tip = new T.ConeGeometry(0.55, 0.55, 6);
  column.translate(0, 0.5, 0);
  tip.translate(0, 1.27, 0);
  const crystal = (x: number, z: number, h: number, i: number) => {
    const color = colours[i % 4];
    const cluster = new T.Group();
    const material = new T.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.38,
      roughness: 0.18,
      metalness: 0.1,
      flatShading: true,
    });
    for (const [dx, dz, size, lean] of [
      [0, 0, 1, 0],
      [0.55, 0.2, 0.6, -0.32],
      [-0.55, 0.15, 0.68, 0.3],
      [0.1, 0.5, 0.4, 0.1],
    ]) {
      const shard = new T.Group();
      for (const geometry of [column, tip]) {
        const mesh = new T.Mesh(geometry, material);
        mesh.castShadow = true;
        shard.add(mesh);
      }
      shard.position.set(dx * h * 0.5, -0.1, dz * h * 0.5);
      shard.scale.set(size * h * 0.36, size * h * 0.72, size * h * 0.36);
      shard.rotation.z = lean;
      cluster.add(shard);
    }
    const light = glow(color, h * 2.6, 0.28);
    light.position.y = h * 0.45;
    cluster.add(light);
    cluster.position.set(x, 0, z);
    cluster.rotation.y = rnd(0, 6);
    scene.add(cluster);
  };
  // Close ones stay low or far back, so they never cover a tag.
  [
    [-6.4, -3, 1.7],
    [6.8, -3.4, 1.9],
    [-9.5, -12, 3.8],
    [11, -13, 4.2],
    [-4.6, -5.5, 1.3],
    [4.9, -6, 1.2],
  ].forEach(([x, z, h], i) => crystal(x, z, h, i));
  for (let i = 0; i < 34; i++) crystal((i % 2 ? 1 : -1) * rnd(3, 42), rnd(-46, -21), rnd(2.5, 7), i);

  const points = new T.BufferGeometry();
  const spots = Array.from({ length: 90 }, () => [rnd(-16, 16), rnd(0.3, 9), rnd(-24, 0)]).flat();
  points.setAttribute("position", new T.Float32BufferAttribute(spots, 3));
  const fireflies = new T.Points(
    points,
    new T.PointsMaterial({
      map,
      color: "#a5f8ff",
      size: 0.24,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  scene.add(fireflies);
  return fireflies;
}
