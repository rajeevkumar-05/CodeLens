"use client";
import { Trash2 } from "lucide-react";
import Link from "next/link";
import { countBySeverity, live } from "@/engine/synthesize";
import { type ReviewReport, SEVERITIES } from "@/engine/types";
import { SeverityTag, VerdictTag, when } from "./ui";

export function ReviewTable({ reviews, onRemove }: { reviews: ReviewReport[]; onRemove?: (id: string) => void }) {
  return (
    <ul className="card divide-y divide-line">
      {reviews.map((r) => {
        const counts = countBySeverity(live(r.findings));
        const shown = SEVERITIES.filter((s) => counts[s]).slice(0, 3);
        return (
          <li key={r.id} className="relative grid items-center gap-x-5 gap-y-1.5 px-5 py-3.5 hover:bg-raised/50 md:grid-cols-[minmax(0,1fr)_150px_220px_auto]">
            <div className="min-w-0 pr-10 md:pr-0">
              <Link href={`/app/reviews/${r.id}`} className="block truncate font-semibold text-hi after:absolute after:inset-0">
                {r.target.title}
              </Link>
              <span className="block truncate text-[13px] text-low">
                {r.target.kind === "pull" ? `${r.target.owner}/${r.target.repo} #${r.target.number}` : "Pasted diff"}, {when(r.createdAt)}
              </span>
            </div>
            <VerdictTag verdict={r.verdict} />
            <span className="flex flex-wrap gap-x-3">{shown.length ? shown.map((s) => <SeverityTag key={s} severity={s} count={counts[s]} />) : <span className="text-[13px] text-low">No findings</span>}</span>
            {onRemove && (
              <button type="button" onClick={() => onRemove(r.id)} aria-label={`Remove review of ${r.target.title}`} className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-lg text-low hover:bg-raised hover:text-critical md:static">
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
