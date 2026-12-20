"use client";

import { useEffect, useState } from "react";
import type { Finding } from "@/lib/types";
import { HighlightedMessage } from "@/components/Highlight";
import { Icon } from "@/components/icons";
import { TopBar } from "@/components/Stepper";

export interface ClientQuestion {
  label: string;
  text: string;
  kind?: string;
  choices?: string[];
}

export interface ClientData {
  message: string;
  workType: string;
  questions: ClientQuestion[];
  findings?: Finding[];
  score?: { resolved: number; total: number };
}

function kindFor(label: string): { kind: string; choices?: string[] } {
  const l = (label || "").toLowerCase();
  if (l.includes("deadline") || l.includes("date")) return { kind: "date" };
  if (l.includes("platform")) return { kind: "choice", choices: ["YouTube", "Instagram", "TikTok", "Website", "Other"] };
  if (l.includes("footage")) return { kind: "choice", choices: ["I will supply", "Freelancer sources"] };
  return { kind: "text" };
}

function hasAnswer(answers: Record<string, string>) {
  return Object.values(answers).some((v) => typeof v === "string" && v.trim().length > 0);
}

export function ClientConfirm({ data }: { data: ClientData | null }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [savedNote, setSavedNote] = useState(false);
  const [error, setError] = useState(false);
  const [sessionData, setSessionData] = useState<ClientData | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("elucid.clientAnswers");
      if (raw) setAnswers(JSON.parse(raw) as Record<string, string>);
    } catch {}
    // Demo fallback: no ?d= payload, so use the last analysis saved on this device.
    if (!data) {
      try {
        const raw = localStorage.getItem("elucid.session");
        const s = raw ? JSON.parse(raw) : null;
        if (s?.result?.questions) {
          setSessionData({
            message: s.message,
            workType: s.workType,
            findings: s.result.findings,
            score: s.result.score,
            questions: s.result.questions.map((q: { findingId?: string; label: string; text: string }) => ({
              label: q.label,
              text: s.questionEdits?.[q.findingId ?? ""] ?? q.text,
              ...kindFor(q.label),
            })),
          });
        }
      } catch {}
    }
  }, [data]);

  data = data ?? sessionData;

  const persist = (next: Record<string, string>) => {
    setAnswers(next);
    if (hasAnswer(next)) setError(false);
    try {
      localStorage.setItem("elucid.clientAnswers", JSON.stringify(next));
    } catch {}
  };

  if (!data) {
    return (
      <>
        <TopBar client />
        <main className="wrap screen-enter">
          <div className="empty-state">Ask your freelancer to share a fresh link.</div>
          <p className="foot-note">Elucid can be wrong. Check every finding against the message.</p>
        </main>
      </>
    );
  }

  const questions = data.questions || [];
  const findings = data.findings ?? [];
  const score = data.score ?? { resolved: 0, total: 0 };
  const pct = score.total ? Math.round((100 * score.resolved) / score.total) : 0;
  const openCount = findings.filter((f) => f.status === "unclear" || f.status === "missing").length;
  const confirmedCount = findings.filter((f) => f.status === "confirmed").length;

  const onConfirm = () => {
    if (questions.length > 0 && !hasAnswer(answers)) {
      setError(true);
      setDone(false);
      return;
    }
    setError(false);
    persist(answers);
    setDone(true);
  };

  return (
    <>
      <TopBar client />
      <main className="wrap screen-enter">
        <h1 className="screen-title">Confirm your project details</h1>
        <p className="screen-sub">Answer a few questions so your freelancer can start. No account needed.</p>
        <div className="workspace">
          <section className="msg-card">
            <h3>Your original message</h3>
            <div className="highlighted-text">
              <HighlightedMessage message={data.message || ""} findings={findings} />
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
          </section>
          <div className="main-col">
            <div className="score-card">
              <p>
                {score.resolved} of {score.total} decisions resolved
              </p>
              <div
                className="score-bar"
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Decisions resolved"
              >
                <div className="score-fill amber" style={{ width: pct + "%" }} />
              </div>
              {findings.length ? (
                <p className="score-meta" style={{ margin: "12px 0 0" }}>
                  <small>
                    {openCount} open decisions · {confirmedCount} confirmed
                  </small>
                </p>
              ) : null}
            </div>

            {done ? (
              <div className="banner-warn" role="status">
                <Icon name="check" size={18} />
                <div>
                  <strong>Thanks — your answers are saved.</strong>
                  {questions.map((q, i) => (
                    <p key={i}>
                      {q.label}: {answers["q" + i] || "—"}
                    </p>
                  ))}
                  <p className="input-hint">
                    (demo — stored on this device; shown to freelancer as client-confirmed)
                  </p>
                  <button type="button" className="btn-link" onClick={() => setDone(false)}>
                    Edit answers
                  </button>
                </div>
              </div>
            ) : (
              <>
                {questions.length ? (
                  questions.map((q, i) => {
                    const key = "q" + i;
                    const val = answers[key] ?? "";
                    const inferred = kindFor(q.label);
                    const kind = q.kind || inferred.kind;
                    const choices = q.choices || inferred.choices || [];
                    const fieldId = `confirm-${key}`;
                    return (
                      <div className="confirm-row" key={key}>
                        <span className="q-num" aria-hidden="true">
                          #{i + 1}
                        </span>
                        <span className="q-label">{q.label}</span>
                        <p className="confirm-q">{q.text}</p>
                        <span style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                          {kind === "date" ? (
                            <>
                              <label htmlFor={fieldId} className="sr-only">
                                {q.label}
                              </label>
                              <Icon name="calendar" size={18} />
                              <input
                                id={fieldId}
                                type="date"
                                className="q-input"
                                value={val}
                                onChange={(e) => persist({ ...answers, [key]: e.target.value })}
                              />
                            </>
                          ) : kind === "choice" ? (
                            <span className="chip-group" role="group" aria-label={q.label}>
                              {choices.map((c) => (
                                <button
                                  key={c}
                                  type="button"
                                  className={"chip" + (val === c ? " on" : "")}
                                  aria-pressed={val === c}
                                  onClick={() => persist({ ...answers, [key]: c })}
                                >
                                  {c}
                                </button>
                              ))}
                            </span>
                          ) : (
                            <>
                              <label htmlFor={fieldId} className="sr-only">
                                {q.label}
                              </label>
                              <textarea
                                id={fieldId}
                                className="q-input"
                                rows={2}
                                placeholder="Your answer…"
                                value={val}
                                onChange={(e) => persist({ ...answers, [key]: e.target.value })}
                              />
                            </>
                          )}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <p className="empty-state">No questions right now. You can confirm your details below.</p>
                )}
                <div className="actions-row" style={{ marginTop: 0 }}>
                  <button type="button" className="btn-primary" onClick={onConfirm}>
                    Confirm details <Icon name="arrow" size={16} />
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      persist(answers);
                      setSavedNote(true);
                      setTimeout(() => setSavedNote(false), 2000);
                    }}
                  >
                    Save and finish later
                  </button>
                </div>
                {error ? (
                  <p className="input-hint" role="alert" style={{ color: "var(--danger, #A23B2A)", fontWeight: 600 }}>
                    Answer at least one question before confirming.
                  </p>
                ) : null}
                {savedNote ? (
                  <p className="fine-print" role="status">
                    Saved
                  </p>
                ) : null}
              </>
            )}
          </div>
        </div>
        <p className="foot-note">Elucid can be wrong. Check every finding against the message.</p>
      </main>
    </>
  );
}
