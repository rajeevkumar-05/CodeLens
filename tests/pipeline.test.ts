import { createServer, type IncomingMessage, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { Readable } from "node:stream";
import { createGzip } from "node:zlib";
import { pack } from "tar-stream";
import { afterEach, describe, expect, it } from "vitest";
import type { AiConfig } from "../src/ai/provider";
import { parsePull, parseRepo, readTarball } from "../src/server/github";
import { rateLimit, streamEvents } from "../src/server/http";
import { newer } from "../src/server/osv";
import { type ReviewEvent, runReview } from "../src/server/review";
import { addFile } from "./helpers";

let server: Server | undefined;
afterEach(() => void server?.close());

type Reply = { status?: number; headers?: Record<string, string>; json: unknown };
/** A stand-in for a model provider. */
async function mock(handler: (body: any, req: IncomingMessage) => Reply): Promise<string> {
  server = createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += c)).on("end", () => {
      const r = handler(JSON.parse(raw), req);
      res.writeHead(r.status ?? 200, { "content-type": "application/json", ...r.headers }).end(JSON.stringify(r.json));
    });
  });
  await new Promise<void>((r) => server!.listen(0, "127.0.0.1", r));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}
const claude = (value: unknown, stop = "end_turn"): Reply => ({ json: { id: "m", type: "message", role: "assistant", model: "claude-opus-5-6", stop_reason: stop, content: [{ type: "text", text: JSON.stringify(value) }], usage: { input_tokens: 1, output_tokens: 1 } } });
const cfg = (baseUrl: string, provider: AiConfig["provider"] = "anthropic"): AiConfig => ({ provider, model: provider === "groq" ? "openai/gpt-oss-120b" : "claude-opus-5-6", apiKey: "test-key", baseUrl });

const SRC = "export function total(price, discount) {\n  const total = price;\n  return total;\n}\n";
const diff = addFile("src/cart.ts", SRC);
const real = { file: "src/cart.ts", line: 2, severity: "high", title: "Discount is ignored", message: "The discount argument is never used.", evidence: "const total = price;", suggestion: "Subtract it." };
const invented = { ...real, title: "Unsafe eval", evidence: "eval(price)" };

describe("review pipeline with a model", () => {
  it("drops invented findings and keeps what the skeptic confirms", async () => {
    const seen: any[] = [];
    const url = await mock((body) => {
      seen.push(body);
      const prompt = body.messages[0].content as string;
      if (prompt.startsWith("Judge")) return claude({ verdicts: [{ id: "0", verdict: "confirmed", reason: "discount is unused." }] });
      return claude({ findings: prompt.includes("Correctness") ? [real, invented] : [] });
    });
    const events: ReviewEvent[] = [];
    const r = await runReview({ diff, ai: cfg(url) }, (e) => events.push(e));
    expect(seen).toHaveLength(7);
    expect(seen[0]).toMatchObject({ thinking: { type: "adaptive" }, fallbacks: "default", output_config: { effort: "medium", format: { type: "json_schema" } } });
    // One shared prefix for all six, so the provider can cache it.
    expect(new Set(seen.slice(0, 6).map((b) => b.system[0].text)).size).toBe(1);
    expect(r.findings.map((f) => [f.title, f.verification.status, f.verification.method])).toEqual([["Discount is ignored", "verified", "skeptic"], ["Unsafe eval", "refuted", "evidence"]]);
    expect(r).toMatchObject({ verdict: "comment", verifier: { checked: 2, verified: 1, refuted: 1 }, model: { provider: "anthropic" } });
    expect(events.filter((e) => e.type === "agent" && e.status === "done")).toHaveLength(7);
  });
  it("finishes with rule findings when the key is rejected, and says so", async () => {
    let calls = 0;
    const url = await mock(() => (calls++, { status: 401, json: { type: "error", error: { type: "authentication_error", message: "secret detail" } } }));
    const r = await runReview({ diff: addFile("src/x.js", "exports.h = (req, res) => eval(req.query.a);\n"), ai: cfg(url) }, () => {});
    expect(r.verdict).toBe("request_changes");
    expect(r.notices.join(" ")).toMatch(/6 of 6 model reviewers failed: Anthropic rejected the API key/);
    expect(JSON.stringify(r)).not.toMatch(/secret detail|test-key/);
    expect(r.agents.filter((a) => a.status === "failed")).toHaveLength(6);
    expect(calls).toBeLessThanOrEqual(6);
  });
  it("marks findings unverified when only the skeptic fails", async () => {
    const url = await mock((body) => ((body.messages[0].content as string).startsWith("Judge") ? { status: 400, json: { type: "error", error: { type: "invalid_request_error", message: "x" } } } : claude({ findings: (body.messages[0].content as string).includes("Correctness") ? [real] : [] })));
    const r = await runReview({ diff, ai: cfg(url) }, () => {});
    expect(r.findings[0].verification.status).toBe("unverified");
    expect(r.notices.join(" ")).toMatch(/second opinion did not run/);
  });
  it("reports a refusal as a failed agent", async () => {
    const r = await runReview({ diff, ai: cfg(await mock(() => claude({ findings: [] }, "refusal"))) }, () => {});
    expect(r.agents.find((a) => a.agent === "bugs")).toMatchObject({ status: "failed", error: "The model declined to review this change." });
  });
  it("waits out a Groq rate limit and validates the answer", async () => {
    let n = 0;
    const url = await mock((body, req) => {
      expect(req.headers.authorization).toBe("Bearer test-key");
      expect(body.response_format).toEqual({ type: "json_object" });
      if (n++ === 0) return { status: 429, headers: { "retry-after": "0.1" }, json: {} };
      const judge = (body.messages[1].content as string).startsWith("Judge");
      const value = judge ? { verdicts: [{ id: "0", verdict: "refuted", reason: "Taste." }] } : { findings: (body.messages[1].content as string).includes("Correctness") ? [real] : [] };
      return { json: { choices: [{ message: { content: JSON.stringify(value) } }] } };
    });
    const r = await runReview({ diff, ai: cfg(url, "groq") }, () => {});
    expect(r.findings[0].verification).toMatchObject({ status: "refuted", method: "skeptic" });
    expect(r.verdict).toBe("approve");
  });
});

