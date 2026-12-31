import { Vector3 } from "three";
import { smooth } from "./palette";
import { buildWorld } from "./world";

const HALF = Math.tan((19 * Math.PI) / 180);
const lean = (d) => 0.17 + smooth(58, 126, d) * 0.27;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * The 3D map: camera, movement, landmarks that open and the name tags that follow them.
 * The tags are ordinary links in the page, marked with data-pin. This only moves them.
 *
 * events: pick(id), leave() when the visitor zooms out of a landmark, lost()
 */
export function createCity({ host, places, calm, lite, events }) {
  const coarse = matchMedia("(pointer: coarse)").matches;
  const world = buildWorld(places, { lite, coarse });
  const { towers, cam, renderer } = world;
  const canvas = renderer.domElement;
  host.prepend(canvas);

  const all = {};
  for (const place of places) {
    all[place.id] = { id: place.id, place, at: place.at };
    place.spots.forEach((spot, i) => {
      all[spot.id] = { id: spot.id, place, at: place.at, light: towers[place.id].lights[i] };
    });
  }
  const find = (id, kind) => host.querySelector(`[data-${kind}="${id}"]`);
  const tags = Object.values(all).map((t) => ({
    t,
    tag: find(t.id, "pin"),
    line: find(t.id, "line"),
    width: 0,
  }));
  for (const entry of tags) entry.t.entry = entry;

  const ends = new AbortController();
  const on = (target, type, run, options = {}) =>
    target.addEventListener(type, run, { signal: ends.signal, ...options });

  const view = { x: 2, z: -12, y: 5, d: 128, yaw: 0 };
  let W = 1;
  let H = 1;
  let here = null; // the landmark or light the visitor is at
  let hovered = null;
  let leaving;
  let reading = false;
  let dirty = true;
  let flight = null;
  let glide = null;
  let clock = 0;
  let started = false;
  const v3 = new Vector3();

  const reach = () => Math.max(1, 1.14 / (W / H)); // narrow maps step back
  const wide = () => ({ x: W > 500 ? -2.5 : 2, z: -10, y: 3, d: (W > 500 ? 128 : 146) * reach() });

  /* ---------- movement of the pieces: soft springs, one after another ---------- */

  function pose(dt, force) {
    clock += dt;
    const still = force || calm;
    const sway = calm ? 0 : 1;
    const t = clock;
    const spring = (o, want, k, c) => {
      if (still) {
        o.e = want;
        o.v = 0;
        return;
      }
      o.v += ((want - o.e) * k - o.v * c) * dt;
      o.e += o.v * dt;
    };
    const ease = (speed) => (still ? 1 : Math.min(1, dt * speed));
    const target = force ? force.place : here?.place;

    for (const id in towers) {
      const w = towers[id];
      const p = w.p;
      const active = target === p;
      const hot = !force && hovered?.place === p;
      let top = 0;
      for (const f of w.list) {
        spring(f, active ? 1 : hot ? 0.24 : 0, 34 - f.i * 1.7, 6.4);
        const bob = Math.sin(t * 1.1 + f.i * 1.9 + p.at[0]) * (0.07 + 0.1 * f.e) * sway;
        f.m.position.set(
          f.c[0] + f.o[0] * f.e + Math.cos(t * 0.7 + f.i * 2.3) * 0.05 * f.e * sway,
          f.c[1] + f.o[1] * f.e + bob,
          f.c[2] + f.o[2] * f.e,
        );
        const turn = id === "achievements" ? Math.sin(t * 0.4 + f.i * 1.4) * 0.2 * sway : 0;
        f.m.rotation.set(f.tilt, f.r0 + f.spin * t + turn + (f.i % 2 ? 1 : -1) * 0.22 * f.e, 0);
        const material = f.m.material;
        material.emissiveIntensity += ((active || hot ? 0.07 : 0) - material.emissiveIntensity) * ease(6);
        top = Math.max(top, f.m.position.y + f.m.geometry.boundingBox.max.y);
      }
      w.top = top * w.g.scale.y;
      w.open = w.list[0].e;
      // Seen from closer than usual the lights shrink, so on screen they keep the same size.
      const [x, z] = p.at;
      const away = Math.hypot(cam.position.x - x, cam.position.z - z, cam.position.y - w.h1 / 2);
      const size = Math.min(1, away / viewOf(all[id]).d);

      // The lights and their names appear once the landmark is open.
      for (const n of w.lights) {
        const late = active && w.open < 0.55 + n.i * 0.02;
        spring(n, active && !late ? 1 : 0, 60, 12);
        const lit = !force && (n.t.id === here?.id || n.t.id === hovered?.id);
        n.s += ((lit ? 1 : 0) - n.s) * ease(9);
        const e = Math.max(0, n.e);
        n.m.visible = e > 0.03;
        if (!n.m.visible) continue;
        n.f.m.updateWorldMatrix(true, false);
        n.m.position.copy(n.off).applyMatrix4(n.f.m.matrixWorld);
        n.m.scale.setScalar(e * size * (1 + n.s * 0.5));
        n.ring.quaternion.copy(cam.quaternion);
        n.core.material.color.lerpColors(world.cool, world.gold, n.s);
      }
    }

    world.U.time.value = t;
    places.forEach((p, i) => {
      const v = world.U.spots.value[i];
      v.z += ((!force && hovered?.place === p ? 1 : 0) - v.z) * ease(6);
      v.w += ((target === p ? 1 : 0) - v.w) * ease(6);
    });
    const { lamp, cars, run, o } = world;
    lamp.intensity += ((target ? 130 : 0) - lamp.intensity) * ease(4);
    if (target) lamp.position.set(target.at[0] + 2, 9, target.at[1] + 11);

    cars.forEach((c, i) => {
      c.t = (c.t + c.v * dt * sway + c.L) % c.L;
      let d = c.t;
      let n = 0;
      while (n < c.l.length - 1 && d > c.l[n]) d -= c.l[n++];
      const [a, b] = c.r[n];
      const [x, z] = c.r[n + 1];
      const ux = (x - a) / c.l[n];
      const uz = (z - b) / c.l[n];
      const s = Math.sign(c.v);
      const px = a + ux * d + uz * 0.72 * s;
      const pz = b + uz * d - ux * 0.72 * s;
      const hide = places.some((p) => Math.hypot(px - p.at[0], pz - p.at[1]) < 9);
      for (const k of [0, 1]) {
        const q = k ? -0.75 : 0.3;
        o.position.set(px + ux * s * q, 0.2, pz + uz * s * q);
        o.rotation.set(0, Math.atan2(-uz, ux), 0);
        o.scale.setScalar(hide ? 0 : 1);
        o.updateMatrix();
        run.setMatrixAt(i * 2 + k, o.matrix);
      }
    });
    run.instanceMatrix.needsUpdate = true;
  }

  function aim(v, aspect) {
    const tilt = v.tilt ?? lean(v.d / Math.max(1, 1.14 / aspect));
    const y = v.y ?? 5;
    cam.aspect = aspect;
    cam.position.set(
      v.x + Math.sin(v.yaw) * Math.cos(tilt) * v.d,
      Math.max(1.5, y + Math.sin(tilt) * v.d),
      v.z + Math.cos(v.yaw) * Math.cos(tilt) * v.d,
    );
    cam.lookAt(v.x, y, v.z);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    world.scene.fog.near = v.d * 0.9;
    world.scene.fog.far = v.d * 1.3 + 190;
  }

  /* ---------- pictures for the cards and the full pages ---------- */

  const shots = {};
  /** A still of a landmark, small and closed or large and open, without disturbing what is on screen. */
  function shot(id, w, h) {
    const key = `${id}-${w}`;
    if (shots[key]) return shots[key];
    const t = all[id];
    const tower = towers[t.place.id];
    const [x, z] = t.at;
    const big = w > 500;

    const parts = Object.values(towers).flatMap((o) => [...o.list, ...o.lights]);
    const kept = parts.map((o) => [o.e, o.v, o.s]);
    const glows = world.U.spots.value.map((v) => v.clone());
    const lamp = world.lamp.intensity;

    aim(
      big
        ? { x, z, y: tower.h1 * 0.5, d: (tower.h1 + 4) / (2 * HALF), yaw: 0.25, tilt: 0.17 }
        : { x, z, y: tower.h0 * 0.5, d: (tower.h0 + 4) / (2 * HALF), yaw: 0.2, tilt: 0.2 },
      w / h,
    );
    pose(0, big ? t : {});
    for (const o of tower.lights) o.m.visible = false;
    const infront = big ? places.filter((p) => p.at[1] > t.at[1]).map((p) => towers[p.id].g) : [];
    for (const g of infront) g.visible = false;
    world.size(w, h, 1);
    world.paint();
    for (const g of infront) g.visible = true;

    const picture = document.createElement("canvas");
    picture.width = w;
    picture.height = h;
    picture.getContext("2d").drawImage(canvas, 0, 0, w, h);

    parts.forEach((o, i) => ([o.e, o.v, o.s] = kept[i]));
    world.U.spots.value.forEach((v, i) => v.copy(glows[i]));
    world.lamp.intensity = lamp;
    dirty = true; // the next frame sets the canvas back to the size of the map
    return (shots[key] = picture);
  }

  /* ---------- name tags ---------- */

  function hover(t) {
    clearTimeout(leaving);
    if (t === hovered) return;
    const apply = () => {
      hovered = t;
      for (const { t: other, tag, line } of tags) {
        tag?.toggleAttribute("data-hot", other === t);
        line?.toggleAttribute("data-hot", other === t);
      }
      dirty = true;
    };
    // Leaving waits a moment, so moving between a tower and its name does not flicker.
    if (t) apply();
    else leaving = setTimeout(apply, 140);
  }

  const show = (el, visible) => (el.style.visibility = visible ? "visible" : "hidden");

  /**
   * Names stand in two straight columns beside the landmark, each joined to its light by a line.
   * Closer in, or off to a side, the lines would cross the picture. There each name sits beside its light.
   */
  function placeNames(place) {
    const w = towers[place.id];
    const big = W > 500;
    const gap = big ? 48 : 31;
    const top = big ? 96 : 78;
    const end = big ? H - 196 : H - 80;
    const pad = big ? 18 : 8;
    const aside = Math.hypot(view.x - place.at[0], view.z - place.at[1]);
    const far = smooth(0.66, 0.86, view.d / viewOf(all[place.id]).d) * (1 - smooth(7, 12, aside));
    const close = far < 0.5;
    const quiet = flight && aside > 12 ? 0 : Math.abs(far * 2 - 1);
    if (close) return placeBeside(w, quiet);
    v3.set(place.at[0], w.h1 / 2, place.at[1]).project(cam);
    const cx = ((v3.x + 1) / 2) * W;
    const away = Math.hypot(cam.position.x - place.at[0], cam.position.z - place.at[1]);
    const unit = H / (2 * HALF * away);
    const out = Math.max(big ? 190 : 60, unit * (big ? 9.4 : 7.6));
    let left = 0;
    for (const k of [-1, 1]) {
      const side = w.lights.filter((n) => n.k === k);
      if (!side.length) continue;
      const entries = side.map((n) => all[n.t.id].entry);
      const widest = Math.max(...entries.map((e) => (e.width ||= e.tag.firstElementChild.offsetWidth)));
      const x =
        k < 0
          ? Math.max(pad + widest, cx - out)
          : Math.min(W - (big ? 20 : 8) - widest, cx + Math.min(out, left + 90));
      if (k < 0) left = cx - x;

      const rows = side.map((n) => {
        v3.copy(n.rest).project(cam);
        return ((1 - v3.y) / 2) * H - 14;
      });
      for (let i = 0; i < rows.length; i++) rows[i] = Math.max(rows[i], i ? rows[i - 1] + gap : top);
      for (let i = rows.length - 1; i >= 0; i--)
        rows[i] = Math.min(rows[i], i < rows.length - 1 ? rows[i + 1] - gap : end);

      side.forEach((n, i) => {
        const { tag, line } = entries[i];
        const e = clamp(n.e, 0, 1) * quiet;
        const y = Math.round(rows[i]);
        const tx = x + k * (e - 1) * 18;
        const bend = tx - k * (big ? 26 : 10);
        v3.copy(n.m.position).project(cam);
        const bx = ((v3.x + 1) / 2) * W;
        const by = ((1 - v3.y) / 2) * H;
        show(tag, e > 0.05);
        tag.style.opacity = e;
        tag.style.transform = `translate(${Math.round(tx)}px,${y}px)`;
        const faded = here.light && n !== here.light && n.t.id !== hovered?.id;
        line.style.opacity = e * (faded ? 0.45 : 1);
        line.setAttribute(
          "d",
          `M${bx.toFixed(1)} ${by.toFixed(1)}L${bend.toFixed(1)} ${y}L${tx.toFixed(1)} ${y}`,
        );
      });
    }
  }

  function placeBeside(w, quiet) {
    const big = W > 500;
    const tall = big ? 38 : 28;
    const taken = [];
    // The picked and the pointed-at light get their place first.
    const rank = (n) => (n.t.id === hovered?.id ? 0 : n === here.light ? 1 : 2);
    for (const n of [...w.lights].sort((a, b) => rank(a) - rank(b))) {
      const entry = all[n.t.id].entry;
      const { tag, line } = entry;
      entry.width ||= tag.firstElementChild.offsetWidth;
      v3.copy(n.m.position).project(cam);
      const x = ((v3.x + 1) / 2) * W;
      const y = ((1 - v3.y) / 2) * H;
      const tx = x + n.k * (big ? 20 : 13);
      const left = n.k < 0 ? tx - entry.width : tx;
      const right = left + entry.width;
      // Whole names only, and none under the buttons in the corners
      const covered = right > W - (big ? 215 : 205) && y < 100;
      const inCorner = right > W - 76 && y > H - (big ? 175 : 85);
      const seen = v3.z < 1 && left > 4 && right < W - 4 && y > 16 && y < H - 16 && !covered && !inCorner;
      const free = !taken.some(
        (o) => left < o.left + o.width + 6 && o.left < left + entry.width + 6 && Math.abs(y - o.y) < tall,
      );
      const e = seen && free ? clamp(n.e, 0, 1) * quiet : 0;
      if (seen && free) taken.push({ left, width: entry.width, y });
      show(tag, e > 0.05);
      tag.style.opacity = e;
      tag.style.transform = `translate(${Math.round(tx)}px,${Math.round(y)}px)`;
      line.style.opacity = 0;
    }
  }

  function draw(dt = 0) {
    world.size(W, H, Math.min(devicePixelRatio || 1, scale));
    pose(dt);
    aim(view, W / H);
    world.paint();
    const inside = here && view.d < edge() ? here.place : null;
    for (const { t, tag, line } of tags) {
      if (t.light) {
        if (inside === t.place) continue;
        show(tag, false);
        line.style.opacity = 0;
        continue;
      }
      v3.set(t.at[0], towers[t.id].top + 1, t.at[1]).project(cam);
      const x = ((v3.x + 1) / 2) * W;
      const y = ((1 - v3.y) / 2) * H;
      // Below the edge of the map, and clear of the buttons in the corner
      const top = x > W - 290 ? (W > 500 ? 146 : 126) : 72;
      show(tag, !inside && v3.z < 1 && x > -60 && x < W + 60 && y > top && y < H + 50);
      tag.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
    }
    if (inside) placeNames(inside);
  }

  /* ---------- the loop ---------- */

  let last = 0;
  let slow = 0;
  let scale = lite ? 1 : 1.5;
  let request = requestAnimationFrame(frame);
  function frame(now) {
    request = requestAnimationFrame(frame);
    if (!started || reading || document.hidden) {
      last = now;
      return;
    }
    if (flight) {
      const { a, b, t0, ms, lift } = flight;
      const t = clamp((now - t0) / ms, 0, 1);
      const e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      for (const k of ["x", "z", "yaw", "y"]) view[k] = a[k] + (b[k] - a[k]) * e;
      view.d = a.d + (b.d - a.d) * e + Math.sin(Math.PI * e) * lift;
      dirty = true;
      if (t === 1) flight = null;
    } else if (glide) {
      move(...glide);
      glide = glide.map((n) => n * 0.88);
      if (Math.hypot(...glide) < 0.3) glide = null;
    }
    // The pieces always breathe a little. With reduced motion, only a change draws a new picture.
    if (!dirty && (calm || now - last < 14)) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    dirty = false;
    draw(dt);
    // A slow device gets fewer pixels instead of a slow map.
    slow = slow * 0.95 + (dt > 0.045 ? 0.05 : 0);
    if (slow > 0.7 && scale > 0.8) {
      scale *= 0.8;
      slow = 0;
    }
  }

  function fly(to) {
    glide = null;
    const a = { ...view };
    const b = { y: 5, yaw: 0, ...to };
    dirty = true;
    if (calm || !started) {
      Object.assign(view, b);
      flight = null;
      return;
    }
    const far = Math.hypot(a.x - b.x, a.z - b.z);
    flight = {
      a,
      b,
      t0: performance.now(),
      ms: far < 2 ? 850 : Math.min(1900, 850 + far * 16),
      lift: far < 2 ? 0 : Math.min(22, far * 0.35),
    };
  }

  /** Where the camera stands for a landmark, a light on it, or the whole city. */
  function viewOf(t) {
    if (!t) return wide();
    const tower = towers[t.place.id];
    const big = W > 500;
    const [x, z] = t.at;
    const across = t.place.spots.length > 2 ? (big ? 30 : 29.5) : 24;
    const d = Math.max(34, (tower.h1 + (big ? 6.5 : 7)) / (2 * HALF * 0.95), across / (2 * HALF * (W / H)));
    const n = t.light;
    if (n)
      return {
        x: x + (n.rest.x - x) * 0.2,
        z,
        y: tower.h1 * 0.42 + n.rest.y * 0.12 + 0.7,
        d: d * 0.9,
        yaw: n.k * 0.09,
      };
    return { x, z, y: tower.h1 * 0.5 + 0.9, d, yaw: places.indexOf(t.place) % 2 ? -0.06 : 0.06 };
  }

  /** How far out the visitor counts as back on the whole map: most of the way, not all of it. */
  const edge = () => Math.max(0.8 * wide().d, here ? viewOf(all[here.place.id]).d * 1.3 : 0);
  function leaveIfOut(d) {
    if (!here || d < edge()) return;
    here = null;
    events.leave();
  }

  function keepInside() {
    view.x = clamp(view.x, -76, 82);
    view.z = clamp(view.z, -92, 56);
    view.d = clamp(view.d, 14, 165 * reach());
    dirty = true;
  }
  function move(dx, dy) {
    const k = (2 * view.d * HALF) / H;
    const x = -dx * k;
    const z = (-dy * k) / Math.max(0.5, Math.sin(lean(view.d)));
    const c = Math.cos(view.yaw);
    const s = Math.sin(view.yaw);
    view.x += x * c + z * s;
    view.z += z * c - x * s;
    keepInside();
  }
  function zoom(factor) {
    flight = null;
    view.d *= factor;
    keepInside();
    leaveIfOut(view.d);
  }
  function zoomTo(factor) {
    const d = clamp((flight ? flight.b.d : view.d) * factor, 14, 165 * reach());
    flight = null;
    fly({ ...view, d });
    leaveIfOut(d);
  }

  /* ---------- drag, pinch, wheel, keys ---------- */

  const fingers = new Map();
  let went = 0;
  let lastMove = [0, 0];
  on(host, "pointerdown", (e) => {
    if (e.button) return;
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    went = 0;
    lastMove = [0, 0];
    glide = flight = null;
  });
  on(window, "pointermove", (e) => {
    const from = fingers.get(e.pointerId);
    if (!from) return;
    const dx = e.clientX - from[0];
    const dy = e.clientY - from[1];
    if (fingers.size === 2) {
      const other = [...fingers].find(([id]) => id !== e.pointerId)[1];
      const before = Math.hypot(from[0] - other[0], from[1] - other[1]);
      const after = Math.hypot(e.clientX - other[0], e.clientY - other[1]);
      if (after > 10) zoom(before / after);
      went = 99;
    } else {
      went += Math.hypot(dx, dy);
      if (went > 5) {
        host.toggleAttribute("data-drag", true);
        move(dx, dy);
        lastMove = [dx, dy];
      }
    }
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
  });
  const release = (e) => {
    if (!fingers.delete(e.pointerId)) return;
    host.toggleAttribute("data-drag", false);
    if (went > 5 && !fingers.size && !calm && e.type === "pointerup")
      glide = lastMove.map((n) => clamp(n * 0.6, -22, 22));
    setTimeout(() => (went = 0), 60);
  };
  on(window, "pointerup", release);
  on(window, "pointercancel", release);
  on(host, "dragstart", (e) => e.preventDefault());
  // The end of a drag is not a click on whatever is under the pointer.
  on(
    host,
    "click",
    (e) => {
      if (went <= 5) return;
      e.preventDefault();
      e.stopPropagation();
    },
    { capture: true },
  );
  on(
    host,
    "wheel",
    (e) => {
      e.preventDefault();
      zoom(Math.exp(clamp(e.deltaY, -60, 60) * 0.0022));
    },
    { passive: false },
  );
  const ARROWS = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] };
  on(host, "keydown", (e) => {
    if (ARROWS[e.key]) {
      e.preventDefault();
      flight = null;
      move(...ARROWS[e.key]);
    } else if (e.key === "+" || e.key === "=") zoomTo(0.75);
    else if (e.key === "-") zoomTo(1.33);
  });

  /** What is under the pointer: a light, a landmark, or the ground around one. */
  function pick(e) {
    const box = host.getBoundingClientRect();
    aim(view, W / H);
    world.ray.setFromCamera(
      { x: ((e.clientX - box.left) / W) * 2 - 1, y: 1 - ((e.clientY - box.top) / H) * 2 },
      cam,
    );
    // The lights are small, so anywhere near one counts.
    let nearest = 18;
    let light = null;
    for (const n of here ? towers[here.place.id].lights : []) {
      if (!n.m.visible) continue;
      v3.copy(n.m.position).project(cam);
      const away = Math.hypot(
        ((v3.x + 1) / 2) * W - (e.clientX - box.left),
        ((1 - v3.y) / 2) * H - (e.clientY - box.top),
      );
      if (v3.z < 1 && away < nearest) [nearest, light] = [away, n];
    }
    if (light) return all[light.t.id];
    const hit = world.ray.intersectObjects(world.meshes)[0];
    if (hit) return all[hit.object.userData.p.id];
    // Between the floating pieces of a landmark there is only air, but it still belongs to the landmark.
    const px = e.clientX - box.left;
    const py = e.clientY - box.top;
    const around = [...places]
      .sort((a, b) => b.at[1] - a.at[1])
      .find((p) => {
        v3.set(p.at[0], 0, p.at[1]).project(cam);
        const x = ((v3.x + 1) / 2) * W;
        const foot = ((1 - v3.y) / 2) * H;
        if (v3.z >= 1) return false;
        v3.set(p.at[0], towers[p.id].top, p.at[1]).project(cam);
        const head = ((1 - v3.y) / 2) * H;
        return py > head && py < foot && Math.abs(px - x) < (foot - head) * 0.3;
      });
    if (around && around !== here?.place) return all[around.id];
    const { origin, direction } = world.ray.ray;
    if (direction.y >= 0) return null;
    const k = -origin.y / direction.y;
    const x = origin.x + direction.x * k;
    const z = origin.z + direction.z * k;
    const near = places.map((p) => [Math.hypot(x - p.at[0], z - p.at[1]), p]).sort((a, b) => a[0] - b[0])[0];
    return near[0] < 11 && near[1] !== here?.place ? all[near[1].id] : null;
  }
  let lastPick = 0;
  on(host, "pointermove", (e) => {
    if (e.pointerType !== "mouse" || fingers.size || e.target !== canvas) return;
    if (performance.now() - lastPick < 50) return;
    lastPick = performance.now();
    const t = pick(e);
    host.toggleAttribute("data-pick", !!t);
    hover(t);
  });
  on(host, "pointerleave", () => hover(null));
  on(host, "click", (e) => {
    if (e.target !== canvas || went > 5) return;
    const t = pick(e);
    hover(null);
    if (t && t === here) fly(viewOf(here));
    else if (t) events.pick(t.id);
  });
  for (const { t, tag } of tags) {
    if (!tag) continue;
    on(tag, "pointerenter", (e) => e.pointerType === "mouse" && hover(t));
    on(tag, "pointerleave", () => hover(null));
    on(tag, "focus", () => tag.matches(":focus-visible") && hover(t));
    on(tag, "blur", () => hover(null));
  }

  function measure() {
    W = host.clientWidth || 1;
    H = host.clientHeight || 1;
    for (const entry of tags) entry.width = 0;
    dirty = true;
  }
  const resize = new ResizeObserver(() => {
    measure();
    // Keep the same place in view when the window changes shape.
    if (started && !flight) Object.assign(view, { yaw: 0, y: 5 }, viewOf(here));
  });
  resize.observe(host);
  // Name tags are measured, so measure them again once their font is there.
  document.fonts?.ready.then(measure);
  on(canvas, "webglcontextlost", (e) => {
    e.preventDefault();
    if (!ends.signal.aborted) events.lost();
  });
  measure();

  return {
    shot,
    hover: (id) => hover(id ? all[id] : null),
    zoom: zoomTo,
    /** Move to a landmark or light, or show the whole city for null. */
    show(id) {
      const next = id ? all[id] : null;
      if (started && next === here) return;
      here = next;
      hover(null);
      fly(viewOf(here));
      if (!started) {
        started = true;
        // Opened on a link straight to a place: start with the landmark already open.
        if (here) for (const o of [...towers[here.place.id].list, ...towers[here.place.id].lights]) o.e = 1;
        draw();
      }
      dirty = true;
    },
    recentre: () => fly(viewOf(here)),
    setReading(value) {
      reading = value;
      dirty = true;
    },
    /** For automated checks in development. */
    view,
    dispose() {
      cancelAnimationFrame(request);
      clearTimeout(leaving);
      ends.abort();
      resize.disconnect();
      world.dispose();
      canvas.remove();
    },
  };
}
