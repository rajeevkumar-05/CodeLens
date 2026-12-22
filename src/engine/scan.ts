/** Whole-repository analysis: health, hotspots, dependency graph and posture. */
import { judgeStatic } from "./evidence";
import { buildGraph, findCycles } from "./graph";
import { basename, isDockerfile, isExample, isGenerated, isLockfile, isOtherCi, isSource, isTest, isWorkflow, langOf } from "./paths";
import { type Package, readPackages } from "./packages";
import { analyzeFile, finalize, toFinding } from "./review";
import type { FunctionMetric } from "./rules/javascript";
import { pythonFunctions } from "./rules/python";
import type { Finding, Policy, SourceFile } from "./types";

export type Grade = "A" | "B" | "C" | "D" | "F";
export const gradeOf = (score: number): Grade => (score >= 90 ? "A" : score >= 80 ? "B" : score >= 65 ? "C" : score >= 50 ? "D" : "F");

export interface HealthSignal {
  id: string;
  label: string;
  score: number;
  weight: number;
  detail: string;
}
export interface Hotspot {
  path: string;
  complexity: number;
  worst: FunctionMetric | null;
  dependents: number;
  lines: number;
  score: number;
}
export interface Vulnerability {
  id: string;
  package: string;
  version: string;
  severity: "critical" | "high" | "medium" | "low" | "unknown";
  summary: string;
  fixed?: string;
  dev: boolean;
  direct: boolean;
}
export interface ScanGraph {
  nodes: { path: string; rank: number; dependents: number; imports: number; lines: number; group: string }[];
  edges: [number, number][];
  totalNodes: number;
  totalEdges: number;
}
export interface ScanReport {
  schema: 1;
  id: string;
  createdAt: string;
  owner: string;
  repo: string;
  ref: string;
  files: number;
  lines: number;
  languages: { name: string; lines: number }[];
  health: { score: number; grade: Grade; signals: HealthSignal[] };
  posture: { score: number; grade: Grade };
  hotspots: Hotspot[];
  cycles: string[][];
  graph: ScanGraph;
  findings: Finding[];
  packages: Package[];
  vulnerabilities: Vulnerability[];
  notices: string[];
  durationMs: number;
}

const LANGUAGE: Record<string, string> = { ts: "TypeScript", tsx: "TypeScript", mts: "TypeScript", cts: "TypeScript", js: "JavaScript", jsx: "JavaScript", mjs: "JavaScript", cjs: "JavaScript", py: "Python", go: "Go", java: "Java", kt: "Kotlin", kts: "Kotlin", c: "C", h: "C", cc: "C++", cpp: "C++", cxx: "C++", hpp: "C++", rs: "Rust", rb: "Ruby", php: "PHP" };
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const GRAPH_LIMIT = 220;

export type ScanCore = Pick<ScanReport, "files" | "lines" | "languages" | "health" | "posture" | "hotspots" | "cycles" | "graph" | "findings" | "packages">;

