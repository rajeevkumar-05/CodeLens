/** The model layer, run against a local stand-in for the provider. */
import { createServer, type IncomingHttpHeaders, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runReview } from "../src/server/review";
import { addFile } from "./helpers";

interface Call {
  headers: IncomingHttpHeaders;
  body: any;
}
let server: Server;
let baseUrl: string;
let calls: Call[];
let answer: (c: Call) => { status?: number; json: unknown };

beforeEach(async () => {
  calls = [];
  server = createServer((req, res) => {
    let text = "";
    req.on("data", (c) => (text += c));
    req.on("end", () => {
      const call = { headers: req.headers, body: JSON.parse(text) };
      calls.push(call);
      const { status = 200, json } = answer(call);
      res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(json));
    });
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterEach(() => new Promise((r) => server.close(r)));

const claude = (value: unknown, stop = "end_turn") => ({ json: { id: "msg_1", type: "message", role: "assistant", model: "m", content: [{ type: "text", text: JSON.stringify(value) }], stop_reason: stop, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } });
const groq = (content: string) => ({ json: { choices: [{ message: { content } }] } });
const isSkeptic = (c: Call) => JSON.stringify(c.body).includes("Judge every claim");
const isArea = (c: Call, area: string) => JSON.stringify(c.body).includes(`Your area: ${area}`);

const diff = addFile("src/total.ts", "export function total(price: number, discount: number) {\n  const sum = price;\n  return sum;\n}\n");
const claim = (over: object = {}) => ({ file: "src/total.ts", line: 2, severity: "high", title: "Discount is never applied", message: "The total ignores the discount.", evidence: "const sum = price;", suggestion: "Subtract the discount.", ...over });

describe("a review with a model", () => {
  it("throws out an invented quote, and what the second pass disproves", async () => {
    answer = (c) => {
      if (isSkeptic(c)) {
        const ids = [...JSON.stringify(c.body.messages).matchAll(/claim id=\\*"(\d+)\\*"[\s\S]*?severity=\\*"\w+\\*">\\*n([^.]+)\./g)];
        return claude({ verdicts: ids.map(([, id, title]) => ({ id, verdict: title.startsWith("Discount") ? "confirmed" : "refuted", reason: "Read the code." })) });
      }
      if (isArea(c, "Correctness")) return claude({ findings: [claim(), claim({ title: "Imaginary call", evidence: "db.dropEverything();" })] });
      if (isArea(c, "Readability")) return claude({ findings: [claim({ title: "Name hides the unit", message: "Callers cannot tell cents from euros.", line: 1, evidence: "export function total(price: number, discount: number) {", severity: "low" })] });
      return claude({ findings: [] });
    };
    const r = await runReview({ diff, ai: { provider: "anthropic", model: "claude-opus-5-6", apiKey: "test-key", baseUrl } }, () => {});
    const by = new Map(r.findings.filter((f) => f.source === "llm").map((f) => [f.title, f.verification]));
    expect(by.get("Discount is never applied")).toMatchObject({ status: "verified", method: "skeptic" });
    expect(by.get("Imaginary call")).toMatchObject({ status: "refuted", method: "evidence" });
    expect(by.get("Name hides the unit")).toMatchObject({ status: "refuted", method: "skeptic" });
    expect(r.model).toEqual({ provider: "anthropic", model: "claude-opus-5-6" });
    expect(JSON.stringify(r)).not.toContain("test-key");

    const first = calls[0];
    expect(first.headers.authorization).toBe("Bearer test-key");
    expect(first.body.system[0].cache_control).toEqual({ type: "ephemeral" });
    expect(first.body.fallbacks).toBe("default");
    // The invented quote never reaches the second model.
    expect(JSON.stringify(calls.filter(isSkeptic).map((c) => c.body))).not.toContain("dropEverything");
  });

  it("keeps the rule findings when the key is wrong, and stops asking", async () => {
    answer = () => ({ status: 401, json: { type: "error", error: { type: "authentication_error", message: "invalid x-api-key" } } });
    const bad = addFile("src/run.ts", 'import { exec } from "child_process";\nexport const h = (req, res) => { exec("ls " + req.query.dir); };\n');
    const r = await runReview({ diff: bad, ai: { provider: "anthropic", model: "claude-haiku-5-5", apiKey: "wrong", baseUrl } }, () => {});
    expect(r.findings.map((f) => f.ruleId)).toContain("js.command-injection");
    expect(r.verdict).toBe("request_changes");
    expect(r.agents.filter((a) => a.status === "failed")).toHaveLength(6);
    expect(r.notices.join(" ")).toContain("rejected the API key");
    expect(calls.every((c) => c.body.fallbacks === undefined)).toBe(true);
  });

  it("marks findings unverified when only the second pass fails", async () => {
    answer = (c) => (isSkeptic(c) ? claude({}, "refusal") : claude({ findings: isArea(c, "Correctness") ? [claim()] : [] }));
    const r = await runReview({ diff, ai: { provider: "anthropic", model: "claude-opus-5-6", apiKey: "k", baseUrl } }, () => {});
    expect(r.findings.find((f) => f.source === "llm")?.verification.status).toBe("unverified");
    expect(r.notices.join(" ")).toContain("second opinion did not run");
  });

  it("asks Groq again after an answer that is not JSON", async () => {
    let broken = true;
    answer = (c) => {
      if (isSkeptic(c)) return groq('{"verdicts":[{"id":"0","verdict":"confirmed","reason":"Yes."}]}');
      if (!isArea(c, "Correctness")) return groq('{"findings":[]}');
      if (broken) return (broken = false), groq("Sure! Here is my review");
      return groq(JSON.stringify({ findings: [claim()] }));
    };
    const r = await runReview({ diff, ai: { provider: "groq", model: "openai/gpt-oss-120b", apiKey: "gk", baseUrl } }, () => {});
    expect(r.findings.find((f) => f.source === "llm")?.verification.status).toBe("verified");
    expect(calls[0].headers.authorization).toBe("Bearer gk");
  });
});
