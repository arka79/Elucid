"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";

/* Loop length for the example animation. Timers live in one effect below. */
const CYCLE_MS = 7000;
const STEP_DELAYS = [300, 1300, 2300, 3200] as const;

type FindingStatus = "confirmed" | "unclear" | "missing";

const STATUS_LABEL: Record<FindingStatus, string> = {
  confirmed: "Confirmed",
  unclear: "Unclear",
  missing: "Missing",
};

/* Order matches the animation timeline, not word order in the message. */
const FINDINGS: { status: FindingStatus; label: string; note: string }[] = [
  {
    status: "unclear",
    label: "Style / tone",
    note: "“cool, snappy” — which style, and how fast is snappy?",
  },
  {
    status: "missing",
    label: "Deadline",
    note: "“ASAP” is not a date. Ask for the launch or delivery date.",
  },
  {
    status: "unclear",
    label: "Quality bar",
    note: "“premium” needs a reference or a definition.",
  },
  {
    status: "confirmed",
    label: "Deliverable — video",
    note: "“video for our new product” names the deliverable.",
  },
];

const STEPS = [
  {
    title: "Paste the message",
    detail: "The client’s words, however vague.",
  },
  {
    title: "Check what’s confirmed, unclear or missing",
    detail: "Each requirement is quoted back to you.",
  },
  {
    title: "Send the questions and the brief",
    detail: "Both are built from your confirmed findings.",
  },
];

export function CoverScreen({ onStart }: { onStart: () => void }) {
  // 0 = nothing flagged yet, 1..4 = that many findings revealed. Final state is 4.
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timers: ReturnType<typeof setTimeout>[] = [];
    const clear = () => {
      timers.forEach(clearTimeout);
      timers = [];
    };

    const run = () => {
      clear();
      if (mq.matches) {
        setPhase(4);
        return;
      }
      setPhase(0);
      STEP_DELAYS.forEach((at, i) => {
        timers.push(setTimeout(() => setPhase(i + 1), at));
      });
      timers.push(setTimeout(run, CYCLE_MS));
    };

    run();
    mq.addEventListener("change", run);
    return () => {
      clear();
      mq.removeEventListener("change", run);
    };
  }, []);

  const on = (i: number) => (phase > i ? " is-on" : "");

  return (
    <section className="cover" aria-labelledby="cover-title">
      {/* Decorative curved ribbons (Wispr-style); hidden from AT. */}
      <svg
        className="cover-ribbon"
        viewBox="0 0 1120 560"
        preserveAspectRatio="xMidYMin meet"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <path id="cover-ribbon-left" d="M 28 60 Q 150 280 40 520" fill="none" />
          <path id="cover-ribbon-right" d="M 1092 40 Q 972 270 1088 522" fill="none" />
        </defs>
        <text className="cover-ribbon-sans">
          <textPath href="#cover-ribbon-left" startOffset="2%">
            CONFIRMED · UNCLEAR · MISSING ·
          </textPath>
        </text>
        <text className="cover-ribbon-serif">
          <textPath href="#cover-ribbon-right" startOffset="4%">
            Evidence before assumptions ·
          </textPath>
        </text>
      </svg>

      <div className="cover-copy">
        <p className="cover-kicker">For freelancers who’d rather ask than assume</p>

        <h1 id="cover-title" className="cover-title">
          Find <span className="cover-mark">the gaps</span> before you start the work.
        </h1>

        <p className="cover-sub">
          Paste the client’s message and get every requirement quoted and sorted into{" "}
          <strong>Confirmed</strong>, <strong>Unclear</strong> and <strong>Missing</strong> — with
          the questions to ask and a brief to confirm.
        </p>

        <div className="cover-cta-row">
          <button type="button" className="btn-primary btn-lg cover-cta" onClick={onStart}>
            Start a brief <Icon name="arrow" size={18} />
          </button>
          <a className="btn-link cover-see" href="#cover-demo">
            See how it works
          </a>
        </div>

        <p className="cover-trust">
          <Icon name="shield" size={15} />
          Nothing is shared with a client until you confirm it.
        </p>
      </div>

      <aside
        className="cover-demo"
        id="cover-demo"
        aria-label="Worked example: how Elucid reads a client message"
      >
        <div className="cover-card">
          <header className="cover-card-head">
            <span className="cover-card-label">Client message</span>
            <span className="cover-sample">
              <Icon name="info" size={12} /> Example · sample message
            </span>
          </header>

          <p className="cover-msg">
            Hi! Need a{" "}
            <span className="cover-anno">
              <span className={"cover-swipe" + on(0)}>cool, snappy</span>
              <span className={"cover-chip cover-chip-unclear" + on(0)}>
                Unclear · Style / tone
              </span>
            </span>{" "}
            <span className="cover-anno">
              <span className={"cover-confirm" + on(3)}>video for our new product</span>
              <span className={"cover-chip cover-chip-confirmed" + on(3)}>
                <Icon name="check" size={12} /> Confirmed · Deliverable — video
              </span>
            </span>
            ,{" "}
            <span className="cover-anno">
              <span className={"cover-swipe" + on(1)}>ASAP</span>
              <span className={"cover-chip cover-chip-missing" + on(1)}>
                Missing · Deadline
              </span>
            </span>
            . Make it feel{" "}
            <span className="cover-anno">
              <span className={"cover-swipe" + on(2)}>premium</span>
              <span className={"cover-chip cover-chip-unclear" + on(2)}>
                Unclear · Quality bar
              </span>
            </span>
            . Thanks!
          </p>

          <div className="cover-findings-head">
            <span>Findings</span>
            <span className="cover-findings-count">1 confirmed · 2 unclear · 1 missing</span>
          </div>
          <ul className="cover-findings">
            {FINDINGS.map((f, i) => (
              <li key={f.label} className={"cover-finding" + on(i)}>
                <span className={"cover-finding-dot " + f.status} aria-hidden="true" />
                <span className="cover-finding-body">
                  <span className="cover-finding-title">
                    <span className="cover-finding-status">{STATUS_LABEL[f.status]} · </span>
                    {f.label}
                  </span>
                  <span className="cover-finding-note">{f.note}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="cover-meter-row">
            <span className="cover-meter-score">
              <strong>1</strong> of 12 decisions resolved
            </span>
            <span className="cover-meter-caption">Video rulebook · 12 decisions</span>
          </div>
          <div
            className={"cover-meter" + on(3)}
            role="progressbar"
            aria-label="Example score: decisions resolved"
            aria-valuemin={0}
            aria-valuemax={12}
            aria-valuenow={1}
            aria-valuetext="1 of 12 decisions resolved"
          >
            <div className="cover-meter-bar">
              <span className="cover-meter-fill" />
              <span className="cover-meter-tick" aria-hidden="true" />
            </div>
          </div>
        </div>
      </aside>

      <ol className="cover-steps" aria-label="How Elucid works">
        {STEPS.map((s, i) => (
          <li key={s.title} className="cover-step">
            <span className="cover-step-num" aria-hidden="true">
              {i + 1}
            </span>
            <span>
              <strong>{s.title}</strong>
              <span className="cover-step-detail">{s.detail}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
