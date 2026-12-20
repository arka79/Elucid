"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* Keep these in step with the animation durations in app/loading.css. */
const TOTAL_HOLD_MS = 1900;
const LEAVE_MS = 380;
const REDUCED_HOLD_MS = 600;

export function LoadingScreen({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const finishedRef = useRef(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  /* Guarded: only the first call (timer, click or key) reaches onDone. */
  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    onDoneRef.current();
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const leave = () => {
      if (finishedRef.current) return;
      if (reduced()) {
        finish();
        return;
      }
      setLeaving(true);
      timers.push(setTimeout(finish, LEAVE_MS));
    };

    timers.push(setTimeout(reduced() ? finish : leave, reduced() ? REDUCED_HOLD_MS : TOTAL_HOLD_MS));

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " " && e.key !== "Escape") return;
      // Stop Space from scrolling the page underneath when nothing interactive has focus.
      if (e.key === " " && (!e.target || e.target === document.body)) e.preventDefault();
      finish();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      timers.forEach(clearTimeout);
      timers.length = 0;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [finish]);

  return (
    <div
      className={"intro" + (leaving ? " intro-leaving" : "")}
      role="status"
      aria-live="polite"
      aria-label="Loading Elucid"
      onClick={finish}
    >
      <div className="intro-col">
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

        <div className="intro-progress" aria-hidden="true">
          <span className="intro-progress-fill" />
        </div>
      </div>
    </div>
  );
}
