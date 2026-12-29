// One particle system for the whole page. Elements marked data-shape are its stops:
// the swarm sits inside whichever stop is nearest the middle of the screen, and flies to the next as you scroll.
import {
  BufferAttribute, BufferGeometry, Color, CustomBlending, Euler, Matrix3, Matrix4, OneFactor, OneMinusSrcAlphaFactor,
  PerspectiveCamera, Points, Scene, ShaderMaterial, Vector2, Vector3, Vector4, WebGLRenderer,
} from "three";
import { palettes, type PaletteName } from "../config";
import { buildShape, type ShapeName } from "./shapes";
import { dustFragment, dustVertex, fragment, vertex } from "./shaders";

const UNIT = 100; // screen pixels per world unit, at the depth of the page
const FLIGHT = 1.35; // seconds
const RINGED = new Set<ShapeName>(["gyroscope"]);

/** How each shape rests and moves: a base pose, a gentle sway, and a steady turn. */
const POSE: Record<ShapeName, { x: number; y: number; sway: number; turnY?: number; turnZ?: number }> = {
  gyroscope: { x: 0.28, y: -0.3, sway: 0.12 },
  document: { x: 0.06, y: -0.42, sway: 0.24 },
  shield: { x: 0.04, y: 0.34, sway: 0.28 },
  calendar: { x: -0.1, y: -0.38, sway: 0.22 },
  bell: { x: 0.42, y: 0.4, sway: 0.4 },
  scale: { x: 0.16, y: 0.3, sway: 0.3 },
  helm: { x: 0.1, y: -0.42, sway: 0.18, turnZ: 0.16 },
  globe: { x: 0.32, y: 0, sway: 0, turnY: 0.2 },
  plane: { x: 0, y: -0.16, sway: 0.2 },
};

interface Stop { el: HTMLElement; shape: ShapeName; x: number; y: number; size: number }

