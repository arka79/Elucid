"use client";

import { useRef, useState } from "react";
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

  if (!result) return <p className="empty-state">No analysis yet.</p>;

  const textOf = (findingId: string, fallback: string) =>
    safeEdits[findingId] != null ? safeEdits[findingId] : fallback;

  const flash = (id: string) => {
    setCopiedId(id);
    onCopied?.(id);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <>
      <p className="screen-sub">{result.questions.length} questions, ranked by risk</p>
      <div className="actions-row">
        <button
          type="button"
          className="btn-secondary"
          onClick={async () => {
            await copyText(result.questions.map((q, i) => `${i + 1}. ${textOf(q.findingId, q.text)}`).join("\n"));
            onToast?.("Questions copied");
          }}
        >
          <Icon name="copy" size={16} /> Copy all
        </button>
        <span className="fine-print">Drafts. Edit before sending.</span>
      </div>
      {result.questions.map((q, i) => {
        const copied = copiedId === q.findingId;
        return (
          <div className="q-row" data-qrow={q.findingId} key={q.findingId}>
            <span className={"q-num " + (q.priority || "low")}>#{i + 1}</span>
            <span className="q-label">
              {q.label} <Pill priority={q.priority} />
            </span>
            <input
              id={`q-${q.findingId}`}
              className="q-input"
              data-qinput={q.findingId}
              value={textOf(q.findingId, q.text)}
              onChange={(e) => onEdit?.(q.findingId, e.target.value)}
            />
            <button
              type="button"
              className="icon-btn"
              title="Edit"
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
              onClick={async () => {
                await copyText(textOf(q.findingId, q.text));
                flash(q.findingId);
              }}
            >
              {copied ? "✓ Copied" : "Copy"}
            </button>
          </div>
        );
      })}
    </>
  );
}
