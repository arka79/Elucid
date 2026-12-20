"use client";

import type { AnalyseResult } from "@/lib/types";
import { Icon, Pill } from "@/components/icons";

export function RisksTab({
  result,
  onAddToQuestions,
}: {
  result?: AnalyseResult | null;
  onAddToQuestions?: (findingId: string) => void;
}) {
  if (!result) return <p className="empty-state">No analysis yet.</p>;
  return (
    <>
      <h3 className="group-title">
        <span className="group-count">{result.risks.length}</span> open decisions, ranked by risk.
      </h3>
      {(result.conflicts || []).map((c, i) => (
        <div className="banner-warn" role="note" key={i}>
          <Icon name="warn" size={18} />
          <div>
            <strong>{c.title}</strong> {c.detail}
          </div>
        </div>
      ))}
      {!result.risks.length ? (
        <p className="empty-state">Everything needed is confirmed. Nothing open.</p>
      ) : null}
      {result.risks.map((r, i) => (
        <div className="risk-row" data-qid={r.findingId} key={r.findingId}>
          <span className="q-num" aria-hidden="true">
            #{i + 1}
          </span>
          <strong className="risk-label">{r.label}</strong>
          <Pill priority={r.priority} />
          <div className="q-body">
            <p>{r.reason}</p>
            <p className="risk-question">{r.question}</p>
          </div>
          <button type="button" className="btn-link" onClick={() => onAddToQuestions?.(r.findingId)}>
            Add to questions
          </button>
        </div>
      ))}
    </>
  );
}