export function scanRepository(files: SourceFile[], policy: Policy = {}, vulnerabilities: Vulnerability[] = []): ScanCore {
  const source = files.filter((f) => isSource(f.path) && !isGenerated(f.path));
  const product = source.filter((f) => !isTest(f.path) && !isExample(f.path));
  const tests = source.filter((f) => isTest(f.path));
  const lineCount = (f: SourceFile) => f.content.split("\n").length;
  const graph = buildGraph(files);
  const findings: Finding[] = [];
  const metrics = new Map<string, FunctionMetric[]>();
  const languages = new Map<string, number>();

  for (const f of source) {
    const lang = LANGUAGE[f.path.slice(f.path.lastIndexOf(".") + 1).toLowerCase()];
    if (lang) languages.set(lang, (languages.get(lang) ?? 0) + lineCount(f));
  }
  for (const f of files) {
    if (isGenerated(f.path) || isLockfile(f.path)) continue;
    const relevant = isWorkflow(f.path) || isDockerfile(f.path) || isOtherCi(f.path) || isSource(f.path) || /\.(env|ya?ml|json|toml|ini|properties|tf|sh)$/.test(f.path);
    if (!relevant) continue;
    // Test and example code would only be refuted again; parsing it here would double the scan time.
    if (isSource(f.path) && (isTest(f.path) || isExample(f.path))) continue;
    const lines = new Map(f.content.split("\n").map((t, i) => [i + 1, t]));
    for (const raw of analyzeFile(f.path, f.content, (list) => metrics.set(f.path, list))) {
      if (judgeStatic(raw, lines).status === "refuted") continue;
      const finding = toFinding(raw, policy, lines);
      if (finding) findings.push(finding);
    }
    if (langOf(f.path) === "py") metrics.set(f.path, pythonFunctions(f.content));
  }

  const functions = [...metrics.values()].flat();
  const complex = functions.filter((f) => f.complexity > 15);
  const cycles = findCycles(graph);
  const inCycle = new Set(cycles.flat());
  const has = (re: RegExp) => files.some((f) => re.test(f.path));
  const productLines = product.reduce((n, f) => n + lineCount(f), 0);
  const testLines = tests.reduce((n, f) => n + lineCount(f), 0);
  const long = product.filter((f) => lineCount(f) > 600);
  const ratio = productLines ? testLines / productLines : 0;

  const signals: HealthSignal[] = [];
  if (functions.length)
    signals.push({ id: "complexity", label: "Simple functions", weight: 25, score: clamp(100 - (complex.length / functions.length) * 900), detail: `${complex.length} of ${functions.length} functions have more than 15 paths` });
  if (product.length) {
    signals.push({ id: "size", label: "File size", weight: 15, score: clamp(100 - (long.length / product.length) * 250), detail: `${long.length} of ${product.length} files are longer than 600 lines` });
    signals.push({ id: "tests", label: "Tests", weight: 25, score: clamp(Math.min(1, ratio / 0.6) * 100), detail: tests.length ? `${testLines.toLocaleString("en")} test lines for ${productLines.toLocaleString("en")} source lines` : "No test files found" });
    signals.push({ id: "cycles", label: "No import cycles", weight: 15, score: clamp(100 - (inCycle.size / Math.max(1, graph.nodes.length)) * 300 - Math.min(20, cycles.length * 4)), detail: cycles.length ? `${cycles.length} ${cycles.length === 1 ? "cycle" : "cycles"} across ${inCycle.size} files` : "None found" });
  }
  const basics = [
    ["README", has(/^README/i)], ["licence", has(/^(LICEN[CS]E|COPYING)/i)], ["contributing guide", has(/(^|\/)CONTRIBUTING/i)], ["CI", has(/^\.github\/workflows\/|^\.gitlab-ci|^\.circleci\/|^azure-pipelines|^Jenkinsfile/)],
  ] as const;
  const absent = basics.filter(([, ok]) => !ok).map(([n]) => n);
  signals.push({ id: "basics", label: "Project basics", weight: 10, score: clamp(((basics.length - absent.length) / basics.length) * 100), detail: absent.length ? `Missing: ${absent.join(", ")}` : "README, licence, contributing guide and CI are present" });
  const bugs = findings.filter((f) => f.agent === "bugs" || f.agent === "performance");
  signals.push({ id: "defects", label: "Likely defects", weight: 10, score: clamp(100 - (bugs.length / Math.max(1, productLines / 1000)) * 25), detail: `${bugs.length} bug or performance ${bugs.length === 1 ? "finding" : "findings"}` });
  const weight = signals.reduce((n, s) => n + s.weight, 0);
  const health = clamp(signals.reduce((n, s) => n + s.score * s.weight, 0) / weight);

  const hotspots: Hotspot[] = product
    .map((f) => {
      const fns = metrics.get(f.path) ?? [];
      const worst = fns.reduce<FunctionMetric | null>((m, x) => (!m || x.complexity > m.complexity ? x : m), null);
      const node = graph.nodes[graph.index.get(f.path)!];
      const complexity = fns.reduce((n, x) => n + x.complexity - 1, 0);
      const dependents = node?.in.length ?? 0;
      return { path: f.path, complexity, worst, dependents, lines: lineCount(f), score: Math.round(complexity * Math.log2(2 + dependents)) };
    })
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12);

  const shown = graph.nodes
    .map((n, i) => ({ n, i }))
    .filter(({ n }) => n.in.length + n.out.length > 0)
    .sort((a, b) => b.n.rank - a.n.rank)
    .slice(0, GRAPH_LIMIT);
  const position = new Map(shown.map(({ i }, at) => [i, at]));
  const edges: [number, number][] = [];
  shown.forEach(({ n }, at) => n.out.forEach((j) => position.has(j) && edges.push([at, position.get(j)!])));

  return {
    files: files.length,
    lines: source.reduce((n, f) => n + lineCount(f), 0),
    languages: [...languages].map(([name, lines]) => ({ name, lines })).sort((a, b) => b.lines - a.lines),
    health: { score: health, grade: gradeOf(health), signals },
    posture: postureOf(findings, vulnerabilities),
    hotspots,
    cycles: cycles.slice(0, 20),
    graph: {
      nodes: shown.map(({ n }) => ({ path: n.path, rank: n.rank, dependents: n.in.length, imports: n.out.length, lines: n.lines, group: groupOf(n.path) })),
      edges,
      totalNodes: graph.nodes.length,
      totalEdges: graph.edges,
    },
    findings: finalize(findings),
    packages: readPackages(files),
  };
}

/** Top folder, looking through wrappers such as src/ and packages/. */
function groupOf(path: string): string {
  const parts = path.split("/").slice(0, -1);
  while (parts.length > 1 && /^(src|lib|app|packages|apps|source)$/.test(parts[0])) parts.shift();
  return parts[0] ?? basename(path);
}

/**
 * Falls from 100 with a penalty per distinct problem. Repeats of one rule count less each
 * time, so forty unpinned actions do not hide the difference one leaked key makes.
 */
export function postureOf(findings: Finding[], vulnerabilities: Vulnerability[]): { score: number; grade: Grade } {
  const COST = { critical: 28, high: 12, medium: 5, low: 1, info: 0, unknown: 2 } as const;
  const groups = new Map<string, { cost: number; n: number }>();
  const add = (key: string, cost: number) => {
    const g = groups.get(key) ?? { cost, n: 0 };
    g.n++;
    groups.set(key, g);
  };
  for (const f of findings) if (f.agent === "security" || f.agent === "pipeline" || f.ruleId?.startsWith("deps.")) add(f.ruleId ?? f.id, COST[f.severity]);
  for (const v of vulnerabilities) add(`vuln:${v.severity}:${v.dev}`, COST[v.severity] * (v.dev ? 0.25 : 0.6));
  let penalty = 0;
  for (const g of groups.values()) penalty += g.cost * (1 + Math.log2(g.n) * 0.35);
  // Exponential, so a repository with many problems still shows progress as they are fixed.
  const score = clamp(100 * Math.exp(-penalty / 90));
  return { score, grade: gradeOf(score) };
}
