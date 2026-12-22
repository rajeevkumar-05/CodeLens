import { describe, expect, it } from "vitest";
import { addedLines, parseDiff, sparseContent } from "../src/engine/diff";

describe("parseDiff", () => {
  it("tracks line numbers on both sides", () => {
    const [f] = parseDiff("diff --git a/x.ts b/x.ts\n--- a/x.ts\n+++ b/x.ts\n@@ -10,3 +10,4 @@ fn\n a\n-b\n+B\n+C\n d\n");
    expect(f).toMatchObject({ path: "x.ts", status: "modified", additions: 2, deletions: 1 });
    expect([...addedLines(f)]).toEqual([11, 12]);
    expect(f.hunks[0].lines.at(-1)).toMatchObject({ oldNo: 12, newNo: 13, text: "d" });
  });
  it("does not mistake a removed '-- comment' line for a file header", () => {
    const files = parseDiff("diff --git a/q.sql b/q.sql\n--- a/q.sql\n+++ b/q.sql\n@@ -1,2 +1,2 @@\n--- drop table users\n+++ keep\n select 1;\n");
    expect(files).toHaveLength(1);
    expect(files[0]).toMatchObject({ additions: 1, deletions: 1 });
    expect(files[0].hunks[0].lines[0].text).toBe("-- drop table users");
  });
  it("reads renames, deletions, binaries and quoted paths", () => {
    const files = parseDiff(
      'diff --git a/old.ts b/new.ts\nsimilarity index 100%\nrename from old.ts\nrename to new.ts\ndiff --git a/gone.ts b/gone.ts\ndeleted file mode 100644\n--- a/gone.ts\n+++ /dev/null\n@@ -1 +0,0 @@\n-x\ndiff --git a/i.png b/i.png\nBinary files a/i.png and b/i.png differ\ndiff --git "a/caf\\303\\251.ts" "b/caf\\303\\251.ts"\nnew file mode 100644\n--- /dev/null\n+++ "b/caf\\303\\251.ts"\n@@ -0,0 +1 @@\n+x\n',
    );
    expect(files.map((f) => [f.path, f.status, f.binary])).toEqual([["new.ts", "renamed", false], ["gone.ts", "deleted", false], ["i.png", "modified", true], ["café.ts", "added", false]]);
    expect(files[0].oldPath).toBe("old.ts");
  });
  it("accepts a plain diff -u, CRLF and a missing final newline marker", () => {
    const [f] = parseDiff("--- a/x.py\t2024-01-01\r\n+++ b/x.py\t2024-01-02\r\n@@ -1 +1 @@\r\n-a\r\n+b\r\n\\ No newline at end of file\r\n");
    expect(f).toMatchObject({ path: "x.py", additions: 1, deletions: 1 });
  });
  it("survives truncated and unrelated text", () => {
    expect(parseDiff("hello\nworld")).toEqual([]);
    expect(parseDiff("diff --git a/x b/x\n--- a/x\n+++ b/x\n@@ -1,50 +1,50 @@\n+only\n")[0].additions).toBe(1);
  });
  it("keeps real line numbers when rebuilding a partial file", () => {
    const [f] = parseDiff("--- a/x\n+++ b/x\n@@ -5,1 +5,2 @@\n a\n+b\n");
    expect(sparseContent(f).split("\n")).toEqual(["", "", "", "", "a", "b"]);
  });
});
