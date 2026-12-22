import { describe, expect, it } from "vitest";
import { parseDiff } from "../src/engine/diff";
import { checkEvidence, mergeDuplicates } from "../src/engine/evidence";
import { purl, readPackages, toCycloneDx } from "../src/engine/packages";
import { toSarif } from "../src/engine/sarif";
import { postureOf } from "../src/engine/scan";
import { assessRisk, decideVerdict } from "../src/engine/synthesize";
import { addFile, finding } from "./helpers";

const refuted = { status: "refuted", method: "skeptic", reason: "" } as const;
const unverified = { status: "unverified", method: "evidence", reason: "" } as const;

describe("verdict", () => {
  it("never approves a proven critical, a blocking rule or an open high", () => {
    expect(decideVerdict([finding({ severity: "critical" })])).toBe("request_changes");
    expect(decideVerdict([finding({ severity: "medium", action: "block" })])).toBe("request_changes");
    expect(decideVerdict([finding({ severity: "high" })])).toBe("comment");
    expect(decideVerdict([finding({ severity: "critical", verification: unverified })])).toBe("comment");
  });
  it("ignores refuted findings", () => {
    expect(decideVerdict([finding({ severity: "critical", verification: refuted })])).toBe("approve");
    expect(assessRisk([], [finding({ severity: "critical", verification: refuted })]).score).toBe(0);
  });
  it("keeps the risk score within its stated maximum", () => {
    const risk = assessRisk(parseDiff(addFile("src/auth/login.ts", "x\n".repeat(3000))), Array.from({ length: 50 }, () => finding({ severity: "critical" })), { indexedFiles: 9000, nodes: [], total: 9000 });
    expect(risk.score).toBeLessThanOrEqual(100);
    for (const f of risk.factors) expect(f.points).toBeLessThanOrEqual(f.max);
    expect(risk.factors.reduce((n, f) => n + f.max, 0)).toBe(100);
  });
});

describe("evidence check", () => {
  const diff = parseDiff(addFile("src/a.ts", "const price = 5;\nconst total = price;\nexport { total };"));
  it("moves a finding to the line it quotes", () => expect(checkEvidence({ file: "src/a.ts", line: 3, evidence: "const  total = price;" }, diff)).toMatchObject({ line: 2, verification: { status: "unverified" } }));
  it("rejects invented code and files outside the change", () => {
    expect(checkEvidence({ file: "src/a.ts", line: 2, evidence: "const total = price * tax;" }, diff).verification.status).toBe("refuted");
    expect(checkEvidence({ file: "src/b.ts", line: 2, evidence: "const total = price;" }, diff).verification.status).toBe("refuted");
    expect(checkEvidence({ file: "src/a.ts", line: 2, evidence: "" }, diff).verification.status).toBe("refuted");
  });
  it("rejects complaints about code that was already there", () => {
    const old = parseDiff("--- a/x.ts\n+++ b/x.ts\n@@ -1,8 +1,9 @@\n legacy();\n a\n b\n c\n d\n e\n f\n+added();\n g\n");
    expect(checkEvidence({ file: "x.ts", line: 1, evidence: "legacy();" }, old).verification.reason).toMatch(/before this change/);
  });
});

describe("merging", () => {
  it("joins the same issue from two reviewers and keeps the rule's version", () => {
    const rule = finding({ source: "static", ruleId: "js.sql-injection", agent: "security", flaggedBy: ["security"], title: "SQL built from request data", message: "Request data is built into the SQL text", confidence: 95 });
    const model = finding({ title: "Request data in SQL query", message: "The request data is built into SQL", line: 3 });
    const { findings, merged } = mergeDuplicates([model, rule]);
    expect(merged).toBe(1);
    expect(findings[0]).toMatchObject({ source: "static", flaggedBy: ["security", "bugs"] });
  });
  it("keeps different issues on the same line", () => {
    expect(mergeDuplicates([finding(), finding({ title: "Name misleads readers", message: "Variable called total holds a unit" })]).merged).toBe(0);
    expect(mergeDuplicates([finding({ source: "static", ruleId: "a" }), finding({ source: "static", ruleId: "b" })]).merged).toBe(0);
  });
});

