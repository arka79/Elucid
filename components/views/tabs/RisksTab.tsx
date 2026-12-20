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
      <p className="screen-sub">{result.risks.length} open decisions, ranked by risk.</p>
      {(result.conflicts || []).map((c, i) => (
        <div className="banner-warn" key={i}>
          <Icon name="warn" size={18} /> <strong>{c.title}</strong> {c.detail}
        </div>
      ))}
      {!result.risks.length ? (
        <p className="empty-state">Everything needed is confirmed. Nothing open.</p>
      ) : null}
      {result.risks.map((r, i) => (
        <div className="risk-row" data-qid={r.findingId} key={r.findingId}>
          <span className="q-num">#{i + 1}</span>
          <strong>{r.label}</strong> <Pill priority={r.priority} />
          <p>{r.reason}</p>
          <p>{r.question}</p>
          <button type="button" className="btn-link" onClick={() => onAddToQuestions?.(r.findingId)}>
            Add to questions
          </button>
        </div>
      ))}
    </>
  );
}
