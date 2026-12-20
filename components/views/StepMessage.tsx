"use client";

import { useEffect, useRef } from "react";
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
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const nearLimit = message.length > 4500;

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <section className="screen-enter" aria-labelledby="msg-title">
      <h1 id="msg-title" className="screen-title">Paste the client&apos;s message</h1>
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
          id="client-message"
          ref={inputRef}
          className="msg-input"
          maxLength={5000}
          placeholder={example ? `Example: ${example}` : ""}
          value={message}
          aria-label="Client message"
          onChange={(e) => onMessageChange(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
              e.preventDefault();
              if (!blank && !analysing) onAnalyse();
            }
          }}
        />
        <div className={"char-count" + (nearLimit ? " over" : "")}>
          {message.length.toLocaleString()} / 5,000 characters
        </div>
        <p className="input-hint">
          Your original message is never changed.{" "}
          <span style={{ whiteSpace: "nowrap" }}>
            <span className="kbd">Ctrl</span>/<span className="kbd">⌘</span> + <span className="kbd">Enter</span> to analyse
          </span>
        </p>
      </div>
      <div className="actions-row">
        <button
          type="button"
          className="btn-primary btn-lg"
          disabled={blank || analysing}
          onClick={onAnalyse}
        >
          {analysing ? "Analysing…" : "Analyse message"}{" "}
          <Icon name={analysing ? "dots" : "arrow"} size={16} />
        </button>
        <button type="button" className="btn-link" disabled={blank} onClick={onClear}>
          Clear
        </button>
      </div>
      <ul className="warn-list">
        <li>
          <Icon name="shield" size={17} />
          <span>
            <strong>Don&apos;t paste sensitive data.</strong>
          </span>
        </li>
        <li>
          <Icon name="info" size={17} />
          <span>
            Elucid can be wrong. <strong>Check every finding against the message.</strong>
          </span>
        </li>
      </ul>
    </section>
  );
}
