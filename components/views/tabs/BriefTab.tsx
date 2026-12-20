"use client";

import type { AnalyseResult } from "@/lib/types";
import { Icon } from "@/components/icons";

export function BriefTab({
  workTypeLabel,
  result,
  briefOverrides,
  onToggleBrief,
  notes,
  onNotesChange,
  scopeAdded,
  onShareLink,
  onCopyBrief,
}: {
  workTypeLabel?: string;
  result?: AnalyseResult | null;
  briefOverrides?: Record<string, string>;
  onToggleBrief?: (id: string, checked: boolean) => void;
  notes?: string;
  onNotesChange?: (notes: string) => void;
  scopeAdded?: { label: string }[];
  onShareLink?: () => void;
  onCopyBrief?: () => void;
}) {
  const words: string[] = [];
  (result?.findings ?? []).forEach((f) => {
    if ((f.status === "confirmed" || f.status === "unclear") && f.source_quote && !words.includes(f.source_quote)) {
      words.push(f.source_quote);
    }
  });

  const items = [
    ...(result?.findings ?? []).map((f) => ({ id: f.id, label: f.requirement, status: f.status as string })),
    ...(scopeAdded ?? []).map((a, i) => ({ id: "scope-" + i, label: a.label, status: "added" as const })),
  ];
  const checkedFor = (id: string, status: string) => {
    const ov = (briefOverrides ?? {})[id];
    if (ov === "on") return true;
    if (ov === "off") return false;
    return status === "confirmed";
  };

  return (
    <>
      <div className="banner-warn" role="note">
        <Icon name="warn" size={18} />
        <div>
          <strong>Draft brief. Not a legal contract.</strong>
          {workTypeLabel ? <span> ({workTypeLabel})</span> : null}
        </div>
      </div>
      <div className="actions-row no-print" style={{ marginTop: 0 }}>
        <button type="button" className="btn-primary" onClick={onCopyBrief}>
          <Icon name="copy" size={16} /> Copy brief
        </button>
        <button type="button" className="btn-secondary" onClick={() => window.print()}>
          <Icon name="download" size={16} /> Export PDF
        </button>
        <button type="button" className="btn-link" onClick={onShareLink}>
          Share confirmation link (demo)
        </button>
      </div>
      <section className="brief-card">
        <span className="brief-icon" aria-hidden="true">
          <Icon name="quote" size={18} />
        </span>
        <div className="brief-body">
          <h3>Client&apos;s words</h3>
          {words.length ? (
            words.map((w) => (
              <p className="quote-text" key={w}>
                “{w}”
              </p>
            ))
          ) : (
            <p className="empty-state">No quotes yet.</p>
          )}
        </div>
      </section>
      <section className="brief-card">
        <span className="brief-icon" aria-hidden="true">
          <Icon name="clip" size={18} />
        </span>
        <div className="brief-body">
          <h3>Confirmed by client</h3>
          {items.length ? (
            items.map((it) => {
              const checked = checkedFor(it.id, it.status);
              return (
                <label className="check-row" key={it.id}>
                  <input
                    type="checkbox"
                    checked={checked}
                    aria-label={`${it.label} — confirmed`}
                    onChange={(e) => onToggleBrief?.(it.id, e.target.checked)}
                  />{" "}
                  {it.label}
                  {!checked ? <span className="pill low">To be confirmed</span> : null}
                </label>
              );
            })
          ) : (
            <p className="empty-state">No requirements yet.</p>
          )}
          <p className="input-hint">Ticking a box is your note, not client approval.</p>
        </div>
      </section>
      <section className="brief-card">
        <div className="brief-body">
          <h3>Your notes</h3>
          <textarea
            className="notes-input"
            placeholder="Add your own notes. These are not client approval."
            aria-label="Your notes (not client approval)"
            value={notes ?? ""}
            onChange={(e) => onNotesChange?.(e.target.value)}
          />
        </div>
      </section>
    </>
  );
}
