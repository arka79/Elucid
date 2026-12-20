"use client";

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

  if (analysing && !result) {
    return (
      <>
        <h1 className="screen-title">Analysis workspace</h1>
        <div className="empty-state">
          <span className="spinner dark" /> Analysing your message…
        </div>
        <p className="foot-note">Elucid can be wrong. Check every finding against the message.</p>
      </>
    );
  }

  const sc = result?.score ?? { resolved: 0, total: 0 };
  const pct = sc.total ? Math.round((100 * sc.resolved) / sc.total) : 0;

  const primary =
    activeTab === "brief" ? (
      <button type="button" className="btn-primary" onClick={onCopyBrief}>
        Copy brief <Icon name="arrow" size={16} />
      </button>
    ) : activeTab !== "scope" ? (
      <button type="button" className="btn-primary" onClick={() => onTabChange("brief")}>
        Create brief <Icon name="arrow" size={16} />
      </button>
    ) : null;

  const addedQuotes = scopeAdded.map((a) => a.label);

  return (
    <>
      <h1 className="screen-title">Analysis workspace</h1>
      <div className="workspace">
        <aside className="side">
          <section className="msg-card">
            <h3>Client message</h3>
            <div className="highlighted-text">
              <HighlightedMessage
                message={message}
                findings={result ? result.findings : []}
                selectedId={selectedId}
                onSelect={onSelectFinding}
              />
            </div>
            <p className="fine-print">Original message, never changed.</p>
          </section>
          <div className="score-card">
            <p>
              {sc.resolved} of {sc.total} decisions resolved
            </p>
            <div className="score-bar">
              <div className={"score-fill" + (pct < 100 ? " amber" : "")} style={{ width: pct + "%" }} />
            </div>
          </div>
        </aside>
        <main className="main-col">
          <div className="tabs">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={"tab" + (activeTab === t.id ? " active" : "")}
                onClick={() => onTabChange(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          {primary ? <div className="actions-row">{primary}</div> : null}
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
        </main>
      </div>
      <p className="foot-note">Elucid can be wrong. Check every finding against the message.</p>
    </>
  );
}
