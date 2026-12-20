import { RULEBOOKS } from "./rulebooks";
import type {
  AnalyseResult, Decision, Finding, Priority, ScopeResult, VagueTerm, WorkType,
} from "./types";

const SCOPE_KEYWORDS = ["instagram", "tiktok cut", "youtube cut", "subtitles", "captions", "logo animation", "animation", "intro", "outro", "voiceover", "translation", "extra page", "landing page", "blog", "booking", "payment", "shop", "seo", "extra revision", "rush", "print", "merchandise", "logo"];

export const EXAMPLES: Record<WorkType, string> = {
  video: "Hi! Need a cool, snappy video for our new product, ASAP. Make it feel premium. Thanks!",
  graphic: "Hi! We need a premium logo and a few social posts for our cafe. Make it modern and minimal, ASAP. Thanks!",
  web: "Hi, we need a modern, fast website for our studio. Keep it clean and simple, ready soon. Thanks!",
  other: "Hi! Can you help with this? We need it done soon, make it look professional. Thanks!",
};

function escRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// First case-insensitive match of any phrase, in original text.
function findIn(text: string, phrases: string[]): [string, number] | null {
  let best: [string, number] | null = null;
  for (const p of phrases) {
    const m = new RegExp(escRe(p), "i").exec(text);
    if (m && (!best || m.index < best[1] || (m.index === best[1] && m[0].length > best[0].length)))
      best = [m[0], m.index];
  }
  return best;
}

type InternalFinding = Finding & { _vague?: VagueTerm };

