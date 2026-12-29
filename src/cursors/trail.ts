// The light that follows the metal cursor: a short ribbon, a few glints, and a spark on every click.
// It only draws while something is moving, and only for a mouse.
import { palettes, type PaletteName } from "../config";

interface Glint { x: number; y: number; vx: number; vy: number; born: number; life: number; size: number; color: string }
const RIBBON = 420; // milliseconds a point of the ribbon lasts
const OFF = 9; // from the arrow's tip to its middle, so the light comes from behind it

export function startTrail(canvas: HTMLCanvasElement, first: PaletteName) {
  const g = canvas.getContext("2d")!;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let colors: string[] = [], light = false, raf = 0, scale = 1;
  let ribbon: { x: number; y: number; t: number }[] = [], glints: Glint[] = [], rings: { x: number; y: number; t: number }[] = [];

  const setPalette = (name: PaletteName) => { colors = palettes[name].stops.slice(1); light = !!palettes[name].light; };
  const fit = () => {
    scale = Math.min(devicePixelRatio, 2);
    canvas.width = innerWidth * scale; canvas.height = innerHeight * scale;
  };
  const pick = () => colors[Math.floor(Math.random() * colors.length)];
  const glint = (x: number, y: number, angle: number, speed: number, life: number) =>
    glints.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, born: performance.now(), life, size: 1 + Math.random() * 1.5, color: pick() });

  const draw = () => {
    const now = performance.now(); // the frame's own timestamp can be older than a click that just happened
    ribbon = ribbon.filter((p) => now - p.t < RIBBON);
    glints = glints.filter((p) => now - p.born < p.life);
    rings = rings.filter((p) => now - p.t < 480);
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.clearRect(0, 0, innerWidth, innerHeight);
    g.globalCompositeOperation = light ? "source-over" : "lighter";

    // Wide and faint to thin and bright, so the glow has a soft edge.
    for (const [width, strength] of light ? [[17, 0.06], [12, 0.08], [7.5, 0.14], [3.2, 0.6]] : [[20, 0.05], [14, 0.07], [8.5, 0.13], [3.4, 0.75]]) {
      for (let i = 1; i < ribbon.length - 1; i++) {
        const a = ribbon[i - 1], b = ribbon[i], c = ribbon[i + 1], k = 1 - (now - b.t) / RIBBON;
        g.beginPath();
        g.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2);
        g.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2);
        g.strokeStyle = colors[Math.min(colors.length - 1, Math.floor((1 - k) * colors.length))];
        g.globalAlpha = k ** 1.5 * strength;
        g.lineWidth = width * k + 0.4;
        g.stroke();
      }
    }
    for (const p of glints) {
      const s = (now - p.born) / 1000, k = 1 - (now - p.born) / p.life, slow = (1 - Math.exp(-4 * s)) / 4;
      const x = p.x + p.vx * slow, y = p.y + p.vy * slow, r = p.size * (0.5 + k * 1.6);
      g.globalAlpha = k * 0.9;
      g.fillStyle = p.color;
      g.beginPath(); // a four-pointed glint, like light on a polished edge
      g.moveTo(x, y - r * 2); g.quadraticCurveTo(x, y, x + r * 2, y); g.quadraticCurveTo(x, y, x, y + r * 2);
      g.quadraticCurveTo(x, y, x - r * 2, y); g.quadraticCurveTo(x, y, x, y - r * 2);
      g.fill();
    }
    for (const p of rings) {
      const k = (now - p.t) / 480;
      g.globalAlpha = (1 - k) * 0.8;
      g.strokeStyle = colors[0];
      g.lineWidth = 2 * (1 - k) + 0.3;
      g.beginPath(); g.arc(p.x, p.y, 5 + 27 * (1 - (1 - k) ** 3), 0, Math.PI * 2); g.stroke();
    }
    g.globalAlpha = 1;
    raf = ribbon.length || glints.length || rings.length ? requestAnimationFrame(draw) : 0;
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(draw); };

  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || calm.matches) return;
    const x = e.clientX + OFF, y = e.clientY + OFF, last = ribbon.at(-1), now = performance.now();
    const far = last ? Math.hypot(x - last.x, y - last.y) : 0;
    ribbon.push({ x, y, t: now });
    if (far > 9 && Math.random() < 0.38 && glints.length < 50) glint(x, y, Math.random() * Math.PI * 2, 30 + Math.random() * 50, 350 + Math.random() * 350);
    wake();
  };
  const down = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || calm.matches) return;
    rings.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    for (let i = 0; i < 12; i++) glint(e.clientX, e.clientY, (i / 12) * Math.PI * 2 + Math.random() * 0.3, 150 + Math.random() * 110, 380 + Math.random() * 220);
    wake();
  };

  setPalette(first);
  fit();
  addEventListener("resize", fit);
  addEventListener("pointermove", move, { passive: true });
  addEventListener("pointerdown", down, { passive: true });
  return {
    setPalette,
    stop() {
      cancelAnimationFrame(raf);
      removeEventListener("resize", fit);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down);
    },
  };
}
