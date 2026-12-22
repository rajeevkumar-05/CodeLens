import { type DiffFile, visibleLines } from "./diff";
import { isExample, isTest } from "./paths";
import type { Finding, Verification } from "./types";

const squash = (s: string) => s.replace(/\s+/g, " ").trim();
const WINDOW = 12;

export interface EvidenceResult {
  verification: Verification;
  /** The line the quote really sits on, when the model was a few lines off. */
  line?: number;
}

/**
 * Check an LLM finding against the change itself. A model can name a file that
 * is not in the diff, or quote code that does not exist; neither survives here.
 */
export function checkEvidence(f: Pick<Finding, "file" | "line" | "evidence">, diff: DiffFile[]): EvidenceResult {
  const refuted = (reason: string): EvidenceResult => ({ verification: { status: "refuted", method: "evidence", reason } });
  const file = diff.find((d) => d.path === f.file);
  if (!file) return refuted("The file is not part of this change.");
  const seen = visibleLines(file);
  const quote = squash(f.evidence.split("\n").map((l) => l.replace(/^\s*[+](?=\s|\S)/, "")).find((l) => l.trim()) ?? "");
  if (quote.length < 3) return refuted("The finding quotes no code.");
  const candidates = [...seen].filter(([, l]) => squash(l.text).includes(quote)).map(([n]) => n);
  if (!candidates.length) return refuted("The quoted code does not appear in the change.");
  const line = candidates.sort((a, b) => Math.abs(a - f.line) - Math.abs(b - f.line))[0];
  if (Math.abs(line - f.line) > WINDOW) return refuted(`The quoted code is at line ${line}, not near line ${f.line}.`);
  const added = [...seen].some(([n, l]) => l.kind === "add" && Math.abs(n - line) <= 3);
  if (!added) return refuted("The code was there before this change.");
  return { line, verification: { status: "unverified", method: "evidence", reason: "The quoted code is in the change. No second opinion was available." } };
}

const IGNORE = /codelens-ignore(?:-next-line)?(?:\s+([\w.,\s-]+))?/;

/** Static findings are true by construction, but not always worth raising. */
export function judgeStatic(f: { ruleId?: string; file: string; line: number }, lines: Map<number, string>): Verification {
  const here = IGNORE.exec(lines.get(f.line) ?? "");
  const above = /codelens-ignore-next-line/.test(lines.get(f.line - 1) ?? "") ? IGNORE.exec(lines.get(f.line - 1)!) : null;
  const m = here ?? above;
  if (m && (!m[1]?.trim() || m[1].includes(f.ruleId ?? "\0"))) return { status: "refuted", method: "rule", reason: "Suppressed by a codelens-ignore comment." };
  const alwaysMatters = /^(test\.focused|code\.merge-marker|ci\.|docker\.|deps\.)/.test(f.ruleId ?? "");
  if (!alwaysMatters && isTest(f.file)) return { status: "refuted", method: "rule", reason: "In test code, which does not run in production." };
  if (!alwaysMatters && isExample(f.file)) return { status: "refuted", method: "rule", reason: "In example or documentation code." };
  return { status: "verified", method: "rule", reason: "Matched by a deterministic rule on the parsed source." };
}

const words = (s: string) => new Set(s.toLowerCase().match(/[a-z]{4,}/g) ?? []);
function similar(a: string, b: string): number {
  const [x, y] = [words(a), words(b)];
  if (!x.size || !y.size) return 0;
  let shared = 0;
  for (const w of x) if (y.has(w)) shared++;
  return shared / Math.min(x.size, y.size);
}

/** Merge the same issue raised by several reviewers. The best-supported version is kept. */
export function mergeDuplicates(findings: Finding[]): { findings: Finding[]; merged: number } {
  const kept: Finding[] = [];
  const order = [...findings].sort((a, b) => (a.source === b.source ? b.confidence - a.confidence : a.source === "static" ? -1 : 1));
  for (const f of order) {
    const twin = kept.find(
      (k) =>
        k.file === f.file &&
        // A finding that was already thrown out is no support for another one.
        (k.verification.status === "refuted") === (f.verification.status === "refuted") &&
        Math.abs(k.line - f.line) <= 1 &&
        !(k.source === "static" && f.source === "static") &&
        (similar(`${k.title} ${k.message}`, `${f.title} ${f.message}`) >= 0.35 || (k.cwe && k.cwe === f.cwe)),
    );
    if (!twin) {
      kept.push(f);
      continue;
    }
    for (const a of f.flaggedBy) if (!twin.flaggedBy.includes(a)) twin.flaggedBy.push(a);
    twin.suggestion ??= f.suggestion;
    twin.confidence = Math.min(99, twin.confidence + 5);
  }
  return { findings: kept, merged: findings.length - kept.length };
}
