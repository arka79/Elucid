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

export function ClientConfirm({ data }: { data: ClientData | null }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [savedNote, setSavedNote] = useState(false);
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
    try {
      localStorage.setItem("elucid.clientAnswers", JSON.stringify(next));
    } catch {}
  };

  if (!data) {
    return (
      <>
        <TopBar client />
        <main className="wrap">
          <div className="empty-state">Ask your freelancer to share a fresh link.</div>
          <p className="foot-note">Elucid can be wrong. Check every finding against the message.</p>
        </main>
      </>
    );
  }

  const score = data.score ?? { resolved: 0, total: 0 };
  const pct = score.total ? Math.round((100 * score.resolved) / score.total) : 0;

  return (
    <>
      <TopBar client />
      <main className="wrap">
        <h1 className="screen-title">Confirm your project details</h1>
        <p className="screen-sub">Answer a few questions so your freelancer can start. No account needed.</p>
        <div className="workspace">
          <section className="msg-card">
            <h3>Your original message</h3>
            <div className="highlighted-text">
              <HighlightedMessage message={data.message || ""} findings={data.findings ?? []} />
            </div>
          </section>
          <main className="main-col">
            <div className="score-card">
              <p>
                {score.resolved} of {score.total} decisions resolved
              </p>
              <div className="score-bar">
                <div className="score-fill amber" style={{ width: pct + "%" }} />
              </div>
            </div>
            {(data.questions || []).map((q, i) => {
              const key = "q" + i;
              const val = answers[key] ?? "";
              const inferred = kindFor(q.label);
              const kind = q.kind || inferred.kind;
              const choices = q.choices || inferred.choices || [];
              return (
                <div className="confirm-row" key={key}>
                  <span className="q-num">#{i + 1}</span>
                  <span className="q-label">{q.label}</span>
                  <p className="confirm-q">{q.text}</p>
                  <span>
                    {kind === "date" ? (
                      <>
                        <Icon name="calendar" size={18} />
                        <input
                          type="date"
                          className="q-input"
                          value={val}
                          onChange={(e) => persist({ ...answers, [key]: e.target.value })}
                        />
                      </>
                    ) : kind === "choice" ? (
                      <span className="chip-group">
                        {choices.map((c) => (
                          <button
                            key={c}
                            type="button"
                            className={"chip" + (val === c ? " on" : "")}
                            onClick={() => persist({ ...answers, [key]: c })}
                          >
                            {c}
                          </button>
                        ))}
                      </span>
                    ) : (
                      <textarea
                        className="q-input"
                        rows={2}
                        placeholder="Your answer…"
                        value={val}
                        onChange={(e) => persist({ ...answers, [key]: e.target.value })}
                      />
                    )}
                  </span>
                </div>
              );
            })}
            <div className="actions-row">
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  persist(answers);
                  setDone(true);
                }}
              >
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
            {savedNote ? <p className="fine-print">Saved</p> : null}
            {done ? (
              <div className="banner-warn">
                ✓ Thanks — your answers are saved.
                {(data.questions || []).map((q, i) => (
                  <p key={i}>
                    {q.label}: {answers["q" + i] || "—"}
                  </p>
                ))}
                <p className="fine-print">(demo — stored on this device; shown to freelancer as client-confirmed)</p>
              </div>
            ) : null}
          </main>
        </div>
        <p className="foot-note">Elucid can be wrong. Check every finding against the message.</p>
      </main>
    </>
  );
}
