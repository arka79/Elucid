"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

/* Keep these in step with the animation durations in app/loading.css. */
const COUNT_MS = 1700;
const PAUSE_MS = 150;
const BREAK_MS = 950;
const REDUCED_HOLD_MS = 500;
const MAX_SHARD_TOTAL_MS = 950;

type Pt = [number, number];

/* One seed per glass shard, in % of the viewport. */
const SHARD_SEEDS: readonly Pt[] = [
  [8, 12], [34, 7], [63, 11], [87, 9],
  [16, 36], [43, 27], [72, 34], [94, 40],
  [7, 63], [31, 58], [57, 66], [83, 61],
  [19, 88], [48, 91], [79, 87],
];

/* Where the break starts, in % of the viewport. */
const IMPACT: Pt = [52, 46];

type Shard = {
  clip: string;
  dx: string;
  dy: string;
  rot: string;
  delay: string;
  dur: string;
  left: string;
  top: string;
  width: string;
  height: string;
  offX: string;
  offY: string;
};

/* Seeded PRNG (mulberry32) so the break is identical every time. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Sutherland–Hodgman: keep the part of `poly` at least as close to p as to q. */
function clipBisector(poly: Pt[], p: Pt, q: Pt): Pt[] {
  const a = q[0] - p[0];
  const b = q[1] - p[1];
  const c = (q[0] * q[0] + q[1] * q[1] - p[0] * p[0] - p[1] * p[1]) / 2;
  const side = ([x, y]: Pt) => a * x + b * y - c;
  const eps = 1e-9;
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const cur = poly[i];
    const prev = poly[(i + poly.length - 1) % poly.length];
    const fc = side(cur);
    const fp = side(prev);
    if (fc <= eps) {
      if (fp > eps) {
        const t = fp / (fp - fc);
        out.push([prev[0] + t * (cur[0] - prev[0]), prev[1] + t * (cur[1] - prev[1])]);
      }
      out.push(cur);
    } else if (fp <= eps) {
      const t = fp / (fp - fc);
      out.push([prev[0] + t * (cur[0] - prev[0]), prev[1] + t * (cur[1] - prev[1])]);
    }
  }
  return out;
}

const fmt = (n: number) => n.toFixed(2);

/* Voronoi cells of SHARD_SEEDS clipped to the 100×100% screen, with burst vectors. */
function buildShards(): Shard[] {
  const rand = mulberry32(0x61c1d);
  const cells = SHARD_SEEDS.map((p, i) => {
    let poly: Pt[] = [[0, 0], [100, 0], [100, 100], [0, 100]];
    for (let j = 0; j < SHARD_SEEDS.length && poly.length; j++) {
      if (j !== i) poly = clipBisector(poly, p, SHARD_SEEDS[j]);
    }
    return poly;
  });

  const centers = cells.map((poly): Pt => {
    let x = 0;
    let y = 0;
    for (const [px, py] of poly) {
      x += px / poly.length;
      y += py / poly.length;
    }
    return [x, y];
  });
  const maxDist = Math.max(...centers.map(([x, y]) => Math.hypot(x - IMPACT[0], y - IMPACT[1])));

  return cells.map((poly, i) => {
    const [cx, cy] = centers[i];
    const vx = cx - IMPACT[0];
    const vy = cy - IMPACT[1];
    const dist = Math.hypot(vx, vy) || 1;
    const dirX = vx / dist;
    const dirY = vy / dist;

    const spread = 18 + 26 * rand();
    const jitter = (rand() * 2 - 1) * 5;
    const dx = dirX * spread + jitter;
    const dy = dirY * spread + 12 + 20 * rand();
    const rot = (rand() * 2 - 1) * (22 + 38 * rand());
    const delay = (dist / maxDist) * 60 + rand() * 15;
    const dur = Math.min(700 + rand() * 160, MAX_SHARD_TOTAL_MS - delay);
    const delayMs = Math.round(delay);
    const durMs = Math.min(Math.round(dur), MAX_SHARD_TOTAL_MS - delayMs);

    const x0 = Math.min(...poly.map(([x]) => x));
    const y0 = Math.min(...poly.map(([, y]) => y));
    const x1 = Math.max(...poly.map(([x]) => x));
    const y1 = Math.max(...poly.map(([, y]) => y));
    const w = x1 - x0;
    const h = y1 - y0;

    return {
      clip: `polygon(${poly
        .map(([x, y]) => `${fmt(((x - x0) / w) * 100)}% ${fmt(((y - y0) / h) * 100)}%`)
        .join(", ")})`,
      dx: `${fmt(dx)}vmax`,
      dy: `${fmt(dy)}vmax`,
      rot: `${fmt(rot)}deg`,
      delay: `${delayMs}ms`,
      dur: `${durMs}ms`,
      left: `${fmt(x0)}%`,
      top: `${fmt(y0)}%`,
      width: `${fmt(w)}%`,
      height: `${fmt(h)}%`,
      offX: `${fmt(x0)}vw`,
      offY: `${fmt(y0)}vh`,
    };
  });
}

