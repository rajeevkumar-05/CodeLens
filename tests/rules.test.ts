import { describe, expect, it } from "vitest";
import { loadCases, runCase } from "../eval/harness";
import { parseDiff } from "../src/engine/diff";
import { finalize, reviewStatic } from "../src/engine/review";
import { analyzeManifestDiff } from "../src/engine/rules/manifest";
import { hasNestedQuantifier } from "../src/engine/rules/javascript";
import { scanSecrets } from "../src/engine/rules/secrets";
import { addFile } from "./helpers";

describe("labelled corpus", () => {
  for (const c of loadCases())
    it(`${c.suite}: ${c.name}`, () => {
      const { missed, extra } = runCase(c);
      expect({ missed, extra }).toEqual({ missed: [], extra: [] });
    });
});

const rules = (diff: string, contents?: Record<string, string>) => reviewStatic({ diff: parseDiff(diff), contents: contents && new Map(Object.entries(contents)) }).filter((f) => f.verification.status !== "refuted").map((f) => f.ruleId);

describe("review of a change", () => {
  const old = `export function f(user) {\n  if (user.role = "x") return 1;\n  return 2;\n}\n`;
  it("reports only what the change introduced", () => {
    const diff = `--- a/src/a.js\n+++ b/src/a.js\n@@ -3,2 +3,3 @@\n   return 2;\n+  // note\n }\n`;
    expect(rules(diff, { "src/a.js": old })).toEqual([]);
    expect(rules(addFile("src/a.js", old))).toEqual(["js.assign-in-condition"]);
  });
  it("reports an old sink when the change opens the path to it", () => {
    const src = `import { db } from "./db";\nfunction find(q) {\n  return db.query("SELECT * FROM t WHERE a = '" + q + "'");\n}\nexport const h = (req, res) => {\n  res.json(find(req.query.a));\n};\n`;
    const diff = `--- a/src/h.js\n+++ b/src/h.js\n@@ -5,2 +5,3 @@\n export const h = (req, res) => {\n+  res.json(find(req.query.a));\n };\n`;
    const [f] = reviewStatic({ diff: parseDiff(diff), contents: new Map([["src/h.js", src]]) });
    expect(f).toMatchObject({ ruleId: "js.sql-injection", line: 3, severity: "critical" });
    expect(f.trace!.map((s) => s.line)).toEqual([6, 6, 2, 3]);
  });
  it("asks for tests only where the project has some", () => {
    const body = Array.from({ length: 25 }, (_, i) => `export const v${i} = ${i};`).join("\n");
    expect(rules(addFile("src/v.ts", body), { "src/v.ts": body })).toEqual([]);
    expect(rules(addFile("src/v.ts", body), { "src/v.ts": body, "tests/x.test.ts": "" })).toEqual(["test.missing"]);
  });
  it("flags an undocumented environment variable once, and not a documented one", () => {
    const body = "export const a = process.env.QUEUE_URL;\nexport const b = process.env.QUEUE_URL ?? process.env.API_BASE;\n";
    expect(rules(addFile("src/env.ts", body), { "src/env.ts": body, ".env.example": "API_BASE=\n" })).toEqual(["docs.env-undocumented"]);
  });
  it("honours the policy", () => {
    const diff = parseDiff(addFile("src/a.js", old));
    expect(reviewStatic({ diff, policy: { "js.assign-in-condition": "off" } })).toEqual([]);
    expect(reviewStatic({ diff, policy: { "js.assign-in-condition": "block" } })[0].action).toBe("block");
  });
  it("keeps findings in tests visible as refuted", () => {
    const [f] = finalize(reviewStatic({ diff: parseDiff(addFile("tests/a.test.js", old)) }));
    expect(f.verification).toMatchObject({ status: "refuted", method: "rule" });
  });
  it("finds merge markers", () => {
    expect(rules(addFile("src/m.go", "package m\n<<<<<<< HEAD\nvar a = 1\n=======\nvar a = 2\n>>>>>>> topic\n"))).toEqual(["code.merge-marker"]);
  });
});

describe("manifests", () => {
  const run = (path: string, body: string) => analyzeManifestDiff(parseDiff(`--- a/${path}\n+++ b/${path}\n${body}`)[0]).map((f) => f.ruleId);
  it("flags install scripts and floating git dependencies", () => {
    expect(run("package.json", '@@ -1,1 +1,4 @@\n {\n+    "postinstall": "node ./setup.js",\n+    "prepare": "husky",\n+    "left": "git+https://github.com/a/left.git",\n')).toEqual(["deps.install-script", "deps.unpinned-source"]);
  });
  it("flags a hash swapped under the same version, but not a version bump", () => {
    const swap = '@@ -1,3 +1,3 @@\n       "version": "1.0.0",\n-      "integrity": "sha512-aaa",\n+      "integrity": "sha512-bbb",\n';
    const bump = '@@ -1,2 +1,2 @@\n-      "version": "1.0.0",\n-      "integrity": "sha512-aaa",\n+      "version": "1.0.1",\n+      "integrity": "sha512-bbb",\n';
    expect(run("package-lock.json", swap)).toEqual(["deps.lockfile-tampered"]);
    expect(run("package-lock.json", bump)).toEqual([]);
    expect(run("package-lock.json", '@@ -1,0 +1,1 @@\n+      "resolved": "https://evil.example.net/x.tgz",\n')).toEqual(["deps.lockfile-registry"]);
  });
});

describe("details", () => {
  it("never repeats a secret in full", () => {
    const key = ["AKIA", "Q7ZN4WVX", "2LMP8RTS"].join("");
    const [f] = scanSecrets("a.ts", [[1, `const k = "${key}";`]]);
    expect(JSON.stringify(f)).not.toContain(key);
  });
  it("tells ambiguous repetition from ordinary groups", () => {
    for (const p of ["(a+)+", "^(\\w*)*$", "([a-z]+)*x"]) expect(hasNestedQuantifier(p), p).toBe(true);
    for (const p of ["(a+b)+", "(?:-\\w+)*", "a+b+", "(foo|bar)+", "(\\d{3})+"]) expect(hasNestedQuantifier(p), p).toBe(false);
  });
});
