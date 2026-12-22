/** Static review of one change: rules in, findings out. No network, no clock-dependent output. */
import { type DiffFile, addedLines, sparseContent, visibleLines } from "./diff";
import { judgeStatic } from "./evidence";
import { isDockerfile, isGenerated, isLockfile, isOtherCi, isSource, isTest, isWorkflow, langOf } from "./paths";
import { analyzeJs, type FunctionMetric } from "./rules/javascript";
import { analyzeManifestDiff } from "./rules/manifest";
import { analyzePipelineFile } from "./rules/pipeline";
import { analyzePython } from "./rules/python";
import { RULE_BY_ID } from "./rules/registry";
import { scanSecrets } from "./rules/secrets";
import { type Finding, type Policy, type RawFinding, severityRank } from "./types";

const MAX_FILE = 600_000;

/** Run every rule that applies to a whole file. `onFunctions` receives the metrics of a parsed JS/TS file. */
export function analyzeFile(path: string, content: string, onFunctions?: (list: FunctionMetric[]) => void): RawFinding[] {
  if (content.length > MAX_FILE) return [];
  const lines = content.split("\n");
  const numbered = lines.map((t, i) => [i + 1, t] as [number, string]);
  const out: RawFinding[] = [];
  if (!isLockfile(path)) out.push(...scanSecrets(path, numbered));
  if (isWorkflow(path) || isDockerfile(path) || isOtherCi(path)) out.push(...analyzePipelineFile(path, content));
  const lang = langOf(path);
  if (lang === "js" && !isGenerated(path)) {
    const js = analyzeJs(path, content);
    if (js) {
      out.push(...js.findings);
      onFunctions?.(js.functions);
    }
  }
  if (lang === "py") out.push(...analyzePython(path, numbered));
  if (isSource(path) && /^<{7} /m.test(content) && /^>{7} /m.test(content)) {
    const line = lines.findIndex((l) => l.startsWith("<<<<<<< ")) + 1;
    out.push({ ruleId: "code.merge-marker", file: path, line, message: "An unresolved merge conflict was committed.", evidence: lines[line - 1] });
  }
  return out;
}

export function toFinding(raw: RawFinding, policy: Policy, lines: Map<number, string>): Finding | null {
  const rule = RULE_BY_ID.get(raw.ruleId);
  if (!rule) throw new Error(`Rule ${raw.ruleId} is not in the registry`);
  const action = policy[rule.id] ?? raw.action ?? rule.action;
  if (action === "off") return null;
  return {
    id: "",
    agent: rule.agent,
    source: "static",
    ruleId: rule.id,
    severity: raw.severity ?? rule.severity,
    title: rule.title,
    message: raw.message,
    file: raw.file,
    line: raw.line,
    evidence: raw.evidence ?? "",
    suggestion: raw.suggestion ?? rule.fix,
    cwe: rule.cwe,
    trace: raw.trace,
    flaggedBy: [rule.agent],
    confidence: raw.trace ? 95 : rule.severity === "low" ? 75 : 88,
    action,
    verification: judgeStatic(raw, lines),
  };
}

export interface StaticReviewInput {
  diff: DiffFile[];
  /** Full head-side contents where known. Without them, rules see only the lines in the diff. */
  contents?: Map<string, string>;
  policy?: Policy;
}

export function reviewStatic({ diff, contents, policy = {} }: StaticReviewInput): Finding[] {
  const out: Finding[] = [];
  for (const file of diff) {
    if (file.status === "deleted" || file.binary) continue;
    const added = addedLines(file);
    const full = contents?.get(file.path);
    const content = full ?? sparseContent(file);
    const lines = new Map(content.split("\n").map((t, i) => [i + 1, t]));
    // Only what this change introduced: the finding, or a step on its path, is on an added line.
    const introduced = (f: RawFinding) => added.has(f.line) || !!f.trace?.some((s) => added.has(s.line));
    const raw = [...analyzeFile(file.path, content).filter(introduced), ...analyzeManifestDiff(file)];
    for (const r of raw) {
      const f = toFinding(r, policy, lines);
      if (f) out.push(f);
    }
  }
  for (const r of changeLevel(diff, contents)) {
    const f = toFinding(r, policy, new Map());
    if (f) out.push(f);
  }
  return out;
}

