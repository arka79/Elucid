"use client";

import { useEffect, useRef, useState } from "react";
import { Brand } from "@/components/Brand";

/* Timings mirror app/loading.css (.analysis-*). */
const RAMP_MS = 1200;
const EXIT_MS = 820;

const PHASES = [
  {
    tagline: "Reading between the lines…",
    detail: "Pulling out what the client actually asked for.",
  },
  {
    tagline: "Separating fact from guesswork…",
    detail: "Marking each requirement confirmed, unclear or missing.",
  },
  {
    tagline: "Checking the gaps…",
    detail: "Building the questions and the brief from what’s confirmed.",
  },
] as const;

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function AnalysisLoader({
  leaving,
  onExited,
}: {
  leaving: boolean;
  onExited: () => void;
}) {
  const [pct, setPct] = useState(1);
  const [phase, setPhase] = useState(0);
  const [exiting, setExiting] = useState(false);
  const onExitedRef = useRef(onExited);

  useEffect(() => {
    onExitedRef.current = onExited;
  }, [onExited]);

  // Progress ramps toward 95%, then creeps slowly while the model works.
  useEffect(() => {
    if (leaving || reducedMotion()) return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = now - start;
      if (t < RAMP_MS) {
        const k = Math.min(1, t / RAMP_MS);
        const ramp = Math.round(1 + 94 * (1 - Math.pow(1 - k, 3)));
        setPct(Math.max(1, Math.min(95, ramp)));
        raf = requestAnimationFrame(tick);
      } else {
        const creep = Math.min(98, Math.round(95 + 3 * (1 - Math.exp(-(t - RAMP_MS) / 4000))));
        setPct(creep);
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [leaving]);

  // Advance through the phases while waiting.
  useEffect(() => {
    if (leaving) return;
    const loop = setInterval(() => {
      setPhase((p) => Math.min(PHASES.length - 1, p + 1));
    }, 1350);
    return () => clearInterval(loop);
  }, [leaving]);

  // Lock page scroll while the sheet is up.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Paper-lift exit once the result is ready.
  useEffect(() => {
    if (!leaving) return;
    setPct(100);
    if (reducedMotion()) {
      onExitedRef.current();
      return;
    }
    setExiting(true);
    const t = setTimeout(() => onExitedRef.current(), EXIT_MS);
    return () => clearTimeout(t);
  }, [leaving]);

  const current = PHASES[phase];

  return (
    <div
      className={"analysis-loader" + (exiting ? " analysis-loader--leaving" : "")}
      role="status"
      aria-live="polite"
      aria-label="Analysing the client message"
    >
      <div className="analysis-ink" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      <div className="analysis-col">
        <Brand className="analysis-logo" />

        <div
          className="analysis-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pct)}
          aria-label="Analysis progress"
        >
          <span className="analysis-fill" style={{ width: `${pct}%` }} />
        </div>

        <p key={`t-${phase}`} className="analysis-tagline">
          {current.tagline}
        </p>
        <p key={`d-${phase}`} className="analysis-detail">
          {current.detail}
        </p>

        <div className="analysis-pills" aria-hidden="true">
          <span className="analysis-pill confirmed">
            <span className="analysis-dot" />
            Confirmed
          </span>
          <span className="analysis-pill unclear">
            <span className="analysis-dot" />
            Unclear
          </span>
          <span className="analysis-pill missing">
            <span className="analysis-dot" />
            Missing
          </span>
        </div>

        <div className="analysis-percent">
          <span className="analysis-percent-value" aria-hidden="true">
            {Math.round(pct)}
            <span className="analysis-unit">%</span>
          </span>
        </div>

        <p className="analysis-hint">This can take a few seconds — the full analysis is on its way.</p>
      </div>
    </div>
  );
}
