import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ReviewReport } from "../src/engine/types";
import { packReport, unpackReport } from "../src/lib/client";
import { findingMarkdown, reportMarkdown } from "../src/lib/markdown";

const report = JSON.parse(readFileSync(new URL("../public/examples/review-sample.json", import.meta.url), "utf8")) as ReviewReport;

describe("share links", () => {
  it("carry the whole report and survive a URL", async () => {
    const text = await packReport(report);
    expect(text).toMatch(/^[\w-]+$/);
    expect(new URL(`https://x.test/r#${text}`).hash.slice(1)).toBe(text);
    expect(await unpackReport(text)).toEqual(report);
  });
  it("reject a link that was cut short or holds something else", async () => {
    const text = await packReport(report);
    await expect(unpackReport(text.slice(0, 400))).rejects.toThrow();
    await expect(unpackReport("")).rejects.toThrow();
    await expect(unpackReport(await packReport({ schema: 9 } as unknown as ReviewReport))).rejects.toThrow("Not a CodeLens report");
  });
});

describe("markdown", () => {
  it("lists open findings, not the ones already posted inline or thrown out", () => {
    const [first] = report.findings;
    const refuted = report.findings.find((f) => f.verification.status === "refuted")!;
    const all = reportMarkdown(report);
    expect(all).toContain(`${first.file}:${first.line}`);
    expect(all).not.toContain(`${refuted.file}:${refuted.line}`);
    expect(reportMarkdown(report, new Set([first.id])).split("### Findings")[1]).not.toContain(`${first.file}:${first.line}`);
    expect(findingMarkdown(first)).toContain("**Fix:**");
  });
});
