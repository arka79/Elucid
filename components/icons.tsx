export type IconName =
  | "clapper" | "pen" | "code" | "dots" | "check" | "question" | "pencil"
  | "copy" | "download" | "arrow" | "chevron" | "pin" | "shield" | "info" | "warn"
  | "calendar" | "quote" | "clip" | "ring";

const PATHS: Record<IconName, React.ReactNode> = {
  clapper: <path d="M3 9h18v11H3zM3 9l2-5h16l-2 5M7 4l3 5M12 4l3 5M17 4l2 5" />,
  pen: <path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19l-4 1zM14.5 6.5l3 3" />,
  code: <path d="M8 6l-6 6 6 6M16 6l6 6-6 6M13 4l-2 16" />,
  dots: (
    <>
      <circle cx="5" cy="12" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="1.3" fill="currentColor" stroke="none" />
    </>
  ),
  check: <path d="M4 12.5l5 5L20 6.5" />,
  question: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5A2.5 2.5 0 1112 12.5V14" />
      <circle cx="12" cy="17" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  pencil: <path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19l-4 1z" />,
  copy: <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 012-2h9" /></>,
  download: <path d="M12 3v12M6 10l6 6 6-6M4 21h16" />,
  arrow: <path d="M4 12h16M14 6l6 6-6 6" />,
  chevron: <path d="M6 9l6 6 6-6" />,
  pin: <><path d="M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  shield: <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><circle cx="12" cy="8" r="0.9" fill="currentColor" stroke="none" /></>,
  warn: (
    <>
      <path d="M10.3 3.9 2.4 17.6A2 2 0 0 0 4.1 20.6h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
      <path d="M12 9.5V14" />
      <circle cx="12" cy="17" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  quote: <path d="M5 7h6v6H7c0 3 1 4 3 5M14 7h6v6h-4c0 3 1 4 3 5" fill="currentColor" stroke="none" />,
  clip: <><rect x="6" y="4" width="12" height="17" rx="2" /><path d="M9 4a3 3 0 016 0M9 11h6M9 15h4" /></>,
  ring: <circle cx="12" cy="12" r="7" />,
};

export function Icon({
  name,
  size = 18,
  style,
}: {
  name: IconName;
  size?: number;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={style}
    >
      {PATHS[name]}
    </svg>
  );
}

export function Pill({ priority }: { priority?: string }) {
  const p = priority === "high" || priority === "medium" ? priority : "low";
  const label = p === "high" ? "High priority" : p === "medium" ? "Medium priority" : "Low priority";
  return <span className={"pill " + p}>{label}</span>;
}
