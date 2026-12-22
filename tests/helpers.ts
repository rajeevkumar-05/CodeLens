import type { Finding } from "../src/engine/types";

/** A new-file or appended-lines diff for `content`. */
export function addFile(path: string, content: string): string {
  const lines = content.replace(/\n$/, "").split("\n");
  return `diff --git a/${path} b/${path}\nnew file mode 100644\n--- /dev/null\n+++ b/${path}\n@@ -0,0 +1,${lines.length} @@\n${lines.map((l) => `+${l}`).join("\n")}\n`;
}

export const finding = (over: Partial<Finding> = {}): Finding => ({
  id: "", agent: "bugs", source: "llm", severity: "high", title: "Total ignores the discount", message: "The discount is read but never subtracted.", file: "src/a.ts", line: 2,
  evidence: "const total = price;", flaggedBy: ["bugs"], confidence: 55, verification: { status: "verified", method: "rule", reason: "" }, ...over,
});
