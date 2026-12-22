import { randomUUID } from "node:crypto";
import { buildContext, runAgent, runSkeptic } from "../ai/review";
import { type AiConfig, AiError, CONCURRENCY, pool } from "../ai/provider";
import { type DiffFile, parseDiff, visibleLines } from "../engine/diff";
import { mergeDuplicates } from "../engine/evidence";
import { blastRadius, buildGraph } from "../engine/graph";
import { finalize, reviewStatic } from "../engine/review";
import { assessRisk, decideVerdict, live, reviewConfidence, summarize } from "../engine/synthesize";
import { AGENTS, type AgentId, type AgentReport, type BlastRadius, type Finding, type Policy, type ReviewReport } from "../engine/types";
import { fetchDiff, fetchPullMeta, fetchSnapshot, parsePull, UserError } from "./github";

export type StageId = "fetch" | "context" | "agents" | "verify" | "verdict";
export type ReviewEvent =
  | { type: "stage"; stage: StageId; status: "running" | "done"; detail?: string }
  | { type: "agent"; agent: AgentId; status: "running" | "done" | "failed"; findings?: number; detail?: string }
  | { type: "report"; report: ReviewReport }
  | { type: "error"; message: string };

export interface ReviewRequest {
  url?: string;
  diff?: string;
  title?: string;
  policy?: Policy;
  ai?: AiConfig;
  githubToken?: string;
  signal?: AbortSignal;
}

const MAX_FILES = 400;

export async function runReview(req: ReviewRequest, emit: (e: ReviewEvent) => void): Promise<ReviewReport> {
  const started = Date.now();
  const notices: string[] = [];
  let target: ReviewReport["target"];
  let diff: DiffFile[];
  let contents: Map<string, string> | undefined;
  let blast: BlastRadius | undefined;

  emit({ type: "stage", stage: "fetch", status: "running" });
  if (req.url) {
    const pull = parsePull(req.url);
    const [text, meta, snapshot] = await Promise.all([
      fetchDiff(pull, req.githubToken),
      fetchPullMeta(pull, req.githubToken),
      fetchSnapshot(pull, `refs/pull/${pull.number}/head`, req.githubToken).catch((e: Error) => e),
    ]);
    diff = parseDiff(text);
    target = { kind: "pull", ...pull, ...meta, url: `https://github.com/${pull.owner}/${pull.repo}/pull/${pull.number}` };
    if (snapshot instanceof Error) notices.push("The repository could not be downloaded, so the review used the diff alone.");
    else {
      contents = new Map(snapshot.files.map((f) => [f.path, f.content]));
      if (snapshot.partial) notices.push(snapshot.partial);
    }
  } else {
    diff = parseDiff(req.diff ?? "");
    target = { kind: "diff", title: req.title?.trim() || "Pasted diff" };
  }
  if (!diff.length) throw new UserError(req.url ? "This pull request has no file changes to review." : "No file changes found. Paste the output of git diff.", 422);
  if (diff.length > MAX_FILES) {
    notices.push(`Reviewed the first ${MAX_FILES} of ${diff.length} changed files.`);
    diff = diff.slice(0, MAX_FILES);
  }
  const additions = diff.reduce((n, f) => n + f.additions, 0);
  const deletions = diff.reduce((n, f) => n + f.deletions, 0);
  emit({ type: "stage", stage: "fetch", status: "done", detail: `${diff.length} ${diff.length === 1 ? "file" : "files"}, +${additions} −${deletions}` });

  emit({ type: "stage", stage: "context", status: "running" });
  if (contents) {
    const graph = buildGraph([...contents].map(([path, content]) => ({ path, content })));
    blast = blastRadius(graph, diff.map((f) => f.path));
    emit({ type: "stage", stage: "context", status: "done", detail: `${blast.indexedFiles.toLocaleString("en")} files indexed, ${blast.total} depend on this change` });
  } else emit({ type: "stage", stage: "context", status: "done", detail: "Diff only" });

  emit({ type: "stage", stage: "agents", status: "running" });
  const t0 = performance.now();
  const findings: Finding[] = reviewStatic({ diff, contents, policy: req.policy });
  const staticMs = Math.round(performance.now() - t0);
  const agents = await runAgents(req, diff, contents, blast, findings, staticMs, notices, emit);
  emit({ type: "stage", stage: "agents", status: "done", detail: `${findings.length} raised` });

  emit({ type: "stage", stage: "verify", status: "running" });
  const { findings: unique, merged } = mergeDuplicates(findings);
  if (req.ai && unique.some((f) => f.source === "llm" && f.verification.status === "unverified"))
    await runSkeptic(req.ai, unique, diff, contents, req.signal).catch((e) => notices.push(`The second opinion did not run: ${e instanceof AiError ? e.message : "unexpected error."} Model findings are marked unverified.`));
  finalize(unique);
  const tally = (s: Finding["verification"]["status"]) => unique.filter((f) => f.verification.status === s).length;
  const verifier = { checked: unique.length, verified: tally("verified"), refuted: tally("refuted"), unverified: tally("unverified"), merged };
  emit({ type: "stage", stage: "verify", status: "done", detail: `${live(unique).length} of ${unique.length} held up` });

  emit({ type: "stage", stage: "verdict", status: "running" });
  const verdict = decideVerdict(unique);
  const failed = agents.filter((a) => a.status === "failed").length;
  const { summary, topActions } = summarize(diff, unique, verdict, blast);
  if (!req.url) notices.push("A pasted diff shows only part of each file, so checks that need the whole file may miss things.");
  const report: ReviewReport = {
    schema: 1,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    target,
    stats: { files: diff.length, additions, deletions },
    files: diff.map((f) => ({ path: f.path, status: f.status, additions: f.additions, deletions: f.deletions })),
    verdict,
    confidence: reviewConfidence(unique, !!contents, failed, !!req.ai && failed < 6),
    risk: assessRisk(diff, unique, blast),
    summary,
    topActions,
    findings: unique,
    agents,
    verifier,
    blast,
    model: req.ai && { provider: req.ai.provider, model: req.ai.model },
    notices,
    durationMs: Date.now() - started,
    excerpts: excerpts(unique, diff, contents),
  };
  emit({ type: "stage", stage: "verdict", status: "done" });
  return report;
}

