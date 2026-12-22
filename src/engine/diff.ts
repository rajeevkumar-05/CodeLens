export type LineKind = "ctx" | "add" | "del";
export interface DiffLine {
  kind: LineKind;
  oldNo?: number;
  newNo?: number;
  text: string;
}
export interface Hunk {
  oldStart: number;
  newStart: number;
  header: string;
  lines: DiffLine[];
}
export interface DiffFile {
  path: string;
  oldPath?: string;
  status: "added" | "modified" | "deleted" | "renamed";
  binary: boolean;
  additions: number;
  deletions: number;
  hunks: Hunk[];
}

const HUNK = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@ ?(.*)$/;

/** Git quotes paths holding spaces, quotes or non-ASCII bytes (as octal escapes). */
function unquote(p: string): string {
  if (!p.startsWith('"')) return p.replace(/\t.*$/, "");
  const bytes: number[] = [];
  const body = p.slice(1, p.lastIndexOf('"'));
  const named: Record<string, number> = { n: 10, t: 9, r: 13, '"': 34, "\\": 92 };
  for (let i = 0; i < body.length; i++) {
    if (body[i] !== "\\") {
      bytes.push(...new TextEncoder().encode(body[i]));
      continue;
    }
    const octal = /^[0-7]{3}/.exec(body.slice(i + 1));
    if (octal) {
      bytes.push(parseInt(octal[0], 8));
      i += 3;
    } else {
      bytes.push(named[body[i + 1]] ?? body.charCodeAt(i + 1));
      i += 1;
    }
  }
  return new TextDecoder().decode(new Uint8Array(bytes));
}

const stripPrefix = (p: string) => unquote(p).replace(/^[ab]\//, "");

/**
 * Parse a unified diff. Hunk bodies are consumed by the line counts in their
 * header, so a removed line such as `-- drop table` (which prints as `---`)
 * is never mistaken for a file header.
 */
export function parseDiff(text: string): DiffFile[] {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const files: DiffFile[] = [];
  let file: DiffFile | null = null;

  const open = (path: string): DiffFile => {
    const f: DiffFile = { path, status: "modified", binary: false, additions: 0, deletions: 0, hunks: [] };
    files.push(f);
    return f;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith("diff --git ")) {
      const rest = line.slice("diff --git ".length);
      const quoted = /^("(?:[^"\\]|\\.)*"|\S.*?) ("(?:[^"\\]|\\.)*"|b\/.*)$/.exec(rest);
      file = open(quoted ? stripPrefix(quoted[2]) : rest);
      continue;
    }
    if (line.startsWith("--- ")) {
      const next = lines[i + 1] ?? "";
      if (!next.startsWith("+++ ")) continue;
      const from = line.slice(4);
      const to = next.slice(4);
      // A plain `diff -u` has no "diff --git" line; the ---/+++ pair opens the file.
      if (!file || file.hunks.length > 0) file = open("");
      if (from.startsWith("/dev/null")) file.status = "added";
      if (to.startsWith("/dev/null")) {
        file.status = "deleted";
        file.path = stripPrefix(from);
      } else {
        file.path = stripPrefix(to);
        const old = stripPrefix(from);
        if (file.status === "renamed") file.oldPath = old;
      }
      i++;
      continue;
    }
    if (!file) continue;

    if (line.startsWith("new file mode")) file.status = "added";
    else if (line.startsWith("deleted file mode")) file.status = "deleted";
    else if (line.startsWith("rename from ")) {
      file.status = "renamed";
      file.oldPath = unquote(line.slice(12));
    } else if (line.startsWith("rename to ")) file.path = unquote(line.slice(10));
    else if (line.startsWith("Binary files ") || line === "GIT binary patch") file.binary = true;
    else {
      const m = HUNK.exec(line);
      if (!m) continue;
      let oldNo = Number(m[1]);
      let newNo = Number(m[3]);
      let oldLeft = m[2] === undefined ? 1 : Number(m[2]);
      let newLeft = m[4] === undefined ? 1 : Number(m[4]);
      const hunk: Hunk = { oldStart: oldNo, newStart: newNo, header: m[5], lines: [] };
      file.hunks.push(hunk);
      while (i + 1 < lines.length && (oldLeft > 0 || newLeft > 0)) {
        const body = lines[++i];
        const mark = body[0];
        const content = body.slice(1);
        if (mark === "+") {
          hunk.lines.push({ kind: "add", newNo: newNo++, text: content });
          file.additions++;
          newLeft--;
        } else if (mark === "-") {
          hunk.lines.push({ kind: "del", oldNo: oldNo++, text: content });
          file.deletions++;
          oldLeft--;
        } else if (mark === " " || body === "") {
          // Editors often strip the single space from blank context lines.
          hunk.lines.push({ kind: "ctx", oldNo: oldNo++, newNo: newNo++, text: content });
          oldLeft--;
          newLeft--;
        } else if (mark !== "\\") {
          i--; // truncated hunk: let the outer loop see this line
          break;
        }
      }
    }
  }
  return files.filter((f) => f.path);
}

export function addedLines(file: DiffFile): Set<number> {
  const out = new Set<number>();
  for (const h of file.hunks) for (const l of h.lines) if (l.kind === "add") out.add(l.newNo!);
  return out;
}

/** Every new-side line the diff shows (added and context). */
export function visibleLines(file: DiffFile): Map<number, DiffLine> {
  const out = new Map<number, DiffLine>();
  for (const h of file.hunks) for (const l of h.lines) if (l.newNo !== undefined) out.set(l.newNo, l);
  return out;
}

/**
 * The new side of the file as far as the diff shows it. Lines the diff leaves
 * out are blank, so line numbers still match the real file.
 */
export function sparseContent(file: DiffFile): string {
  const seen = visibleLines(file);
  const last = Math.max(0, ...seen.keys());
  return Array.from({ length: last }, (_, i) => seen.get(i + 1)?.text ?? "").join("\n");
}
