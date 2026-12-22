import { isMap, isScalar, isSeq, LineCounter, parseDocument, type Node as YNode, type YAMLMap } from "yaml";
import type { RawFinding } from "../types";
import { isDockerfile, isOtherCi, isWorkflow } from "../paths";

/** Expressions whose value a contributor can choose. */
const UNTRUSTED =
  /\$\{\{[^}]*\b(github\.event\.(issue|pull_request)\.(title|body)|github\.event\.pull_request\.head\.(ref|label|repo\.default_branch)|github\.event\.(comment|review|review_comment|discussion)\.body|github\.event\.discussion\.title|github\.event\.head_commit\.(message|author\.(name|email))|github\.event\.commits|github\.event\.pages|github\.head_ref)\b/;
const PIPE_TO_SHELL = /\b(curl|wget)\b[^|;&\n]*\|\s*(sudo\s+(-\w+\s+)*)?(ba|z|da)?sh\b|\b(ba|z)?sh\s+(-c\s+["']?\$\(|<\()\s*(curl|wget)\b/;
/** Commands that execute code or scripts from the checkout. */
const RUNS_CODE = /\b(npm|pnpm|yarn|bun|npx|make|pip|poetry|uv|pytest|tox|python3?|node|deno|gradlew?|mvnw?|cargo|go (run|test|build|generate)|bundle|rake|composer|docker (build|compose)|bash|sh)\b|(^|\s)\.\//;
const SHA = /@[0-9a-f]{40}$/;
/** Actions published by GitHub itself; a tag is an accepted trade-off there. */
const FIRST_PARTY = /^(actions|github)\//;

export function analyzePipelineFile(path: string, content: string): RawFinding[] {
  if (isWorkflow(path)) return workflow(path, content);
  if (isDockerfile(path)) return dockerfile(path, content);
  if (isOtherCi(path)) return shellLines(path, content);
  return [];
}

function shellLines(path: string, content: string): RawFinding[] {
  const lines = content.split("\n");
  const out: RawFinding[] = [];
  if (/\.ya?ml$/.test(path)) {
    const doc = parseDocument(content, { logLevel: "silent", customTags: [] });
    if (doc.errors.length) out.push(parseError(path, lines, doc.errors[0].linePos?.[0].line ?? 1, doc.errors[0].message));
  }
  lines.forEach((l, i) => {
    if (/^\s*(#|\/\/)/.test(l)) return;
    if (PIPE_TO_SHELL.test(l)) out.push({ ruleId: "ci.pipe-to-shell", file: path, line: i + 1, message: "The build runs whatever this address returns, unchecked.", evidence: l.trim() });
    if (/--privileged\b/.test(l)) out.push({ ruleId: "ci.privileged-container", file: path, line: i + 1, message: "The container gets full access to the host.", evidence: l.trim() });
  });
  return out;
}

const parseError = (file: string, lines: string[], line: number, message: string): RawFinding => ({
  ruleId: "ci.parse-error",
  file,
  line,
  message: `The YAML does not parse: ${message.split("\n")[0].replace(/ at line .*$/, "")}. Its jobs were not checked.`,
  evidence: (lines[line - 1] ?? "").trim(),
});

function workflow(path: string, content: string): RawFinding[] {
  const lines = content.split("\n");
  const counter = new LineCounter();
  const doc = parseDocument(content, { lineCounter: counter, logLevel: "silent" });
  if (doc.errors.length) return [parseError(path, lines, counter.linePos(doc.errors[0].pos[0]).line, doc.errors[0].message)];
  const root = doc.contents;
  if (!isMap(root)) return [];
  const out: RawFinding[] = [];
  const lineAt = (n: unknown): number => {
    const range = (n as YNode | null)?.range;
    return range ? counter.linePos(range[0]).line : 1;
  };
  const add = (ruleId: string, line: number, message: string) => out.push({ ruleId, file: path, line, message, evidence: (lines[line - 1] ?? "").trim() });
  const key = (m: YAMLMap, name: string) => m.items.find((p) => String(isScalar(p.key) ? p.key.value : p.key) === name);
  const str = (n: unknown) => (isScalar(n) ? String(n.value ?? "") : "");

  const on = key(root, "on") ?? key(root, "true");
  const triggers = new Set<string>();
  if (on?.value) {
    if (isScalar(on.value)) triggers.add(str(on.value));
    else if (isSeq(on.value)) on.value.items.forEach((i) => triggers.add(str(i)));
    else if (isMap(on.value)) on.value.items.forEach((p) => triggers.add(str(p.key)));
  }
  const fromForks = triggers.has("pull_request") || triggers.has("pull_request_target");

  const writeAll = (m: YAMLMap) => {
    const p = key(m, "permissions");
    if (p && str(p.value) === "write-all") add("ci.write-all", lineAt(p.key), "permissions: write-all lets every step push code, publish packages and edit releases.");
    return !!p;
  };
  const rootPermissions = writeAll(root);

  const jobs = key(root, "jobs")?.value;
  if (!isMap(jobs)) return out;
  let missing = false;
  for (const { key: jobKey, value: job } of jobs.items) {
    if (!isMap(job)) continue;
    if (!writeAll(job) && !rootPermissions) missing = true;

    const runsOn = key(job, "runs-on");
    const labels = isSeq(runsOn?.value) ? runsOn.value.items.map(str) : [str(runsOn?.value)];
    if (fromForks && labels.includes("self-hosted")) add("ci.self-hosted-fork", lineAt(runsOn!.key), `Job ${str(jobKey)} runs pull request code on a self-hosted runner. On a public repository anyone can start it.`);

    const uses = key(job, "uses");
    if (uses) {
      const ref = str(uses.value);
      if (!ref.startsWith("./") && !SHA.test(ref)) add("ci.unpinned-action", lineAt(uses.value), `The reusable workflow ${ref} can change without a change here.`);
      const secrets = key(job, "secrets");
      if (str(secrets?.value) === "inherit" && !ref.startsWith("./")) add("ci.secrets-inherit", lineAt(secrets!.key), `${ref} receives every secret of this repository.`);
    }
    const container = key(job, "container")?.value;
    const options = isMap(container) ? key(container, "options") : undefined;
    if (options && /--privileged/.test(str(options.value))) add("ci.privileged-container", lineAt(options.value), "The job container gets full access to the runner.");

    const steps = key(job, "steps")?.value;
    if (!isSeq(steps)) continue;
    for (const step of steps.items) {
      if (!isMap(step)) continue;
      const use = key(step, "uses");
      if (use) {
        const ref = str(use.value);
        if (!/^(\.\/|docker:\/\/)/.test(ref) && !SHA.test(ref) && !FIRST_PARTY.test(ref)) add("ci.unpinned-action", lineAt(use.value), `${ref} is a tag or branch its owner can move at any time.`);
        const w = key(step, "with")?.value;
        const ck = isMap(w) ? key(w, "ref") ?? key(w, "repository") : undefined;
        if (triggers.has("pull_request_target") && /^actions\/checkout@/.test(ref) && ck && /pull_request\.head|head_ref|refs\/pull/.test(str(ck.value)))
          checkout(lineAt(ck.value), steps.items.slice(steps.items.indexOf(step) + 1));
        const script = isMap(w) ? key(w, "script") : undefined;
        if (/^actions\/github-script@/.test(ref) && script) injected(script.value as YNode);
      }
      const run = key(step, "run");
      if (run) {
        injected(run.value as YNode);
        eachLine(run.value as YNode, (l, n) => {
          if (/^\s*#/.test(l)) return;
          if (PIPE_TO_SHELL.test(l)) add("ci.pipe-to-shell", n, "The build runs whatever this address returns, unchecked.");
          if (/docker\s+run\b.*--privileged/.test(l)) add("ci.privileged-container", n, "The container gets full access to the runner.");
        });
      }
    }
  }
  if (missing) add("ci.no-permissions", lineAt(key(root, "jobs")!.key), "No permissions block, so the token gets the repository's default rights.");
  return out;

  /** Checking out untrusted code is only a hole once something runs it. */
  function checkout(line: number, after: unknown[]) {
    const runs = after.some((s) => isMap(s) && (RUNS_CODE.test(str(key(s, "run")?.value)) || /^\.\//.test(str(key(s, "uses")?.value))));
    add("ci.pwn-request", line, runs ? "This checks out the contributor's code, and a later step runs it with the repository's secrets and token in reach." : "This checks out the contributor's code in a privileged run. No later step visibly runs it, but one added line would.");
    if (!runs) Object.assign(out[out.length - 1], { severity: "medium", action: "warn" });
  }
  function eachLine(node: YNode, fn: (text: string, line: number) => void) {
    if (!node?.range) return;
    const from = counter.linePos(node.range[0]).line;
    const to = counter.linePos(Math.max(node.range[0], node.range[1] - 1)).line;
    for (let n = from; n <= to; n++) fn(lines[n - 1] ?? "", n);
  }
  function injected(node: YNode) {
    eachLine(node, (l, n) => {
      const m = UNTRUSTED.exec(l);
      if (m) add("ci.script-injection", n, `${m[1]} is pasted into the script before the shell reads it, so its text can end one command and start another.`);
    });
  }
}

function dockerfile(path: string, content: string): RawFinding[] {
  const out: RawFinding[] = [];
  const lines = content.split("\n");
  const stages = new Set<string>();
  let user: string | null = null;
  let from = 0;
  let entry = 0;
  const add = (ruleId: string, line: number, message: string) => out.push({ ruleId, file: path, line, message, evidence: (lines[line - 1] ?? "").trim() });

  for (let i = 0; i < lines.length; i++) {
    const start = i + 1;
    let text = lines[i];
    if (/^\s*#/.test(text) || !text.trim()) continue;
    while (/\\\s*$/.test(text) && i + 1 < lines.length) text = text.replace(/\\\s*$/, " ") + lines[++i];
    const m = /^\s*(\w+)\s+(.*)$/.exec(text);
    if (!m) continue;
    const [, op, rest] = m;
    switch (op.toUpperCase()) {
      case "FROM": {
        const [image, , alias] = rest.replace(/--platform=\S+\s+/, "").split(/\s+/);
        from = start;
        user = null;
        entry = 0;
        const known = stages.has(image) || image === "scratch" || image.includes("$");
        if (!known && !image.includes("@sha256:")) {
          const tag = image.slice(image.lastIndexOf("/") + 1).split(":")[1];
          if (!tag || tag === "latest") add("docker.unpinned-base", start, `${image} means "whatever is newest", so builds are not repeatable.`);
        }
        if (/nonroot/.test(image)) user = "nonroot";
        if (alias) stages.add(alias);
        break;
      }
      case "USER":
        user = rest.trim();
        break;
      case "CMD":
      case "ENTRYPOINT":
        entry = start;
        break;
      case "ADD":
        if (/https?:\/\//.test(rest) && !/--checksum=/.test(rest)) add("docker.add-url", start, "Nothing checks what this address returned before it goes into the image.");
        break;
      case "RUN":
        if (PIPE_TO_SHELL.test(rest)) add("ci.pipe-to-shell", start, "The image build runs whatever this address returns, unchecked.");
        break;
      case "ENV":
      case "ARG": {
        const s = /\b(\w*(?:PASSWORD|SECRET|TOKEN|API_?KEY|PRIVATE_KEY)\w*)[=\s]+["']?([^\s"'$]{6,})/i.exec(rest);
        // Build arguments often carry a stand-in such as "secret" or "changeme".
        if (s && /\d/.test(s[2]) && !/example|dummy|change|placeholder/i.test(s[2])) add("docker.secret-in-layer", start, `${s[1]} is stored in the image, readable by anyone who can pull it.`);
        break;
      }
    }
  }
  if (from && entry && (user === null || /^(root|0)(:|$)/.test(user))) add("docker.root", from, "The final stage never switches to another user.");
  return out;
}
