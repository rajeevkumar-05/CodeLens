import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { judgeStatic } from "../src/engine/evidence";
import { analyzeFile } from "../src/engine/review";
import { RULE_BY_ID } from "../src/engine/rules/registry";

export interface Case {
  name: string;
  suite: string;
  path: string;
  content: string;
  expected: { rule: string; line: number }[];
  /** Matches on any line. Used where the reported line is up to the YAML parser. */
  anywhere: string[];
}
export interface CaseResult {
  case: Case;
  hits: string[];
  missed: string[];
  extra: string[];
}

// Put together at run time, so the repository itself never holds a string that looks like a live key.
const FILL: Record<string, string> = {
  AWS: ["AKIA", "Q7ZN4WVX", "2LMP8RTS"].join(""),
  GITHUB: ["ghp", "_", "k3Jd8fLq02ZxVb71", "NmPwRt6YcAa9HsUe5Go4"].join(""),
  PASSWORD: ["r7#Kq", "9vLm2", "!xTz4"].join(""),
};

export function loadCases(dir = join(import.meta.dirname, "corpus")): Case[] {
  const out: Case[] = [];
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".txt")).sort()) {
    const text = readFileSync(join(dir, file), "utf8").replace(/\r\n/g, "\n");
    for (const block of text.split(/^=== /m).slice(1)) {
      const [name, pathLine, ...body] = block.replace(/\n$/, "").split("\n");
      const expected: Case["expected"] = [];
      const anywhere: string[] = [];
      const lines = body.map((l, i) =>
        l
          .replace(/\s*«([\w.-]+)(\?)?»/g, (_, rule: string, loose?: string) => {
            if (!RULE_BY_ID.has(rule)) throw new Error(`${name}: unknown rule ${rule}`);
            if (loose) anywhere.push(rule);
            else expected.push({ rule, line: i + 1 });
            return "";
          })
          .replace(/\{\{([A-Z]+)\}\}/g, (all, key: string) => FILL[key] ?? all),
      );
      out.push({ name, suite: file.replace(".txt", ""), path: pathLine.replace("path: ", "").trim(), content: lines.join("\n"), expected, anywhere });
    }
  }
  return out;
}

export function runCase(c: Case): CaseResult {
  const lines = new Map(c.content.split("\n").map((t, i) => [i + 1, t]));
  const found = analyzeFile(c.path, c.content)
    .filter((f) => judgeStatic(f, lines).status !== "refuted")
    .map((f) => ({ rule: f.ruleId, line: f.line }));
  const hits: string[] = [];
  const missed: string[] = [];
  for (const e of c.expected) {
    const at = found.findIndex((f) => f.rule === e.rule && f.line === e.line);
    if (at < 0) missed.push(`${e.rule}:${e.line}`);
    else hits.push(found.splice(at, 1)[0].rule);
  }
  for (const rule of c.anywhere) {
    const at = found.findIndex((f) => f.rule === rule);
    if (at < 0) missed.push(rule);
    else hits.push(found.splice(at, 1)[0].rule);
  }
  return { case: c, hits, missed, extra: found.map((f) => `${f.rule}:${f.line}`) };
}

export function score(results: CaseResult[]) {
  const sum = (pick: (r: CaseResult) => unknown[]) => results.reduce((n, r) => n + pick(r).length, 0);
  const tp = sum((r) => r.hits);
  const fn = sum((r) => r.missed);
  const fp = sum((r) => r.extra);
  return { tp, fp, fn, precision: tp / Math.max(1, tp + fp), recall: tp / Math.max(1, tp + fn) };
}
