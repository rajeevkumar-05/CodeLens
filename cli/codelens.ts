#!/usr/bin/env node
/**
 * CodeLens on the command line: the same rules as the web app, run on a local checkout.
 *
 *   codelens [--base origin/main]   review what changed since the base branch
 *   codelens scan                   grade the whole repository
 */
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { parseDiff } from "../src/engine/diff";
import { mergeDuplicates } from "../src/engine/evidence";
import { blastRadius, buildGraph } from "../src/engine/graph";
import { finalize, reviewStatic } from "../src/engine/review";
import { RULE_BY_ID } from "../src/engine/rules/registry";
import { toSarif } from "../src/engine/sarif";
import { scanRepository } from "../src/engine/scan";
import { assessRisk, decideVerdict, live, summarize } from "../src/engine/synthesize";
import type { Finding, Policy, SourceFile } from "../src/engine/types";
import { severityRank } from "../src/engine/types";

const HELP = `codelens [review] [options]   review the changes since a base branch
codelens scan [options]       grade the whole repository

  --base <ref>        what to compare with (default: origin/HEAD, main or master)
  --format <name>     text, json, sarif or markdown (default: text)
  --out <file>        write the result to a file instead of the screen
  --sarif <file>      also write SARIF to this file
  --fail-on <level>   block, critical, high, medium or never (default: block)
  --policy <file>     rule settings (default: .codelens.json when present)
  --cwd <dir>         repository to look at (default: here)

Exit code 1 means a finding reached the --fail-on level, 2 means CodeLens could not run.`;

class Stop extends Error {}
const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: { base: { type: "string" }, format: { type: "string", default: "text" }, out: { type: "string" }, sarif: { type: "string" }, "fail-on": { type: "string", default: "block" }, policy: { type: "string" }, cwd: { type: "string", default: "." }, help: { type: "boolean", short: "h" } },
});
const cwd = resolve(opt.cwd);
const git = (...args: string[]) => execFileSync("git", ["-c", "core.quotepath=off", ...args], { cwd, encoding: "utf8", maxBuffer: 512 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
const tryGit = (...args: string[]) => {
  try {
    return git(...args).trim();
  } catch {
    return null;
  }
};

function readTree(): SourceFile[] {
  const files: SourceFile[] = [];
  for (const path of git("ls-files", "-z", "--cached", "--others", "--exclude-standard").split("\0")) {
    if (!path || /\.(png|jpe?g|gif|webp|ico|pdf|zip|gz|woff2?|ttf|mp4|wasm|exe|dll|so)$/i.test(path)) continue;
    try {
      const full = join(cwd, path);
      const s = statSync(full);
      if (!s.isFile() || s.size > (/lock|go\.mod/.test(path) ? 10_000_000 : 500_000)) continue;
      const content = readFileSync(full, "utf8");
      if (!content.slice(0, 1000).includes("\0")) files.push({ path, content });
    } catch {
      /* deleted in the working tree, or not readable */
    }
  }
  return files;
}

function readPolicy(): Policy {
  const file = opt.policy ? resolve(opt.policy) : join(cwd, ".codelens.json");
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    if (opt.policy) throw new Stop(`Cannot read the policy file ${file}.`);
    return {};
  }
  let rules: unknown;
  try {
    rules = (JSON.parse(text) as { rules?: unknown }).rules ?? {};
  } catch {
    throw new Stop(`${file} is not valid JSON.`);
  }
  for (const [id, action] of Object.entries(rules as object)) {
    if (!RULE_BY_ID.has(id)) throw new Stop(`${basename(file)} names a rule that does not exist: ${id}`);
    if (!["block", "warn", "off"].includes(action)) throw new Stop(`${basename(file)}: ${id} must be block, warn or off.`);
  }
  return rules as Policy;
}

function findBase(): string {
  const asked = opt.base?.trim();
  if (asked?.startsWith("-")) throw new Stop("--base must be a branch or a commit.");
  for (const ref of asked ? [asked] : ["origin/HEAD", "origin/main", "origin/master", "main", "master"]) {
    const sha = tryGit("merge-base", ref, "HEAD");
    if (sha) return sha;
  }
  throw new Stop(asked ? `No common history with ${asked}. In CI, check out with fetch-depth: 0.` : "No base branch found. Name one with --base.");
}

const COLOR = { critical: 35, high: 31, medium: 33, low: 36, info: 90 } as const;
const paint = (code: number, text: string) => (process.stdout.isTTY && !opt.out && !process.env.NO_COLOR ? `\x1b[${code}m${text}\x1b[0m` : text);
const asText = (list: Finding[]) =>
  list.map((f) => `${paint(COLOR[f.severity], f.severity.padEnd(8))} ${f.file}:${f.line}\n         ${f.title}  ${paint(90, f.ruleId ?? "")}\n         ${f.message}${f.suggestion ? `\n         Fix: ${f.suggestion}` : ""}`).join("\n\n");
const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\s+/g, " ");
const asMarkdown = (head: string, list: Finding[]) => `${head}\n\n${list.length ? `| Severity | Where | Finding |\n| --- | --- | --- |\n${list.slice(0, 50).map((f) => `| ${f.severity} | \`${f.file}:${f.line}\` | **${cell(f.title)}.** ${cell(f.message)} |`).join("\n")}` : "Nothing held up."}${list.length > 50 ? `\n\nAnd ${list.length - 50} more.` : ""}\n`;

