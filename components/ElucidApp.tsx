"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AnalyseResult, ScopeResult, WorkType, Finding } from "@/lib/types";
import { RULEBOOKS } from "@/lib/rulebooks";
import { analyse, scopeCheck, EXAMPLES } from "@/lib/engine";
import { TopBar } from "@/components/Stepper";
import { CoverScreen } from "@/components/views/CoverScreen";
import { StepWorkType } from "@/components/views/StepWorkType";
import { StepMessage } from "@/components/views/StepMessage";
import { Workspace, type WorkspaceTab } from "@/components/views/Workspace";
import { LoadingScreen } from "@/components/views/LoadingScreen";
import { AnalysisLoader } from "@/components/views/AnalysisLoader";

const MIN_ANALYSIS_MS = 1100;

function prefersReducedMotion() {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

function lsGet<T>(k: string): T | null {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}
function lsSet(k: string, v: unknown) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
}
function lsRaw(k: string): string | null {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}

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

interface Session {
  message?: string;
  workType?: WorkType;
  result?: AnalyseResult | null;
  notes?: string;
  questionEdits?: Record<string, string>;
  briefOverrides?: Record<string, string>;
  scopeAdded?: { label: string }[];
}

export default function ElucidApp() {
  const [step, setStep] = useState(0);
  const [booting, setBooting] = useState(true);
  const [revealing, setRevealing] = useState(false);
  const [workType, setWorkType] = useState<WorkType>("video");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<AnalyseResult | null>(null);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("findings");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [questionEdits, setQuestionEdits] = useState<Record<string, string>>({});
  const [briefOverrides, setBriefOverrides] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState("");
  const [scopeMessage, setScopeMessage] = useState("");
  const [scopeResult, setScopeResult] = useState<ScopeResult | null>(null);
  const [scopeAdded, setScopeAdded] = useState<{ label: string }[]>([]);
  const [analysing, setAnalysing] = useState(false);
  const [analysisLeaving, setAnalysisLeaving] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const persist = useCallback(
    (over?: Partial<Session>) => {
      lsSet("elucid.session", {
        message,
        workType,
        result,
        notes,
        questionEdits,
        briefOverrides,
        scopeAdded,
        ...over,
      } satisfies Session);
      try {
        localStorage.setItem("elucid.workType", workType);
      } catch {}
    },
    [message, workType, result, notes, questionEdits, briefOverrides, scopeAdded],
  );

  // Escape clears the selected finding (and its highlight on the message).
  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId]);

  const prevStep = useRef<number | null>(null);

  // Bring each new step's screen to the top after it paints (skip mount/restore and boot).
  useEffect(() => {
    if (prevStep.current === null) {
      prevStep.current = step;
      return;
    }
    if (prevStep.current === step) return;
    prevStep.current = step;
    if (booting) return;
    const raf = requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    });
    return () => cancelAnimationFrame(raf);
  }, [step, booting]);

  // Restore session once on mount (client-only).
  useEffect(() => {
    const saved = lsGet<Session>("elucid.session") ?? {};
    const wtSaved = lsRaw("elucid.workType") as WorkType | null;
    const wt = wtSaved || saved.workType || "video";
    setWorkType(wt);
    setMessage(saved.message || "");
    setResult(saved.result ?? null);
    setQuestionEdits(saved.questionEdits || {});
    setNotes(saved.notes || "");
    setBriefOverrides(saved.briefOverrides || {});
    setScopeAdded(Array.isArray(saved.scopeAdded) ? saved.scopeAdded : []);
    if (saved.result && saved.message) {
      setStep(3);
      setBooting(false);
    } else if (saved.message) {
      setStep(2);
      setBooting(false);
    }
  }, []);

  const qText = useCallback(
    (findingId: string, fallback: string) =>
      questionEdits[findingId] != null ? questionEdits[findingId] : fallback,
    [questionEdits],
  );

  const briefText = useCallback(() => {
    const words: string[] = [];
    (result?.findings ?? []).forEach((f) => {
      if ((f.status === "confirmed" || f.status === "unclear") && f.source_quote && !words.includes(f.source_quote)) {
        words.push(f.source_quote);
      }
    });
    const items = [
      ...(result?.findings ?? []).map((f) => ({ id: f.id, label: f.requirement, status: f.status as string })),
      ...scopeAdded.map((a, i) => ({ id: "scope-" + i, label: a.label, status: "added" })),
    ];
    const checked = (id: string, status: string) => {
      const ov = briefOverrides[id];
      if (ov === "on") return true;
      if (ov === "off") return false;
      return status === "confirmed";
    };
    const conf: string[] = [];
    const tbc: string[] = [];
    items.forEach((it) => (checked(it.id, it.status) ? conf : tbc).push(it.label));
    const qs = result ? result.questions.map((q, i) => `${i + 1}. ${qText(q.findingId, q.text)}`).join("\n") : "";
    return (
      "Client's words\n" +
      words.map((w) => `“${w}”`).join("\n") +
      "\n\nConfirmed by client\n" +
      conf.join("\n") +
      "\n\nTo be confirmed\n" +
      tbc.join("\n") +
      "\n\nYour notes\n" +
      (notes || "") +
      "\n\nQuestions\n" +
      qs
    );
  }, [result, scopeAdded, briefOverrides, notes, qText]);

  const handleAnalyse = async () => {
    if (!message.trim() || analysing) return;
    // Stay on the message step with the full-screen loader until the complete
    // result is ready, so the workspace never paints stale or partial findings.
    setAnalysing(true);
    setAnalysisLeaving(false);
    setActiveTab("findings");
    setSelectedId(null);
    const startedAt = performance.now();

    try {
      try {
        const res = await fetch("/api/analyse", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ workType, message }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Analysis failed");
        }
        setResult(data as AnalyseResult);
        persist({ result: data as AnalyseResult });
      } catch (err) {
        // Fallback to deterministic engine if API is unavailable.
        const r = analyse(workType, message);
        setResult(r);
        persist({ result: r });
        toast(String((err as Error)?.message ?? "API unavailable — using local engine."));
      }

      const elapsed = performance.now() - startedAt;
      if (elapsed < MIN_ANALYSIS_MS) {
        await new Promise((r) => setTimeout(r, MIN_ANALYSIS_MS - elapsed));
      }

      // Reveal the workspace behind the paper-lift exit.
      setStep(3);
      setAnalysisLeaving(true);
    } catch (err) {
      setAnalysing(false);
      toast(String((err as Error)?.message ?? "Analysis failed"));
    }
  };

  const handleSelectFinding = (id: string) => {
    setSelectedId((prev) => (prev === id ? null : id));
    requestAnimationFrame(() => {
      const m = document.querySelector(`mark.hl[data-fid="${id}"]`);
      m?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" });
    });
  };

  const focusQuestion = (findingId: string) => {
    setActiveTab("questions");
    requestAnimationFrame(() => {
      const el = document.getElementById(`q-${findingId}`) as HTMLInputElement | null;
      if (el) {
        el.focus({ preventScroll: true });
        el.select();
        el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" });
      }
    });
  };

  const handleScopeCheck = async () => {
    if (!scopeMessage.trim()) return;
    const confirmed: Finding[] = result ? result.findings.filter((f) => f.status === "confirmed") : [];
    try {
      const res = await fetch("/api/scope-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmedFindings: confirmed, newMessage: scopeMessage }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Scope check failed");
      }
      setScopeResult(data as ScopeResult);
    } catch (err) {
      // Fallback to deterministic engine if API is unavailable.
      setScopeResult(scopeCheck(confirmed, scopeMessage));
      toast(String((err as Error)?.message ?? "API unavailable — using local engine."));
    }
  };

  const handleCopyQuestion = async (quote: string) => {
    await copyText(`Hi, just to confirm — is "${quote}" part of this project, or an addition?`);
    toast("Question copied");
  };

  const handleAddScope = (quote: string) => {
    if (scopeAdded.some((a) => a.label === quote)) return;
    const next = [...scopeAdded, { label: quote }];
    setScopeAdded(next);
    persist({ scopeAdded: next });
    toast("Added to brief");
  };

  const handleShareLink = async () => {
    const link = window.location.origin + window.location.pathname + "?view=client";
    await copyText(link);
    toast("Demo link — works on this device");
  };

  const handleCopyBrief = async () => {
    await copyText(briefText());
    toast("Brief copied");
  };

  const handleNavigate = (n: number) => {
    if (n < step) setStep(n);
  };

  const showApp = !booting || revealing;

  return (
    <>
      {showApp && (
        <>
          <TopBar step={step} onNavigate={handleNavigate} onHome={() => setStep(0)} />
      <main className="wrap">
        {step === 0 && <CoverScreen onStart={() => setStep(1)} />}
        {step === 1 && (
          <StepWorkType
            workType={workType}
            onSelect={(wt) => {
              setWorkType(wt);
              try {
                localStorage.setItem("elucid.workType", wt);
              } catch {}
            }}
            onContinue={() => setStep(2)}
            onExample={() => {
              setMessage(EXAMPLES?.[workType] ?? "");
              setStep(2);
              persist({ message: EXAMPLES?.[workType] ?? "" });
            }}
          />
        )}
        {step === 2 && (
          <StepMessage
            workType={workType}
            message={message}
            onMessageChange={(m) => {
              setMessage(m);
              persist({ message: m });
            }}
            onAnalyse={handleAnalyse}
            onChangeType={() => setStep(1)}
            onClear={() => {
              setMessage("");
              persist({ message: "" });
            }}
            analysing={analysing}
          />
        )}
        {step === 3 && (
          <Workspace
            workType={workType}
            workTypeLabel={RULEBOOKS[workType]?.label}
            message={message}
            result={result}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            selectedId={selectedId}
            onSelectFinding={handleSelectFinding}
            onEditFinding={focusQuestion}
            onAddToQuestions={focusQuestion}
            questionEdits={questionEdits}
            onQuestionEdit={(id, v) => {
              const next = { ...questionEdits, [id]: v };
              setQuestionEdits(next);
              persist({ questionEdits: next });
            }}
            briefOverrides={briefOverrides}
            onToggleBrief={(id, checked) => {
              const next = { ...briefOverrides, [id]: checked ? "on" : "off" };
              setBriefOverrides(next);
              persist({ briefOverrides: next });
            }}
            notes={notes}
            onNotesChange={(n) => {
              setNotes(n);
              persist({ notes: n });
            }}
            scopeAdded={scopeAdded}
            onAddScope={handleAddScope}
            scopeMessage={scopeMessage}
            onScopeMessageChange={setScopeMessage}
            scopeResult={scopeResult}
            onScopeCheck={handleScopeCheck}
            onClearScope={() => {
              setScopeMessage("");
              setScopeResult(null);
            }}
            onCopyQuestion={handleCopyQuestion}
            analysing={analysing}
            onCopyBrief={handleCopyBrief}
            onShareLink={handleShareLink}
            onToast={toast}
          />
        )}
      </main>
          <div className={"toast" + (toastMsg ? " show" : "")} role="status" aria-live="polite">
            {toastMsg}
          </div>
        </>
      )}
      {booting && (
        <LoadingScreen onReveal={() => setRevealing(true)} onDone={() => setBooting(false)} />
      )}
      {analysing && (
        <AnalysisLoader
          leaving={analysisLeaving}
          onExited={() => {
            setAnalysing(false);
            setAnalysisLeaving(false);
          }}
        />
      )}
    </>
  );
}