describe("review pipeline without a model", () => {
  it("is deterministic and never leaks a secret through the excerpt", async () => {
    const key = ["AKIA", "Q7ZN4WVX", "2LMP8RTS"].join("");
    const d = addFile("src/k.ts", `const a = 1;\nexport const k = "${key}";\n`);
    const [a, b] = await Promise.all([runReview({ diff: d }, () => {}), runReview({ diff: d }, () => {})]);
    expect(a.findings).toEqual(b.findings);
    expect(a.verdict).toBe("request_changes");
    expect(JSON.stringify(a)).not.toContain(key);
  });
  it("rejects text that is not a diff", async () => {
    await expect(runReview({ diff: "hello" }, () => {})).rejects.toThrow(/No file changes found/);
  });
});

describe("input handling", () => {
  it("accepts GitHub links and nothing else", () => {
    expect(parsePull("https://github.com/a/b.c/pull/12/files")).toEqual({ owner: "a", repo: "b.c", number: 12 });
    expect(parsePull("a/b#3")).toEqual({ owner: "a", repo: "b", number: 3 });
    expect(parseRepo("https://github.com/a/b.git")).toEqual({ owner: "a", repo: "b" });
    for (const bad of ["https://evil.example/a/b/pull/1", "http://169.254.169.254/x/pull/1", "a/../pull/1", "a/b", ""]) expect(() => parsePull(bad), bad).toThrow();
    for (const bad of ["https://evil.example/a/b", "a", "../..", "a/..", "a b/c"]) expect(() => parseRepo(bad), bad).toThrow();
  });
  it("compares versions by number", () => {
    expect([newer("4.17.21", "4.17.5"), newer("1.0.0", "1.0.0"), newer("v1.10.0", "1.9.9"), newer("1.2", "1.2.1")]).toEqual([true, false, true, false]);
  });
  it("reads a tarball within its limits and skips binaries and vendored code", async () => {
    const make = () => {
      const p = pack();
      p.entry({ name: "r-1/src/a.ts" }, "a\r\nb");
      p.entry({ name: "r-1/src/b.ts" }, "x\0y");
      p.entry({ name: "r-1/node_modules/z/i.js" }, "z");
      p.entry({ name: "r-1/logo.png" }, "z");
      p.entry({ name: "r-1/src/c.ts" }, "c");
      p.finalize();
      return Readable.from(p.pipe(createGzip()));
    };
    expect(await readTarball(make())).toEqual({ files: [{ path: "src/a.ts", content: "a\nb" }, { path: "src/c.ts", content: "c" }], partial: undefined });
    const cut = await readTarball(make(), { files: 1, bytes: 1e6, fileBytes: 1e6, download: 1e6 });
    expect(cut.files).toHaveLength(1);
    expect(cut.partial).toMatch(/first 1 text files/);
    await expect(readTarball(Readable.from([Buffer.from("not gzip")]))).rejects.toThrow(/cut off/);
  });
  it("limits repeated requests per address", () => {
    const req = (ip: string) => new Request("http://x", { headers: { "x-forwarded-for": ip } });
    for (let i = 0; i < 3; i++) rateLimit(req("1.1.1.1"), "t", 3);
    expect(() => rateLimit(req("1.1.1.1"), "t", 3)).toThrow(/3 in 10 minutes/);
    expect(() => rateLimit(req("2.2.2.2"), "t", 3)).not.toThrow();
  });
  it("hides unexpected errors from the client", async () => {
    const res = streamEvents<{ message: string }>(async () => { throw new Error("db password is hunter2"); }, (message) => ({ message }));
    expect(await res.text()).toBe('{"message":"Something went wrong on the server. Try again."}\n');
  });
});
