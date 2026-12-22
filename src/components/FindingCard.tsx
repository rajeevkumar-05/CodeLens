"use client";
import { clsx } from "clsx";
import { Check, ChevronDown, Copy, ShieldCheck, ShieldQuestion, ShieldX } from "lucide-react";
import { useState } from "react";
import { AGENTS, type Finding, type ReviewReport } from "@/engine/types";
import { SeverityTag, severityColor } from "./ui";

const agentName = new Map(AGENTS.map((a) => [a.id, a.name]));
const STATUS = {
  verified: { icon: ShieldCheck, label: "Held up", tone: "text-pass" },
  refuted: { icon: ShieldX, label: "Thrown out", tone: "text-low" },
  unverified: { icon: ShieldQuestion, label: "Not verified", tone: "text-medium" },
} as const;

type Excerpt = ReviewReport["excerpts"][string];

export function FindingCard({ finding: f, excerpt, href, open: initial = false }: { finding: Finding; excerpt?: Excerpt; href?: string; open?: boolean }) {
  const [open, setOpen] = useState(initial);
  const [copied, setCopied] = useState(false);
  const status = STATUS[f.verification.status];
  const refuted = f.verification.status === "refuted";
  // Two steps on one line read as one, and share a marker in the code.
  const trace: { line: number; note: string }[] = [];
  for (const s of f.trace ?? []) {
    const last = trace.at(-1);
    if (last?.line === s.line) last.note += `, ${s.note}`;
    else trace.push({ ...s });
  }
  const steps = new Map(trace.map((s, i) => [s.line, i + 1]));
  const near = excerpt?.filter((l) => [f.line, ...(f.trace?.map((s) => s.line) ?? [])].some((n) => Math.abs(n - l.n) <= 2)) ?? [];

  const copy = async () => {
    await navigator.clipboard.writeText(`**${f.title}** (${f.severity}) in \`${f.file}:${f.line}\`\n\n${f.message}\n\n\`\`\`\n${f.evidence}\n\`\`\`\n\nFix: ${f.suggestion ?? "none given"}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <article className={clsx("card overflow-hidden", refuted && "bg-transparent")}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-start gap-3 px-4 py-3.5 text-left hover:bg-raised/60">
        <span className="mt-1.5 size-2 shrink-0 rounded-full" style={{ background: refuted ? "var(--line-strong)" : severityColor[f.severity] }} aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className={clsx("block font-semibold", refuted ? "text-mid line-through decoration-low/60" : "text-hi")}>{f.title}</span>
          <span className="mt-0.5 block break-all font-mono text-[12.5px] text-low">
            {f.file}:{f.line}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-4">
          <SeverityTag severity={f.severity} />
          <span className={clsx("inline-flex items-center gap-1 text-[13px] font-medium", status.tone)}>
            <status.icon className="size-3.5" aria-hidden="true" />
            {status.label}
          </span>
        </span>
        <ChevronDown className={clsx("mt-1 size-4 shrink-0 text-low transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>
      {open && (
        <div className="border-t border-line px-4 pb-4 pt-3.5 sm:pl-9">
          <p className="max-w-[70ch] text-hi">{f.message}</p>
          {near.length > 0 ? (
            <div className="mt-3.5 overflow-x-auto rounded-lg border border-line bg-canvas py-1.5 font-mono text-[12.5px] leading-[1.7]" tabIndex={0} role="region" aria-label={`Code around line ${f.line}`}>
              <table className="w-full border-collapse">
                <tbody>
                  {near.map((l, i) => (
                    <tr key={l.n} className={clsx(l.kind === "add" && "bg-add", i > 0 && near[i - 1].n !== l.n - 1 && "border-t border-dashed border-line-strong")}>
                      <td className="num w-12 select-none pr-3 text-right text-low">{l.n}</td>
                      <td className="w-6 select-none text-center">
                        {steps.has(l.n) ? <span className="inline-grid size-4.5 place-items-center rounded-full bg-accent font-sans text-[10px] font-bold leading-none text-on-accent">{steps.get(l.n)}</span> : l.kind === "add" ? <span className="text-pass">+</span> : null}
                      </td>
                      <td className={clsx("whitespace-pre px-2", l.n === f.line ? "font-semibold text-hi" : "text-mid")} style={l.n === f.line ? { boxShadow: `inset 2px 0 0 ${severityColor[f.severity]}` } : undefined}>
                        {l.text || " "}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            f.evidence && <pre className="mt-3.5 overflow-x-auto rounded-lg border border-line bg-canvas px-3 py-2 font-mono text-[12.5px] text-hi">{f.evidence}</pre>
          )}
          {trace.length > 1 && (
            <div className="mt-3.5">
              <h4 className="text-[13px] font-semibold">How the value gets there</h4>
              <ol className="mt-1 space-y-0.5 text-sm">
                {trace.map((s, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="num w-5 shrink-0 font-semibold text-accent">{i + 1}</span>
                    <span className="num w-14 shrink-0 text-low">Line {s.line}</span>
                    <span>{s.note}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          <dl className="mt-3.5 grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-[auto_1fr]">
            {f.suggestion && (
              <>
                <dt className="font-semibold text-hi">Fix</dt>
                <dd className="max-w-[70ch]">{f.suggestion}</dd>
              </>
            )}
            <dt className="font-semibold text-hi">{refuted ? "Why it was thrown out" : "Why you see it"}</dt>
            <dd className="max-w-[70ch]">{f.verification.reason}</dd>
            <dt className="font-semibold text-hi">Raised by</dt>
            <dd>
              {f.flaggedBy.map((a) => agentName.get(a)).join(", ")} ({f.source === "static" ? "rule" : "model"}){f.ruleId && <span className="font-mono text-[12.5px]"> {f.ruleId}</span>}
              {f.cwe && (
                <>
                  {" "}
                  <a className="text-accent underline-offset-2 hover:underline" href={`https://cwe.mitre.org/data/definitions/${f.cwe.slice(4)}.html`} target="_blank" rel="noreferrer">
                    {f.cwe}
                  </a>
                </>
              )}
            </dd>
          </dl>
          <div className="mt-3.5 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            <button type="button" onClick={copy} className="inline-flex min-h-8 items-center gap-1.5 font-medium text-accent hover:text-accent-hi">
              {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
              {copied ? "Copied" : "Copy as Markdown"}
            </button>
            {href && (
              <a href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-8 items-center font-medium text-accent hover:text-accent-hi">
                Open on GitHub
              </a>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
