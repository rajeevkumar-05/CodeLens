import type { DiffFile } from "./diff";
import { isGenerated, isLockfile, isSource, isTest, SENSITIVE } from "./paths";
import type { BlastRadius, Finding, ReviewReport, RiskFactor, Severity, Verdict } from "./types";

export const live = (findings: Finding[]) => findings.filter((f) => f.verification.status !== "refuted");
export const countBySeverity = (findings: Finding[]): Record<Severity, number> => {
  const out: Record<Severity, number> = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
  for (const f of findings) out[f.severity]++;
  return out;
};
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * The verdict follows fixed rules, so a model can never talk a review into
 * approving a critical finding: blocking or critical means request changes,
 * and anything high keeps it from being approved.
 */
export function decideVerdict(findings: Finding[]): Verdict {
  const open = live(findings);
  const proven = open.filter((f) => f.verification.status === "verified");
  if (proven.some((f) => f.severity === "critical" || f.action === "block")) return "request_changes";
  if (open.some((f) => f.severity === "critical" || f.severity === "high")) return proven.filter((f) => f.severity === "high").length >= 2 ? "request_changes" : "comment";
  return open.some((f) => f.severity === "medium") ? "comment" : "approve";
}

export function assessRisk(diff: DiffFile[], findings: Finding[], blast?: BlastRadius): ReviewReport["risk"] {
  const factors: RiskFactor[] = [];
  const counts = countBySeverity(live(findings));
  const f = Math.min(45, counts.critical * 30 + counts.high * 14 + counts.medium * 5 + counts.low);
  factors.push({ label: "Open findings", points: f, max: 45, detail: f ? `${plural(counts.critical, "critical", "critical")}, ${counts.high} high, ${counts.medium} medium, ${counts.low} low` : "None" });

  const dependents = blast?.total ?? 0;
  const reach = blast ? Math.min(20, Math.round(6 * Math.log2(1 + dependents / 2))) : 0;
  factors.push({ label: "Blast radius", points: reach, max: 20, detail: blast ? `${plural(dependents, "file")} depend on what changed` : "Not available for a pasted diff" });

  const areas = new Map<string, string>();
  for (const d of diff) if (!isTest(d.path)) for (const s of SENSITIVE) if (s.re.test(d.path) && !areas.has(s.label)) areas.set(s.label, d.path);
  const sensitive = Math.min(15, areas.size * 8);
  factors.push({ label: "Sensitive areas", points: sensitive, max: 15, detail: areas.size ? [...areas.keys()].join(", ") : "None touched" });

  const own = diff.filter((d) => !isLockfile(d.path) && !isGenerated(d.path));
  const lines = own.reduce((n, d) => n + d.additions + d.deletions, 0);
  const size = Math.min(12, Math.round(lines / 60));
  factors.push({ label: "Size", points: size, max: 12, detail: `${plural(lines, "changed line")} in ${plural(own.length, "file")}` });

  const code = own.filter((d) => isSource(d.path) && !isTest(d.path)).reduce((n, d) => n + d.additions, 0);
  const tests = own.filter((d) => isTest(d.path)).reduce((n, d) => n + d.additions, 0);
  const gap = code < 20 ? 0 : tests === 0 ? 8 : tests / code < 0.2 ? 4 : 0;
  factors.push({ label: "Tests", points: gap, max: 8, detail: code < 20 ? "Little source code changed" : tests ? `${plural(tests, "test line")} for ${plural(code, "source line")}` : "No test changed" });

  const score = factors.reduce((n, x) => n + x.points, 0);
  return { score, level: score >= 65 ? "severe" : score >= 40 ? "high" : score >= 20 ? "moderate" : "low", factors };
}

export function summarize(diff: DiffFile[], findings: Finding[], verdict: Verdict, blast?: BlastRadius): { summary: string; topActions: string[] } {
  const open = live(findings);
  const counts = countBySeverity(open);
  const size = `${plural(diff.length, "file")}, +${diff.reduce((n, f) => n + f.additions, 0)} −${diff.reduce((n, f) => n + f.deletions, 0)}`;
  const found = (["critical", "high", "medium", "low"] as const).filter((s) => counts[s]).map((s) => `${counts[s]} ${s}`);
  const parts = [`This change touches ${size}.`];
  if (!open.length) parts.push("The reviewers raised nothing that held up.");
  else {
    parts.push(`${plural(open.length, "finding")} held up: ${found.join(", ")}.`);
    const top = open[0];
    const lower = /^[A-Z][a-z]/.test(top.title) && !/^Math/.test(top.title) ? top.title[0].toLowerCase() + top.title.slice(1) : top.title;
    if (counts.critical + counts.high) parts.push(`Start at ${top.file}:${top.line}: ${lower}.`);
  }
  if (blast && blast.total >= 5) parts.push(`${blast.total} other files depend on the changed code.`);
  if (verdict === "approve" && open.length) parts.push("Nothing here should hold up the merge.");
  const seen = new Set<string>();
  const topActions = open
    .filter((f) => f.severity !== "low" && f.severity !== "info")
    .filter((f) => !seen.has(f.ruleId ?? f.title) && seen.add(f.ruleId ?? f.title))
    .slice(0, 3)
    .map((f) => `${f.file}:${f.line}: ${f.suggestion ?? f.title}`);
  return { summary: parts.join(" "), topActions };
}

/** How far to trust the verdict: lower when little was proven, or when part of the review did not run. */
export function reviewConfidence(findings: Finding[], hadFullContents: boolean, failedAgents: number, usedModel: boolean): number {
  const open = live(findings);
  const proven = open.filter((f) => f.verification.status === "verified").length;
  let score = usedModel ? 88 : 78;
  if (open.length) score += Math.round(8 * (proven / open.length)) - 4;
  if (!hadFullContents) score -= 15;
  score -= failedAgents * 8;
  return Math.max(20, Math.min(97, score));
}
