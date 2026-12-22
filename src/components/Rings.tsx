"use client";
import { clsx } from "clsx";
import { useMemo, useState } from "react";
import type { BlastRadius } from "@/engine/types";

const SIZE = 440;
const C = SIZE / 2;
const RADII = [46, 104, 156, 202];
const CAP = [7, 22, 34, 44];
/** Server and browser disagree on the last digits of sin and cos, which would break hydration. */
const round = (n: number) => Math.round(n * 100) / 100;
const RING = ["Changed", "Direct", "Two steps", "Three steps"];

interface Dot {
  path: string;
  depth: number;
  via?: string;
  x: number;
  y: number;
}

/** Changed files in the centre; files that depend on them on rings further out. */
export function Rings({ blast, className }: { blast: BlastRadius; className?: string }) {
  const [active, setActive] = useState<Dot | null>(null);
  const { dots, hidden, counts } = useMemo(() => {
    const levels = [0, 1, 2, 3].map((d) => blast.nodes.filter((n) => n.depth === d));
    const angle = new Map<string, number>();
    const dots: Dot[] = [];
    levels.forEach((level, d) => {
      const shown = level.slice(0, CAP[d]);
      // Sit near the file that pulls this one in, so links stay short and rarely cross.
      const sorted = d === 0 ? shown : [...shown].sort((a, b) => (angle.get(a.via ?? "") ?? 0) - (angle.get(b.via ?? "") ?? 0));
      sorted.forEach((n, i) => {
        const a = -Math.PI / 2 + ((i + (d % 2 ? 0.5 : 0)) / Math.max(1, sorted.length)) * Math.PI * 2;
        angle.set(n.path, a);
        const r = d === 0 ? (sorted.length === 1 ? 0 : 26) : RADII[d];
        dots.push({ ...n, x: round(C + Math.cos(a) * r), y: round(C + Math.sin(a) * r) });
      });
    });
    const at = new Map(dots.map((x) => [x.path, x]));
    return { dots: dots.map((x) => ({ ...x, from: x.via ? at.get(x.via) : undefined })), hidden: blast.nodes.length - dots.length + Math.max(0, blast.total - blast.nodes.filter((n) => n.depth > 0).length), counts: levels.map((l) => l.length) };
  }, [blast]);

  return (
    <figure className={className}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="mx-auto block h-auto w-full max-w-[440px]" role="img" aria-label={`${counts[0]} changed files; ${blast.total} files depend on them: ${counts[1]} directly, ${counts[2]} two steps away, ${counts[3]} three steps away.`}>
        {RADII.map((r, i) => (
          <circle key={r} cx={C} cy={C} r={r} className="ring-in" style={{ animationDelay: `${i * 90}ms` }} fill={i === 0 ? "var(--accent-soft)" : "none"} stroke={i === 0 ? "var(--accent)" : "var(--line-strong)"} strokeWidth={i === 0 ? 1.5 : 1} strokeOpacity={1 - i * 0.18} />
        ))}
        {dots.map((d) => d.from && <line key={`l${d.path}`} x1={d.from.x} y1={d.from.y} x2={d.x} y2={d.y} stroke={active && (active.path === d.path || active.path === d.via) ? "var(--accent)" : "var(--line-strong)"} strokeWidth={active && (active.path === d.path || active.path === d.via) ? 1.75 : 0.75} strokeOpacity={active && active.path !== d.path && active.path !== d.via ? 0.35 : 0.9} />)}
        {dots.map((d) => (
          <g key={d.path} onPointerEnter={() => setActive(d)} onPointerLeave={() => setActive(null)} onClick={() => setActive(d)}>
            <circle cx={d.x} cy={d.y} r={13} fill="transparent" />
            <circle cx={d.x} cy={d.y} r={d.depth === 0 ? 6.5 : 5 - d.depth * 0.4} fill={d.depth === 0 ? "var(--accent)" : active?.path === d.path ? "var(--accent)" : "var(--mid)"} fillOpacity={d.depth === 0 || active?.path === d.path ? 1 : 0.95 - d.depth * 0.2} stroke="var(--surface)" strokeWidth={2} />
          </g>
        ))}
        {RADII.slice(1).map((r, i) => counts[i + 1] > 0 && (
          <g key={`t${r}`}>
            <rect x={C - 33} y={C + r - 8} width={66} height={16} rx={8} fill="var(--surface)" />
            <text x={C} y={C + r + 4} textAnchor="middle" fontSize={11} fill="var(--low)">
              {RING[i + 1]} {counts[i + 1]}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="mt-3 min-h-11 text-center text-[13px] text-low" aria-live="polite">
        {active ? (
          <>
            <span className="block break-all font-mono text-hi">{active.path}</span>
            {active.via ? <span className="break-all">imports {active.via}</span> : "changed in this pull request"}
          </>
        ) : (
          <span className={clsx(blast.total === 0 && "block")}>{blast.total === 0 ? "No indexed file imports the changed ones." : `Point at a file to see why it is here.${hidden > 0 ? ` ${hidden} more are not drawn.` : ""}`}</span>
        )}
      </figcaption>
    </figure>
  );
}
