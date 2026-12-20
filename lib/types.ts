export type WorkType = "video" | "graphic" | "web" | "other";

export type FindingStatus = "confirmed" | "unclear" | "missing";
export type Priority = "high" | "medium" | "low";
export type Category = "deliverable" | "constraint" | "date" | "responsibility" | "feature";

export interface Finding {
  id: string;
  category: Category;
  requirement: string;
  status: FindingStatus;
  source_quote: string | null;
  source_start: number | null;
  source_end: number | null;
  reason: string;
  priority: Priority;
  provenance: string;
  decisionId: string | null;
}

export interface Decision {
  id: string;
  label: string;
  priority: Priority;
  category?: Category;
  keywords: string[];
  vagueTerms?: string[];
  question: string;
  riskReason: string;
}

export interface VagueTerm {
  term: string;
  meaning: string;
  question: string;
}

export interface Rulebook {
  label: string;
  tagline: string;
  decisions: Decision[];
  vagueTerms: VagueTerm[];
}

export interface AnalyseResult {
  findings: Finding[];
  score: { resolved: number; total: number };
  risks: { findingId: string; label: string; priority: Priority; reason: string; question: string }[];
  questions: { findingId: string; label: string; priority: Priority; text: string }[];
  conflicts: { title: string; detail: string }[];
}

export interface ScopeResult {
  outOfScope: { quote: string; reason: string; source_start: number; source_end: number }[];
  withinScope: string[];
}

export interface AnalyseRequest {
  workType: WorkType;
  message: string;
}

export interface ScopeCheckRequest {
  confirmedFindings: Finding[];
  newMessage: string;
}
