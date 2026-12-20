"use client";

import { useRef, type KeyboardEvent } from "react";
import type { AnalyseResult, ScopeResult, WorkType } from "@/lib/types";
import { HighlightedMessage } from "@/components/Highlight";
import { Icon } from "@/components/icons";
import { FindingsTab } from "@/components/views/tabs/FindingsTab";
import { RisksTab } from "@/components/views/tabs/RisksTab";
import { QuestionsTab } from "@/components/views/tabs/QuestionsTab";
import { BriefTab } from "@/components/views/tabs/BriefTab";
import { ScopeTab } from "@/components/views/tabs/ScopeTab";

export type WorkspaceTab = "findings" | "risks" | "questions" | "brief" | "scope";

const TABS: { id: WorkspaceTab; label: string }[] = [
  { id: "findings", label: "Findings" },
  { id: "risks", label: "Risks" },
  { id: "questions", label: "Questions" },
  { id: "brief", label: "Brief" },
  { id: "scope", label: "Scope check" },
];

export interface WorkspaceProps {
  workType: WorkType;
  workTypeLabel?: string;
  message: string;
  result: AnalyseResult | null;
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  selectedId?: string | null;
  onSelectFinding?: (id: string) => void;
  onEditFinding?: (findingId: string) => void;
  onAddToQuestions?: (findingId: string) => void;
  questionEdits?: Record<string, string>;
  onQuestionEdit?: (findingId: string, value: string) => void;
  briefOverrides?: Record<string, string>;
  onToggleBrief?: (id: string, checked: boolean) => void;
  notes?: string;
  onNotesChange?: (notes: string) => void;
  scopeAdded?: { label: string }[];
  onAddScope?: (quote: string) => void;
  scopeMessage?: string;
  onScopeMessageChange?: (m: string) => void;
  scopeResult?: ScopeResult | null;
  onScopeCheck?: () => void;
  onClearScope?: () => void;
  onCopyQuestion?: (quote: string) => void;
  analysing?: boolean;
  onCopyBrief?: () => void;
  onCopyAllQuestions?: () => void;
  onShareLink?: () => void;
  onToast?: (msg: string) => void;
}