describe("exports", () => {
  it("writes SARIF with data flow, and leaves out what was thrown out", () => {
    const s = toSarif([finding({ source: "static", ruleId: "js.ssrf", trace: [{ line: 1, note: "in" }] }), finding({ verification: refuted })]);
    expect(s.runs[0].tool.driver.rules.map((r) => r.id)).toEqual(["js.ssrf"]);
    expect(s.runs[0].results[0]).toHaveProperty("codeFlows");
    expect(s.runs[0].results).toHaveLength(1);
  });
  it("reads lockfiles of several ecosystems", () => {
    const got = readPackages([
      { path: "package.json", content: '{"dependencies":{"a":"^1"},"devDependencies":{"@s/b":"^2"}}' },
      { path: "package-lock.json", content: '{"packages":{"":{},"node_modules/a":{"version":"1.2.3","license":"MIT"},"node_modules/a/node_modules/c":{"version":"3.0.0"},"node_modules/@s/b":{"version":"2.0.0","dev":true}}}' },
      { path: "x/pnpm-lock.yaml", content: "lockfileVersion: '9.0'\n\npackages:\n\n  '@t/p@4.0.0':\n    resolution: {}\n\n  q@5.0.0(react@19.0.0):\n    resolution: {}\n\nsnapshots:\n\n  z@9.0.0: {}\n" },
      { path: "y/yarn.lock", content: '# yarn\n\n"@u/v@^1.0.0":\n  version "1.4.0"\n' },
      { path: "requirements.txt", content: "Django==4.2.1\nflask>=2\n" },
      { path: "go.mod", content: "module m\nrequire (\n\tgithub.com/x/y v1.2.0\n\tgolang.org/x/z v0.1.0 // indirect\n)" },
      { path: "Cargo.lock", content: '[[package]]\nname = "me"\nversion = "0.1.0"\n\n[[package]]\nname = "serde"\nversion = "1.0.1"\nsource = "registry"\n' },
    ]);
    expect(got.map(purl).sort()).toEqual(["pkg:cargo/serde@1.0.1", "pkg:golang/github.com/x/y@v1.2.0", "pkg:golang/golang.org/x/z@v0.1.0", "pkg:npm/%40s/b@2.0.0", "pkg:npm/%40t/p@4.0.0", "pkg:npm/%40u/v@1.4.0", "pkg:npm/a@1.2.3", "pkg:npm/c@3.0.0", "pkg:npm/q@5.0.0", "pkg:pypi/django@4.2.1"].sort());
    expect(got.find((p) => p.name === "@s/b")).toMatchObject({ dev: true, direct: true });
    expect(toCycloneDx("o/r", got, "2026-01-01T00:00:00Z").components).toHaveLength(10);
  });
  describe("tells runtime packages from development ones", () => {
    const manifest = { path: "package.json", content: '{"dependencies":{"app-lib":"1"},"devDependencies":{"test-tool":"1"}}' };
    const locks: Record<string, string> = {
      "yarn.lock": '# yarn\n\napp-lib@1:\n  version "1.0.0"\n  dependencies:\n    "@in/ner" "^2"\n\n"@in/ner@^2":\n  version "2.0.0"\n\ntest-tool@1:\n  version "1.0.0"\n  dependencies:\n    helper "^3"\n\nhelper@^3:\n  version "3.0.0"\n',
      "pnpm-lock.yaml": "lockfileVersion: '9.0'\n\npackages:\n\n  app-lib@1.0.0:\n    resolution: {}\n\n  '@in/ner@2.0.0':\n    resolution: {}\n\n  test-tool@1.0.0:\n    resolution: {}\n\n  helper@3.0.0:\n    resolution: {}\n\nsnapshots:\n\n  app-lib@1.0.0:\n    dependencies:\n      '@in/ner': 2.0.0\n\n  '@in/ner@2.0.0': {}\n\n  test-tool@1.0.0:\n    dependencies:\n      helper: 3.0.0\n",
      "bun.lock": '{\n "lockfileVersion": 1,\n "packages": {\n  "app-lib": ["app-lib@1.0.0", "", { "dependencies": { "@in/ner": "^2" } }, "sha512-x"],\n  "@in/ner": ["@in/ner@2.0.0", "", {}, "sha512-x"],\n  "test-tool": ["test-tool@1.0.0", "", { "dependencies": { "helper": "^3" } }, "sha512-x"],\n  "helper": ["helper@3.0.0", "", {}, "sha512-x"],\n }\n}',
    };
    for (const [path, content] of Object.entries(locks))
      it(path, () => {
        const got = readPackages([manifest, { path, content }]);
        expect(Object.fromEntries(got.map((p) => [`${p.name}@${p.version}`, p.dev]))).toEqual({ "app-lib@1.0.0": false, "@in/ner@2.0.0": false, "test-tool@1.0.0": true, "helper@3.0.0": true });
      });
    it("uv.lock and poetry.lock", () => {
      const uv = '[[package]]\nname = "me"\nversion = "1.0"\nsource = { editable = "." }\ndependencies = [\n    { name = "click" },\n]\n\n[package.dev-dependencies]\ndev = [\n    { name = "pytest" },\n]\n\n[[package]]\nname = "click"\nversion = "8.0"\ndependencies = [\n    { name = "colorama", marker = "x" },\n]\n\n[[package]]\nname = "colorama"\nversion = "0.4"\n\n[[package]]\nname = "pytest"\nversion = "9.0"\n';
      const poetry = '[[package]]\nname = "jinja2"\nversion = "3.1"\ngroups = ["main", "dev"]\n\n[[package]]\nname = "ruff"\nversion = "0.9"\ngroups = ["dev"]\n';
      const got = readPackages([{ path: "uv.lock", content: uv }, { path: "poetry.lock", content: poetry }]);
      expect(Object.fromEntries(got.map((p) => [p.name, p.dev]))).toEqual({ click: false, colorama: false, pytest: true, jinja2: false, ruff: true });
    });
    it("treats the lockfile of a benchmark as development", () => {
      expect(readPackages([manifest, { path: "benchmarks/yarn.lock", content: locks["yarn.lock"] }]).every((p) => p.dev)).toBe(true);
    });
  });
  it("grades posture down as problems are added, never below zero", () => {
    const many = Array.from({ length: 400 }, (_, i) => finding({ agent: "security", severity: "critical", ruleId: `r${i}` }));
    expect(postureOf([], [])).toEqual({ score: 100, grade: "A" });
    expect(postureOf(many.slice(0, 1), []).score).toBeLessThan(80);
    expect(postureOf(many, []).score).toBeGreaterThanOrEqual(0);
  });
});
