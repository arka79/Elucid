"use client";

import { useState } from "react";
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
  const [showExample, setShowExample] = useState(false);
  const example = EXAMPLES?.[workType] ?? "";
  const keys = Object.keys(RULEBOOKS) as WorkType[];

  return (
    <>
      <h1 className="screen-title">What kind of work do you do?</h1>
      <p className="screen-sub">
        Elucid tunes its questions to your craft. You can change this anytime.
      </p>
      <div className="wt-grid">
        {keys.map((k) => {
          const r = RULEBOOKS[k];
          const sel = workType === k;
          return (
            <button
              key={k}
              type="button"
              className={"wt-card" + (sel ? " selected" : "")}
              onClick={() => onSelect(k)}
            >
              <span className="wt-icon">
                <Icon name={WTICON[k] ?? "dots"} size={30} />
              </span>
              <span>
                <strong>{r.label}</strong>
                <span style={{ display: "block" }}>{r.tagline}</span>
              </span>
              {sel ? <span className="selected-badge">✓ Selected</span> : null}
            </button>
          );
        })}
      </div>
      <div className="example-bar">
        <button type="button" onClick={() => setShowExample((v) => !v)}>
          Try an example message
        </button>
        {showExample && example ? (
          <button type="button" className="example-chip" onClick={onExample}>
            “{example}”
          </button>
        ) : null}
      </div>
      <div className="actions-row">
        <button type="button" className="btn-primary" onClick={onContinue}>
          Continue <Icon name="arrow" size={16} />
        </button>
        <span className="remembered">
          <Icon name="pin" size={16} /> Remembered for next time
        </span>
      </div>
      <p className="fine-print">Elucid can be wrong. Don&apos;t paste sensitive data.</p>
      <p className="foot-note">Elucid can be wrong. Check every finding against the message.</p>
    </>
  );
}