/** Rules about the change as a whole. */
function changeLevel(diff: DiffFile[], contents?: Map<string, string>): RawFinding[] {
  const out: RawFinding[] = [];
  const live = diff.filter((f) => f.status !== "deleted");
  const source = live.filter((f) => isSource(f.path) && !isTest(f.path) && !isGenerated(f.path) && !/(^|\/)[\w.-]*config[\w.-]*\.[a-z]+$/i.test(f.path));
  const changed = source.reduce((n, f) => n + f.additions, 0);
  const firstAdded = (f: DiffFile) => [...addedLines(f)][0] ?? 1;

  // Only meaningful where the project has tests at all.
  const hasTests = contents ? [...contents.keys()].some(isTest) : false;
  if (hasTests && changed >= 20 && !diff.some((f) => isTest(f.path))) {
    const biggest = [...source].sort((a, b) => b.additions - a.additions)[0];
    out.push({ ruleId: "test.missing", file: biggest.path, line: firstAdded(biggest), message: `${changed} lines of source were added in ${source.length} ${source.length === 1 ? "file" : "files"} and no test changed.`, evidence: visibleLines(biggest).get(firstAdded(biggest))?.text.trim() });
  }

  const documented = new Set<string>();
  const known = new Set<string>();
  const ENV = /process\.env\.([A-Z][A-Z0-9_]{2,})|process\.env\[["']([A-Z][A-Z0-9_]{2,})["']\]|os\.(?:environ\.get|getenv)\(["']([A-Z][A-Z0-9_]{2,})["']|os\.environ\[["']([A-Z][A-Z0-9_]{2,})["']\]/g;
  for (const [path, text] of contents ?? [])
    if (/(^|\/)(\.env\.[\w.]*(example|sample|template)|example\.env|README[^/]*|docker-compose[^/]*|app\.json)$|\.mdx?$/i.test(path)) for (const m of text.matchAll(/\b[A-Z][A-Z0-9_]{2,}\b/g)) documented.add(m[0]);
  if (contents) {
    const touched = new Set(live.map((f) => f.path));
    for (const [path, text] of contents) if (isSource(path) && !touched.has(path)) for (const m of text.matchAll(ENV)) known.add(m[1] ?? m[2] ?? m[3] ?? m[4]);
    const seen = new Set<string>();
    for (const f of source)
      for (const h of f.hunks) {
        const before = h.lines.filter((l) => l.kind !== "add").map((l) => l.text).join("\n");
        for (const l of h.lines)
          if (l.kind === "add")
            for (const m of l.text.matchAll(ENV)) {
              const name = m[1] ?? m[2] ?? m[3] ?? m[4];
              if (/^(NODE_ENV|CI|HOME|PATH|PORT|DEBUG|TZ|USER|VERCEL\w*)$/.test(name) || documented.has(name) || known.has(name) || seen.has(name) || before.includes(name)) continue;
              seen.add(name);
              out.push({ ruleId: "docs.env-undocumented", file: f.path, line: l.newNo!, message: `${name} is read here but not mentioned in any example env file or README.`, evidence: l.text.trim() });
            }
      }
  }
  return out;
}

/** Worst first; ids are stable for the same input. */
export function finalize(findings: Finding[]): Finding[] {
  const refutedLast = (f: Finding) => (f.verification.status === "refuted" ? 1 : 0);
  findings.sort((a, b) => refutedLast(a) - refutedLast(b) || severityRank(a.severity) - severityRank(b.severity) || b.confidence - a.confidence || a.file.localeCompare(b.file) || a.line - b.line);
  findings.forEach((f, i) => (f.id = `F${i + 1}`));
  return findings;
}
