"use client";

import { useEffect, useRef, useState } from "react";
import type { AnalyseResult } from "@/lib/types";
import { Icon, Pill } from "@/components/icons";

async function copyText(t: string) {
  try {
    await navigator.clipboard.writeText(t);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = t;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch {}
    document.body.removeChild(ta);
  }
}

export function QuestionsTab({
  result,
  edits,
  onEdit,
  onCopied,
  onToast,
}: {
  result?: AnalyseResult | null;
  edits?: Record<string, string>;
  onEdit?: (findingId: string, value: string) => void;
  onCopied?: (findingId: string) => void;
  onToast?: (msg: string) => void;
}) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safeEdits = edits ?? {};

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  if (!result) return <p className="empty-state">No analysis yet.</p>;

  const textOf = (findingId: string, fallback: string) =>
    safeEdits[findingId] != null ? safeEdits[findingId] : fallback;

  const flash = (id: string) => {
    setCopiedId(id);
    onCopied?.(id);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopiedId(null), 1600);
  };

  const copyAll = async () => {
    await copyText(result.questions.map((q, i) => `${i + 1}. ${textOf(q.findingId, q.text)}`).join("\n"));
    onToast?.("Questions copied");
  };

  return (
    <>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h3 className="group-title" style={{ margin: 0 }}>
          <span className="group-count">{result.questions.length}</span> questions, ranked by risk
        </h3>
        <div className="actions-row" style={{ margin: 0 }}>
          <button
            type="button"
            className="btn-secondary"
            disabled={!result.questions.length}
            onClick={copyAll}
          >
            <Icon name="copy" size={16} /> Copy all
          </button>
          <span className="fine-print" style={{ margin: 0 }}>
            Drafts. Edit before sending.
          </span>
        </div>
      </div>
      {!result.questions.length ? (
        <p className="empty-state">No questions needed. Everything is clear enough to start.</p>
      ) : null}
      {result.questions.map((q, i) => {
        const copied = copiedId === q.findingId;
        return (
          <div className="q-row" data-qrow={q.findingId} key={q.findingId}>
            <span className={"q-num " + (q.priority || "low")} aria-hidden="true">
              #{i + 1}
            </span>
            <span className="q-label">{q.label}</span>
            <Pill priority={q.priority} />
            <input
              id={`q-${q.findingId}`}
              className="q-input"
              data-qinput={q.findingId}
              aria-label={`Question for ${q.label}`}
              value={textOf(q.findingId, q.text)}
              onChange={(e) => onEdit?.(q.findingId, e.target.value)}
            />
            <button
              type="button"
              className="icon-btn"
              title="Edit question"
              aria-label={`Edit question for ${q.label}`}
              onClick={() => {
                const el = document.getElementById(`q-${q.findingId}`) as HTMLInputElement | null;
                el?.focus();
                el?.select();
              }}
            >
              <Icon name="pencil" size={16} />
            </button>
            <button
              type="button"
              className="btn-link"
              aria-label={`Copy question for ${q.label}`}
              onClick={async () => {
                await copyText(textOf(q.findingId, q.text));
                flash(q.findingId);
              }}
            >
              <span aria-live="polite" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                {copied ? (
                  <>
                    <Icon name="check" size={14} /> Copied
                  </>
                ) : (
                  "Copy"
                )}
              </span>
            </button>
          </div>
        );
      })}
    </>
  );
}
