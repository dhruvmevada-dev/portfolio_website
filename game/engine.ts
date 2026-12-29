import * as THREE from "three";
import { ITEMS, LAP, ZONES, type Item, type Zone, type ZoneId } from "@/lib/zones";
import { AIR } from "./air";
import { load } from "./kit";
import { U, haloT, mat } from "./materials";
import { createComposer } from "./post";
import { releaseGpu, watchGpu } from "./gpu";
import { hero as createHero } from "./runner";
import { chunk as createChunk, clearWorlds } from "./scenery";
import { sky as createSky } from "./sky";
import { coin, fonts, gate, obstacle, sign, token } from "./track";

/** What the game tells the page. The game itself never touches React or the DOM around it. */
export type GameEvents = {
  /** The graphics driver gave up. This game is over: dispose of it. */
  lost: () => void;
  progress: (value: number) => void;
  score: (xp: number, metres: number, lapShare: number) => void;
  zone: (index: number) => void;
  /** Big title in the middle of the screen */
  title: (heading: string, text: string, colour: string) => void;
  tip: (tip: Tip | null) => void;
  /** Picked up a name tag at this point on the screen */
  collect: (item: Item, x: number, y: number) => void;
  /** Ran through a middle door */
  door: (zone: ZoneId) => void;
};

export type Tip = { text: string; key?: string };

export type GameOptions = {
  /** Lighter effects that need far less graphics memory */
  lite: boolean;
  events: GameEvents;
  /** Reduced motion */
  calm: boolean;
  displayFont: string;
  bodyFont: string;
};

type ObstacleType = "low" | "high" | "full";
type Mover = [THREE.Object3D, (o: THREE.Object3D, t: number, y: number) => void, number];

type Entity = {
  type: ObstacleType | "gem" | "token" | "gate" | "sign" | "teach";
  z: number;
  x: number;
  obj?: THREE.Object3D;
  movers?: Mover[];
  lane?: number;
  item?: Item;
  zone?: Zone;
  lesson?: number;
  done?: boolean;
  told?: boolean;
};

type Chunk = { g: THREE.Group; o: number; z: Zone; mv: Mover[] };

const LANE = 2.2;
const VIEW = 165;
const COUNT = ZONES.length;
const OBSTACLES: ObstacleType[] = ["low", "high", "full"];

