"use client";
import { clsx } from "clsx";
import { useMemo, useState } from "react";
import { countBySeverity } from "@/engine/synthesize";
import { AGENTS, type AgentId, type Finding, type ReviewReport, SEVERITIES, type Severity } from "@/engine/types";
import { FindingCard } from "./FindingCard";
import { SeverityTag } from "./ui";

const PAGE = 25;

export function FindingList({ findings, excerpts, hrefFor, emptyText }: { findings: Finding[]; excerpts?: ReviewReport["excerpts"]; hrefFor?: (f: Finding) => string | undefined; emptyText: string }) {
  const [severity, setSeverity] = useState<Severity | null>(null);
  const [agent, setAgent] = useState<AgentId | "">("");
  const [showRefuted, setShowRefuted] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const open = useMemo(() => findings.filter((f) => f.verification.status !== "refuted"), [findings]);
  const refuted = findings.length - open.length;
  const counts = countBySeverity(open);
  const agents = AGENTS.filter((a) => open.some((f) => f.flaggedBy.includes(a.id)));
  const list = (showRefuted ? findings : open).filter((f) => (!severity || f.severity === severity) && (!agent || f.flaggedBy.includes(agent)));

  return (
    <div>
      {findings.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {SEVERITIES.filter((s) => counts[s]).map((s) => (
            <button key={s} type="button" aria-pressed={severity === s} onClick={() => setSeverity(severity === s ? null : s)} className={clsx("min-h-9 rounded-lg border px-3", severity === s ? "border-accent bg-accent-soft" : "border-line bg-surface hover:bg-raised")}>
              <SeverityTag severity={s} count={counts[s]} />
            </button>
          ))}
          {agents.length > 1 && (
            <select aria-label="Filter by reviewer" value={agent} onChange={(e) => setAgent(e.target.value as AgentId | "")} className="min-h-9 rounded-lg border border-line bg-surface px-2.5 text-sm text-hi">
              <option value="">All reviewers</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          )}
          {refuted > 0 && (
            <label className="ml-auto flex min-h-9 items-center gap-2 text-sm">
              <input type="checkbox" checked={showRefuted} onChange={(e) => setShowRefuted(e.target.checked)} className="size-4 accent-(--accent)" />
              Show {refuted} thrown out
            </label>
          )}
        </div>
      )}
      <div className="space-y-2.5">
        {list.slice(0, limit).map((f, i) => (
          <FindingCard key={f.id} finding={f} excerpt={excerpts?.[f.file]} href={hrefFor?.(f)} open={i === 0 && f.verification.status !== "refuted" && !!excerpts} />
        ))}
      </div>
      {!list.length && <p className="card px-5 py-8 text-center">{findings.length && (severity || agent) ? "Nothing matches these filters." : emptyText}</p>}
      {list.length > limit && (
        <button type="button" onClick={() => setLimit(limit + 50)} className="mt-3 min-h-10 w-full rounded-lg border border-line text-sm font-semibold text-accent hover:bg-raised">
          Show {Math.min(50, list.length - limit)} more of {list.length - limit}
        </button>
      )}
    </div>
  );
}
