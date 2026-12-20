"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* Keep these in step with the animation durations in app/loading.css. */
const COUNT_MS = 1700;
const PAUSE_MS = 150;
/* Paper-lift exit: content fades up (~220ms), then the sheet lifts off-screen. */
const BREAK_MS = 820;
const REDUCED_HOLD_MS = 500;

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

  /* Guarded entry to the exit: paper lift when motion is allowed, otherwise finish at once. */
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
    </div>
  );
}