const random = (n: number) => Math.floor(Math.random() * n);
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export class Game {
  readonly canvas = document.createElement("canvas");

  private readonly events: GameEvents;
  private readonly calm: boolean;
  private readonly lite: boolean;
  private touch = matchMedia("(pointer: coarse)").matches;

  private readonly renderer: THREE.WebGLRenderer;
  private readonly composer: ReturnType<typeof createComposer>;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(58, 1, 0.2, 900);
  private readonly world = new THREE.Group();
  private readonly runner = createHero();
  private readonly sky = createSky();
  private readonly chunks: Chunk[] = [];
  private readonly environments: THREE.Texture[] = [];

  private readonly hemi = new THREE.HemisphereLight("#fff", "#888", 1.2);
  private readonly sun = new THREE.DirectionalLight("#fff", 3);
  private readonly fill = new THREE.DirectionalLight("#fff", 1);
  private readonly ring = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.12, 40),
    new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide }),
  );

  // Blended light and air
  private readonly colours = {} as Record<
    "top" | "mid" | "hor" | "sun" | "key" | "sky" | "gnd" | "fog" | "dust",
    THREE.Color
  >;
  private readonly values = {} as Record<
    | "keyPower"
    | "fillPower"
    | "hemiPower"
    | "fogDensity"
    | "star"
    | "aur"
    | "cl"
    | "disc"
    | "planet"
    | "exposure",
    number
  >;
  private readonly sunDir = new THREE.Vector3(...AIR.about.sunDir).normalize();
  private environment = -1;

  // Floating dust and confetti
  private readonly dust: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private readonly dustPos: Float32Array;
  private readonly bits: {
    life: number;
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    size: number;
  }[];
  private readonly bitMesh: THREE.InstancedMesh;
  private nextBit = 0;

  private mode: "menu" | "run" = "menu";
  private paused = false;
  private disposed = false;
  private entering = false;
  private readonly abort = new AbortController();
  private frameId = 0;

  private time = 0;
  private start = 0;
  private distance = 0;
  private speed = 0;
  private built = 0;
  private entities: Entity[] = [];
  private zoneIndex = -1;
  private xp = 0;
  private taught = false;
  private readonly collected = new Set<string>();
  private tipTime = 0;

  private readonly player = { lane: 0, x: 0, y: 0, vy: 0, slide: 0, hurt: 0, stride: 0 };
  private jumps = 0;
  private flipping = false;
  private turn = 0;
  private shake = 0;
  private kick = 0;
  private runTime = 0;

  private pixelRatio = Math.min(devicePixelRatio || 1, 1.5);
  private lastFrame = 0;
  private frameSum = 0;
  private frameCount = 0;

  private readonly camPos = new THREE.Vector3(0, 3, 8);
  private readonly camLook = new THREE.Vector3(0, 1, -5);
  private readonly camPosTo = new THREE.Vector3();
  private readonly camLookTo = new THREE.Vector3();
  private readonly tmpColour = new THREE.Color();
  private readonly tmp = new THREE.Vector3();
  private readonly dummy = new THREE.Object3D();

  /** Throws when the browser has no WebGL. */
  constructor({ events, lite, calm, displayFont, bodyFont }: GameOptions) {
    this.events = events;
    this.calm = calm;
    this.lite = lite;
    fonts.display = displayFont;
    fonts.body = bodyFont;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: false,
      powerPreference: "high-performance",
    });
    watchGpu(this.renderer, this.abort.signal, () => events.lost());
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.NeutralToneMapping;

    const shadow = this.sun.shadow;
    this.sun.castShadow = true;
    shadow.mapSize.setScalar(this.lite ? 1024 : 2048);
    Object.assign(shadow.camera, { left: -26, right: 26, top: 30, bottom: -22, near: 1, far: 130 });
    shadow.bias = -0.0006;
    shadow.normalBias = 0.04;
    shadow.radius = 3;
    this.fill.position.set(-5, 6, 9);

    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.y = 0.04;

    const dustCount = this.lite ? 90 : 180;
    this.dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      this.dustPos[i * 3] = (Math.random() - 0.5) * 44;
      this.dustPos[i * 3 + 1] = Math.random() * 13;
      this.dustPos[i * 3 + 2] = 8 - Math.random() * 62;
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute("position", new THREE.BufferAttribute(this.dustPos, 3));
    this.dust = new THREE.Points(
      dustGeometry,
      new THREE.PointsMaterial({
        size: 0.22,
        map: haloT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.dust.frustumCulled = false;

    const bitCount = 190;
    const bitMaterial = mat(new THREE.MeshBasicMaterial()) as THREE.MeshBasicMaterial;
    bitMaterial.color.setScalar(1.5);
    this.bitMesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), bitMaterial, bitCount);
    this.bitMesh.frustumCulled = false;
    const white = new THREE.Color("#fff");
    this.bits = Array.from({ length: bitCount }, (_, i) => {
      this.bitMesh.setColorAt(i, white);
      return { life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, size: 0 };
    });

    for (const key of ["top", "mid", "hor", "sun", "key", "sky", "gnd", "fog", "dust"] as const)
      this.colours[key] = new THREE.Color(AIR.about[key]);
    for (const key of [
      "keyPower",
      "fillPower",
      "hemiPower",
      "fogDensity",
      "star",
      "aur",
      "cl",
      "disc",
      "planet",
      "exposure",
    ] as const)
      this.values[key] = AIR.about[key];

    this.scene.add(
      this.world,
      this.runner.root,
      this.sky.o,
      this.hemi,
      this.sun,
      this.sun.target,
      this.fill,
      this.dust,
      this.bitMesh,
      this.ring,
    );
    this.composer = createComposer(this.renderer, this.scene, this.camera, this.lite);
  }

  /** Download the models, build all seven worlds and start drawing. */
  async boot(startZone = 0) {
    const { progress } = this.events;
    await load((p: number) => progress(p * 0.6));
    if (this.disposed) return;

    clearWorlds();
    const reflections = new THREE.PMREMGenerator(this.renderer);
    for (const zone of ZONES) {
      const built = createChunk(zone, this.lite) as unknown as Chunk;
      this.chunks[zone.i] = built;
      this.world.add(built.g);
      this.applyAir(zone, 1);
      this.sky.o.position.set(0, 0, 0);
      const room = new THREE.Scene();
      room.add(this.sky.o);
      this.environments[zone.i] = reflections.fromScene(room, 0.03, 0.1, 1000).texture;
      this.scene.add(this.sky.o);
      progress(0.6 + (zone.i + 1) * 0.05);
      // Let the page breathe between worlds
      await new Promise((resolve) => setTimeout(resolve, 0));
      if (this.disposed) return;
    }

    reflections.dispose();

    const first = ZONES[startZone];
    this.start = first.at + 3;
    this.applyAir(first, 1);
    this.reset(this.start);
    this.update(0.0001);
    this.resize();
    // Prepare every world now, so nothing stutters when it first appears
    this.chunks.forEach((c) => (c.g.visible = true));
    await this.renderer.compileAsync(this.scene, this.camera);
    if (this.disposed) return;
    this.composer.render();
    this.reset(this.start);
    this.update(0.0001);
    this.resize();
    progress(1);

    this.listen();
    this.frameId = requestAnimationFrame(this.frame);
  }

  dispose() {
    this.disposed = true;
    this.abort.abort();
    cancelAnimationFrame(this.frameId);
    this.composer.dispose();
    releaseGpu(this.renderer);
  }

  // ---------------------------------------------------------------- controls

  play() {
    this.mode = "run";
    this.xp = 0;
    this.collected.clear();
    this.taught = false;
    this.runTime = 0;
    this.reset(this.start);
  }

  /** Back to the start screen, in the world where the run stopped. Returns that world. */
  menu() {
    const index = this.zoneAt(this.distance) % COUNT;
    this.mode = "menu";
    this.events.tip(null);
    this.pick(index);
    return index;
  }

  /** Choose the starting world on the start screen. */
  pick(index: number) {
    if (this.mode !== "menu") return;
    this.reset(ZONES[index].at + 3);
    this.burst(40, [ZONES[index].c, "#fff"], 0, 1, 0, 7);
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    if (paused) this.entering = false;
  }

  get metres() {
    return Math.floor(this.distance - this.start);
  }

  private move(direction: number) {
    this.player.lane = clamp(this.player.lane + direction, -1, 1);
  }

  private jump() {
    const p = this.player;
    if (p.y > 0) return;
    p.vy = 8.4;
    p.y = 0.01;
    p.slide = 0;
    // Every third jump is a somersault
    this.flipping = ++this.jumps % 3 === 0;
    this.burst(6, ["#fff"], p.x, 0.1, 0.2, 2.5);
  }

  private slide() {
    if (this.player.y > 0) this.player.vy = -12;
    this.player.slide = 0.8;
  }

  private listen() {
    const { signal } = this.abort;
    const keys: Record<string, () => void> = {
      ArrowLeft: () => this.move(-1),
      KeyA: () => this.move(-1),
      ArrowRight: () => this.move(1),
      KeyD: () => this.move(1),
      ArrowUp: () => this.jump(),
      KeyW: () => this.jump(),
      Space: () => this.jump(),
      ArrowDown: () => this.slide(),
      KeyS: () => this.slide(),
    };
    addEventListener(
      "keydown",
      (e) => {
        if (this.mode !== "run" || this.paused || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
        const target = e.target as HTMLElement;
        const action = keys[e.code];
        if (!action || target.tagName === "INPUT") return;
        if (e.code === "Space" && target.closest("button, a")) return;
        this.touch = false;
        e.preventDefault();
        action();
      },
      { signal },
    );

    let from: { x: number; y: number } | null = null;
    const { canvas } = this;
    canvas.addEventListener(
      "pointerdown",
      (e) => {
        from = { x: e.clientX, y: e.clientY };
        this.touch = e.pointerType !== "mouse";
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch {}
      },
      { signal },
    );
    canvas.addEventListener(
      "pointermove",
      (e) => {
        if (!from || this.mode !== "run" || this.paused) return;
        const dx = e.clientX - from.x;
        const dy = e.clientY - from.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
        from = null;
        if (Math.abs(dx) > Math.abs(dy)) this.move(Math.sign(dx));
        else if (dy < 0) this.jump();
        else this.slide();
      },
      { signal },
    );
    for (const type of ["pointerup", "pointercancel"] as const)
      canvas.addEventListener(type, () => (from = null), { signal });
    addEventListener("resize", () => this.resize(), { signal });
  }

  // ---------------------------------------------------------------- building the track

  private zoneInfo(k: number) {
    const zone = ZONES[k % COUNT];
    return { zone, origin: Math.floor(k / COUNT) * LAP + zone.at };
  }

  /** Running number of the world at a distance. Keeps counting up lap after lap. */
  private zoneAt(distance: number) {
    const lap = Math.floor(distance / LAP);
    const within = distance - lap * LAP;
    let i = COUNT - 1;
    while (ZONES[i].at > within) i--;
    return lap * COUNT + i;
  }

  private place(entity: Omit<Entity, "x" | "obj"> & { x?: number; y?: number; obj: THREE.Object3D }) {
    const { y = 0, x = 0, ...rest } = entity;
    entity.obj.position.set(x, y, -entity.z);
    this.world.add(entity.obj);
    this.entities.push({ ...rest, x, movers: entity.obj.userData.mv });
  }

  private build(k: number) {
    const { zone, origin } = this.zoneInfo(k);
    const scenery = this.chunks[zone.i];
    scenery.g.position.z = -origin;
    scenery.g.visible = true;
    scenery.o = origin;

    zone.signs.forEach((text, i) =>
      this.place({
        type: "sign",
        obj: sign(text, zone, i ? 1 : -1),
        z: origin + 27 + i * 47,
        x: i ? 6.6 : -6.6,
        y: -0.2,
      }),
    );

    const teaching = this.mode === "run" && !this.taught && k === this.zoneAt(this.start);
    for (let step = 0; step < zone.steps; step++) {
      const z = origin + 26 + step * 14;
      let free = random(3) - 1;
      const add = (type: ObstacleType, lane: number, variant: number) =>
        this.place({ type, obj: obstacle(zone, type, variant), z, x: lane * LANE, lane });

      if (teaching && step < 3) {
        // The first three rows teach: change lane, jump, slide
        if (step === 0) {
          free = 1;
          add("full", 0, 0);
          add("full", -1, 0);
        } else for (const lane of [-1, 0, 1]) add(step === 1 ? "low" : "high", lane, 1);
        this.entities.push({ type: "teach", z, x: 0, lesson: step });
      } else {
        // One lane is always passable
        for (const lane of [-1, 0, 1])
          if (lane !== free && Math.random() < 0.72) add(OBSTACLES[random(3)], lane, random(4));
        if (Math.random() < 0.28) add(random(2) ? "low" : "high", free, random(4));
      }
      for (let n = 0; n < 3; n++)
        this.place({ type: "gem", obj: coin(), z: z + 3.6 + n * 1.7, x: free * LANE, y: 0.95, lane: free });
    }

    const left = zone.items.filter((item) => !this.collected.has(item.id));
    const gap = zone.steps / Math.max(1, left.length);
    left.forEach((item, i) =>
      this.place({
        type: "token",
        obj: token({ id: item.id, t: item.title, s: item.detail }, zone),
        z: origin + 34 + Math.floor(i * gap + gap / 2) * 14,
        item,
      }),
    );
    this.place({ type: "gate", obj: gate(zone), z: origin + zone.len - 9, zone });
  }

  private reset(distance: number) {
    for (const e of this.entities) if (e.obj) this.world.remove(e.obj);
    this.entities = [];
    this.chunks.forEach((c) => (c.g.visible = false));
    this.distance = this.start = distance;
    this.built = this.zoneAt(distance);
    do this.build(this.built++);
    while (this.zoneInfo(this.built).origin < distance + VIEW);
    this.dropPassed();
    Object.assign(this.player, { lane: 0, x: 0, y: 0, vy: 0, slide: 0, hurt: 0 });
    this.speed = 0;
    this.entering = false;
    this.zoneIndex = -1;
    this.bits.forEach((b) => (b.life = 0));
  }

  private dropPassed() {
    this.entities = this.entities.filter((e) => {
      const keep = e.z > this.distance - 14;
      if (!keep && e.obj) this.world.remove(e.obj);
      return keep;
    });
  }

  // ---------------------------------------------------------------- every frame

  private readonly frame = (now: number) => {
    if (this.disposed) return;
    const raw = (now - this.lastFrame) / 1000 || 0;
    this.lastFrame = now;
    if (!this.paused && !document.hidden) {
      this.update(this.calm && this.mode === "menu" ? 0.0001 : Math.min(0.045, raw));
      this.composer.render();
      this.adaptResolution(raw);
    }
    this.frameId = requestAnimationFrame(this.frame);
  };

  /** Slow device: draw fewer pixels rather than fewer frames. */
  private adaptResolution(seconds: number) {
    if (seconds > 0.2) return;
    this.frameSum += seconds;
    if (++this.frameCount < 50) return;
    if (this.frameSum / 50 > 0.024 && this.pixelRatio > 0.9) {
      this.pixelRatio = Math.max(0.8, this.pixelRatio * 0.82);
      this.applySize();
    }
    this.frameSum = this.frameCount = 0;
  }

  private update(dt: number) {
    this.time += dt;
    U.uT.value = this.time;
    const zone = ZONES[this.zoneAt(this.distance) % COUNT];
    this.applyAir(zone, Math.min(1, dt * (this.zoneIndex < 0 ? 99 : 1.5)));

    if (this.mode === "run") this.run(dt, zone);
    else this.zoneIndex = zone.i;

    this.shake = Math.max(0, this.shake - dt);
    this.kick = Math.max(0, this.kick - dt);
    this.world.position.z = this.distance;
    if (this.mode === "run") {
      this.meetEntities();
      this.dropPassed();
    }
    this.animateScenery(dt, zone);
    this.animateRunner(dt, zone);
    this.moveCamera(dt);
    this.sky.o.position.copy(this.camera.position);
    U.uB.value.x = this.calm || this.mode === "menu" ? 0 : Math.sin(this.distance * 0.0075) * 0.0009;
    this.animateParticles(dt);

    if (this.tipTime > 0 && (this.tipTime -= dt) <= 0) this.events.tip(null);
    if (this.mode === "run") this.events.score(this.xp, this.metres, (this.distance % LAP) / LAP);
  }

  private run(dt: number, zone: Zone) {
    const p = this.player;
    const lap = Math.floor((this.distance - this.start) / LAP);
    const top = this.entering ? 3 : Math.min(22, 13.5 + lap * 2);
    this.speed += (top - this.speed) * Math.min(1, dt * (this.entering ? 6 : 1.5));
    this.distance += this.speed * dt;
    p.stride += dt * (5.5 + this.speed * 0.62);

    if (zone.i !== this.zoneIndex) {
      this.zoneIndex = zone.i;
      this.events.zone(zone.i);
      const left = zone.items.filter((i) => !this.collected.has(i.id)).length;
      this.events.title(zone.name, `${zone.line}: ${left ? `${left} to collect` : "all collected"}`, zone.c);
    }

    p.x += (p.lane * LANE - p.x) * Math.min(1, dt * 13);
    if (p.y > 0) {
      p.vy -= (p.vy < 0 ? 28 : 22) * dt;
      p.y = Math.max(0, p.y + p.vy * dt);
      if (!p.y) this.burst(8, ["#fff", zone.c], p.x, 0.1, 0.1, 3);
    }
    p.slide = Math.max(0, p.slide - dt);
    p.hurt = Math.max(0, p.hurt - dt);
    if (p.slide && !p.y && Math.random() < 0.5) this.burst(1, ["#ffd23f", "#ff7a45"], p.x, 0.1, 0.4, 3);

    while (this.zoneInfo(this.built).origin < this.distance + VIEW) this.build(this.built++);
  }

  private meetEntities() {
    const p = this.player;
    for (const e of this.entities) {
      const d = e.z - this.distance;
      if (!e.done) {
        if (e.type === "teach" && d < 19) {
          e.done = true;
          this.taught = e.lesson === 2;
          this.teach(e.lesson ?? 0);
        }
        if (e.type === "gate" && d < 34 && !e.told) {
          e.told = true;
          this.tip({ text: `Middle door opens ${e.zone!.name}. Side lanes keep running.` }, 2.4);
        }
        if (e.type === "token" && d <= 0.6) this.take(e);
        if (d <= 0.6 && d > -1.2 && e.lane !== undefined && Math.abs(p.x - e.x) < 1.1) {
          if (e.type === "gem") {
            if (p.y < 1.5) {
              e.done = true;
              this.world.remove(e.obj!);
              this.xp += 10;
              this.burst(4, ["#ffd23f", "#fff"], p.x, 1, -0.4, 3);
            }
          } else if (
            !p.hurt &&
            (e.type === "full" || (e.type === "low" && p.y < 0.62) || (e.type === "high" && !p.slide))
          )
            this.stumble(e);
        }
        if (e.type === "gate" && d <= 0.2) this.passGate(e);
      }
      // Lift or drop things that would block the camera
      if (d < -0.4 && e.obj) {
        if (e.type === "gate") e.obj.position.y = (-d - 0.4) * 9;
        else if ((OBSTACLES as string[]).includes(e.type)) e.obj.position.y = (d + 0.4) * 4.5;
      }
    }
  }

  private teach(lesson: number) {
    const lessons: [string, string, string][] = [
      ["Swipe right to change lanes", "→", "Change lanes"],
      ["Swipe up to jump", "↑", "Jump over"],
      ["Swipe down to slide", "↓", "Slide under"],
    ];
    const [swipe, key, text] = lessons[lesson];
    this.tip(this.touch ? { text: swipe } : { key, text }, 1.5);
  }

  private tip(tip: Tip, seconds: number) {
    this.events.tip(tip);
    this.tipTime = seconds;
  }

  private stumble(e: Entity) {
    e.done = true;
    this.player.hurt = 0.9;
    this.speed *= 0.4;
    this.shake = this.calm ? 0 : 0.35;
    this.xp = Math.max(0, this.xp - 20);
    this.burst(22, ["#ff5a6e", "#ffd23f", "#fff"], this.player.x, 1, -0.6, 8);
    this.tip({ text: "Stumble! Keep going." }, 1);
  }

  private take(e: Entity) {
    const item = e.item!;
    e.done = true;
    this.world.remove(e.obj!);
    this.xp += 100;
    this.collected.add(item.id);
    this.burst(26, [ZONES[item.zone].c, "#fff", "#ffd23f"], 0, 3, -0.5, 7);
    this.tmp.set(0, 3.1, -1).project(this.camera);
    this.events.collect(
      item,
      ((this.tmp.x + 1) / 2) * innerWidth,
      Math.max(60, ((1 - this.tmp.y) / 2) * innerHeight),
    );
    if (this.collected.size === ITEMS.length) {
      this.events.title("All collected!", "The whole portfolio in one run", "#ffd23f");
      this.burst(
        80,
        ZONES.map((z) => z.c),
        this.player.x,
        3,
        0,
        11,
      );
    }
  }

  private passGate(e: Entity) {
    e.done = true;
    this.xp += 50;
    if (Math.abs(this.player.x) < 1.15 && !this.entering) {
      this.entering = true;
      this.events.door(e.zone!.id);
    } else {
      this.kick = this.calm ? 0 : 0.6;
      this.burst(20, [e.zone!.c, "#fff"], this.player.x, 1.4, -1, 7);
    }
  }

  private animateScenery(dt: number, zone: Zone) {
    for (const c of this.chunks) {
      if (!c.g.visible) continue;
      if (c.o + c.z.len < this.distance - 14) c.g.visible = false;
      else if (c.o < this.distance + 110) for (const [o, animate, y] of c.mv) animate(o, this.time, y);
    }
    // Fireworks over the hall of fame
    if (zone.id === "achievements" && this.mode === "run" && Math.random() < dt * 0.9) {
      const pairs = [
        ["#ffd76a", "#fff"],
        ["#7db5ff", "#fff"],
        ["#ff8fb1", "#ffd76a"],
      ];
      this.burst(
        26,
        pairs[random(3)],
        (Math.random() - 0.5) * 50,
        16 + Math.random() * 9,
        -45 - Math.random() * 20,
        7,
        5,
      );
    }
    for (const e of this.entities) {
      if (!e.obj) continue;
      const d = e.z - this.distance;
      e.obj.visible = d < VIEW && !(d < -1.3 && (OBSTACLES as string[]).includes(e.type));
      if (d < 75 && e.movers) for (const [o, animate, y] of e.movers) animate(o, this.time + e.z, y);
      if (e.type === "gem") {
        e.obj.rotation.y = this.time * 3 + e.z;
        if (d > 0) e.obj.position.y = 0.95 + Math.sin(this.time * 4 + e.z) * 0.1;
      }
    }
  }

  private animateRunner(dt: number, zone: Zone) {
    const p = this.player;
    const menu = this.mode === "menu";
    const pose = menu ? "idle" : p.hurt > 0.3 ? "trip" : p.y > 0 ? "jump" : p.slide ? "slide" : "run";
    this.runner.pose(pose, p.stride, this.time, dt);

    this.turn += ((menu ? 0 : Math.PI) - this.turn) * Math.min(1, dt * 7);
    const lean = p.lane * LANE - p.x;
    const { root } = this.runner;
    root.position.set(p.x, p.y, 0);
    root.rotation.set(
      0,
      this.turn + (menu ? -0.22 + Math.sin(this.time * 0.4) * 0.08 : -lean * 0.22),
      lean * 0.11,
    );
    if (p.y > 0 && this.flipping && !this.calm) {
      const angle = clamp((8.4 - p.vy) / 17, 0, 1) * Math.PI * 2;
      root.rotation.order = "YXZ";
      root.rotation.x = angle;
      root.position.y += 1 - Math.cos(angle);
      root.position.z = Math.sin(angle);
    }
    this.ring.visible = menu;
    this.ring.scale.setScalar(1 + Math.sin(this.time * 2.4) * 0.06);
    this.ring.material.color.set(zone.c);
  }

  private moveCamera(dt: number) {
    const aspect = innerWidth / innerHeight;
    const small = innerWidth <= 820;
    const menu = this.mode === "menu";
    const p = this.player;

    if (menu && small && innerWidth > 500) {
      this.camPosTo.set(-0.85, 2, 6.1);
      this.camLookTo.set(-0.95, 1.75, 0);
    } else if (menu && small) {
      const d = Math.max(5.4, 3.1 / aspect);
      this.camPosTo.set(0.4, 2.1, d);
      this.camLookTo.set(0.1, d * 0.33, 0);
    } else if (menu) {
      const side = Math.min(2.1, 0.95 * aspect);
      this.camPosTo.set(-side + Math.sin(this.time * 0.25) * 0.12, 1.75, 4.5);
      this.camLookTo.set(-side + 0.15, 1.35, 0);
    } else {
      const d = Math.max(7.6, 6.7 / aspect);
      const side = small ? -0.25 : -0.45;
      this.camPosTo.set(p.x * 0.62 + side, Math.max(4.1, d * 0.55) + p.y * 0.18, d);
      this.camLookTo.set(p.x * 0.66 + side, 1.3 + p.y * 0.12, -7);
    }

    this.runTime = Math.min(1, this.runTime + dt);
    const ease = dt > 1 ? 1 : Math.min(1, dt * (menu ? 4 : this.runTime < 1 ? 4.2 : 9));
    this.camPos.lerp(this.camPosTo, ease);
    this.camLook.lerp(this.camLookTo, ease);
    this.camera.position.copy(this.camPos);
    if (this.shake) {
      this.camera.position.x += Math.sin(this.time * 70) * this.shake * 0.5;
      this.camera.position.y += Math.cos(this.time * 57) * this.shake * 0.4;
    }
    this.camera.lookAt(this.camLook);

    let fov = menu ? 44 : 58;
    if (!this.calm && !menu) fov += (this.speed - 13) * 0.7 + this.kick * 14;
    if (Math.abs(this.camera.fov - fov) > 0.05) {
      this.camera.fov += (fov - this.camera.fov) * ease;
      this.camera.updateProjectionMatrix();
    }
  }

  // ---------------------------------------------------------------- light, particles, size

  private applyAir(zone: Zone, amount: number) {
    const target = AIR[zone.id];
    const { colours: c, values: v } = this;
    for (const key in c) {
      const k = key as keyof typeof c;
      c[k].lerp(this.tmpColour.set(target[k]), amount);
    }
    for (const key in v) {
      const k = key as keyof typeof v;
      v[k] += (target[k] - v[k]) * amount;
    }
    this.sunDir.lerp(this.tmp.set(...target.sunDir).normalize(), amount).normalize();

    const u = this.sky.u;
    for (const key of ["top", "mid", "hor", "sun"] as const) u[key].value.copy(c[key]);
    for (const key of ["star", "aur", "cl", "disc", "planet"] as const) u[key].value = v[key];
    u.sd.value.copy(this.sunDir);

    U.uFC.value.copy(c.fog);
    U.uSC.value.copy(c.sun).multiplyScalar(1.05);
    U.uFD.value = v.fogDensity;
    U.uRim.value.copy(c.sun);
    U.uHo.value.copy(c.hor);
    U.uMi.value.copy(c.mid);
    U.uCW.value.setFromMatrix4(this.camera.matrixWorld);
    U.uSV.value.copy(this.sunDir).transformDirection(this.camera.matrixWorldInverse);

    this.sun.color.copy(c.key);
    this.sun.intensity = v.keyPower;
    this.sun.target.position.set(0, 0, -13);
    this.sun.position.copy(this.sun.target.position).addScaledVector(this.sunDir, 62);
    this.fill.color.copy(c.key).lerp(this.tmpColour.set("#fff"), 0.5);
    this.fill.intensity = v.fillPower * (this.mode === "menu" ? 2.1 : 1.5);
    this.hemi.color.copy(c.sky);
    this.hemi.groundColor.copy(c.gnd);
    this.hemi.intensity = v.hemiPower * 1.35;
    this.dust.material.color.copy(c.dust);
    this.renderer.toneMappingExposure = v.exposure;
    if (this.environment !== zone.i && this.environments[zone.i]) {
      this.environment = zone.i;
      this.scene.environment = this.environments[zone.i];
      this.scene.environmentIntensity = 0.42;
    }
  }

  /** Confetti. scale above 1 makes a round firework instead of an upward splash. */
  private burst(count: number, colours: string[], x: number, y: number, z: number, power = 6, scale = 1) {
    if (this.calm) return;
    for (let i = 0; i < count; i++) {
      this.nextBit = (this.nextBit + 1) % this.bits.length;
      const b = this.bits[this.nextBit];
      const angle = Math.random() * Math.PI * 2;
      Object.assign(b, { x, y, z });
      if (scale > 1) {
        const up = Math.random() * 2 - 1;
        const flat = Math.sqrt(1 - up * up) * power;
        Object.assign(b, {
          vx: Math.cos(angle) * flat,
          vy: power * up + 2,
          vz: Math.sin(angle) * flat,
          life: 1.1 + Math.random() * 0.5,
          size: 0.08 * scale,
        });
      } else
        Object.assign(b, {
          vx: Math.cos(angle) * power * Math.random(),
          vy: power * (0.3 + Math.random() * 0.9),
          vz: Math.sin(angle) * power * 0.6 - 2,
          life: 0.5 + Math.random() * 0.4,
          size: 0.05 + Math.random() * 0.07,
        });
      this.bitMesh.setColorAt(this.nextBit, this.tmpColour.set(colours[i % colours.length]));
    }
    this.bitMesh.instanceColor!.needsUpdate = true;
  }

  private animateParticles(dt: number) {
    const pos = this.dustPos;
    for (let i = 0; i < pos.length / 3; i++) {
      pos[i * 3] += Math.sin(this.time * 0.8 + i) * dt * 0.7;
      pos[i * 3 + 1] -= dt * (0.25 + (i % 5) * 0.1);
      pos[i * 3 + 2] += dt * this.speed * 0.9;
      if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 13;
      if (pos[i * 3 + 2] > 9) pos[i * 3 + 2] -= 62;
    }
    this.dust.geometry.attributes.position.needsUpdate = true;

    this.bits.forEach((b, i) => {
      if (b.life > 0) {
        b.life -= dt;
        b.vy -= (b.size > 0.3 ? 5 : 15) * dt;
        b.x += b.vx * dt;
        b.y = Math.max(0.05, b.y + b.vy * dt);
        b.z += (b.vz + this.speed * 0.5) * dt;
        this.dummy.position.set(b.x, b.y, b.z);
        this.dummy.rotation.set(b.life * 9, b.life * 7, 0);
        this.dummy.scale.setScalar(b.size * clamp(b.life * 4, 0, 1));
      } else this.dummy.scale.setScalar(0);
      this.dummy.updateMatrix();
      this.bitMesh.setMatrixAt(i, this.dummy.matrix);
    });
    this.bitMesh.instanceMatrix.needsUpdate = true;
  }

  private applySize() {
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(innerWidth, innerHeight, false);
    this.composer.setPixelRatio(this.pixelRatio);
    this.composer.setSize(innerWidth, innerHeight);
  }

  private resize() {
    this.applySize();
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
    this.moveCamera(9);
    this.composer.render();
  }

  // ---------------------------------------------------------------- automated tests

  /** Jump to a point on the track. Only used by automated checks. */
  jumpTo(distance: number, lane = 0) {
    this.taught = true;
    this.reset(distance);
    this.player.lane = lane;
    this.player.x = lane * LANE;
    this.speed = 13;
    this.moveCamera(9);
    this.update(0.016);
    this.moveCamera(9);
    this.composer.render();
  }

  /** Run ahead without waiting for real time. Only used by automated checks. */
  fastForward(seconds: number) {
    for (let i = 0; i < seconds * 60 && !this.paused && !this.entering; i++) this.update(1 / 60);
    this.composer.render();
  }

  get state() {
    const { lane, y, slide } = this.player;
    return {
      lane,
      y,
      slide,
      distance: this.distance,
      speed: this.speed,
      mode: this.mode,
      paused: this.paused,
      collected: this.collected.size,
      pixelRatio: this.pixelRatio,
    };
  }
}
