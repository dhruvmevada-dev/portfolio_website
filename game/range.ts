import * as T from "three";
import { releaseGpu, watchGpu } from "./gpu";
import { buildForest, drawn, glowMaker, rnd } from "./range-scene";
import { RangeSound } from "./range-sound";
import { hero as createHero } from "./runner";

/** What the range tells the page. Like the runner, it never touches React. */
export type RangeEvents = {
  score: (xp: number, seconds: number) => void;
  /** Hit a tag at this point on the screen */
  collect: (skill: number, x: number, y: number) => void;
  note: (text: string) => void;
  done: (result: RangeResult) => void;
  /** The graphics driver gave up. Dispose of the range. */
  lost: () => void;
};
export type RangeResult = { seconds: number; accuracy: number; xp: number; away: number };

export type RangeOptions = {
  container: HTMLElement;
  /** Crosshair. The range moves it, and fills its .charge ring while the blaster winds up. */
  aim: HTMLElement;
  skills: string[];
  displayFont: string;
  /** Reduced motion */
  calm: boolean;
  events: RangeEvents;
};

type Tag = {
  index: number;
  name: string;
  width: number;
  group: T.Group;
  body: T.MeshStandardMaterial;
  glow: T.Sprite;
  timer: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>;
  state: "wait" | "in" | "up" | "out" | "got";
  age: number;
  life: number;
  full: number;
  /** Times it got away. Fresh skills are shown first. */
  escaped: number;
  spot: number;
  locked: boolean;
  scale: number;
  x: number;
  y: number;
};
type Flash = T.MeshBasicMaterial;

/** Seconds from pulling the trigger to the blast */
const WINDUP = 0.45;
const TAG_HEIGHT = 1.3;
const TAG_Z = -9.5;
const ROWS = [2.75, 4.75, 6.75];
const CAMERA = new T.Vector3(0, 3.6, 7.6);

const pick = <V>(list: V[]) => list[Math.floor(Math.random() * list.length)];
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

function pill(w: number, h: number) {
  const shape = new T.Shape();
  const r = h / 2;
  const a = w / 2 - r;
  shape.moveTo(-a, -r);
  shape.lineTo(a, -r);
  shape.absarc(a, 0, r, -Math.PI / 2, Math.PI / 2, false);
  shape.lineTo(-a, r);
  shape.absarc(-a, 0, r, Math.PI / 2, Math.PI * 1.5, false);
  return shape;
}

const flash = (color: string, opacity = 1): Flash =>
  new T.MeshBasicMaterial({
    color,
    opacity,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
    fog: false,
    toneMapped: false,
  });

/** Skill tags pop up and vanish. Each one is collected with a single charged blast. */
export class SkillRange {
  readonly sound = new RangeSound();

  private readonly abort = new AbortController();
  private readonly o: RangeOptions;
  private readonly renderer: T.WebGLRenderer;
  private readonly scene = new T.Scene();
  private readonly camera = new T.PerspectiveCamera(50, 1, 0.1, 200);
  private readonly glows = glowMaker();
  private readonly fireflies: T.Points;
  private readonly tags: Tag[];
  private readonly resizer: ResizeObserver;
  private readonly charge: SVGElement | null;

  private readonly me = createHero();
  private readonly pad = new T.Group();
  private readonly ring: T.Mesh;
  private readonly gun = new T.Group();
  private readonly muzzle = this.glows.glow("#7df4ff", 0.5, 0.9);
  private readonly muzzleAt = new T.Vector3();
  private readonly lamp = new T.PointLight("#57f0ff", 0, 14);
  private readonly orb = new T.Group();
  private readonly orbCore: T.Mesh;
  private readonly orbGlow = this.glows.glow("#57f0ff", 2.2);
  private readonly coils: T.Mesh[];
  private readonly motes: { sprite: T.Sprite; from: T.Vector3; offset: number }[];

