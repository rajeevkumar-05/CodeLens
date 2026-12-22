import type { RawFinding } from "../types";

const RULES: { id: string; re: RegExp; not?: RegExp; message: string }[] = [
  { id: "py.sql-injection", re: /\.(execute|executemany|raw)\(\s*(f["']|["'][^"']*["']\s*(%\s*[\w(]|\+|\.format\())/, message: "The SQL text is formatted with Python values instead of being passed as parameters." },
  { id: "py.shell-true", re: /\b(subprocess\.\w+|Popen|run|call|check_output)\(.*shell\s*=\s*True|\bos\.(system|popen)\(\s*(f["']|[^"')\s]|["'][^"']*["']\s*(%|\+|\.format))/, not: /\(\s*["'][^"'{]*["']\s*,\s*shell\s*=\s*True/, message: "The command goes through a shell, so metacharacters in a value run as commands." },
  { id: "py.eval", re: /(?<![\w.])(eval|exec)\(\s*(?!["'])[\w([]/, not: /def (eval|exec)|literal_eval/, message: "This runs whatever string it receives." },
  { id: "py.unsafe-deserialize", re: /\b(pickle|cPickle|dill|marshal|shelve)\.loads?\(|\byaml\.load\((?!.*(SafeLoader|CSafeLoader))/, message: "Loading this data can run code hidden in it." },
  { id: "py.tls-disabled", re: /\bverify\s*=\s*False\b|_create_unverified_context/, message: "Any certificate is accepted, including an attacker's." },
  { id: "py.mutable-default", re: /^\s*(async\s+)?def\s+\w+\(.*=\s*(\[\]|\{\}|set\(\)|list\(\)|dict\(\))\s*[,):]/, message: "Every call shares this one object, so changes leak between calls." },
  { id: "py.bare-except", re: /^\s*except\s*:/, message: "This also catches KeyboardInterrupt and SystemExit." },
  { id: "py.request-no-timeout", re: /\brequests\.(get|post|put|patch|delete|head|request)\([^)]*\)/, not: /timeout\s*=/, message: "Without a timeout this call can wait forever." },
];

export function analyzePython(file: string, lines: Iterable<[number, string]>): RawFinding[] {
  const out: RawFinding[] = [];
  let doc = false;
  for (const [line, raw] of lines) {
    const quotes = (raw.match(/"""|'''/g) ?? []).length;
    const inside = doc;
    if (quotes % 2 === 1) doc = !doc;
    if (inside || /^\s*#/.test(raw)) continue;
    const text = raw.replace(/\s#\s.*$/, "");
    for (const r of RULES) if (r.re.test(text) && !r.not?.test(text)) out.push({ ruleId: r.id, file, line, message: r.message, evidence: raw.trim() });
    if (/^\s*(breakpoint\(\)|import pdb|pdb\.set_trace\(\))/.test(text)) out.push({ ruleId: "code.debug-left", file, line, message: "This stops the program and waits for a debugger.", evidence: raw.trim() });
  }
  return out;
}

/** Branch count per function, from indentation. Good enough to rank functions by. */
export function pythonFunctions(source: string) {
  const lines = source.split("\n");
  const out: { name: string; line: number; lines: number; complexity: number }[] = [];
  lines.forEach((text, i) => {
    const m = /^(\s*)(?:async\s+)?def\s+(\w+)/.exec(text);
    if (!m) return;
    let end = i + 1;
    let complexity = 1;
    let body = /:\s*(#.*)?$/.test(text);
    for (; end < lines.length; end++) {
      const l = lines[end];
      if (!l.trim()) continue;
      const indent = l.length - l.trimStart().length;
      if (!body) {
        body = /:\s*(#.*)?$/.test(l);
        continue;
      }
      if (indent <= m[1].length) break;
      if (/^\s*(if|elif|for|while|except|case)\b/.test(l)) complexity++;
      complexity += (l.replace(/#.*$/, "").match(/\s(and|or)\s/g) ?? []).length;
    }
    out.push({ name: m[2], line: i + 1, lines: end - i, complexity });
  });
  return out;
}
