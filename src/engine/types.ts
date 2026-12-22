export type Severity = "critical" | "high" | "medium" | "low" | "info";
export const SEVERITIES: Severity[] = ["critical", "high", "medium", "low", "info"];
export const severityRank = (s: Severity) => SEVERITIES.indexOf(s);

/** The six specialist reviewers, plus the deterministic pipeline-security engine. */
export type AgentId = "security" | "bugs" | "performance" | "readability" | "practices" | "docs" | "pipeline";

export const AGENTS: { id: AgentId; name: string; focus: string }[] = [
  { id: "security", name: "Security", focus: "Injection, SSRF, path traversal, secrets, weak crypto" },
  { id: "bugs", name: "Bugs", focus: "Lost promises, swallowed errors, wrong conditions" },
  { id: "performance", name: "Performance", focus: "Queries in loops, blocking I/O, quadratic work" },
  { id: "readability", name: "Readability", focus: "Complexity, nesting, leftover debug code" },
  { id: "practices", name: "Practices", focus: "Test gaps, unsafe defaults, risky dependencies" },
  { id: "docs", name: "Docs", focus: "Undocumented configuration and public API changes" },
  { id: "pipeline", name: "Pipeline", focus: "GitHub Actions, Dockerfiles, lockfiles" },
];

export type PolicyAction = "block" | "warn" | "off";
/** Per-rule overrides. A rule that is not listed uses its default action. */
export type Policy = Record<string, PolicyAction>;

export interface TraceStep {
  line: number;
  note: string;
}

export type VerificationStatus = "verified" | "refuted" | "unverified";
export interface Verification {
  status: VerificationStatus;
  /** rule: proven by the analyser. evidence: checked against the diff. skeptic: argued by a second model. */
  method: "rule" | "evidence" | "skeptic";
  reason: string;
}

export interface Finding {
  id: string;
  agent: AgentId;
  source: "static" | "llm";
  ruleId?: string;
  severity: Severity;
  title: string;
  message: string;
  file: string;
  line: number;
  /** Verbatim source at `line`. For LLM findings, the quote the model gave. */
  evidence: string;
  suggestion?: string;
  cwe?: string;
  /** How an untrusted value travels from its source to the sink. */
  trace?: TraceStep[];
  flaggedBy: AgentId[];
  /** 0-100 */
  confidence: number;
  action?: Exclude<PolicyAction, "off">;
  verification: Verification;
}

/** What a rule reports before the pipeline gives it an id, a policy and a verification. */
export interface RawFinding {
  ruleId: string;
  file: string;
  line: number;
  message: string;
  evidence?: string;
  severity?: Severity;
  suggestion?: string;
  trace?: TraceStep[];
  /** Softer than the rule's default, for cases the rule can see are less serious. */
  action?: "warn";
}

export interface Rule {
  id: string;
  agent: AgentId;
  title: string;
  severity: Severity;
  action: Exclude<PolicyAction, "off">;
  cwe?: string;
  why: string;
  fix: string;
}

export interface SourceFile {
  path: string;
  content: string;
}

export type Verdict = "approve" | "comment" | "request_changes";

export interface RiskFactor {
  label: string;
  points: number;
  max: number;
  detail: string;
}

export interface BlastNode {
  path: string;
  /** 0 = changed in this pull request, 1 = imports a changed file, and so on. */
  depth: number;
  via?: string;
}

export interface BlastRadius {
  indexedFiles: number;
  nodes: BlastNode[];
  /** Dependents found, including any beyond the list above. */
  total: number;
}

export interface AgentReport {
  agent: AgentId;
  status: "completed" | "failed" | "skipped";
  /** Rules and, with a key, the model that produced the findings. */
  engine: "static" | "static+llm";
  findings: number;
  durationMs: number;
  error?: string;
}

export interface ReviewReport {
  schema: 1;
  id: string;
  createdAt: string;
  target: {
    kind: "pull" | "diff";
    title: string;
    url?: string;
    owner?: string;
    repo?: string;
    number?: number;
    author?: string;
    headSha?: string;
  };
  stats: { files: number; additions: number; deletions: number };
  files: { path: string; status: string; additions: number; deletions: number }[];
  verdict: Verdict;
  confidence: number;
  risk: { score: number; level: "low" | "moderate" | "high" | "severe"; factors: RiskFactor[] };
  summary: string;
  topActions: string[];
  findings: Finding[];
  agents: AgentReport[];
  verifier: { checked: number; verified: number; refuted: number; unverified: number; merged: number };
  blast?: BlastRadius;
  model?: { provider: string; model: string };
  /** Anything that made this review less than complete, in plain words. */
  notices: string[];
  durationMs: number;
  /** Diff excerpts for the files that have findings, so a report reads on its own. */
  excerpts: Record<string, { n: number; kind: "ctx" | "add"; text: string }[]>;
}