export function Workspace(props: WorkspaceProps) {
  const {
    workTypeLabel,
    message,
    result,
    activeTab,
    onTabChange,
    selectedId,
    onSelectFinding,
    onEditFinding,
    onAddToQuestions,
    questionEdits,
    onQuestionEdit,
    briefOverrides,
    onToggleBrief,
    notes,
    onNotesChange,
    scopeAdded = [],
    onAddScope,
    scopeMessage = "",
    onScopeMessageChange,
    scopeResult,
    onScopeCheck,
    onClearScope,
    onCopyQuestion,
    analysing,
    onCopyBrief,
    onShareLink,
    onToast,
  } = props;
  const tabRefs = useRef<Partial<Record<WorkspaceTab, HTMLButtonElement | null>>>({});

  if (analysing && !result) {
    return (
      <section className="screen-enter" aria-labelledby="workspace-title">
        <h1 id="workspace-title" className="screen-title">Analysis workspace</h1>
        <div className="main-col">
          <div className="empty-state analysing-box" role="status" aria-live="polite">
            <span className="spinner dark" aria-hidden="true" />
            <h3>Reading the client&apos;s message…</h3>
            <div className="skeleton-wrap" aria-hidden="true">
              <span className="skeleton-line" />
              <span className="skeleton-line mid" />
              <span className="skeleton-line short" />
            </div>
            <p className="input-hint" style={{ margin: 0 }}>
              Checking each requirement against your work-type checklist.
            </p>
          </div>
        </div>
        <p className="foot-note">Elucid can be wrong. Check every finding against the message.</p>
      </section>
    );
  }

  const findings = result?.findings ?? [];
  const sc = result?.score ?? { resolved: 0, total: 0 };
  const pct = sc.total ? Math.round((100 * sc.resolved) / sc.total) : 0;
  const openCount = findings.filter((f) => f.status === "unclear" || f.status === "missing").length;
  const confirmedCount = findings.filter((f) => f.status === "confirmed").length;
  const countFor = (id: WorkspaceTab): number | null => {
    if (id === "findings") return findings.length;
    if (id === "risks") return result?.risks.length ?? 0;
    if (id === "questions") return result?.questions.length ?? 0;
    return null;
  };

  const onTabKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const ids = TABS.map((t) => t.id);
    const i = ids.indexOf(activeTab);
    let next: WorkspaceTab | null = null;
    if (e.key === "ArrowRight") next = ids[(i + 1) % ids.length];
    else if (e.key === "ArrowLeft") next = ids[(i - 1 + ids.length) % ids.length];
    else if (e.key === "Home") next = ids[0];
    else if (e.key === "End") next = ids[ids.length - 1];
    if (!next) return;
    e.preventDefault();
    onTabChange(next);
    tabRefs.current[next]?.focus();
  };

  const primary =
    activeTab === "brief" ? (
      <button type="button" className="btn-primary" onClick={onCopyBrief}>
        <Icon name="copy" size={16} /> Copy brief <Icon name="arrow" size={16} />
      </button>
    ) : activeTab !== "scope" ? (
      <button type="button" className="btn-primary" onClick={() => onTabChange("brief")}>
        Create brief <Icon name="arrow" size={16} />
      </button>
    ) : null;

  const addedQuotes = scopeAdded.map((a) => a.label);

  return (
    <section className="screen-enter" aria-labelledby="workspace-title">
      <h1 id="workspace-title" className="screen-title">Analysis workspace</h1>
      <div className="workspace">
        <aside className="side">
          <section className="msg-card">
            <h3>Client message</h3>
            <div className="highlighted-text">
              <HighlightedMessage
                message={message}
                findings={findings}
                selectedId={selectedId}
                onSelect={onSelectFinding}
              />
            </div>
            <div className="legend" aria-label="Highlight key" style={{ marginTop: 14 }}>
              <span className="legend-item">
                <span className="legend-dot confirmed" aria-hidden="true" />Confirmed
              </span>
              <span className="legend-item">
                <span className="legend-dot unclear" aria-hidden="true" />Unclear
              </span>
              <span className="legend-item">
                <span className="legend-dot missing" aria-hidden="true" />Missing
              </span>
            </div>
            <p className="fine-print">Original message, never changed.</p>
          </section>
          <div className="score-card">
            <p>
              {sc.resolved} of {sc.total} decisions resolved
            </p>
            <div
              className="score-bar"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Decisions resolved"
            >
              <div className={"score-fill" + (pct < 100 ? " amber" : "")} style={{ width: pct + "%" }} />
            </div>
            <p className="score-meta" style={{ margin: "12px 0 0" }}>
              <small>
                {openCount} open decisions · {confirmedCount} confirmed
              </small>
            </p>
          </div>
        </aside>
        <div className="main-col">
          <div className="tabs-wrap">
            <div className="tabs" role="tablist" aria-label="Workspace sections" onKeyDown={onTabKeyDown}>
              {TABS.map((t) => {
                const count = countFor(t.id);
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    ref={(el) => {
                      tabRefs.current[t.id] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`tab-${t.id}`}
                    aria-selected={active}
                    aria-controls={`panel-${t.id}`}
                    tabIndex={active ? 0 : -1}
                    aria-label={
                      count == null
                        ? undefined
                        : t.id === "risks"
                          ? `${t.label}, ${count} open`
                          : `${t.label}, ${count}`
                    }
                    className={"tab" + (active ? " active" : "")}
                    onClick={() => onTabChange(t.id)}
                  >
                    {t.label}
                    {count != null ? (
                      <span className="tab-count" aria-hidden="true">
                        {count}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
            {primary}
          </div>
          <div
            key={activeTab}
            className="main-col tab-panel"
            role="tabpanel"
            id={`panel-${activeTab}`}
            aria-labelledby={`tab-${activeTab}`}
            tabIndex={0}
          >
            {activeTab === "findings" && (
              <FindingsTab result={result} selectedId={selectedId} onSelect={onSelectFinding} onEditFinding={onEditFinding} />
            )}
            {activeTab === "risks" && <RisksTab result={result} onAddToQuestions={onAddToQuestions} />}
            {activeTab === "questions" && (
              <QuestionsTab result={result} edits={questionEdits} onEdit={onQuestionEdit} onToast={onToast} />
            )}
            {activeTab === "brief" && (
              <BriefTab
                workTypeLabel={workTypeLabel}
                result={result}
                briefOverrides={briefOverrides}
                onToggleBrief={onToggleBrief}
                notes={notes}
                onNotesChange={onNotesChange}
                scopeAdded={scopeAdded}
                onShareLink={onShareLink}
                onCopyBrief={onCopyBrief}
              />
            )}
            {activeTab === "scope" && (
              <ScopeTab
                scopeMessage={scopeMessage}
                onScopeMessageChange={onScopeMessageChange ?? (() => {})}
                onScopeCheck={onScopeCheck ?? (() => {})}
                onClearScope={onClearScope}
                scopeResult={scopeResult}
                onCopyQuestion={onCopyQuestion}
                onAddToBrief={onAddScope}
                addedQuotes={addedQuotes}
              />
            )}
          </div>
        </div>
      </div>
      <p className="foot-note">Elucid can be wrong. Check every finding against the message.</p>
    </section>
  );
}
