"use client";

import { useEffect, useRef } from "react";

type RGB = readonly [number, number, number];

const TAU = Math.PI * 2;
const DPR_CAP = 2;
const PUSH_RADIUS = 160;
const WASH_RADIUS = 220;

const FALLBACK: Record<string, string> = {
  "--ink": "#1A1A1A",
  "--surface": "#FFFFF4",
  "--sage": "#E4E4D0",
  "--lavender": "#F0D7FF",
  "--green": "#034F46",
  "--coral": "#FF6C4C",
  "--orange": "#FFA946",
};

interface BlobSpec {
  token: string;
  fx: number;
  fy: number;
  rf: number;
  alpha: number;
  ax: number;
  ay: number;
  s1: number;
  s2: number;
  ph1: number;
  ph2: number;
  pulse: number;
}

interface Blob extends BlobSpec {
  sprite: HTMLCanvasElement;
}

interface Speck {
  fx: number;
  fy: number;
  vx: number;
  vy: number;
  amp: number;
  freq: number;
  phase: number;
  size: number;
  css: string;
  ox: number;
  oy: number;
  tang: number;
}

/* Large soft washes: positions/drift are viewport fractions so they adapt to any size. */
const BLOBS: BlobSpec[] = [
  { token: "--lavender", fx: 0.14, fy: 0.2, rf: 0.4, alpha: 0.085, ax: 0.06, ay: 0.05, s1: 0.1, s2: 0.08, ph1: 0.3, ph2: 1.2, pulse: 0.07 },
  { token: "--sage", fx: 0.86, fy: 0.16, rf: 0.36, alpha: 0.1, ax: 0.05, ay: 0.06, s1: 0.08, s2: 0.11, ph1: 1.7, ph2: 0.4, pulse: 0.05 },
  { token: "--coral", fx: 0.8, fy: 0.74, rf: 0.34, alpha: 0.055, ax: 0.06, ay: 0.05, s1: 0.09, s2: 0.07, ph1: 2.4, ph2: 1.9, pulse: 0.06 },
  { token: "--green", fx: 0.2, fy: 0.82, rf: 0.36, alpha: 0.04, ax: 0.05, ay: 0.05, s1: 0.07, s2: 0.1, ph1: 0.9, ph2: 2.8, pulse: 0.05 },
  { token: "--lavender", fx: 0.54, fy: 0.46, rf: 0.3, alpha: 0.05, ax: 0.08, ay: 0.06, s1: 0.12, s2: 0.09, ph1: 3.1, ph2: 0.2, pulse: 0.08 },
  { token: "--orange", fx: 0.96, fy: 0.5, rf: 0.3, alpha: 0.04, ax: 0.04, ay: 0.07, s1: 0.08, s2: 0.12, ph1: 1.3, ph2: 2.2, pulse: 0.06 },
  { token: "--green", fx: 0.5, fy: 1.02, rf: 0.26, alpha: 0.035, ax: 0.06, ay: 0.03, s1: 0.09, s2: 0.07, ph1: 2.0, ph2: 0.7, pulse: 0.04 },
];