function main(): number {
  if (opt.help) {
    console.log(HELP);
    return 0;
  }
  const command = positionals[0] ?? "review";
  if (!["review", "scan"].includes(command)) throw new Stop(`Unknown command: ${command}\n\n${HELP}`);
  if (!["text", "json", "sarif", "markdown"].includes(opt.format)) throw new Stop(`Unknown format: ${opt.format}`);
  if (!["block", "critical", "high", "medium", "never"].includes(opt["fail-on"])) throw new Stop(`Unknown --fail-on level: ${opt["fail-on"]}`);
  if (tryGit("rev-parse", "--is-inside-work-tree") !== "true") throw new Stop(`${cwd} is not a git repository.`);
  const policy = readPolicy();
  const files = readTree();

  let findings: Finding[];
  let json: object;
  let text: string;
  let heading: string;
  if (command === "scan") {
    const s = scanRepository(files, policy);
    findings = s.findings;
    json = s;
    heading = `## CodeLens scan\n\nHealth **${s.health.grade}** (${s.health.score}), security posture **${s.posture.grade}** (${s.posture.score}), ${s.files} files.`;
    text = `Health ${s.health.grade} ${s.health.score}   Posture ${s.posture.grade} ${s.posture.score}   ${s.files} files, ${s.lines} lines\n${s.health.signals.map((x) => `  ${String(x.score).padStart(3)}  ${x.label}: ${x.detail}`).join("\n")}\n\n${asText(findings)}`;
  } else {
    const diff = parseDiff(git("diff", "--no-color", "--no-ext-diff", "--find-renames", findBase()));
    if (!diff.length) {
      console.log("Nothing changed since the base.");
      return 0;
    }
    findings = finalize(mergeDuplicates(reviewStatic({ diff, contents: new Map(files.map((f) => [f.path, f.content])), policy })).findings);
    const blast = blastRadius(buildGraph(files), diff.map((d) => d.path));
    const verdict = decideVerdict(findings);
    const risk = assessRisk(diff, findings, blast);
    const { summary } = summarize(diff, findings, verdict, blast);
    const label = { approve: "Ready to merge", comment: "Needs a look", request_changes: "Changes needed" }[verdict];
    json = { verdict, risk, summary, findings, blast };
    heading = `## CodeLens: ${label}\n\n${summary}\n\nMerge risk ${risk.score} of 100.`;
    text = `${paint(1, label)}   risk ${risk.score}/100\n${summary}\n\n${asText(live(findings))}`;
  }

  const open = live(findings);
  const sarif = () => `${JSON.stringify(toSarif(findings), null, 2)}\n`;
  const output = { text: () => `${text.trimEnd()}\n`, json: () => `${JSON.stringify(json, null, 2)}\n`, sarif, markdown: () => asMarkdown(heading, open) }[opt.format as "text"]();
  if (opt.out) writeFileSync(resolve(opt.out), output);
  else process.stdout.write(output);
  if (opt.sarif) writeFileSync(resolve(opt.sarif), sarif());
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, asMarkdown(heading, open));

  const level = opt["fail-on"];
  if (level === "never") return 0;
  if (level === "block") return open.some((f) => f.action === "block") ? 1 : 0;
  return open.some((f) => severityRank(f.severity) <= severityRank(level as "high")) ? 1 : 0;
}

try {
  process.exitCode = main();
} catch (e) {
  console.error(e instanceof Stop ? e.message : e);
  process.exitCode = 2;
}
