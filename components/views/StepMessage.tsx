"use client";

import type { WorkType } from "@/lib/types";
import { RULEBOOKS } from "@/lib/rulebooks";
import { EXAMPLES } from "@/lib/engine";
import { Icon } from "@/components/icons";

export function StepMessage({
  workType,
  message,
  onMessageChange,
  onAnalyse,
  onChangeType,
  onClear,
  analysing,
}: {
  workType: WorkType;
  message: string;
  onMessageChange: (m: string) => void;
  onAnalyse: () => void;
  onChangeType: () => void;
  onClear: () => void;
  analysing?: boolean;
}) {
  const label = RULEBOOKS[workType]?.label ?? workType;
  const example = EXAMPLES?.[workType] ?? "";
  const blank = !message.trim();

  return (
    <>
      <h1 className="screen-title">Paste the client&apos;s message</h1>
      <p className="screen-sub">
        Elucid will separate what the client said from what is unclear or missing.
      </p>
      <div style={{ textAlign: "center" }}>
        <span className="worktype-pill">
          Work type: {label} ·{" "}
          <button type="button" className="btn-link" onClick={onChangeType}>
            Change
          </button>
        </span>
      </div>
      <div className="msg-input-wrap" style={{ marginTop: 18 }}>
        <textarea
          className="msg-input"
          maxLength={5000}
          placeholder={example}
          value={message}
          onChange={(e) => onMessageChange(e.target.value)}
        />
        <div className="char-count">{message.length.toLocaleString()} / 5,000 characters</div>
      </div>
      <p className="fine-print">Your original message is never changed.</p>
      <div className="actions-row">
        <button type="button" className="btn-primary" disabled={blank || analysing} onClick={onAnalyse}>
          Analyse message <Icon name="arrow" size={16} />
        </button>
        <button type="button" className="btn-link" onClick={onClear}>
          Clear
        </button>
      </div>
      <div className="warn-list">
        <p>
          <Icon name="shield" size={18} /> Don&apos;t paste sensitive data.
        </p>
        <p>
          <Icon name="info" size={18} /> Elucid can be wrong. Check every finding against the message.
        </p>
      </div>
      <p className="foot-note">Elucid can be wrong. Check every finding against the message.</p>
    </>
  );
}
