import { Readable } from "node:stream";
import { gzipSync } from "node:zlib";
import { pack } from "tar-stream";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST as reviewRoute } from "../src/app/api/review/route";
import { POST as scanRoute } from "../src/app/api/scan/route";
import { LIMITS, parsePull, parseRepo, readTarball } from "../src/server/github";
import { rateLimit, streamEvents } from "../src/server/http";
import { newer } from "../src/server/osv";
import { runReview } from "../src/server/review";

async function tarball(files: Record<string, string | Buffer>): Promise<Buffer> {
  const p = pack();
  for (const [name, body] of Object.entries(files)) p.entry({ name: `repo-abc/${name}` }, body as Buffer);
  p.finalize();
  const chunks: Buffer[] = [];
  for await (const c of p) chunks.push(c as Buffer);
  return gzipSync(Buffer.concat(chunks));
}
afterEach(() => vi.unstubAllGlobals());

describe("GitHub addresses", () => {
  it.each([
    ["https://github.com/a/b/pull/12", { owner: "a", repo: "b", number: 12 }],
    ["github.com/a/b.js/pull/12/files?w=1", { owner: "a", repo: "b.js", number: 12 }],
    [" a/b#7 ", { owner: "a", repo: "b", number: 7 }],
  ])("reads %s", (text, want) => expect(parsePull(text)).toEqual(want));
  it.each(["", "a/b", "https://github.com/a/b/issues/1", "https://evil.test/a/b/pull/1", "a/..#1", "a/b/pull/x"])("refuses %j as a pull request", (t) => expect(() => parsePull(t)).toThrow());
  it("reads repositories, with or without .git", () => {
    expect(parseRepo("https://github.com/a/b.git")).toEqual({ owner: "a", repo: "b" });
    expect(() => parseRepo("a/..")).toThrow();
    expect(() => parseRepo("just-a-name")).toThrow();
  });
});

describe("reading a repository archive", () => {
  it("keeps text, and leaves out binaries and installed packages", async () => {
    const got = await readTarball(Readable.from([await tarball({ "src/a.ts": "one\r\ntwo", "logo.png": "x", "node_modules/x/i.js": "x", "bin.ts": Buffer.from([1, 0, 2]) })]));
    expect(got).toEqual({ files: [{ path: "src/a.ts", content: "one\ntwo" }], partial: undefined });
  });
  it("stops at the file limit and says so", async () => {
    const got = await readTarball(Readable.from([await tarball({ "a.ts": "1", "b.ts": "2", "c.ts": "3" })]), { ...LIMITS, files: 2 });
    expect(got.files).toHaveLength(2);
    expect(got.partial).toContain("first 2");
  });
  it("reports an archive that is cut off", async () => {
    const all = await tarball({ "a.ts": "x".repeat(5000) });
    await expect(readTarball(Readable.from([all.subarray(0, 40)]))).rejects.toThrow("cut off");
  });
});

describe("a pull request, end to end", () => {
  it("combines the diff, the title and the files that depend on the change", async () => {
    const archive = await tarball({ "src/db.ts": 'import { exec } from "child_process";\nexport const run = (req) => exec("ls " + req.query.d);\n', "src/api.ts": 'import { run } from "./db";\nexport { run };\n', "src/app.ts": 'import "./api";\n' });
    const seen: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      seen.push(String(url));
      if (/pulls\/3$/.test(url)) return Response.json({ title: "Add run", user: { login: "dev" }, head: { sha: "f".repeat(40) } });
      if (/codeload/.test(url)) return new Response(new Uint8Array(archive));
      return new Response('diff --git a/src/db.ts b/src/db.ts\n--- a/src/db.ts\n+++ b/src/db.ts\n@@ -1 +1,2 @@\n import { exec } from "child_process";\n+export const run = (req) => exec("ls " + req.query.d);\n');
    });
    const r = await runReview({ url: "o/r#3" }, () => {});
    expect(r.target).toMatchObject({ title: "Add run", author: "dev", number: 3 });
    expect(r.blast?.nodes.map((n) => [n.path, n.depth])).toEqual([["src/db.ts", 0], ["src/api.ts", 1], ["src/app.ts", 2]]);
    expect(r.findings.map((f) => f.ruleId)).toContain("js.command-injection");
    expect(seen.every((u) => /^https:\/\/(api\.|codeload\.)?github\.com\//.test(u))).toBe(true);
  });
});

describe("HTTP", () => {
  const post = (body: unknown, ip: string) => new Request("http://x.test/api", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body), headers: { "x-forwarded-for": ip } });
  it("limits one address without affecting another", () => {
    const req = (ip: string) => post({}, ip);
    for (let i = 0; i < 3; i++) rateLimit(req("1.1.1.1"), "t", 3);
    expect(() => rateLimit(req("1.1.1.1"), "t", 3)).toThrow(/Try again in \d+ min/);
    expect(() => rateLimit(req("2.2.2.2"), "t", 3)).not.toThrow();
  });
  it("does not repeat internal error messages to the caller", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = streamEvents<object>(async () => Promise.reject(new Error("key sk-123 at C:/secret")), (message) => ({ type: "error", message }));
    const text = await res.text();
    expect(text).toContain("Something went wrong");
    expect(text).not.toContain("sk-123");
  });
  it("answers bad requests with 400 and a sentence", async () => {
    for (const body of ["not json", {}, { url: "a/b#1", diff: "x" }, { diff: "x", policy: { a: "explode" } }]) {
      const res = await reviewRoute(post(body, "3.3.3.3"));
      expect(res.status).toBe(400);
      expect((await res.json()).error).toMatch(/pull request link or a diff/);
    }
    expect((await scanRoute(post({}, "3.3.3.3"))).status).toBe(400);
  });
  it("streams progress and then a report", async () => {
    const res = await reviewRoute(post({ diff: "diff --git a/a.ts b/a.ts\n--- a/a.ts\n+++ b/a.ts\n@@ -1 +1,2 @@\n x\n+debugger;\n" }, "4.4.4.4"));
    const events = (await res.text()).trim().split("\n").map((l) => JSON.parse(l));
    expect(events[0]).toEqual({ type: "stage", stage: "fetch", status: "running" });
    expect(events.at(-1).type).toBe("report");
    expect(events.at(-1).report.findings[0].ruleId).toBe("code.debug-left");
  });
});

it("orders versions by number, not by text", () => {
  expect(newer("1.10.0", "1.9.9")).toBe(true);
  expect(newer("1.2.0", "1.2")).toBe(false);
  expect(newer("v2.0.0", "1.99.0")).toBe(true);
});
