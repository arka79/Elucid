"use client";

import { useRef, useState } from "react";
import { RULEBOOKS } from "@/lib/rulebooks";
import type { WorkType } from "@/lib/types";
import { EXAMPLES } from "@/lib/engine";
import { Icon, type IconName } from "@/components/icons";

const WTICON: Record<WorkType, IconName> = {
  video: "clapper",
  graphic: "pen",
  web: "code",
  other: "dots",
};

export function StepWorkType({
  workType,
  onSelect,
  onContinue,
  onExample,
}: {
  workType: WorkType;
  onSelect: (wt: WorkType) => void;
  onContinue: () => void;
  onExample: () => void;
}) {
  const [showExample, setShowExample] = useState(true);
  const example = EXAMPLES?.[workType] ?? "";
  const keys = Object.keys(RULEBOOKS) as WorkType[];
  const cards = useRef<Array<HTMLButtonElement | null>>([]);

  const handleArrowKeys = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const delta =
      e.key === "ArrowRight" || e.key === "ArrowDown" ? 1
      : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1
      : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (keys.indexOf(workType) + delta + keys.length) % keys.length;
    onSelect(keys[next]);
    cards.current[next]?.focus();
  };

  return (
    <section className="screen-enter" aria-labelledby="wt-title">
      <h1 id="wt-title" className="screen-title">What kind of work do you do?</h1>
      <p className="screen-sub">
        Elucid tunes its questions to your craft. You can change this anytime.
      </p>
      <div className="wt-grid" role="radiogroup" aria-label="Work type" onKeyDown={handleArrowKeys}>
        {keys.map((k, i) => {
          const r = RULEBOOKS[k];
          const sel = workType === k;
          return (
            <button
              key={k}
              ref={(el) => {
                cards.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={sel}
              tabIndex={sel ? 0 : -1}
              className={"wt-card" + (sel ? " selected" : "")}
              onClick={() => onSelect(k)}
            >
              <span className="wt-icon">
                <Icon name={WTICON[k] ?? "dots"} size={30} />
              </span>
              <span className="wt-body">
                <h3>{r.label}</h3>
                <p>{r.tagline}</p>
              </span>
              {sel ? (
                <span className="selected-badge">
                  <Icon name="check" size={13} /> Selected
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      <div className="example-bar">
        <button
          type="button"
          aria-expanded={showExample}
          aria-controls={showExample ? "wt-example" : undefined}
          onClick={() => setShowExample((v) => !v)}
        >
          Try an example message
          <Icon
            name="chevron"
            size={16}
            style={{ transform: showExample ? "rotate(180deg)" : undefined }}
          />
        </button>
        {showExample && example ? (
          <button type="button" id="wt-example" className="example-chip" onClick={onExample}>
            “{example}”
          </button>
        ) : null}
      </div>
      <div className="actions-row">
        <button type="button" className="btn-primary btn-lg" onClick={onContinue}>
          Continue <Icon name="arrow" size={16} />
        </button>
        <span className="remembered">
          <Icon name="pin" size={16} /> Remembered for next time
        </span>
      </div>
      <p className="fine-print">Elucid can be wrong. Don&apos;t paste sensitive data.</p>
    </section>
  );
}