function parseColor(raw: string, fallback: string): RGB {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(raw.trim()) ? raw.trim() : fallback;
  let h = hex.slice(1);
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function mix(a: RGB, b: RGB, t: number): RGB {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function makeWashSprite([r, g, b]: RGB): HTMLCanvasElement {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g2 = c.getContext("2d");
  if (!g2) return c;
  const grad = g2.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, `rgba(${r},${g},${b},1)`);
  grad.addColorStop(0.3, `rgba(${r},${g},${b},0.62)`);
  grad.addColorStop(0.62, `rgba(${r},${g},${b},0.2)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  g2.fillStyle = grad;
  g2.fillRect(0, 0, size, size);
  return c;
}

// Wrap fractional speck positions with a small off-screen margin so entry/exit is seamless.
function wrap(v: number): number {
  if (v < -0.03) return v + 1.06;
  if (v > 1.03) return v - 1.06;
  return v;
}

function speckCount(width: number): number {
  if (width < 640) return 40;
  if (width < 1024) return 64;
  return 90;
}

export default function AmbientBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const tokenRgb = (name: string): RGB => parseColor(styles.getPropertyValue(name), FALLBACK[name]);
    const ink = tokenRgb("--ink");
    const lavender = tokenRgb("--lavender");
    const green = tokenRgb("--green");
    const coral = tokenRgb("--coral");

    const blobs: Blob[] = BLOBS.map((b) => ({ ...b, sprite: makeWashSprite(tokenRgb(b.token)) }));
    const washSprite = makeWashSprite(lavender);
    // Straight token lavender is lighter than cream; blend toward ink so specks stay legible.
    const lilacRgb = mix(lavender, ink, 0.32);
    const speckRgb: RGB[] = [ink, lilacRgb, green, coral];

    let W = window.innerWidth;
    let H = window.innerHeight;
    let specks: Speck[] = [];

    const buildSpeck = (): Speck => {
      const r = Math.random();
      const ci = r < 0.56 ? 0 : r < 0.72 ? 1 : r < 0.86 ? 2 : 3;
      const alpha = ci === 0 ? 0.1 + Math.random() * 0.12 : 0.14 + Math.random() * 0.12;
      const [cr, cg, cb] = speckRgb[ci];
      const dir = Math.random() * TAU;
      const speed = 0.0015 + Math.random() * 0.004;
      return {
        fx: Math.random(),
        fy: Math.random(),
        vx: Math.cos(dir) * speed,
        vy: Math.sin(dir) * speed,
        amp: 0.003 + Math.random() * 0.006,
        freq: 0.12 + Math.random() * 0.22,
        phase: Math.random() * TAU,
        size: 1 + Math.random() * 1.5,
        css: `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`,
        ox: 0,
        oy: 0,
        tang: Math.random() < 0.5 ? 1 : -1,
      };
    };

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Keep existing specks (fractional positions survive resizes); only grow/shrink the pool.
      const n = speckCount(W);
      if (specks.length > n) specks.length = n;
      while (specks.length < n) specks.push(buildSpeck());
    };

    /* ── pointer state ── */
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    let targetX = 0;
    let targetY = 0;
    let px = 0;
    let py = 0;
    let hasPointer = false;
    let pointerActive = false;
    let wash = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      targetX = e.clientX;
      targetY = e.clientY;
      // Snap on first entry / re-entry so the wash never swoops across the screen.
      if (!hasPointer || !pointerActive) {
        px = targetX;
        py = targetY;
        hasPointer = true;
        wash = Math.max(wash, 0.35);
      }
      pointerActive = true;
    };
    const onPointerGone = () => {
      pointerActive = false;
    };
    let pointerAttached = false;
    const attachPointer = () => {
      if (pointerAttached || !finePointer) return;
      pointerAttached = true;
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("blur", onPointerGone);
      document.documentElement.addEventListener("mouseleave", onPointerGone);
    };
    const detachPointer = () => {
      if (!pointerAttached) return;
      pointerAttached = false;
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("blur", onPointerGone);
      document.documentElement.removeEventListener("mouseleave", onPointerGone);
    };

    const diag = () => Math.hypot(W, H);

    /* ── drawing ── */
    const drawScene = (t: number, interactive: boolean) => {
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      const d = diag();

      for (let i = 0; i < blobs.length; i++) {
        const b = blobs[i];
        const x = (b.fx + Math.sin(t * b.s1 + b.ph1) * b.ax) * W;
        const y = (b.fy + Math.cos(t * b.s2 + b.ph2) * b.ay) * H;
        const r = b.rf * d * (1 + Math.sin(t * b.pulse + b.ph1) * 0.05);
        ctx.globalAlpha = b.alpha;
        ctx.drawImage(b.sprite, x - r, y - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;

      if (interactive && wash > 0.01) {
        ctx.globalAlpha = wash * 0.07;
        ctx.drawImage(washSprite, px - WASH_RADIUS, py - WASH_RADIUS, WASH_RADIUS * 2, WASH_RADIUS * 2);
        ctx.globalAlpha = 1;
      }

      const pushR2 = PUSH_RADIUS * PUSH_RADIUS;
      const active = interactive && pointerActive && wash > 0.02;
      for (let i = 0; i < specks.length; i++) {
        const s = specks[i];
        const x = s.fx * W + Math.sin(t * s.freq + s.phase) * s.amp * W * 1.6 + s.ox;
        const y = s.fy * H + Math.cos(t * s.freq * 0.83 + s.phase * 1.7) * s.amp * H * 1.6 + s.oy;

        if (active) {
          const dx = x - px;
          const dy = y - py;
          const d2 = dx * dx + dy * dy;
          if (d2 < pushR2 && d2 > 0.0001) {
            const dist = Math.sqrt(d2);
            const f = 1 - dist / PUSH_RADIUS;
            const push = f * f * 44 * wash;
            const nx = dx / dist;
            const ny = dy / dist;
            s.ox += (nx * push * 0.82 - ny * push * 0.5 * s.tang - s.ox) * 0.07;
            s.oy += (ny * push * 0.82 + nx * push * 0.5 * s.tang - s.oy) * 0.07;
          } else {
            s.ox += (0 - s.ox) * 0.05;
            s.oy += (0 - s.oy) * 0.05;
          }
        } else if (s.ox !== 0 || s.oy !== 0) {
          s.ox += (0 - s.ox) * 0.06;
          s.oy += (0 - s.oy) * 0.06;
          if (Math.abs(s.ox) < 0.01) s.ox = 0;
          if (Math.abs(s.oy) < 0.01) s.oy = 0;
        }

        ctx.fillStyle = s.css;
        ctx.beginPath();
        ctx.arc(x, y, s.size, 0, TAU);
        ctx.fill();
      }
    };

    /* ── loop control ── */
    let raf = 0;
    let running = false;
    let last = 0;
    let t = 0;

    const tick = (dt: number) => {
      if (finePointer) {
        if (hasPointer) {
          const k = 1 - Math.pow(1 - 0.07, dt * 60);
          px += (targetX - px) * k;
          py += (targetY - py) * k;
        }
        const kw = 1 - Math.pow(1 - 0.045, dt * 60);
        wash += ((pointerActive ? 1 : 0) - wash) * kw;
        if (!pointerActive && wash < 0.005) wash = 0;
      }
      for (let i = 0; i < specks.length; i++) {
        const s = specks[i];
        s.fx = wrap(s.fx + s.vx * dt);
        s.fy = wrap(s.fy + s.vy * dt);
      }
    };

    const frame = (now: number) => {
      if (!running) return;
      const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
      last = now;
      t += dt;
      tick(dt);
      drawScene(t, true);
      raf = requestAnimationFrame(frame);
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const drawStatic = () => {
      for (let i = 0; i < specks.length; i++) {
        specks[i].ox = 0;
        specks[i].oy = 0;
      }
      wash = 0;
      drawScene(0, false);
    };

    const start = () => {
      if (running || reduced.matches || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (reduced.matches) drawStatic();
      else start();
    };

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        if (reduced.matches) drawStatic();
        else if (!running) start();
      }, 100);
    };

    const onReducedChange = () => {
      if (reduced.matches) {
        stop();
        detachPointer();
        pointerActive = false;
        drawStatic();
      } else {
        attachPointer();
        start();
      }
    };

    resize();
    if (reduced.matches) {
      drawStatic();
    } else {
      attachPointer();
      start();
    }

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    if (typeof reduced.addEventListener === "function") reduced.addEventListener("change", onReducedChange);

    return () => {
      stop();
      detachPointer();
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      if (typeof reduced.removeEventListener === "function") reduced.removeEventListener("change", onReducedChange);
    };
  }, []);

  return <canvas ref={ref} className="ambient-bg" aria-hidden="true" />;
}