export function analyse(workType: WorkType, message: string): AnalyseResult {
  const pack = RULEBOOKS[workType] || RULEBOOKS.other;
  const text = message || "";
  let seq = 0;
  const nextId = (): string => {
    seq++;
    return "req_" + ("00" + seq).slice(-3);
  };

  const findings: InternalFinding[] = [];

  if (workType === "other" || !pack.decisions.length) {
    // Classify-only: each substantive sentence becomes a confirmed finding.
    for (const raw of text.split(/[.!?]+/)) {
      const s = raw.trim();
      if (s.length <= 12) continue;
      const at = text.indexOf(s);
      findings.push({
        id: nextId(), category: "deliverable", requirement: s.slice(0, 60), status: "confirmed",
        source_quote: s, source_start: at, source_end: at + s.length,
        reason: "Client stated this explicitly.", priority: "medium", provenance: "client_wording", decisionId: null,
      });
    }
  } else {
    const confirmedSpans: [number, number][] = [];
    for (const d of pack.decisions) {
      const hit = findIn(text, d.keywords);
      if (hit) {
        confirmedSpans.push([hit[1], hit[1] + hit[0].length]);
        findings.push({
          id: nextId(), category: d.category!, requirement: d.label, status: "confirmed",
          source_quote: hit[0], source_start: hit[1], source_end: hit[1] + hit[0].length,
          reason: "Client stated this explicitly.", priority: d.priority, provenance: "client_wording", decisionId: d.id,
        });
        continue;
      }
      const vhit = findIn(text, d.vagueTerms || []);
      if (vhit) {
        findings.push({
          id: nextId(), category: d.category!, requirement: d.label, status: "unclear",
          source_quote: vhit[0], source_start: vhit[1], source_end: vhit[1] + vhit[0].length,
          reason: `The wording '${vhit[0]}' could mean different things — worth clarifying.`,
          priority: d.priority, provenance: "client_wording", decisionId: d.id,
        });
        continue;
      }
      findings.push({
        id: nextId(), category: d.category!, requirement: d.label, status: "missing",
        source_quote: null, source_start: null, source_end: null,
        reason: "Not mentioned in the client's message.", priority: d.priority, provenance: "client_wording", decisionId: d.id,
      });
    }

    // A pack's vague terms are findings of their own, unless the term is
    // already inside a confirmed quote for the same decision.
    for (const v of pack.vagueTerms || []) {
      const m = new RegExp("\\b" + escRe(v.term) + "\\b", "i").exec(text);
      if (!m) continue;
      const inside = confirmedSpans.some((sp) => m.index >= sp[0] && m.index + m[0].length <= sp[1]);
      if (inside) continue;
      // Skip if this exact span already became an unclear decision finding.
      if (findings.some((f) => f.source_start === m.index)) continue;
      findings.push({
        id: nextId(), category: "constraint", requirement: "'" + v.term + "'", status: "unclear",
        source_quote: m[0], source_start: m.index, source_end: m.index + m[0].length,
        reason: `The wording '${m[0]}' could mean different things: ${v.meaning}.`,
        priority: "low", provenance: "client_wording", decisionId: null, _vague: v,
      });
    }
  }

  const resolved = findings.filter((f) => f.status === "confirmed" && (workType === "other" || f.decisionId)).length;
  const total = workType === "other" ? findings.length : pack.decisions.length;

  const rank: Record<Priority, number> = { high: 0, medium: 1, low: 2 };
  const open = findings
    .filter((f) => f.status !== "confirmed")
    .sort((a, b) => rank[a.priority] - rank[b.priority]);

  const decisionOf = (f: Finding): Decision | null =>
    pack.decisions.filter((d) => d.id === f.decisionId)[0] || null;
  const questionFor = (f: InternalFinding): string => {
    const d = decisionOf(f);
    if (f._vague) return f._vague.question.replace("{term}", f._vague.term);
    if (d) return d.question;
    const v = (pack.vagueTerms || []).filter((x) => "'" + x.term + "'" === f.requirement)[0];
    return v ? v.question.replace("{term}", v.term) : `Can you clarify '${f.requirement}'?`;
  };

  const risks = open.map((f) => {
    const d = decisionOf(f);
    return { findingId: f.id, label: f.requirement, priority: f.priority, reason: d ? d.riskReason : f.reason, question: questionFor(f) };
  });
  const questions = open.map((f) => ({
    findingId: f.id, label: f.requirement, priority: f.priority, text: questionFor(f),
  }));

  // Conflicts: suggest a tension, never an impossibility.
  const conflicts: AnalyseResult["conflicts"] = [];
  const rushHit = findIn(text, ["asap", "urgent", "today", "this weekend"]);
  const premiumHit = findIn(text, ["premium", "high-end", "high quality", "cinematic", "high-quality"]);
  if (rushHit && premiumHit) {
    conflicts.push({
      title: "Possible contradiction",
      detail: `"${rushHit[0]}" and "${premiumHit[0]}" can pull in different directions. Check with the client.`,
    });
  }
  const laterHit = findIn(text, ["next month", "content next week", "after launch", "content later"]);
  const nearHit = findIn(text, ["this week", "friday", "tomorrow", "asap", "today"]);
  if (laterHit && nearHit) {
    conflicts.push({
      title: "Possible timeline clash",
      detail: `"${laterHit[0]}" may not be ready in time for "${nearHit[0]}". Check with the client.`,
    });
  }

  findings.forEach((f) => { delete f._vague; });
  return { findings, score: { resolved, total }, risks, questions, conflicts };
}

export function scopeCheck(confirmedFindings: Finding[], newMessage: string): ScopeResult {
  const text = newMessage || "";
  const confirmedText = (confirmedFindings || [])
    .map((f) => ((f.requirement || "") + " " + (f.source_quote || "")).toLowerCase())
    .join(" ");
  const clauses = text
    .split(/[?.,;]+|\band also\b|\balso\b/i)
    .map((c) => c.trim())
    .filter(Boolean);

  const outOfScope: ScopeResult["outOfScope"] = [];
  const withinScope: string[] = [];
  const seen = new Set<string>();
  for (const clause of clauses) {
    const lower = clause.toLowerCase();
    const hasKw = SCOPE_KEYWORDS.some((k) => lower.indexOf(k) !== -1);
    if (!hasKw) continue;
    const at = text.indexOf(clause);
    const words = lower.split(/[^a-z0-9]+/).filter((w) => w.length > 2);
    const covered = words.some((w) => confirmedText.indexOf(w) !== -1);
    if (seen.has(clause)) continue;
    seen.add(clause);
    if (covered) {
      withinScope.push(clause);
    } else {
      const first = (confirmedFindings || []).filter((f) => f.status === "confirmed")[0];
      outOfScope.push({
        quote: clause, source_start: at, source_end: at + clause.length,
        reason: first
          ? `Not in the confirmed scope. Only ${first.requirement} is confirmed.`
          : "New deliverable, not mentioned before.",
      });
    }
  }
  return { outOfScope, withinScope };
}
