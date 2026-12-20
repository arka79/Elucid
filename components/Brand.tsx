/* Aperture mark: three coloured quarters, a quiet gap quarter, ink pupil. */
export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <g fill="none" strokeWidth={6.6}>
        <path d="M20 5 A15 15 0 0 1 33.1 17.2" stroke="var(--lavender)" />
        <path d="M33.1 22.8 A15 15 0 0 1 20 35" stroke="var(--coral)" />
        <path d="M20 35 A15 15 0 0 1 6.9 22.8" stroke="var(--green)" />
        <path d="M6.9 17.2 A15 15 0 0 1 20 5" stroke="var(--ink)" strokeWidth={1.6} opacity={0.4} />
      </g>
      <circle cx="20" cy="20" r="5.2" fill="var(--ink)" />
      <circle cx="18.2" cy="18.2" r="1.5" fill="var(--surface)" />
    </svg>
  );
}

export function Brand({ className = "" }: { className?: string }) {
  return (
    <span className={"brand-lockup" + (className ? ` ${className}` : "")}>
      <BrandMark className="brand-mark" />
      <span className="brand-text">Elucid</span>
    </span>
  );
}
