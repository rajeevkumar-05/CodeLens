import { clsx } from "clsx";
import { AlertOctagon, AlertTriangle, ChevronsUp, CircleDot, Info, LoaderCircle, Minus } from "lucide-react";
import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";
import type { Grade } from "@/engine/scan";
import type { Severity, Verdict } from "@/engine/types";

type Look = "primary" | "secondary" | "quiet" | "danger";
const look: Record<Look, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent-hi",
  secondary: "border border-line-strong bg-surface text-hi hover:bg-raised",
  quiet: "text-mid hover:bg-raised hover:text-hi",
  danger: "border border-critical/50 text-critical hover:bg-critical/10",
};
const base = "inline-flex min-h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition-colors disabled:opacity-55 [&_svg]:size-4 [&_svg]:shrink-0";

export const Button = ({ look: l = "secondary", className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { look?: Look }) => <button type="button" {...p} className={clsx(base, look[l], className)} />;
export const LinkButton = ({ look: l = "secondary", className, ...p }: ComponentProps<typeof Link> & { look?: Look }) => <Link {...p} className={clsx(base, look[l], className)} />;

export const Spinner = ({ className }: { className?: string }) => <LoaderCircle className={clsx("spin size-4", className)} aria-hidden="true" />;

const SEV: Record<Severity, { label: string; icon: typeof Info; tone: string }> = {
  critical: { label: "Critical", icon: AlertOctagon, tone: "text-critical" },
  high: { label: "High", icon: ChevronsUp, tone: "text-high" },
  medium: { label: "Medium", icon: AlertTriangle, tone: "text-medium" },
  low: { label: "Low", icon: Minus, tone: "text-lowsev" },
  info: { label: "Info", icon: Info, tone: "text-info" },
};
export function SeverityTag({ severity, count }: { severity: Severity; count?: number }) {
  const { label, icon: Icon, tone } = SEV[severity];
  return (
    <span className={clsx("inline-flex items-center gap-1 whitespace-nowrap text-[13px] font-semibold", tone)}>
      <Icon className="size-3.5" aria-hidden="true" />
      {count !== undefined && <span className="num">{count}</span>}
      {label}
    </span>
  );
}
export const severityColor: Record<Severity, string> = { critical: "var(--critical)", high: "var(--high)", medium: "var(--medium)", low: "var(--lowsev)", info: "var(--info)" };

export const VERDICT: Record<Verdict, { label: string; tone: string }> = {
  approve: { label: "Ready to merge", tone: "text-pass" },
  comment: { label: "Needs a look", tone: "text-medium" },
  request_changes: { label: "Changes needed", tone: "text-critical" },
};
export const VerdictTag = ({ verdict }: { verdict: Verdict }) => (
  <span className={clsx("inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold", VERDICT[verdict].tone)}>
    <CircleDot className="size-3.5" aria-hidden="true" />
    {VERDICT[verdict].label}
  </span>
);

const GRADE: Record<Grade, string> = { A: "text-pass", B: "text-pass", C: "text-medium", D: "text-high", F: "text-critical" };
export const GradeMark = ({ grade, score }: { grade: Grade; score: number }) => (
  <div className="flex items-baseline gap-2">
    <span className={clsx("text-4xl font-bold leading-none", GRADE[grade])}>{grade}</span>
    <span className="num text-sm text-mid">{score} of 100</span>
  </div>
);

export const PageHead = ({ title, children, actions }: { title: ReactNode; children?: ReactNode; actions?: ReactNode }) => (
  <header className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
    <div className="min-w-0 max-w-2xl">
      <h1 className="text-[26px] font-bold tracking-tight">{title}</h1>
      {children && <p className="mt-1.5">{children}</p>}
    </div>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </header>
);

export const Empty = ({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) => (
  <div className="card px-6 py-12 text-center">
    <h2 className="text-lg font-semibold">{title}</h2>
    <p className="mx-auto mt-1.5 max-w-md">{children}</p>
    {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
  </div>
);

export const Notice = ({ tone = "info", children }: { tone?: "info" | "error"; children: ReactNode }) => (
  <div role={tone === "error" ? "alert" : undefined} className={clsx("flex gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm", tone === "error" ? "border-critical/40 bg-critical/8 text-hi" : "border-line bg-raised text-mid")}>
    {tone === "error" ? <AlertOctagon className="mt-0.5 size-4 shrink-0 text-critical" aria-hidden="true" /> : <Info className="mt-0.5 size-4 shrink-0 text-low" aria-hidden="true" />}
    <div className="min-w-0">{children}</div>
  </div>
);

/** A labelled horizontal bar. The value is always written out, so length is never the only cue. */
export const Meter = ({ label, value, max, detail, color = "var(--chart)", text }: { label: ReactNode; value: number; max: number; detail?: ReactNode; color?: string; text?: string }) => (
  <div>
    <div className="flex items-baseline justify-between gap-4 text-sm">
      <span className="font-medium text-hi">{label}</span>
      <span className="num shrink-0 text-mid">{text ?? value}</span>
    </div>
    <div className="mt-1.5 h-2 rounded-full bg-raised">
      <div className="h-2 rounded-full" style={{ width: `${max ? Math.max(value > 0 ? 2 : 0, (value / max) * 100) : 0}%`, background: color }} />
    </div>
    {detail && <p className="mt-1 text-[13px] text-low">{detail}</p>}
  </div>
);

export const when = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (s < 3600) return rtf.format(-Math.round(s / 60), "minute");
  if (s < 86_400) return rtf.format(-Math.round(s / 3600), "hour");
  if (s < 2_592_000) return rtf.format(-Math.round(s / 86_400), "day");
  return new Date(iso).toLocaleDateString("en", { year: "numeric", month: "short", day: "numeric" });
};
export const seconds = (ms: number) => (ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`);
