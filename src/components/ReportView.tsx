"use client";
import { clsx } from "clsx";
import { Download, Send, Share2 } from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";
import { toSarif } from "@/engine/sarif";
import { live } from "@/engine/synthesize";
import { AGENTS, type Finding, type ReviewReport } from "@/engine/types";
import { download, github, packReport } from "@/lib/client";
import { findingMarkdown, reportMarkdown } from "@/lib/markdown";
import { useSettings } from "@/lib/store";
import { FindingList } from "./FindingList";
import { Rings } from "./Rings";
import { Button, Meter, Notice, seconds, Spinner, VERDICT, when } from "./ui";

const TABS = ["Findings", "Blast radius", "Files", "How it ran"] as const;
type Tab = (typeof TABS)[number];
const LEVEL = { low: "Low", moderate: "Moderate", high: "High", severe: "Severe" } as const;

export function ReportView({ report: r, readOnly = false, actions }: { report: ReviewReport; readOnly?: boolean; actions?: ReactNode }) {
  const [tab, setTab] = useState<Tab>("Findings");
  const open = useMemo(() => live(r.findings), [r]);
  const t = r.target;
  const tabs = TABS.filter((x) => x !== "Blast radius" || r.blast);
  const hrefFor = t.kind === "pull" && t.headSha ? (f: Finding) => `https://github.com/${t.owner}/${t.repo}/blob/${t.headSha}/${f.file.split("/").map(encodeURIComponent).join("/")}#L${f.line}` : undefined;

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
        <p className="text-sm">
          {t.kind === "pull" ? (
            <a href={t.url} target="_blank" rel="noreferrer" className="font-medium text-accent hover:text-accent-hi">
              {t.owner}/{t.repo} #{t.number}
            </a>
          ) : (
            "Pasted diff"
          )}
          <span className="text-low">
            {t.author && ` by ${t.author}`}, reviewed {when(r.createdAt)}
          </span>
        </p>
        <h1 className="mt-1 text-[26px] font-bold tracking-tight">{t.title}</h1>
        </div>
        {actions}
      </header>

      <section className="card grid lg:grid-cols-[1.25fr_1fr]">
        <div className="p-5 sm:p-6">
          <p className={clsx("text-2xl font-bold tracking-tight", VERDICT[r.verdict].tone)}>{VERDICT[r.verdict].label}</p>
          <p className="mt-2 max-w-[62ch] text-hi">{r.summary}</p>
          {r.topActions.length > 0 && (
            <div className="mt-4">
              <h2 className="text-sm font-semibold">Do first</h2>
              <ul className="mt-1.5 space-y-1.5 text-sm">
                {r.topActions.map((a) => {
                  const at = a.indexOf(": ");
                  return (
                    <li key={a}>
                      <span className="break-all font-mono text-[12.5px] text-hi">{a.slice(0, at)}</span>
                      <span className="block">{a.slice(at + 2)}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          <Actions report={r} readOnly={readOnly} />
        </div>
        <div className="border-t border-line p-5 sm:p-6 lg:border-l lg:border-t-0">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-sm font-semibold">Merge risk</h2>
            <p className="num text-sm">
              <span className="text-2xl font-bold text-hi">{r.risk.score}</span> of 100, {LEVEL[r.risk.level].toLowerCase()}
            </p>
          </div>
          <div className="mt-3 space-y-3">
            {r.risk.factors.filter((f) => f.points > 0).map((f) => (
              <Meter key={f.label} label={f.label} value={f.points} max={f.max} text={`${f.points} / ${f.max}`} detail={f.detail} />
            ))}
          </div>
          <dl className="mt-3 text-[13px]">
            {r.risk.factors.filter((f) => !f.points).map((f) => (
              <div key={f.label} className="flex justify-between gap-4 border-t border-line py-1.5">
                <dt className="shrink-0 font-medium text-hi">{f.label}</dt>
                <dd className="text-right text-low">{f.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {r.notices.length > 0 && (
        <div className="mt-3 space-y-2">
          {r.notices.map((n) => (
            <Notice key={n}>{n}</Notice>
          ))}
        </div>
      )}

      <Tabs tabs={tabs} value={tab} onChange={setTab} counts={{ Findings: open.length, "Blast radius": r.blast?.total, Files: r.stats.files }} />
      <div role="tabpanel" aria-label={tab}>
        {tab === "Findings" && <FindingList findings={r.findings} excerpts={r.excerpts} hrefFor={hrefFor} emptyText="No finding held up. That covers the checks CodeLens has, not every possible problem." />}
        {tab === "Blast radius" && r.blast && <Blast blast={r.blast} />}
        {tab === "Files" && <Files report={r} />}
        {tab === "How it ran" && <Run report={r} />}
      </div>
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange, counts }: { tabs: readonly T[]; value: T; onChange: (t: T) => void; counts?: Partial<Record<T, number | undefined>> }) {
  return (
    <div role="tablist" className="mb-4 mt-8 flex gap-1 overflow-x-auto overflow-y-hidden border-b border-line" onKeyDown={(e) => {
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      const next = tabs[(tabs.indexOf(value) + step + tabs.length) % tabs.length];
      onChange(next);
      (e.currentTarget.children[tabs.indexOf(next)] as HTMLElement).focus();
    }}>
      {tabs.map((t) => (
        <button key={t} type="button" role="tab" aria-selected={value === t} tabIndex={value === t ? 0 : -1} onClick={() => onChange(t)} className={clsx("min-h-11 whitespace-nowrap border-b-2 px-3 text-sm font-semibold", value === t ? "border-accent text-hi" : "border-transparent text-mid hover:text-hi")}>
          {t}
          {counts?.[t] !== undefined && <span className="num ml-1.5 font-normal text-low">{counts[t]}</span>}
        </button>
      ))}
    </div>
  );
}

function Blast({ blast }: { blast: NonNullable<ReviewReport["blast"]> }) {
  const outside = blast.nodes.filter((n) => n.depth > 0);
  return (
    <div className="grid gap-4 lg:grid-cols-[460px_1fr]">
      <div className="card p-5">
        <Rings blast={blast} />
      </div>
      <div className="card overflow-hidden">
        <h2 className="border-b border-line px-5 py-3.5 text-sm font-semibold">Files that could notice this change</h2>
        {outside.length ? (
          <div className="max-h-[470px] overflow-auto" tabIndex={0} role="region" aria-label="Dependent files">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-surface text-[13px] text-low">
                <tr>
                  <th className="px-5 py-2 font-medium">File</th>
                  <th className="hidden px-3 py-2 font-medium md:table-cell">Through</th>
                  <th className="px-5 py-2 text-right font-medium">Steps</th>
                </tr>
              </thead>
              <tbody>
                {outside.map((n) => (
                  <tr key={n.path} className="border-t border-line">
                    <td className="break-all px-5 py-2 font-mono text-[12.5px] text-hi">{n.path}</td>
                    <td className="hidden break-all px-3 py-2 font-mono text-[12.5px] md:table-cell">{n.via?.split("/").slice(-2).join("/")}</td>
                    <td className="num px-5 py-2 text-right">{n.depth}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-5 py-8">No other file imports what changed, out of {blast.indexedFiles.toLocaleString("en")} indexed.</p>
        )}
        {blast.total > outside.length && <p className="border-t border-line px-5 py-2.5 text-[13px] text-low">Showing {outside.length} of {blast.total}.</p>}
      </div>
    </div>
  );
}

function Files({ report: r }: { report: ReviewReport }) {
  const open = live(r.findings);
  return (
    <div className="card overflow-x-auto" tabIndex={0} role="region" aria-label="Changed files">
      <table className="w-full text-left text-sm">
        <thead className="text-[13px] text-low">
          <tr>
            <th className="px-5 py-2.5 font-medium">File</th>
            <th className="px-3 py-2.5 font-medium">Status</th>
            <th className="px-3 py-2.5 text-right font-medium">Added</th>
            <th className="px-3 py-2.5 text-right font-medium">Removed</th>
            <th className="px-5 py-2.5 text-right font-medium">Findings</th>
          </tr>
        </thead>
        <tbody>
          {r.files.map((f) => (
            <tr key={f.path} className="border-t border-line">
              <td className="break-all px-5 py-2 font-mono text-[12.5px] text-hi">{f.path}</td>
              <td className="px-3 py-2">{f.status}</td>
              <td className="num px-3 py-2 text-right">{f.additions}</td>
              <td className="num px-3 py-2 text-right">{f.deletions}</td>
              <td className="num px-5 py-2 text-right">{open.filter((x) => x.file === f.path).length || ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Run({ report: r }: { report: ReviewReport }) {
  const name = new Map(AGENTS.map((a) => [a.id, a]));
  return (
    <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      <div className="card overflow-x-auto" tabIndex={0} role="region" aria-label="Reviewers">
        <table className="w-full text-left text-sm">
          <thead className="text-[13px] text-low">
            <tr>
              <th className="px-5 py-2.5 font-medium">Reviewer</th>
              <th className="px-3 py-2.5 font-medium">Worked with</th>
              <th className="px-3 py-2.5 text-right font-medium">Raised</th>
              <th className="px-5 py-2.5 text-right font-medium">Time</th>
            </tr>
          </thead>
          <tbody>
            {r.agents.map((a) => (
              <tr key={a.agent} className="border-t border-line align-top">
                <td className="px-5 py-2.5">
                  <span className="font-medium text-hi">{name.get(a.agent)?.name}</span>
                  <span className="block text-[13px] text-low">{a.error ?? name.get(a.agent)?.focus}</span>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5">{a.status === "failed" ? "Rules (model failed)" : a.engine === "static" ? "Rules" : "Rules and model"}</td>
                <td className="num px-3 py-2.5 text-right">{a.findings}</td>
                <td className="num whitespace-nowrap px-5 py-2.5 text-right">{seconds(a.durationMs)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card p-5 text-sm">
        <h2 className="text-sm font-semibold">Verification</h2>
        <dl className="mt-2.5 grid grid-cols-[1fr_auto] gap-y-1.5">
          {([["Findings checked", r.verifier.checked], ["Held up", r.verifier.verified], ["Not verified", r.verifier.unverified], ["Thrown out", r.verifier.refuted], ["Duplicates merged", r.verifier.merged]] as const).map(([k, v]) => (
            <div key={k} className="contents">
              <dt>{k}</dt>
              <dd className="num text-right font-medium text-hi">{v}</dd>
            </div>
          ))}
        </dl>
        <h2 className="mt-5 text-sm font-semibold">Run</h2>
        <dl className="mt-2.5 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5">
          <dt>Total time</dt>
          <dd className="num text-right font-medium text-hi">{seconds(r.durationMs)}</dd>
          <dt>Model</dt>
          <dd className="break-all text-right font-medium text-hi">{r.model?.model ?? "None, rules only"}</dd>
          <dt>Confidence in the verdict</dt>
          <dd className="num text-right font-medium text-hi">{r.confidence}%</dd>
        </dl>
      </div>
    </div>
  );
}

function Actions({ report: r, readOnly }: { report: ReviewReport; readOnly: boolean }) {
  const { githubToken } = useSettings();
  const [note, setNote] = useState<{ tone: "info" | "error"; text: string } | null>(null);
  const [menu, setMenu] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const base = r.target.kind === "pull" ? `codelens-${r.target.repo}-${r.target.number}` : "codelens-review";
  const inline = live(r.findings).filter((f) => r.files.some((x) => x.path === f.file) && r.excerpts[f.file]?.some((l) => l.n === f.line && l.kind === "add")).slice(0, 25);

  const share = async () => {
    try {
      const link = `${location.origin}/r#${await packReport(r)}`;
      await navigator.clipboard.writeText(link);
      setNote({ tone: "info", text: link.length > 30_000 ? "Link copied. It holds the whole report, so it is long, and some chat apps may cut it." : "Link copied. The report travels inside the link and is not stored anywhere." });
    } catch {
      setNote({ tone: "error", text: "The browser did not allow copying. Use Export instead." });
    }
  };
  const post = async () => {
    setBusy(true);
    setNote(null);
    try {
      const { html_url } = await github<{ html_url: string }>(`/repos/${r.target.owner}/${r.target.repo}/pulls/${r.target.number}/reviews`, {
        method: "POST",
        body: JSON.stringify({ commit_id: r.target.headSha, event: "COMMENT", body: reportMarkdown(r, new Set(inline.map((f) => f.id))), comments: inline.map((f) => ({ path: f.file, line: f.line, side: "RIGHT", body: findingMarkdown(f) })) }),
      });
      setConfirming(false);
      setNote({ tone: "info", text: `Posted: ${html_url}` });
    } catch (e) {
      setNote({ tone: "error", text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-5">
      <div className="flex flex-wrap gap-2">
        <Button onClick={share}>
          <Share2 aria-hidden="true" /> Copy share link
        </Button>
        <div className="relative" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setMenu(false)} onKeyDown={(e) => e.key === "Escape" && setMenu(false)}>
          <Button aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <Download aria-hidden="true" /> Export
          </Button>
          {menu && (
            <div className="absolute left-0 top-full z-20 mt-1 w-64 rounded-lg border border-line bg-surface p-1 shadow-pop">
              {([["SARIF", "For GitHub code scanning", () => download(`${base}.sarif`, JSON.stringify(toSarif(r.findings), null, 2))], ["Markdown", "To paste in a comment", () => download(`${base}.md`, reportMarkdown(r), "text/markdown")], ["JSON", "The full report", () => download(`${base}.json`, JSON.stringify(r, null, 2))]] as const).map(([name, hint, run]) => (
                <button key={name} type="button" onClick={() => (run(), setMenu(false))} className="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-raised">
                  <span className="font-semibold text-hi">{name}</span>
                  <span className="block text-[13px] text-low">{hint}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        {!readOnly && r.target.kind === "pull" && githubToken && (
          <Button onClick={() => setConfirming(true)} disabled={confirming}>
            <Send aria-hidden="true" /> Post to GitHub
          </Button>
        )}
      </div>
      {confirming && (
        <div className="mt-3 rounded-lg border border-line-strong bg-raised p-4 text-sm">
          <p className="text-hi">
            Post this review on {r.target.owner}/{r.target.repo} #{r.target.number} as a comment with {inline.length} inline {inline.length === 1 ? "note" : "notes"}? Everyone who can see the pull request will see it, under your name.
          </p>
          <div className="mt-3 flex gap-2">
            <Button look="primary" onClick={post} disabled={busy}>
              {busy && <Spinner />} Post review
            </Button>
            <Button look="quiet" onClick={() => setConfirming(false)} disabled={busy}>
              Cancel
            </Button>
          </div>
        </div>
      )}
      <div aria-live="polite">{note && <div className="mt-3"><Notice tone={note.tone}><span className="break-words">{note.text}</span></Notice></div>}</div>
    </div>
  );
}
