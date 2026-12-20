"use client";

import type { KeyboardEvent } from "react";
import type { AnalyseResult, Finding } from "@/lib/types";
import { Icon, Pill } from "@/components/icons";

const GROUPS: { status: Finding["status"]; label: string }[] = [
  { status: "confirmed", label: "Confirmed" },
  { status: "unclear", label: "Unclear" },
  { status: "missing", label: "Missing" },
];

export function FindingsTab({
  result,
  selectedId,
  onSelect,
  onEditFinding,
}: {
  result?: AnalyseResult | null;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  onEditFinding?: (findingId: string) => void;
}) {
  if (!result) return <p className="empty-state">No analysis yet.</p>;
  if (!result.findings.length) {
    return <p className="empty-state">No findings yet. Nothing in this message matched the checklist.</p>;
  }
  return (
    <>
      {GROUPS.map((g) => {
        const list = result.findings.filter((f) => f.status === g.status);
        return (
          <div key={g.status} className="findings-group">
            <h3 className="group-title">
              <span className={"group-icon " + g.status} aria-hidden="true">
                {g.status === "confirmed" ? (
                  <Icon name="check" size={14} />
                ) : g.status === "unclear" ? (
                  <Icon name="question" size={14} />
                ) : (
                  <Icon name="ring" size={14} />
                )}
              </span>
              <span>{g.label}</span>
              <span className="group-count">{list.length}</span>
            </h3>
            <div className="findings-grid">
              {list.length ? (
                list.map((f) => {
                  const selected = selectedId === f.id;
                  const onCardKey = (e: KeyboardEvent<HTMLDivElement>) => {
                    if (e.target !== e.currentTarget) return;
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelect?.(f.id);
                    }
                  };
                  return (
                    // Card is a div (not a button) so the pencil stays a real, valid <button>.
                    <div
                      key={f.id}
                      role="button"
                      tabIndex={0}
                      aria-pressed={selected}
                      className={"finding-card " + f.status + (selected ? " selected" : "")}
                      data-fid={f.id}
                      onClick={() => onSelect?.(f.id)}
                      onKeyDown={onCardKey}
                    >
                      <h4 className="finding-name">{f.requirement}</h4>
                      <Pill priority={f.priority} />
                      <button
                        type="button"
                        className="icon-btn edit-hint"
                        title="Edit question"
                        aria-label={`Edit question for ${f.requirement}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditFinding?.(f.id);
                        }}
                      >
                        <Icon name="pencil" size={16} />
                      </button>
                      {f.reason ? <p>{f.reason}</p> : null}
                      {f.source_quote ? (
                        <p className="quote-text">“{f.source_quote}”</p>
                      ) : f.status === "missing" ? (
                        <p className="quote-text">No evidence in message.</p>
                      ) : null}
                    </div>
                  );
                })
              ) : (
                <p className="empty-state" style={{ gridColumn: "1 / -1" }}>
                  Nothing here.
                </p>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}