  private readonly shardShape = new T.TetrahedronGeometry(0.17);
  private readonly ringShape = new T.RingGeometry(0.82, 1, 48);
  private readonly beamShape = new T.CylinderGeometry(1, 1, 1, 20, 1, true)
    .translate(0, 0.5, 0)
    .rotateX(Math.PI / 2);
  private shards: { mesh: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>; life: number; speed: T.Vector3 }[] =
    [];
  private rings: { mesh: T.Mesh<T.BufferGeometry, Flash>; size: number; length: number; age: number }[] = [];
  private beams: {
    group: T.Group;
    layers: { mesh: T.Mesh<T.BufferGeometry, Flash>; radius: number; opacity: number }[];
    to: T.Vector3;
    age: number;
  }[] = [];

  private mode: "menu" | "run" | "done" = "menu";
  private paused = false;
  private disposed = false;
  private frameId = 0;
  private last = performance.now();
  private time = 0;
  private fov = 50;
  private area: [number, number] = [-5, 5];
  private columns = 2;
  private cooldown = 0.4;
  private lastSpot = -1;

  private readonly aim = { x: 0, y: 0 };
  private readonly keys = new Set<string>();
  private readonly look = new T.Vector3(0, 4, -12);
  private readonly temp = new T.Vector3();
  private readonly ray = new T.Raycaster();
  private shot: { tag: Tag | null; age: number } | null = null;
  private rest = 0;
  private kick = 0;
  private shake = 0;

  private got: number[] = [];
  private xp = 0;
  private seconds = 0;
  private shots = 0;
  private streak = 0;
  private away = 0;

  constructor(options: RangeOptions) {
    this.o = options;
    const { container, aim, skills } = options;
    this.charge = aim.querySelector<SVGElement>(".charge");

    this.renderer = new T.WebGLRenderer({ antialias: true });
    watchGpu(this.renderer, this.abort.signal, () => options.events.lost());
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.renderer.toneMapping = T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.fireflies = buildForest(this.scene, this.glows);

    // Where the character stands
    const stone = new T.Mesh(
      new T.CylinderGeometry(1.35, 1.5, 0.16, 40),
      new T.MeshStandardMaterial({ color: "#e8efff", roughness: 0.5 }),
    );
    stone.position.y = 0.02;
    stone.receiveShadow = true;
    this.ring = new T.Mesh(
      new T.TorusGeometry(1.36, 0.05, 8, 60),
      new T.MeshBasicMaterial({ color: "#7df4ff" }),
    );
    this.ring.rotation.x = Math.PI / 2;
    this.ring.position.y = 0.11;
    this.pad.add(stone, this.ring);
    this.scene.add(this.pad, this.me.root, this.lamp);

    // The runner's materials follow the light and rolling horizon of the runner's track. Not here.
    this.me.root.traverse((part) => {
      if (!(part instanceof T.Mesh)) return;
      const material = part.material as T.Material;
      material.onBeforeCompile = () => {};
      material.customProgramCacheKey = () => "range";
    });

    const gunPart = (geometry: T.BufferGeometry, color: string, y: number, z = 0) => {
      const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({ color, roughness: 0.35 }));
      mesh.position.set(0, y, z);
      mesh.castShadow = true;
      this.gun.add(mesh);
      return mesh;
    };
    gunPart(new T.CapsuleGeometry(0.115, 0.34, 8, 18), "#fff3e2", -0.24);
    gunPart(new T.CylinderGeometry(0.075, 0.095, 0.26, 18), "#ff6d33", -0.56);
    gunPart(new T.TorusGeometry(0.09, 0.03, 10, 24), "#38407a", -0.68).rotation.x = Math.PI / 2;
    gunPart(new T.SphereGeometry(0.1, 18, 14), "#57f0ff", -0.2, 0.12).material.emissive.set("#2fd8f0");
    this.muzzle.position.y = -0.74;
    this.gun.add(this.muzzle);
    this.gun.position.y = -0.36;
    this.me.arms[0].k.add(this.gun);

