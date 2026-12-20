type QuoteFinding = {
  id: string;
  source_quote: string | null;
  source_start: number | null;
  source_end: number | null;
};

export function HighlightedMessage({
  message,
  findings,
  selectedId,
  onSelect,
}: {
  message: string;
  findings: QuoteFinding[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}) {
  const msg = message || "";
  const quoted = (findings || [])
    .filter((f) => f.source_quote)
    .slice()
    .sort((a, b) => (a.source_start ?? 0) - (b.source_start ?? 0));

  const marks: { s: number; e: number; id: string }[] = [];
  let lastEnd = -1;
  for (const f of quoted) {
    const quote = f.source_quote as string;
    let s = f.source_start;
    let e = f.source_end;
    if (typeof s !== "number" || typeof e !== "number" || msg.slice(s, e) !== quote) {
      const i = msg.indexOf(quote);
      if (i < 0) continue;
      s = i;
      e = i + quote.length;
    }
    if (s < lastEnd) continue;
    lastEnd = e;
    marks.push({ s, e, id: f.id });
  }

  const parts: { text: string; fid?: string }[] = [];
  let pos = 0;
  for (const m of marks) {
    if (m.s > pos) parts.push({ text: msg.slice(pos, m.s) });
    parts.push({ text: msg.slice(m.s, m.e), fid: m.id });
    pos = m.e;
  }
  if (pos < msg.length) parts.push({ text: msg.slice(pos) });

  return (
    <>
      {parts.map((p, i) =>
        p.fid ? (
          <mark
            key={i}
            className={"hl" + (p.fid === selectedId ? " active" : "")}
            data-fid={p.fid}
            onClick={onSelect ? () => onSelect(p.fid as string) : undefined}
            style={onSelect ? { cursor: "pointer" } : undefined}
          >
            {p.text}
          </mark>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </>
  );
}
