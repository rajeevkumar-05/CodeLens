"use client";
import { useMemo, useState } from "react";
import { ReviewTable } from "@/components/ReviewTable";
import { Empty, LinkButton, Notice, PageHead } from "@/components/ui";
import type { Verdict } from "@/engine/types";
import { removeItem, useStored } from "@/lib/store";

export default function Reviews() {
  const { items, failed } = useStored("reviews");
  const [query, setQuery] = useState("");
  const [verdict, setVerdict] = useState<Verdict | "">("");
  const list = useMemo(() => items?.filter((r) => (!verdict || r.verdict === verdict) && `${r.target.title} ${r.target.owner}/${r.target.repo} #${r.target.number}`.toLowerCase().includes(query.trim().toLowerCase())), [items, query, verdict]);
  return (
    <div>
      <PageHead title="Reviews" actions={<LinkButton href="/app/review" look="primary">New review</LinkButton>}>
        Kept in this browser only.
      </PageHead>
      {failed && <Notice tone="error">This browser blocked storage, so past reviews cannot be shown.</Notice>}
      {items && items.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title or repository" aria-label="Search reviews" className="field max-w-xs" />
          <select value={verdict} onChange={(e) => setVerdict(e.target.value as Verdict | "")} aria-label="Filter by verdict" className="field w-auto">
            <option value="">Any verdict</option>
            <option value="request_changes">Changes needed</option>
            <option value="comment">Needs a look</option>
            <option value="approve">Ready to merge</option>
          </select>
        </div>
      )}
      {list && list.length > 0 && <ReviewTable reviews={list} onRemove={(id) => confirm("Remove this review from the browser?") && removeItem("reviews", id)} />}
      {items && items.length > 0 && !list?.length && <p className="card px-5 py-8 text-center">No review matches.</p>}
      {items && !items.length && !failed && (
        <Empty title="No reviews yet" action={<LinkButton href="/app/review" look="primary">Review a pull request</LinkButton>}>
          Paste a pull request link to get your first report. It takes a few seconds.
        </Empty>
      )}
    </div>
  );
}
