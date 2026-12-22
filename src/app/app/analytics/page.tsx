"use client";
import Link from "next/link";
import { useMemo } from "react";
import { RiskChart } from "@/components/RiskChart";
import { Empty, LinkButton, Meter, PageHead, SeverityTag, severityColor, VERDICT, when } from "@/components/ui";
import { countBySeverity, live } from "@/engine/synthesize";
import { AGENTS, SEVERITIES } from "@/engine/types";
import { useStored } from "@/lib/store";

const top = (keys: string[], n: number) => {
  const c = new Map<string, number>();
  for (const k of keys) c.set(k, (c.get(k) ?? 0) + 1);
  return [...c].sort((a, b) => b[1] - a[1]).slice(0, n);
};

export default function Analytics() {
  const { items } = useStored("reviews");
  const data = useMemo(() => {
    if (!items?.length) return null;
    const open = items.flatMap((r) => live(r.findings));
    const all = items.reduce((n, r) => n + r.findings.length, 0);
    const risks = items.map((r) => r.risk.score).sort((a, b) => a - b);
    return {
      recent: items.slice(0, 40).reverse(),
      counts: countBySeverity(open),
      open: open.length,
      thrown: all ? Math.round((1 - open.length / all) * 100) : 0,
      median: risks[Math.floor(risks.length / 2)],
      clean: Math.round((items.filter((r) => r.verdict === "approve").length / items.length) * 100),
      titles: top(open.map((f) => f.title), 7),
      agents: AGENTS.map((a) => ({ ...a, n: open.filter((f) => f.flaggedBy.includes(a.id)).length })).filter((a) => a.n).sort((a, b) => b.n - a.n),
    };
  }, [items]);
  if (!items) return null;
  if (!data)
    return (
      <div>
        <PageHead title="Analytics" />
        <Empty title="Nothing to measure yet" action={<LinkButton href="/app/review" look="primary">Review a pull request</LinkButton>}>
          Charts appear here after the first review. They are worked out in your browser from the reports saved in it.
        </Empty>
      </div>
    );
  const most = Math.max(...Object.values(data.counts), 1);
  return (
    <div className="space-y-4">
      <PageHead title="Analytics">Worked out in your browser from {items.length} saved {items.length === 1 ? "review" : "reviews"}.</PageHead>
      <dl className="card grid grid-cols-2 divide-line max-lg:divide-y lg:grid-cols-4 lg:divide-x">
        {([["Findings that held up", data.open], ["Thrown out on checking", `${data.thrown}%`], ["Median merge risk", data.median], ["Ready to merge", `${data.clean}%`]] as const).map(([k, v]) => (
          <div key={k} className="flex flex-col-reverse px-5 py-4">
            <dt className="text-[13px]">{k}</dt>
            <dd className="num text-2xl font-bold text-hi">{v}</dd>
          </div>
        ))}
      </dl>
      <section className="card p-5">
        <h2 className="mb-3 text-sm font-semibold">Merge risk per review, 0 to 100</h2>
        <RiskChart reviews={data.recent} />
        <details className="mt-3 text-sm">
          <summary className="font-medium text-accent">Show as a table</summary>
          <table className="mt-2 w-full text-left">
            <thead className="text-[13px] text-low">
              <tr><th className="py-1.5 font-medium">Review</th><th className="px-3 py-1.5 font-medium">Verdict</th><th className="py-1.5 text-right font-medium">Risk</th></tr>
            </thead>
            <tbody>
              {[...data.recent].reverse().map((r) => (
                <tr key={r.id} className="border-t border-line">
                  <td className="py-1.5"><Link className="text-hi hover:text-accent" href={`/app/reviews/${r.id}`}>{r.target.title}</Link> <span className="whitespace-nowrap text-low">{when(r.createdAt)}</span></td>
                  <td className="whitespace-nowrap px-3 py-1.5">{VERDICT[r.verdict].label}</td>
                  <td className="num py-1.5 text-right">{r.risk.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card p-5">
          <h2 className="mb-4 text-sm font-semibold">By severity</h2>
          <div className="space-y-3.5">
            {SEVERITIES.filter((s) => s !== "info" || data.counts.info).map((s) => <Meter key={s} label={<SeverityTag severity={s} />} value={data.counts[s]} max={most} color={severityColor[s]} />)}
          </div>
        </section>
        <section className="card p-5">
          <h2 className="mb-4 text-sm font-semibold">Most common problems</h2>
          <div className="space-y-3.5">
            {data.titles.length ? data.titles.map(([t, n]) => <Meter key={t} label={t} value={n} max={data.titles[0][1]} />) : <p className="text-sm">None found yet.</p>}
          </div>
        </section>
        <section className="card p-5">
          <h2 className="mb-4 text-sm font-semibold">By reviewer</h2>
          <div className="space-y-3.5">
            {data.agents.length ? data.agents.map((a) => <Meter key={a.id} label={a.name} value={a.n} max={data.agents[0].n} />) : <p className="text-sm">None found yet.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