/* Built once from pure geometry: the hidden shard markup is part of the initial render. */
let shardCache: Shard[] | null = null;
const getShards = () => (shardCache ??= buildShards());

function LoaderContent({ pct }: { pct: number }) {
  return (
    <div className="intro-col">
      <span className="sr-only" role="status">Loading Elucid</span>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="intro-logo" src="/logo.png" alt="Elucid" width={178} height={50} />

      <span className="intro-bar" aria-hidden="true" />

      <p className="intro-tagline">Reading between the lines…</p>

      <p className="intro-legend">
        <span className="intro-status">
          <span className="intro-dot intro-dot-confirmed" aria-hidden="true" />
          Confirmed
        </span>
        <span className="intro-sep" aria-hidden="true">
          ·
        </span>
        <span className="intro-status">
          <span className="intro-dot intro-dot-unclear" aria-hidden="true" />
          Unclear
        </span>
        <span className="intro-sep" aria-hidden="true">
          ·
        </span>
        <span className="intro-status">
          <span className="intro-dot intro-dot-missing" aria-hidden="true" />
          Missing
        </span>
      </p>

      <div
        className="intro-percent"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label="Loading progress"
      >
        <span className="intro-percent-value" aria-hidden="true">
          {pct}
          <span className="intro-percent-unit">%</span>
        </span>
      </div>
    </div>
  );
}

export function LoadingScreen({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const [pct, setPct] = useState(1);
  const [leaving, setLeaving] = useState(false);
  const finishedRef = useRef(false);
  const leavingRef = useRef(false);
  const revealedRef = useRef(false);
  const rafRef = useRef(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const onRevealRef = useRef(onReveal);
  const onDoneRef = useRef(onDone);
  const shardEls = useMemo(
    () =>
      getShards().map((s, i) => (
        <div
          key={i}
          className="intro-shard"
          style={
            {
              "--clip": s.clip,
              "--dx": s.dx,
              "--dy": s.dy,
              "--rot": s.rot,
              "--delay": s.delay,
              "--dur": s.dur,
              left: s.left,
              top: s.top,
              width: s.width,
              height: s.height,
            } as CSSProperties
          }
        >
          <div className="intro-shard-inner" style={{ left: `-${s.offX}`, top: `-${s.offY}` }}>
            <LoaderContent pct={100} />
          </div>
        </div>
      )),
    [],
  );

  useEffect(() => {
    onRevealRef.current = onReveal;
    onDoneRef.current = onDone;
  }, [onReveal, onDone]);

  /* Guarded: only the first call (timer, click or key) reaches onReveal / onDone. */
  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    timersRef.current.forEach(clearTimeout);
    timersRef.current.length = 0;
    cancelAnimationFrame(rafRef.current);
    if (!revealedRef.current) {
      revealedRef.current = true;
      onRevealRef.current();
    }
    onDoneRef.current();
  }, []);

  /* Guarded entry to the exit: shatter when motion is allowed, otherwise finish at once. */
  const startBreak = useCallback(() => {
    if (finishedRef.current || leavingRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    leavingRef.current = true;
    timersRef.current.forEach(clearTimeout);
    timersRef.current.length = 0;
    cancelAnimationFrame(rafRef.current);
    setPct(100);
    if (!revealedRef.current) {
      revealedRef.current = true;
      onRevealRef.current();
    }
    setLeaving(true);
    timersRef.current.push(setTimeout(finish, BREAK_MS));
  }, [finish]);

  useEffect(() => {
    const timers = timersRef.current;
    const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    if (reduced()) {
      setPct(100);
      timers.push(setTimeout(startBreak, REDUCED_HOLD_MS));
    } else {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / COUNT_MS);
        if (t >= 1) {
          setPct(100);
          return;
        }
        const next = Math.round(1 + 99 * (1 - Math.pow(1 - t, 3)));
        setPct(Math.min(100, Math.max(1, next)));
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
      timers.push(setTimeout(startBreak, COUNT_MS + PAUSE_MS));
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " " && e.key !== "Escape") return;
      // Stop Space from scrolling the page underneath when nothing interactive has focus.
      if (e.key === " " && (!e.target || e.target === document.body)) e.preventDefault();
      startBreak();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      timers.forEach(clearTimeout);
      timers.length = 0;
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [startBreak]);

  return (
    <div className={"intro" + (leaving ? " intro-break" : "")} onClick={startBreak}>
      <LoaderContent pct={pct} />
      <div className="intro-shards" aria-hidden="true">
        {shardEls}
      </div>
      {/* After the shards so the impact flash paints over the glass. */}
      <div className="intro-flash" aria-hidden="true" />
    </div>
  );
}
