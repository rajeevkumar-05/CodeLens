"use client";
import { clsx } from "clsx";
import { useMemo, useState } from "react";
import { Button, PageHead, SeverityTag } from "@/components/ui";
import { RULES } from "@/engine/rules/registry";
import { AGENTS, type AgentId, type PolicyAction } from "@/engine/types";
import { useSettings, writeSettings } from "@/lib/store";

const ACTIONS: { id: PolicyAction; label: string }[] = [
  { id: "block", label: "Block" },
  { id: "warn", label: "Warn" },
  { id: "off", label: "Off" },
];

export default function Rules() {
  const { policy } = useSettings();
  const [query, setQuery] = useState("");
  const [agent, setAgent] = useState<AgentId | "">("");
  const changed = Object.keys(policy).length;
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AGENTS.map((a) => ({ ...a, rules: RULES.filter((r) => r.agent === a.id && (!agent || agent === a.id) && `${r.id} ${r.title} ${r.cwe ?? ""}`.toLowerCase().includes(q)) })).filter((g) => g.rules.length);
  }, [query, agent]);
  const set = (id: string, action: PolicyAction) => {
    const next = { ...policy };
    if (RULES.find((r) => r.id === id)!.action === action) delete next[id];
    else next[id] = action;
    writeSettings({ policy: next });
  };
  return (
    <div>
      <PageHead title="Rules" actions={changed > 0 && <Button onClick={() => writeSettings({ policy: {} })}>Reset {changed} {changed === 1 ? "change" : "changes"}</Button>}>
        {RULES.length} checks that run without a model. Block means the verdict becomes “Changes needed”. Your choices apply to the next review or scan.
      </PageHead>
      <div className="mb-5 flex flex-wrap gap-2">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, id or CWE" aria-label="Search rules" className="field max-w-xs" />
        <select value={agent} onChange={(e) => setAgent(e.target.value as AgentId | "")} aria-label="Filter by reviewer" className="field w-auto">
          <option value="">All reviewers</option>
          {AGENTS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </div>
      <div className="space-y-8">
        {groups.map((g) => (
          <section key={g.id}>
            <h2 className="mb-3 text-lg font-semibold">{g.name}</h2>
            <ul className="card divide-y divide-line">
              {g.rules.map((r) => {
                const now = policy[r.id] ?? r.action;
                return (
                  <li key={r.id} className="flex flex-wrap items-start gap-x-6 gap-y-3 px-5 py-4">
                    <div className="min-w-0 flex-1 basis-80">
                      <div className="flex flex-wrap items-baseline gap-x-3">
                        <h3 className={clsx("font-semibold", now === "off" && "text-low line-through")}>{r.title}</h3>
                        <SeverityTag severity={r.severity} />
                      </div>
                      <p className="mt-0.5 text-sm">{r.why} {r.fix}</p>
                      <p className="mt-1 font-mono text-[12px] text-low">{r.id}{r.cwe && `  ${r.cwe}`}</p>
                    </div>
                    <div role="group" aria-label={`Action for ${r.title}`} className="flex rounded-lg border border-line bg-raised p-0.5">
                      {ACTIONS.map((a) => (
                        <button key={a.id} type="button" aria-pressed={now === a.id} onClick={() => set(r.id, a.id)} className={clsx("min-h-9 rounded-md px-3 text-[13px] font-semibold", now === a.id ? "bg-surface text-hi shadow-pop dark:bg-line-strong" : "text-low hover:text-hi")}>
                          {a.label}
                        </button>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {!groups.length && <p className="card px-5 py-8 text-center">No rule matches.</p>}
      </div>
    </div>
  );
}