    // Energy that gathers in front of the blaster
    this.orbCore = new T.Mesh(
      new T.SphereGeometry(0.2, 20, 16),
      new T.MeshBasicMaterial({ color: "#f4ffff", fog: false, toneMapped: false }),
    );
    const coil = new T.TorusGeometry(0.36, 0.025, 8, 40);
    this.coils = [0, 1].map(() => new T.Mesh(coil, flash("#ffd23f")));
    this.orb.add(this.orbCore, this.orbGlow, ...this.coils);
    this.orb.visible = false;
    this.scene.add(this.orb);
    this.motes = Array.from({ length: 26 }, () => {
      const sprite = this.glows.glow("#9ff8ff", 0.3);
      sprite.visible = false;
      this.scene.add(sprite);
      return { sprite, from: new T.Vector3().randomDirection(), offset: Math.random() };
    });

    this.tags = skills.map((name, index) => this.makeTag(name, index));

    container.append(this.renderer.domElement);
    this.resize();
    this.aim.x = container.clientWidth * 0.6;
    this.aim.y = container.clientHeight * 0.35;
    this.resizer = new ResizeObserver(() => this.resize());
    this.resizer.observe(container);

    container.addEventListener("pointerdown", this.onPointerDown);
    addEventListener("pointermove", this.onPointerMove);
    addEventListener("keydown", this.onKeyDown);
    addEventListener("keyup", this.onKeyUp);
    addEventListener("blur", this.dropKeys);
    this.frameId = requestAnimationFrame(this.frame);
  }

  /** Start a new round. */
  start() {
    Object.assign(this, { got: [], xp: 0, seconds: 0, shots: 0, streak: 0, away: 0 });
    this.enter("run");
    this.rest = 0.3;
    this.o.events.score(0, 0);
  }

  menu() {
    this.got = [];
    this.enter("menu");
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    this.dropKeys();
  }

  dispose() {
    this.disposed = true;
    this.abort.abort();
    cancelAnimationFrame(this.frameId);
    this.resizer.disconnect();
    this.o.container.removeEventListener("pointerdown", this.onPointerDown);
    removeEventListener("pointermove", this.onPointerMove);
    removeEventListener("keydown", this.onKeyDown);
    removeEventListener("keyup", this.onKeyUp);
    removeEventListener("blur", this.dropKeys);
    this.sound.dispose();
    this.scene.traverse((part) => {
      if (!(part instanceof T.Mesh || part instanceof T.Points || part instanceof T.Sprite)) return;
      part.geometry.dispose();
      const material = part.material as T.Material & { map?: T.Texture | null };
      material.map?.dispose();
      material.dispose();
    });
    if (this.scene.background instanceof T.Texture) this.scene.background.dispose();
    [this.shardShape, this.ringShape, this.beamShape].forEach((shape) => shape.dispose());
    releaseGpu(this.renderer);
  }

  /** For automated checks: where the visible tags are on the screen. */
  targets() {
    return this.visible().map((tag) => {
      const [x, y] = this.toScreen(tag.group.position);
      return { name: tag.name, x, y, ready: tag.state === "up" && !tag.locked };
    });
  }

  /** For automated checks: run the game forward without waiting for frames. */
  advance(seconds: number) {
    for (let left = seconds; left > 0 && !this.paused; left -= 1 / 60) this.update(1 / 60);
  }

  // ---------- set-up ----------

  private makeTag(name: string, index: number): Tag {
    const font = `700 80px ${this.o.displayFont}`;
    const probe = document.createElement("canvas").getContext("2d")!;
    probe.font = font;
    const width = ((probe.measureText(name).width + 130) / 160) * TAG_HEIGHT;
    const shape = new T.ExtrudeGeometry(pill(width, TAG_HEIGHT), {
      depth: 0.24,
      bevelSize: 0.07,
      bevelThickness: 0.07,
      bevelSegments: 3,
      curveSegments: 14,
    }).translate(0, 0, -0.16);
    const body = new T.MeshStandardMaterial({
      color: "#28c4d6",
      emissive: "#1aa9c0",
      emissiveIntensity: 0.6,
      roughness: 0.25,
    });
    const px = Math.round((width / TAG_HEIGHT) * 160);
    const face = new T.Mesh(
      new T.PlaneGeometry(width, TAG_HEIGHT),
      new T.MeshBasicMaterial({
        transparent: true,
        fog: false,
        toneMapped: false,
        map: drawn(px, 160, (g) => {
          g.fillStyle = "#d3fcff";
          g.beginPath();
          g.roundRect(12, 12, px - 24, 136, 68);
          g.fill();
          g.fillStyle = "#14184a";
          g.font = font;
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillText(name, px / 2, 84);
        }),
      }),
    );
    face.position.z = 0.16;
    const glow = this.glows.glow("#3fe0e8", 1, 0.5);
    glow.scale.set(width * 1.5, TAG_HEIGHT * 3.2, 1);
    glow.position.z = -0.4;
    const bar = (color: string, z: number) => {
      const mesh = new T.Mesh(
        new T.PlaneGeometry(width * 0.62, 0.13),
        new T.MeshBasicMaterial({ color, fog: false, toneMapped: false }),
      );
      mesh.position.set(0, -TAG_HEIGHT / 2 - 0.24, z);
      return mesh;
    };
    const timer = bar("#ffd23f", 0.12);
    const group = new T.Group();
    group.add(new T.Mesh(shape, body), face, glow, bar("#10143f", 0.1), timer);
    group.visible = false;
    this.scene.add(group);
    return {
      index,
      name,
      width,
      group,
      body,
      glow,
      timer,
      state: "wait",
      age: 0,
      life: 1,
      full: 1,
      escaped: 0,
      spot: -1,
      locked: false,
      scale: 1,
      x: 0,
      y: 0,
    };
  }

  private resize() {
    const w = this.o.container.clientWidth || 1;
    const h = this.o.container.clientHeight || 1;
    const tall = w < h * 0.8;
    const menu = this.mode === "menu";
    this.renderer.setSize(w, h, false);
    this.fov = tall ? 62 : 50;
    this.camera.fov = this.fov;
    this.camera.aspect = w / h;
    this.camera.position.copy(CAMERA);
    this.camera.lookAt(0, tall ? 3.7 : 3.1, -10);
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
    // Beside the words on the start panel, then left of the middle so the blaster is in view
    const x = tall ? -0.5 : menu ? (w / h) * 1.9 : -1.3;
    this.me.root.position.x = x;
    this.pad.position.x = x;

    // The part of the screen where tags can appear, clear of the list on the left
    const half = Math.tan((this.fov * Math.PI) / 360) * (CAMERA.z - TAG_Z) * this.camera.aspect;
    const unit = (2 * half) / w;
    const left = menu && !tall ? w * 0.52 : w > 600 ? 238 : 12;
    this.area = [-half + left * unit, half - 14 * unit];
    this.columns = this.area[1] - this.area[0] > 15 ? 2 : 1;
  }

  private enter(mode: "menu" | "run") {
    this.mode = mode;
    this.shot = null;
    this.paused = false;
    this.cooldown = 0.5;
    for (const tag of this.tags) {
      Object.assign(tag, { state: "wait", escaped: 0, spot: -1, locked: false });
      tag.group.visible = false;
    }
    this.resize();
  }

  // ---------- input ----------

  private readonly onPointerMove = (e: PointerEvent) => {
    const box = this.o.container.getBoundingClientRect();
    this.aim.x = e.clientX - box.left;
    this.aim.y = e.clientY - box.top;
  };
  private readonly onPointerDown = (e: PointerEvent) => {
    if (e.button) return;
    this.onPointerMove(e);
    this.fire();
  };
  private readonly onKeyDown = (e: KeyboardEvent) => {
    if (this.mode !== "run" || this.paused || e.ctrlKey || e.metaKey || e.altKey) return;
    if ((e.target as HTMLElement).closest?.("button, a, input")) return;
    if (!e.code.startsWith("Arrow") && e.code !== "Space") return;
    e.preventDefault();
    this.keys.add(e.code);
    if (e.code === "Space" && !e.repeat) this.fire();
  };
  private readonly onKeyUp = (e: KeyboardEvent) => this.keys.delete(e.code);
  private readonly dropKeys = () => this.keys.clear();

  // ---------- tags ----------

  private visible() {
    return this.tags.filter((tag) => tag.state === "up" || tag.state === "in");
  }

  private spawn() {
    const waiting = this.tags.filter((tag) => tag.state === "wait");
    if (!waiting.length) return;
    const fewest = Math.min(...waiting.map((tag) => tag.escaped));
    const tag = pick(waiting.filter((t) => t.escaped === fewest));
    const used = this.tags.filter((t) => t.group.visible).map((t) => t.spot);
    const free = Array.from({ length: this.columns * ROWS.length }, (_, i) => i).filter(
      (i) => !used.includes(i) && i !== this.lastSpot,
    );
    if (!free.length) return;
    const spot = pick(free);
    this.lastSpot = spot;
    const room = (this.area[1] - this.area[0]) / this.columns;
    const slack = Math.max(0, room - tag.width - 0.7);
    // Faster with every skill collected
    const base = this.mode === "menu" ? 3 : Math.max(1.7, 2.7 - this.got.length * 0.08);
    const life = base * (this.o.calm ? 1.6 : 1);
    Object.assign(tag, {
      state: "in",
      age: 0,
      life,
      full: life,
      spot,
      scale: Math.min(1, (room - 0.7) / tag.width),
      x: this.area[0] + room * ((spot % this.columns) + 0.5) + rnd(-0.5, 0.5) * slack,
      y: ROWS[Math.floor(spot / this.columns)] + rnd(-0.12, 0.12),
    });
    tag.group.visible = true;
    tag.group.scale.setScalar(0.001);
    this.shockwave(new T.Vector3(tag.x, tag.y, TAG_Z - 0.3), "#7df4ff", 1.6, 0.4);
    if (this.mode === "run") this.sound.blip(520 + spot * 50, 0.07, 0.04);
  }

  private updateTags(dt: number) {
    if (this.mode !== "done") {
      this.cooldown -= dt;
      const n = this.got.length;
      const most = this.mode === "menu" ? 2 : n < 3 ? 1 : n < 8 || this.columns < 2 ? 2 : 3;
      if (this.cooldown <= 0 && this.visible().length < most) {
        this.spawn();
        this.cooldown = rnd(0.35, 0.8);
      }
    }
    const { calm } = this.o;
    for (const tag of this.tags) {
      if (!tag.group.visible) continue;
      tag.age += dt;
      let scale = tag.scale;
      if (tag.state === "in") {
        const p = Math.min(1, tag.age / 0.32);
        const b = p - 1;
        scale *= calm ? p : 1 + 2.7 * b ** 3 + 1.7 * b ** 2;
        if (p === 1) tag.state = "up";
      } else if (tag.state === "up") {
        // A locked tag stays, so the wind-up never costs the visitor a skill they reacted to.
        if (!tag.locked) tag.life -= dt;
        if (tag.life <= 0) {
          tag.state = "out";
          tag.age = 0;
          if (this.mode === "run") {
            this.away++;
            this.o.events.note(`${tag.name} got away. It will be back.`);
          }
        }
      } else if (tag.state === "out") {
        const p = Math.min(1, tag.age / 0.26);
        scale *= 1 - p * p;
        if (p === 1) {
          tag.group.visible = false;
          tag.state = "wait";
          tag.escaped++;
          this.burst(tag.group.position, "#6f8fe0", 6);
          continue;
        }
      }
      const left = Math.max(0, tag.life / tag.full);
      const hurry = left < 0.38 && tag.state === "up" && !tag.locked;
      const tremble = tag.locked && !calm ? 0.07 : 0;
      tag.timer.scale.x = Math.max(0.001, left);
      tag.timer.material.color.set(hurry ? "#ff6a4a" : "#ffd23f");
      tag.body.emissiveIntensity = tag.locked ? 1.6 : 0.6;
      tag.glow.material.opacity = tag.locked
        ? 1
        : hurry && !calm
          ? 0.35 + 0.25 * Math.sin(this.time * 18)
          : 0.5;
      const sway = calm ? 0 : 1;
      tag.group.position.set(
        tag.x + sway * (tag.full - tag.life) * 0.28 + rnd(-tremble, tremble),
        tag.y + sway * Math.sin(this.time * 2.4 + tag.index) * 0.09 + rnd(-tremble, tremble),
        TAG_Z,
      );
      tag.group.scale.setScalar(Math.max(0.001, scale));
      tag.group.rotation.set(
        0,
        sway * Math.sin(this.time * 1.6 + tag.index) * 0.12,
        sway * Math.sin(this.time * 1.9 + tag.index * 2) * 0.025,
      );
    }
  }

  // ---------- the big shot ----------

  private toScreen(position: T.Vector3): [number, number] {
    const { clientWidth: w, clientHeight: h } = this.o.container;
    const p = this.temp.copy(position).project(this.camera);
    return [((p.x + 1) / 2) * w, ((1 - p.y) / 2) * h];
  }

  /** The tag under the crosshair, with a little help for near misses. */
  private lockOn() {
    const unit =
      this.o.container.clientHeight / 2 / (Math.tan((this.fov * Math.PI) / 360) * (CAMERA.z - TAG_Z));
    let best: Tag | null = null;
    let nearest = 24;
    for (const tag of this.visible()) {
      const [x, y] = this.toScreen(tag.group.position);
      const dx = Math.max(0, Math.abs(x - this.aim.x) - (tag.width * tag.scale * unit) / 2);
      const dy = Math.max(0, Math.abs(y - this.aim.y) - (TAG_HEIGHT * tag.scale * unit) / 2);
      const distance = Math.hypot(dx, dy);
      if (distance < nearest) {
        nearest = distance;
        best = tag;
      }
    }
    return best;
  }

  private aimPoint() {
    const { clientWidth: w, clientHeight: h } = this.o.container;
    this.ray.setFromCamera(new T.Vector2((this.aim.x / w) * 2 - 1, 1 - (this.aim.y / h) * 2), this.camera);
    const { origin, direction } = this.ray.ray;
    return origin.clone().addScaledVector(direction, (-13 - origin.z) / direction.z);
  }

  private fire() {
    this.sound.wake();
    if (this.mode !== "run" || this.paused || this.shot || this.rest > 0) return;
    const tag = this.lockOn();
    if (tag) tag.locked = true;
    this.shot = { tag, age: 0 };
    this.shots++;
    this.sound.charge(WINDUP);
  }

  private blast() {
    const tag = this.shot?.tag ?? this.lockOn();
    this.shot = null;
    this.rest = 0.18;
    this.kick = 1;
    this.shake = this.o.calm ? 0 : 1;
    this.sound.boom();
    const to = tag ? tag.group.position.clone() : this.aimPoint();
    this.beam(to, tag ? 0 : 20);
    this.shockwave(this.muzzleAt, "#ffffff", 1.7, 0.3);
    if (!tag) {
      this.streak = 0;
      this.o.events.note("Missed. Wait for a tag, then blast it.");
      return;
    }
    this.shockwave(to, "#ffffff", 4.6, 0.45);
    this.shockwave(to, "#3fe0e8", 7, 0.65);
    this.burst(to, "#8ff6ff", 26);
    this.burst(to, "#ffd23f", 12);
    [523, 659, 784].forEach((f, i) => this.sound.blip(f, 0.16, 0.07, 0.16 + i * 0.07));

    tag.state = "got";
    tag.locked = false;
    tag.group.visible = false;
    this.got.push(tag.index);
    this.streak++;
    this.xp += 100 + Math.round((tag.life / tag.full) * 50) + Math.min(this.streak - 1, 10) * 10;
    this.o.events.score(this.xp, this.seconds);
    if (this.streak > 1) this.o.events.note(`${this.streak} in a row`);
    const [x, y] = this.toScreen(to);
    this.o.events.collect(tag.index, x, y);
    if (this.got.length === this.tags.length) {
      this.mode = "done";
      this.o.events.done({
        seconds: this.seconds,
        accuracy: this.got.length / this.shots,
        xp: this.xp,
        away: this.away,
      });
    }
  }

  private beam(to: T.Vector3, extra: number) {
    const group = new T.Group();
    const length = this.muzzleAt.distanceTo(to) + extra;
    const layers = (
      [
        [0.13, "#ffffff", 1],
        [0.3, "#7df4ff", 0.65],
        [0.62, "#2f8bff", 0.3],
      ] as const
    ).map(([radius, color, opacity]) => {
      const mesh = new T.Mesh<T.BufferGeometry, Flash>(this.beamShape, flash(color, opacity));
      mesh.scale.set(radius, radius, length);
      group.add(mesh);
      return { mesh, radius, opacity };
    });
    this.scene.add(group);
    this.beams.push({ group, layers, to, age: 0 });
  }

  private burst(at: T.Vector3, color: string, amount: number) {
    const count = this.o.calm ? Math.min(amount, 5) : amount;
    for (let i = 0; i < count && this.shards.length < 150; i++) {
      const mesh = new T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>(
        this.shardShape,
        new T.MeshBasicMaterial({ color }),
      );
      mesh.position.set(at.x + rnd(-1.6, 1.6), at.y + rnd(-0.4, 0.4), at.z + 0.2);
      this.scene.add(mesh);
      this.shards.push({
        mesh,
        life: rnd(0.4, 0.95),
        speed: new T.Vector3(rnd(-8, 8), rnd(-1, 8), rnd(-2, 6)),
      });
    }
  }

  private shockwave(at: T.Vector3, color: string, size: number, length: number) {
    const mesh = new T.Mesh<T.BufferGeometry, Flash>(this.ringShape, flash(color, 0.9));
    mesh.position.copy(at);
    this.scene.add(mesh);
    this.rings.push({ mesh, size, length, age: 0 });
  }

  // ---------- every frame ----------

  private readonly frame = (now: number) => {
    if (this.disposed) return;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (!this.paused && !document.hidden) this.update(dt);
    this.renderer.render(this.scene, this.camera);
    this.frameId = requestAnimationFrame(this.frame);
  };

  private update(dt: number) {
    const run = this.mode === "run";
    this.time += dt;
    this.rest -= dt;
    if (run) {
      this.seconds += dt;
      this.o.events.score(this.xp, this.seconds);
      const { clientWidth: w, clientHeight: h } = this.o.container;
      const held = (key: string) => (this.keys.has(key) ? 760 * dt : 0);
      this.aim.x = clamp(this.aim.x + held("ArrowRight") - held("ArrowLeft"), 10, w - 10);
      this.aim.y = clamp(this.aim.y + held("ArrowDown") - held("ArrowUp"), 10, h - 10);
    }
    this.updateTags(dt);

    const locked = run ? (this.shot?.tag ?? this.lockOn()) : null;
    const charge = this.shot ? Math.min(1, this.shot.age / WINDUP) : 0;
    this.o.aim.dataset.lock = String(locked !== null);
    this.o.aim.style.transform = `translate(${this.aim.x}px, ${this.aim.y}px)`;
    if (this.charge) this.charge.style.strokeDashoffset = String(126 * (1 - charge));

    const watched = locked ?? (run ? null : this.visible()[0]);
    const target = watched?.group.position ?? (run ? this.aimPoint() : new T.Vector3(3, 4.5, -11));
    this.look.lerp(target, 1 - Math.exp(-(run ? 20 : 5) * dt));
    this.updateHero(dt, charge);
    this.updateEffects(dt);
    if (this.shot && (this.shot.age += dt) >= WINDUP) this.blast();
  }

  /** Lean into the charge, then get thrown back by the blast. */
  private updateHero(dt: number, charge: number) {
    const { calm } = this.o;
    const { root, body, arms, head, pose } = this.me;
    const strain = charge * charge;
    this.kick *= Math.exp(-6.5 * dt);
    this.shake *= Math.exp(-7 * dt);
    const kick = this.kick;
    const x = this.look.x - root.position.x;
    const turn = Math.atan2(x, -this.look.z);
    const lift = Math.atan2(this.look.y - 1.7, Math.hypot(x, this.look.z));
    const tremble = calm ? 0 : strain * 0.035;

    pose("idle", 0, this.time, dt);
    const hop = calm ? 0 : Math.sin((1 - kick) * Math.PI) * kick * 0.5;
    root.position.set(root.position.x, 0.1 + hop, kick * 0.55);
    root.rotation.y = Math.PI - turn;
    body.position.y = 0.92 - strain * 0.14;
    body.rotation.x = strain * 0.2 - kick * 0.42;
    const [right, left] = arms;
    right.h.rotation.set(
      -1.42 - lift - kick * 0.95 + rnd(-tremble, tremble),
      0,
      -0.3 + rnd(-tremble, tremble),
    );
    right.k.rotation.x = -kick * 0.5 - strain * 0.12;
    left.h.rotation.set(-1.15 - lift - kick * 0.8, 0, -0.62);
    left.k.rotation.x = -0.45;
    head.rotation.set(-lift * 0.7 + kick * 0.2, 0, 0);
    this.gun.scale.setScalar(1.75 + strain * 0.4);
    this.ring.scale.setScalar(1 + kick * 0.12 - strain * 0.06);

    root.updateMatrixWorld(true);
    this.muzzle.getWorldPosition(this.muzzleAt);
    this.muzzle.scale.setScalar(0.4 + kick * 2.6);
    this.lamp.position.copy(this.muzzleAt);
    this.lamp.intensity = strain * 30 + kick * 70;

    const charging = this.shot !== null;
    this.orb.visible = charging;
    if (charging) {
      this.orb.position.copy(this.muzzleAt);
      this.orbCore.scale.setScalar(0.25 + charge * 1.25);
      this.orbGlow.scale.setScalar(1 + charge * 3.6);
      this.coils[0].scale.setScalar(2 - charge);
      this.coils[1].scale.setScalar(2.3 - charge * 1.1);
      this.coils[0].rotation.set(this.time * 9, this.time * 6, 0);
      this.coils[1].rotation.set(-this.time * 7, 0, this.time * 8);
    }
    for (const mote of this.motes) {
      mote.sprite.visible = charging && !calm;
      if (!mote.sprite.visible) continue;
      const far = 1 - ((charge * 1.5 + mote.offset) % 1);
      mote.sprite.position.copy(this.muzzleAt).addScaledVector(mote.from, far * 2.1);
      mote.sprite.scale.setScalar(0.12 + 0.3 * (1 - far));
    }

    this.camera.fov = this.fov - (calm ? 0 : strain * 2.4 - kick * 2.6);
    this.camera.position.set(
      CAMERA.x + rnd(-0.17, 0.17) * this.shake,
      CAMERA.y + rnd(-0.17, 0.17) * this.shake,
      CAMERA.z,
    );
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
  }

  private updateEffects(dt: number) {
    this.beams = this.beams.filter((beam) => {
      beam.age += dt / 0.38;
      const fade = 1 - beam.age;
      if (fade <= 0) {
        this.scene.remove(beam.group);
        beam.layers.forEach(({ mesh }) => mesh.material.dispose());
        return false;
      }
      beam.group.position.copy(this.muzzleAt);
      beam.group.lookAt(beam.to);
      for (const { mesh, radius, opacity } of beam.layers) {
        mesh.material.opacity = opacity * fade;
        mesh.scale.x = mesh.scale.y = radius * (0.35 + fade * 1.1);
      }
      return true;
    });
    this.rings = this.rings.filter((ring) => {
      ring.age += dt / ring.length;
      if (ring.age >= 1) {
        this.scene.remove(ring.mesh);
        ring.mesh.material.dispose();
        return false;
      }
      ring.mesh.scale.setScalar(0.1 + ring.size * (1 - (1 - ring.age) ** 3) * 0.5);
      ring.mesh.material.opacity = 0.9 * (1 - ring.age);
      return true;
    });
    this.shards = this.shards.filter((shard) => {
      shard.life -= dt;
      if (shard.life <= 0) {
        this.scene.remove(shard.mesh);
        shard.mesh.material.dispose();
        return false;
      }
      shard.speed.y -= 12 * dt;
      shard.mesh.position.addScaledVector(shard.speed, dt);
      shard.mesh.rotation.x += dt * 9;
      shard.mesh.scale.setScalar(Math.min(1.3, shard.life * 3));
      return true;
    });
    if (!this.o.calm) this.fireflies.position.y = Math.sin(this.time * 0.5) * 0.35;
  }
}
