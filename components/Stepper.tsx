const LABELS = ["Work type", "Message", "Analysis"];

export function Stepper({
  step,
  onNavigate,
}: {
  step: number;
  onNavigate?: (n: number) => void;
}) {
  const progress = step <= 1 ? "0%" : step === 2 ? "50%" : "100%";
  return (
    <nav className="stepper" aria-label="Progress">
      <div className="step-count">Step {step} of 3</div>
      <div className="step-track" style={{ "--step-progress": progress } as React.CSSProperties}>
        {LABELS.map((label, i) => {
          const n = i + 1;
          const done = n < step;
          const cur = n === step;
          return (
            <span key={label} className="step-item">
              <button
                type="button"
                className={"step-dot" + (done ? " done" : cur ? " current" : " todo")}
                disabled={!done}
                onClick={() => done && onNavigate?.(n)}
                aria-label={done ? `Back to step ${n}: ${label}` : label}
              />
              {/* the tick is drawn by CSS (.step-dot.done::after) */}
              <span
                className={"step-label" + (cur ? " active" : done ? " done" : "")}
                aria-current={cur ? "step" : undefined}
              >
                {label}
              </span>
            </span>
          );
        })}
      </div>
    </nav>
  );
}

export function TopBar({
  step,
  onNavigate,
  client,
}: {
  step?: number;
  onNavigate?: (n: number) => void;
  client?: boolean;
}) {
  return (
    <header className="topbar">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" className="brand" alt="Elucid" width={121} height={34} />
      {client ? (
        <span className="topbar-note">Shared by your freelancer</span>
      ) : (
        <Stepper step={step ?? 1} onNavigate={onNavigate} />
      )}
    </header>
  );
}
