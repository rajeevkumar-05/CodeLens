import { AGENTS, type Finding, type ReviewReport } from "@/engine/types";
import { live } from "@/engine/synthesize";

const VERDICT = { approve: "Ready to merge", comment: "Needs a look", request_changes: "Changes needed" } as const;
const agentName = new Map(AGENTS.map((a) => [a.id, a.name]));

export function findingMarkdown(f: Finding): string {
  const trace = f.trace && f.trace.length > 1 ? `\n\n${f.trace.map((s) => `1. Line ${s.line}: ${s.note}`).join("\n")}` : "";
  return `**${f.title}** (${f.severity}${f.verification.status === "unverified" ? ", not verified" : ""})\n\n${f.message}${trace}${f.suggestion ? `\n\n**Fix:** ${f.suggestion}` : ""}\n\n<sub>${agentName.get(f.agent)} reviewer${f.ruleId ? `, rule \`${f.ruleId}\`` : ""}</sub>`;
}

export function reportMarkdown(r: ReviewReport, inline = new Set<string>()): string {
  const open = live(r.findings);
  const rest = open.filter((f) => !inline.has(f.id));
  return [
    `## CodeLens: ${VERDICT[r.verdict]}`,
    r.summary,
    `Risk ${r.risk.score} of 100 (${r.risk.level}). Confidence ${r.confidence}%.`,
    r.topActions.length ? `### Do first\n${r.topActions.map((a) => `- ${a}`).join("\n")}` : "",
    rest.length ? `### Findings\n${rest.map((f) => `- **${f.severity}** \`${f.file}:${f.line}\` ${f.title}. ${f.message}`).join("\n")}` : "",
    r.verifier.refuted ? `<sub>${r.verifier.refuted} more ${r.verifier.refuted === 1 ? "finding was" : "findings were"} checked and thrown out.</sub>` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}
