import { RULE_BY_ID } from "./rules/registry";
import type { Finding, Severity } from "./types";

const LEVEL: Record<Severity, "error" | "warning" | "note"> = { critical: "error", high: "error", medium: "warning", low: "note", info: "note" };
/** GitHub code scanning sorts alerts by this CVSS-like number. */
const SCORE: Record<Severity, string> = { critical: "9.5", high: "8.0", medium: "5.5", low: "3.0", info: "1.0" };

/** Thrown-out findings are left out: GitHub ignores SARIF suppressions and would open an alert for each. */
export function toSarif(all: Finding[]) {
  const findings = all.filter((f) => f.verification.status !== "refuted");
  const ids = [...new Set(findings.map((f) => f.ruleId ?? `llm.${f.agent}`))];
  return {
    $schema: "https://json.schemastore.org/sarif-2.1.0.json",
    version: "2.1.0",
    runs: [
      {
        tool: {
          driver: {
            name: "CodeLens",
            informationUri: "https://github.com/rajeevkumar-05/CodeLens",
            rules: ids.map((id) => {
              const rule = RULE_BY_ID.get(id);
              const sample = findings.find((f) => (f.ruleId ?? `llm.${f.agent}`) === id)!;
              return {
                id,
                shortDescription: { text: rule?.title ?? `Raised by the ${sample.agent} reviewer` },
                fullDescription: { text: rule?.why ?? "Found by a language model and checked against the change." },
                help: { text: rule?.fix ?? "See the finding." },
                properties: { "security-severity": SCORE[rule?.severity ?? sample.severity], tags: [sample.agent, ...(rule?.cwe ? [`external/cwe/${rule.cwe.toLowerCase()}`] : [])] },
              };
            }),
          },
        },
        results: findings.map((f) => ({
          ruleId: f.ruleId ?? `llm.${f.agent}`,
          level: LEVEL[f.severity],
          message: { text: f.suggestion ? `${f.message}\n\nFix: ${f.suggestion}` : f.message },
          locations: [{ physicalLocation: { artifactLocation: { uri: f.file, uriBaseId: "%SRCROOT%" }, region: { startLine: Math.max(1, f.line) } } }],
          ...(f.trace?.length
            ? {
                codeFlows: [
                  {
                    threadFlows: [
                      { locations: f.trace.map((s) => ({ location: { physicalLocation: { artifactLocation: { uri: f.file, uriBaseId: "%SRCROOT%" }, region: { startLine: s.line } }, message: { text: s.note } } })) },
                    ],
                  },
                ],
              }
            : {}),
        })),
      },
    ],
  };
}
