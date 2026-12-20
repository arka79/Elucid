"use client";

import type { ScopeResult } from "@/lib/types";
import { Icon } from "@/components/icons";

const EXAMPLE =
  "Thanks! Can you also add a 15 second Instagram cut and subtitles? And a quick logo animation at the end.";

export function ScopeTab({
  scopeMessage,
  onScopeMessageChange,
  onScopeCheck,
  onClearScope,
  scopeResult,
  onCopyQuestion,
  onAddToBrief,
  addedQuotes,
}: {
  scopeMessage: string;
  onScopeMessageChange: (m: string) => void;
  onScopeCheck: () => void;
  onClearScope?: () => void;
  scopeResult?: ScopeResult | null;
  onCopyQuestion?: (quote: string) => void;
  onAddToBrief?: (quote: string) => void;
  addedQuotes?: string[];
}) {
  const withinText = (w: string | { quote?: string }) =>
    typeof w === "string" ? w : w?.quote ?? "";

  return (
    <>
      <h2 className="screen-title">Scope change</h2>
      <p className="screen-sub">Paste the client&apos;s later message</p>
      <textarea
        className="msg-input"
        maxLength={5000}
        placeholder="Paste a later message from the client…"
        value={scopeMessage}
        onChange={(e) => onScopeMessageChange(e.target.value)}
      />
      <div className="char-count">{scopeMessage.length.toLocaleString()} / 5,000 characters</div>
      <div className="actions-row">
        <button type="button" className="btn-link" onClick={() => onScopeMessageChange(EXAMPLE)}>
          Use example
        </button>
        <button type="button" className="btn-primary" onClick={onScopeCheck}>
          Check scope change <Icon name="arrow" size={16} />
        </button>
        <button type="button" className="btn-link" onClick={onClearScope}>
          Clear
        </button>
      </div>
      {scopeResult ? (
        <>
          <h3>
            {scopeResult.outOfScope?.length
              ? `${scopeResult.outOfScope.length} new requests outside the confirmed scope`
              : "No new requests outside the confirmed scope"}
          </h3>
          {(scopeResult.outOfScope || []).map((o) => {
            const added = (addedQuotes ?? []).includes(o.quote);
            return (
              <div className="scope-row" key={o.quote}>
                <span className="scope-badge warn">⚠ Scope change</span>
                <p>Evidence: “{o.quote}”</p>
                <p>{o.reason}</p>
                <div className="actions-row">
                  <button type="button" className="btn-secondary" onClick={() => onCopyQuestion?.(o.quote)}>
                    Copy question
                  </button>
                  <button
                    type="button"
                    className="btn-link"
                    disabled={added}
                    onClick={() => onAddToBrief?.(o.quote)}
                  >
                    {added ? "Added ✓" : "Add to brief as To be confirmed"}
                  </button>
                </div>
              </div>
            );
          })}
          {(scopeResult.withinScope || []).map((q, i) => (
            <p className="scope-row" key={i}>
              ✓ Within confirmed scope: “{withinText(q)}”
            </p>
          ))}
        </>
      ) : (
        <p className="empty-state">No scope check yet. Paste a later message and run a check.</p>
      )}
      <div className="banner-warn">
        <Icon name="info" size={18} /> Flags are suggestions, not verdicts. Not a legal contract.
      </div>
    </>
  );
}