async function runAgents(
  req: ReviewRequest,
  diff: DiffFile[],
  contents: Map<string, string> | undefined,
  blast: BlastRadius | undefined,
  findings: Finding[],
  staticMs: number,
  notices: string[],
  emit: (e: ReviewEvent) => void,
): Promise<AgentReport[]> {
  const byStatic = (a: AgentId) => findings.filter((f) => f.agent === a && f.source === "static").length;
  const ai = req.ai;
  if (!ai)
    return AGENTS.map(({ id }) => {
      const n = byStatic(id);
      emit({ type: "agent", agent: id, status: "done", findings: n });
      return { agent: id, status: "completed", engine: "static", findings: n, durationMs: staticMs };
    });

  const context = buildContext(diff, ai, contents, blast);
  if (context.omitted.length) notices.push(`Too large for the model, so checked by rules only: ${context.omitted.slice(0, 5).join(", ")}${context.omitted.length > 5 ? ` and ${context.omitted.length - 5} more` : ""}.`);
  let fatal: AiError | null = null;
  const reports = await pool(AGENTS, CONCURRENCY[ai.provider], async ({ id }): Promise<AgentReport> => {
    const base = byStatic(id);
    if (id === "pipeline") {
      emit({ type: "agent", agent: id, status: "done", findings: base });
      return { agent: id, status: "completed", engine: "static", findings: base, durationMs: staticMs };
    }
    emit({ type: "agent", agent: id, status: "running" });
    const t = performance.now();
    try {
      if (fatal) throw fatal;
      const own = await runAgent(ai, id, context, diff, req.signal);
      findings.push(...own);
      emit({ type: "agent", agent: id, status: "done", findings: base + own.length });
      return { agent: id, status: "completed", engine: "static+llm", findings: base + own.length, durationMs: Math.round(performance.now() - t) };
    } catch (e) {
      const error = e instanceof AiError ? e : new AiError("Unexpected error.");
      if (error.fatal) fatal = error;
      emit({ type: "agent", agent: id, status: "failed", findings: base, detail: error.message });
      return { agent: id, status: "failed", engine: "static", findings: base, durationMs: Math.round(performance.now() - t), error: error.message };
    }
  });
  const down = reports.filter((r) => r.status === "failed");
  if (down.length) notices.push(`${down.length} of 6 model reviewers failed: ${down[0].error} Their rule-based checks still ran.`);
  return reports;
}

function excerpts(findings: Finding[], diff: DiffFile[], contents?: Map<string, string>): ReviewReport["excerpts"] {
  const out: ReviewReport["excerpts"] = {};
  // A secret must not reappear here after the finding masked it.
  const masked = new Map(findings.filter((f) => f.ruleId === "secrets.hardcoded").map((f) => [`${f.file}:${f.line}`, f.evidence]));
  for (const f of findings.slice(0, 80)) {
    const file = diff.find((d) => d.path === f.file);
    if (!file) continue;
    const seen = visibleLines(file);
    const full = contents?.get(f.file)?.split("\n");
    const want = new Set((out[f.file] ?? []).map((l) => l.n));
    const kept = out[f.file] ?? [];
    for (const at of [f.line, ...(f.trace?.map((s) => s.line) ?? [])])
      for (let n = Math.max(1, at - 3); n <= at + 3; n++) {
        const text = masked.get(`${f.file}:${n}`) ?? full?.[n - 1] ?? seen.get(n)?.text;
        if (text === undefined || want.has(n)) continue;
        want.add(n);
        kept.push({ n, kind: seen.get(n)?.kind === "add" ? "add" : "ctx", text: text.slice(0, 300) });
      }
    out[f.file] = kept.sort((a, b) => a.n - b.n);
  }
  return out;
}
