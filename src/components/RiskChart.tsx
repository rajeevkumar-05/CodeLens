"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ReviewReport } from "@/engine/types";
import { VERDICT } from "./ui";

const H = 210;
const PAD = { l: 34, r: 14, t: 14, b: 26 };

/** Merge risk of each review, oldest to newest. */
export function RiskChart({ reviews }: { reviews: ReviewReport[] }) {
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [at, setAt] = useState<number | null>(null);
  useEffect(() => {
    const seen = new ResizeObserver(([e]) => setW(e.contentRect.width));
    seen.observe(box.current!);
    return () => seen.disconnect();
  }, []);
  const x = (i: number) => (reviews.length === 1 ? (PAD.l + w - PAD.r) / 2 : PAD.l + (i / (reviews.length - 1)) * (w - PAD.l - PAD.r));
  const y = (v: number) => PAD.t + (1 - v / 100) * (H - PAD.t - PAD.b);
  const day = (r: ReviewReport) => new Date(r.createdAt).toLocaleDateString("en", { month: "short", day: "numeric" });
  const cur = at !== null ? reviews[at] : null;
  return (
    <div ref={box} className="relative" style={{ height: H }}>
      {w > 0 && (
        <svg
          width={w}
          height={H}
          role="img"
          aria-label={`Merge risk of the last ${reviews.length} reviews, from ${reviews[0].risk.score} to ${reviews[reviews.length - 1].risk.score}. The table below lists each one.`}
          className={cur ? "cursor-pointer" : undefined}
          onPointerMove={(e) => {
            const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
            setAt(reviews.reduce((best, _, i) => (Math.abs(x(i) - px) < Math.abs(x(best) - px) ? i : best), 0));
          }}
          onPointerLeave={() => setAt(null)}
          onClick={() => cur && router.push(`/app/reviews/${cur.id}`)}
        >
          {[0, 50, 100].map((v) => (
            <g key={v}>
              <line x1={PAD.l} x2={w - PAD.r} y1={y(v)} y2={y(v)} stroke="var(--line)" />
              <text x={PAD.l - 8} y={y(v) + 4} textAnchor="end" fontSize={12} fill="var(--low)" className="num">{v}</text>
            </g>
          ))}
          {at !== null && <line x1={x(at)} x2={x(at)} y1={PAD.t} y2={H - PAD.b} stroke="var(--line-strong)" />}
          <polyline points={reviews.map((r, i) => `${x(i)},${y(r.risk.score)}`).join(" ")} fill="none" stroke="var(--chart)" strokeWidth={2} strokeLinejoin="round" />
          {reviews.map((r, i) => <circle key={r.id} cx={x(i)} cy={y(r.risk.score)} r={i === at ? 6 : 4} fill="var(--chart)" stroke="var(--surface)" strokeWidth={2} />)}
          <text x={PAD.l} y={H - 6} fontSize={12} fill="var(--low)">{day(reviews[0])}</text>
          {reviews.length > 1 && <text x={w - PAD.r} y={H - 6} textAnchor="end" fontSize={12} fill="var(--low)">{day(reviews[reviews.length - 1])}</text>}
        </svg>
      )}
      {cur && (
        <div className="pointer-events-none absolute top-1 z-10 w-56 rounded-lg border border-line bg-surface p-3 text-[13px] shadow-pop" style={{ left: Math.min(Math.max(0, x(at!) + (x(at!) > w / 2 ? -236 : 12)), Math.max(0, w - 224)) }}>
          <p className="line-clamp-2 font-semibold text-hi">{cur.target.title}</p>
          <p className="mt-1">Risk <b className="num text-hi">{cur.risk.score}</b>, {VERDICT[cur.verdict].label.toLowerCase()}</p>
        </div>
      )}
    </div>
  );
}
