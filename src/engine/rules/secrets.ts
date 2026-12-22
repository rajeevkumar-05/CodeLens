import type { RawFinding } from "../types";

const PATTERNS: { name: string; re: RegExp }[] = [
  { name: "AWS access key", re: /\b((?:AKIA|ASIA)[0-9A-Z]{16})\b/ },
  { name: "GitHub token", re: /\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b/ },
  { name: "Slack token", re: /\b(xox[abprs]-[A-Za-z0-9-]{20,})/ },
  { name: "Stripe live key", re: /\b([sr]k_live_[A-Za-z0-9]{20,})\b/ },
  { name: "Google API key", re: /\b(AIza[0-9A-Za-z_-]{35})\b/ },
  { name: "Anthropic API key", re: /\b(sk-ant-[A-Za-z0-9_-]{30,})/ },
  { name: "OpenAI API key", re: /\b(sk-(?:proj-)?[A-Za-z0-9_-]{40,})/ },
  { name: "npm token", re: /\b(npm_[A-Za-z0-9]{36})\b/ },
  { name: "SendGrid key", re: /\b(SG\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43})\b/ },
  { name: "Private key", re: /(-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY(?: BLOCK)?-----)/ },
  { name: "Database URL with a password", re: /\b((?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp):\/\/[^\s:@/'"`]+:[^\s@/'"`]{6,}@[^\s'"`]+)/ },
];
const ASSIGNED = /(?:^|[^A-Za-z0-9_-])([A-Za-z0-9_-]*(?:password|passwd|secret|api[_-]?key|access[_-]?token|auth[_-]?token|private[_-]?key|client[_-]?secret))["']?\s*[:=]\s*["'`]([^"'`\s]{12,})["'`]/i;
const PLACEHOLDER = /example|sample|placeholder|changeme|change[_-]me|your[_-]?|xxxx|dummy|fake|redacted|<[^>]+>|\$\{|\{\{|%\(|process\.env|localhost|127\.0\.0\.1|user:pass|:password@|\*{3,}|\.\.\.|test|^[a-z]+([_-][a-z]+)*$/i;

export function entropy(s: string): number {
  const counts = new Map<string, number>();
  for (const c of s) counts.set(c, (counts.get(c) ?? 0) + 1);
  let bits = 0;
  for (const n of counts.values()) bits -= (n / s.length) * Math.log2(n / s.length);
  return bits;
}

/** Keep the first characters so the owner can recognise the key, never the whole value. */
export const mask = (s: string) => `${s.slice(0, Math.min(6, Math.floor(s.length / 4)))}…(${s.length} characters)`;

export function scanSecrets(file: string, lines: Iterable<[number, string]>): RawFinding[] {
  const out: RawFinding[] = [];
  let exampleUntil = 0;
  for (const [line, text] of lines) {
    if (text.length > 2000) continue;
    // API documentation shows made-up values under an `example:` key.
    if (/\bexamples?["']?\s*[:=]/i.test(text)) exampleUntil = line + 8;
    const add = (name: string, value: string) =>
      out.push({ ruleId: "secrets.hardcoded", file, line, message: `${name} in source: ${mask(value)}. Treat it as leaked.`, evidence: text.trim().split(value).join(mask(value)) });
    const known = PATTERNS.map((p) => ({ p, m: p.re.exec(text) })).find((x) => x.m && !PLACEHOLDER.test(x.p.name === "Private key" ? "" : x.m[1]));
    if (known) {
      add(known.p.name, known.m![1]);
      continue;
    }
    const m = ASSIGNED.exec(text);
    if (m && line > exampleUntil && !PLACEHOLDER.test(m[2]) && entropy(m[2]) >= 3.5 && /\d/.test(m[2])) add(`Value assigned to ${m[1]}`, m[2]);
  }
  return out;
}
