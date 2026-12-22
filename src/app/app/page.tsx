"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ReviewTable } from "@/components/ReviewTable";
import { Button, Empty, LinkButton, Notice, PageHead, SeverityTag, Spinner } from "@/components/ui";
import { countBySeverity, live } from "@/engine/synthesize";
import { severityRank } from "@/engine/types";
import { loadExamples } from "@/lib/examples";
import { useStored } from "@/lib/store";

export default function Overview() {
  const { items: reviews, failed } = useStored("reviews");
  const { items: scans } = useStored("scans");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  // The newest review of each pull request is the one that still says what is open.
  const open = useMemo(() => {
    const seen = new Set<string>();
    return (reviews ?? [])
      .filter((r) => {
        const k = r.target.url ?? r.target.title;
        return !seen.has(k) && seen.add(k);
      })
      .flatMap((r) => live(r.findings).filter((f) => f.severity === "critical" || f.severity === "high").map((f) => ({ f, r })))
      .sort((a, b) => severityRank(a.f.severity) - severityRank(b.f.severity));
  }, [reviews]);

  if (!reviews || !scans) return null;
  if (!reviews.length && !scans.length)
    return (
      <div>
        <PageHead title="Overview" />
        {failed && <Notice tone="error">This browser blocked storage. Reviews still run, but they cannot be saved.</Notice>}
        <Empty
          title="Start with a pull request"
          action={
            <>
              <LinkButton href="/app/review" look="primary">
                New review
              </LinkButton>
              <Button
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  setError(false);
                  await loadExamples().catch(() => setError(true));
                  setBusy(false);
                }}
              >
                {busy && <Spinner />} Load example reports
              </Button>
            </>
          }
        >
          Paste any public GitHub link and CodeLens reviews it in a few seconds. Or load reports made earlier from open-source projects and look around.
        </Empty>
        {error && <div className="mt-3"><Notice tone="error">The examples could not be loaded. Check your connection and try again.</Notice></div>}
      </div>
    );

  const total = countBySeverity(reviews.flatMap((r) => live(r.findings)));
  const refuted = reviews.reduce((n, r) => n + r.verifier.refuted, 0);
  const stats = [
    ["Reviews", reviews.length],
    ["Repositories scanned", scans.length],
    ["Findings that held up", Object.values(total).reduce((a, b) => a + b, 0)],
    ["Findings thrown out", refuted],
  ] as const;
  return (
    <div className="space-y-9">
      <div>
        <PageHead title="Overview" actions={<LinkButton href="/app/review" look="primary">New review</LinkButton>} />
        <dl className="card grid grid-cols-2 divide-line max-lg:divide-y lg:grid-cols-4 lg:divide-x">
          {stats.map(([k, v]) => (
            <div key={k} className="flex flex-col-reverse px-5 py-4">
              <dt className="text-[13px]">{k}</dt>
              <dd className="num text-2xl font-bold text-hi">{v.toLocaleString("en")}</dd>
            </div>
          ))}
        </dl>
      </div>
      {open.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Most serious open findings</h2>
          <ul className="card divide-y divide-line">
            {open.slice(0, 6).map(({ f, r }) => (
              <li key={r.id + f.id} className="relative flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 hover:bg-raised/50">
                <span className="w-20">
                  <SeverityTag severity={f.severity} />
                </span>
                <div className="min-w-0 flex-1 basis-60">
                  <Link href={`/app/reviews/${r.id}`} className="block truncate font-medium text-hi after:absolute after:inset-0">
                    {f.title}
                  </Link>
                  <span className="block truncate text-[13px] text-low">
                    <span className="font-mono text-[12.5px]">{f.file}:{f.line}</span> in {r.target.kind === "pull" ? `${r.target.owner}/${r.target.repo} #${r.target.number}` : r.target.title}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">Latest reviews</h2>
          {reviews.length > 5 && <Link href="/app/reviews" className="text-sm font-semibold text-accent hover:text-accent-hi">All {reviews.length}</Link>}
        </div>
        {reviews.length ? <ReviewTable reviews={reviews.slice(0, 5)} /> : <p className="card px-5 py-8 text-center">No reviews yet.</p>}
      </section>
      {scans.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Repositories</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {scans.slice(0, 6).map((s) => (
              <li key={s.id} className="card relative p-4 hover:border-line-strong">
                <Link href={`/app/repos/${s.owner}/${s.repo}`} className="block truncate font-semibold text-hi after:absolute after:inset-0">
                  {s.owner}/{s.repo}
                </Link>
                <p className="mt-1.5 text-sm">
                  Health <b className="text-hi">{s.health.grade}</b>, posture <b className="text-hi">{s.posture.grade}</b>, {s.vulnerabilities.length} {s.vulnerabilities.length === 1 ? "advisory" : "advisories"}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
