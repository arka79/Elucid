"use client";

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
  return (
    <>
      {GROUPS.map((g) => {
        const list = result.findings.filter((f) => f.status === g.status);
        return (
          <div key={g.status}>
            <h3 className="group-title">
              <span className={"group-icon " + g.status}>
                {g.status === "confirmed" ? <Icon name="check" size={14} /> : g.status === "unclear" ? <Icon name="question" size={14} /> : "○"}
              </span>{" "}
              {g.label} ({list.length})
            </h3>
            <div className="findings-grid">
              {list.length ? (
                list.map((f) => (
                  <article
                    key={f.id}
                    className={"finding-card " + f.status + (selectedId === f.id ? " selected" : "")}
                    data-fid={f.id}
                    onClick={() => onSelect?.(f.id)}
                  >
                    <div>
                      <strong>{f.requirement}</strong> <Pill priority={f.priority} />{" "}
                      <button
                        type="button"
                        className="icon-btn"
                        title="Edit question"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditFinding?.(f.id);
                        }}
                      >
                        <Icon name="pencil" size={16} />
                      </button>
                    </div>
                    <p>{f.reason || ""}</p>
                    {f.source_quote ? (
                      <p className="quote-text">“{f.source_quote}”</p>
                    ) : (
                      <p className="quote-text">No evidence in message.</p>
                    )}
                  </article>
                ))
              ) : (
                <p className="empty-state">Nothing here.</p>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}