export function startStage(canvas: HTMLCanvasElement, firstPalette: PaletteName) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
  const small = Math.min(innerWidth, innerHeight) < 560;
  const count = small ? 14000 : 38000;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 200);
  const geometry = new BufferGeometry();
  const shapes = new Map<ShapeName, BufferAttribute>();
  const shapeOf = (name: ShapeName) => {
    let a = shapes.get(name);
    if (!a) shapes.set(name, (a = new BufferAttribute(buildShape(name, count).points, 4)));
    return a;
  };

  const rand = new Float32Array(count * 4), rings = buildShape("gyroscope", count).part;
  for (let i = 0; i < count; i++) rand.set([Math.random(), Math.random() ** 2, Math.random(), rings[i] < 3 ? rings[i] + 1 : 0], i * 4);
  geometry.setAttribute("aRand", new BufferAttribute(rand, 4));
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));

  const uniforms = {
    uT: { value: 1 }, uTime: { value: 0 }, uPixel: { value: 2 }, uDist: { value: 10 }, uReverse: { value: 0 }, uAlpha: { value: 1 }, uCap: { value: 9 }, uShine: { value: new Color(1, 1, 1) },
    uRotFrom: { value: new Matrix3() }, uRotTo: { value: new Matrix3() },
    uSlotFrom: { value: new Vector4() }, uSlotTo: { value: new Vector4() },
    uPointer: { value: new Vector3() }, uStops: { value: [] as Color[] },
  };
  const glow = {
    transparent: true, depthTest: false, depthWrite: false,
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, premultipliedAlpha: true,
  } as const;
  const material = new ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, ...glow });
  const points = new Points(geometry, material);
  points.frustumCulled = false;

  const motes = small ? 260 : 700, dustGeometry = new BufferGeometry();
  dustGeometry.setAttribute("aRand", new BufferAttribute(Float32Array.from({ length: motes * 4 }, Math.random), 4));
  dustGeometry.setAttribute("position", new BufferAttribute(new Float32Array(motes * 3), 3));
  const dustUniforms = { uTime: uniforms.uTime, uPixel: uniforms.uPixel, uStops: uniforms.uStops, uScroll: { value: 0 }, uView: { value: new Vector2(1, 1) } };
  const dustMaterial = new ShaderMaterial({ vertexShader: dustVertex, fragmentShader: dustFragment, uniforms: dustUniforms, ...glow });
  const dust = new Points(dustGeometry, dustMaterial);
  dust.frustumCulled = false;
  scene.add(dust, points);

  const setPalette = (name: PaletteName) => {
    // The shader works in display colours, so the stops are used as written.
    uniforms.uStops.value = palettes[name].stops.map((s) => new Color().setStyle(s, "srgb-linear"));
    uniforms.uShine.value.setStyle(palettes[name].accent, "srgb-linear");
    uniforms.uAlpha.value = palettes[name].light ? 1.35 : 1;
    uniforms.uCap.value = palettes[name].light ? 1 : 9;
    if (calm.matches) draw(0);
  };

  let stops: Stop[] = [], from = 0, to = 0, t = 1, time = 0, last = 0, raf = 0, W = 1, H = 1, sharp = small ? 2 : 1.75;

  const measure = () => {
    const dpr = Math.min(devicePixelRatio, sharp);
    if (W !== innerWidth || H !== innerHeight || renderer.getPixelRatio() !== dpr) { // resizing clears the canvas
      W = innerWidth; H = innerHeight;
      renderer.setPixelRatio(dpr);
      renderer.setSize(W, H, false);
    }
    camera.aspect = W / H;
    const dist = H / UNIT / 2 / Math.tan((camera.fov * Math.PI) / 360);
    camera.position.z = dist;
    camera.updateProjectionMatrix();
    uniforms.uDist.value = dist;
    dustUniforms.uView.value.set(W / UNIT, H / UNIT);
    uniforms.uPixel.value = dpr * (small ? 1.5 : 1.75);
    stops = [...document.querySelectorAll<HTMLElement>("[data-shape]")].map((el) => {
      const r = el.getBoundingClientRect();
      return { el, shape: el.dataset.shape as ShapeName, x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2, size: Math.min(r.width, r.height) };
    });
    from = Math.min(from, stops.length - 1); to = Math.min(to, stops.length - 1);
  };

  const nearest = () => {
    const mid = scrollY + H * 0.48;
    let best = to, d = Math.abs(stops[to].y - mid) - H * 0.08; // the current stop gets a small head start
    stops.forEach((s, i) => { const e = Math.abs(s.y - mid); if (e < d) { best = i; d = e; } });
    return best;
  };
  const bind = () => { geometry.setAttribute("aFrom", shapeOf(stops[from].shape)); geometry.setAttribute("aTo", shapeOf(stops[to].shape)); };

  const matrix = new Matrix4(), euler = new Euler(), look = { x: 0, y: 0 };
  const place = (s: Stop, slot: Vector4, rot: Matrix3) => {
    const fit = RINGED.has(s.shape) ? 0.8 : 0.88; // the gyroscope's frame reaches past 1
    slot.set((s.x - W / 2) / UNIT, (H / 2 - (s.y - scrollY)) / UNIT, (s.size / 2 / UNIT) * fit, RINGED.has(s.shape) ? 1 : 0);
    const p = POSE[s.shape];
    euler.set(p.x + look.y * 0.18, p.y + Math.sin(time * 0.55) * p.sway + time * (p.turnY ?? 0) + look.x * 0.26, time * (p.turnZ ?? 0));
    rot.setFromMatrix4(matrix.makeRotationFromEuler(euler));
  };

  const pointer = { x: 0, y: 0, on: 0, seen: false };
  const draw = (dt: number) => {
    if (!stops.length) return;
    const want = nearest();
    if (want !== to) {
      if (t >= 1 || calm.matches) { from = to; to = want; t = 0; uniforms.uReverse.value = 0; bind(); }
      else if (want === from) { [from, to] = [to, from]; t = 1 - t; uniforms.uReverse.value = 1 - uniforms.uReverse.value; bind(); }
    }
    t = calm.matches ? 1 : Math.min(1, t + (dt / FLIGHT) * (want !== to ? 2.2 : 1));
    time += dt;
    const ease = 1 - Math.exp(-dt * 5);
    look.x += (((pointer.seen ? pointer.x : W / 2) / W - 0.5) * 2 - look.x) * ease;
    look.y += (((pointer.seen ? pointer.y : H / 2) / H - 0.5) * 2 - look.y) * ease;
    const u = uniforms;
    u.uTime.value = time; u.uT.value = t;
    dustUniforms.uScroll.value = scrollY / H;
    u.uPointer.value.x = (pointer.x - W / 2) / UNIT; u.uPointer.value.y = (H / 2 - pointer.y) / UNIT;
    u.uPointer.value.z += (pointer.on - u.uPointer.value.z) * ease;
    place(stops[from], u.uSlotFrom.value, u.uRotFrom.value);
    place(stops[to], u.uSlotTo.value, u.uRotTo.value);
    renderer.render(scene, camera);
  };

  // A slow graphics chip gets fewer particles and fewer pixels rather than a stuttering page.
  let shown = count, frames = 0, spent = 0;
  const pace = (ms: number) => {
    if (ms > 250) return; // the tab was in the background
    frames++; spent += ms;
    if (frames < 50) return;
    if (spent / frames > 30 && shown > 9000) {
      shown = Math.round(shown * 0.6); sharp = Math.max(1, sharp - 0.4);
      geometry.setDrawRange(0, shown);
      measure();
    }
    frames = spent = 0;
  };

  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    pace(now - last);
    draw(Math.min(0.05, (now - last) / 1000));
    last = now;
  };
  const run = () => {
    cancelAnimationFrame(raf);
    if (document.hidden) return;
    if (calm.matches) { draw(0); return; }
    last = performance.now();
    raf = requestAnimationFrame(loop);
  };

  const still = () => { if (calm.matches) draw(0); };
  const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { pointer.x = e.clientX; pointer.y = e.clientY; pointer.on = 1; pointer.seen = true; } };
  const leave = () => { pointer.on = 0; };
  addEventListener("pointermove", move, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  addEventListener("scroll", still, { passive: true });
  document.addEventListener("visibilitychange", run);
  calm.addEventListener("change", run);
  const resized = new ResizeObserver(() => { measure(); still(); });

  setPalette(firstPalette);
  measure();
  if (stops.length) { from = to = nearest(); bind(); }
  resized.observe(document.body);
  addEventListener("resize", measure);
  run();
  // Build the other shapes while the page is idle, so the first flight doesn't stutter.
  const queue = stops.map((s) => s.shape);
  const warm = () => { const s = queue.shift(); if (s) { shapeOf(s); setTimeout(warm, 60); } };
  setTimeout(warm, 400);

  return {
    setPalette,
    stop() {
      cancelAnimationFrame(raf);
      resized.disconnect();
      removeEventListener("pointermove", move);
      removeEventListener("scroll", still);
      removeEventListener("resize", measure);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", run);
      calm.removeEventListener("change", run);
      geometry.dispose(); material.dispose(); dustGeometry.dispose(); dustMaterial.dispose(); renderer.dispose();
    },
  };
}
