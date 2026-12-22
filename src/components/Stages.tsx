import { clsx } from "clsx";
import { Check, Circle, X } from "lucide-react";
import type { ReactNode } from "react";
import { Spinner } from "./ui";

export type StageState = { status: "waiting" | "running" | "done" | "failed"; detail?: string };
export const StageIcon = ({ status }: { status: StageState["status"] }) =>
  status === "running" ? <Spinner className="text-accent" /> : status === "done" ? <Check className="size-4 text-pass" aria-hidden="true" /> : status === "failed" ? <X className="size-4 text-critical" aria-hidden="true" /> : <Circle className="size-4 text-line-strong" aria-hidden="true" />;

export function Stages({ stages, state, inside }: { stages: { id: string; label: string }[]; state: Record<string, StageState | undefined>; inside?: Record<string, ReactNode> }) {
  return (
    <ol aria-live="polite" className="space-y-4">
      {stages.map((s) => {
        const { status, detail } = state[s.id] ?? { status: "waiting" as const };
        return (
          <li key={s.id} className="flex gap-3">
            <span className="mt-0.5">
              <StageIcon status={status} />
            </span>
            <div className="min-w-0 flex-1">
              <span className={clsx("font-medium", status === "waiting" ? "text-low" : "text-hi")}>{s.label}</span>
              {detail && <span className="num ml-2 text-sm text-low">{detail}</span>}
              {status !== "waiting" && inside?.[s.id]}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
