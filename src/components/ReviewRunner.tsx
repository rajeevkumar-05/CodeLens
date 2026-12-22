"use client";
import { clsx } from "clsx";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { PROVIDERS } from "@/ai/models";
import { AGENTS, type AgentId, type ReviewReport } from "@/engine/types";
import { requestReview } from "@/lib/client";
import { onStart } from "@/lib/start";
import { SAMPLE_DIFF, SAMPLE_TITLE } from "@/lib/sample";
import { saveReview, useSettings } from "@/lib/store";
import { ReportView } from "./ReportView";
import { StageIcon, Stages, type StageState } from "./Stages";
import { Button, Notice, PageHead } from "./ui";

const STAGES = [
  { id: "fetch", label: "Read the change" },
  { id: "context", label: "Index the repository" },
  { id: "agents", label: "Seven reviewers look at it" },
  { id: "verify", label: "Check every finding" },
  { id: "verdict", label: "Decide" },
];

export function ReviewRunner() {
  const router = useRouter();
  const params = useSearchParams();
  const settings = useSettings();
  const [mode, setMode] = useState<"link" | "diff">("link");
  const [url, setUrl] = useState(params.get("url") ?? "");
  const [diff, setDiff] = useState("");
  const [title, setTitle] = useState("");
  const [stages, setStages] = useState<Record<string, StageState>>({});
  const [agents, setAgents] = useState<Partial<Record<AgentId, StageState & { findings?: number }>>>({});
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unsaved, setUnsaved] = useState<ReviewReport | null>(null);
  const abort = useRef<AbortController | null>(null);

  const run = async (input: { url?: string; diff?: string; title?: string }) => {
    abort.current?.abort();
    const controller = (abort.current = new AbortController());
    setStages({});
    setAgents({});
    setError(null);
    setRunning(true);
    try {
      const report = await requestReview(
        input,
        (e) => {
          if (e.type === "stage") setStages((s) => ({ ...s, [e.stage]: { status: e.status, detail: e.detail } }));
          if (e.type === "agent") setAgents((s) => ({ ...s, [e.agent]: { status: e.status, detail: e.detail, findings: e.findings } }));
        },
        controller.signal,
      );
      try {
        await saveReview(report);
        router.push(`/app/reviews/${report.id}`);
      } catch {
        setUnsaved(report); // private window or full disk: still show the result
        setRunning(false);
      }
    } catch (e) {
      if (controller.signal.aborted) return;
      setError((e as Error).message);
      setRunning(false);
    }
  };

  useEffect(() => {
    // Only a click on this site starts a review by itself. A link from elsewhere just fills in the field.
    const cancel = onStart((start) => {
      if (start === "sample") return sample();
      setUrl(start);
      void run({ url: start });
    });
    return () => {
      cancel();
      abort.current?.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sample = () => {
    setMode("diff");
    setDiff(SAMPLE_DIFF);
    setTitle(SAMPLE_TITLE);
    void run({ diff: SAMPLE_DIFF, title: SAMPLE_TITLE });
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    void run(mode === "link" ? { url: url.trim() } : { diff, title });
  };

  if (unsaved)
    return (
      <div className="space-y-4">
        <Notice>This browser did not allow CodeLens to save the report. It is gone when you leave this page, so export it if you need it.</Notice>
        <ReportView report={unsaved} />
      </div>
    );

  const usingModel = !!settings.keys[settings.provider];
  const started = running || Object.keys(stages).length > 0;
  return (
    <div>
      <PageHead title="New review">Works on any public pull request on GitHub. Private ones need a token, which you can add in Settings.</PageHead>
      <div className={clsx("grid gap-5", started && "lg:grid-cols-[1.1fr_1fr]")}>
        <form onSubmit={submit} className="card self-start p-5 sm:p-6">
          <div role="group" aria-label="What to review" className="mb-5 inline-flex rounded-lg border border-line bg-raised p-1">
            {(["link", "diff"] as const).map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={clsx("min-h-9 rounded-md px-3.5 text-sm font-semibold", mode === m ? "bg-surface text-hi shadow-pop dark:bg-line-strong" : "text-mid hover:text-hi")}>
                {m === "link" ? "Pull request link" : "Pasted diff"}
              </button>
            ))}
          </div>
          {mode === "link" ? (
            <label className="block">
              <span className="text-sm font-semibold text-hi">Pull request</span>
              <input required value={url} onChange={(e) => setUrl(e.target.value)} className="field mt-1.5" placeholder="https://github.com/owner/repo/pull/123" autoComplete="off" spellCheck={false} />
            </label>
          ) : (
            <div className="space-y-4">
              <label className="block">
                <span className="text-sm font-semibold text-hi">Title</span> <span className="text-sm text-low">optional</span>
                <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} className="field mt-1.5" />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-hi">Diff</span> <span className="text-sm text-low">the output of git diff</span>
                <textarea required value={diff} onChange={(e) => setDiff(e.target.value)} rows={14} spellCheck={false} className="field mt-1.5 font-mono text-[12.5px] leading-relaxed" />
              </label>
            </div>
          )}
          <p className="mt-3 text-[13px] text-low">
            {usingModel ? `The change and nearby code are sent to ${PROVIDERS[settings.provider].name} with your key.` : "Rules only. No code goes to an AI model. Add a key in Settings to include one."}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {running ? (
              <Button onClick={() => (abort.current?.abort(), setRunning(false), setStages({}))}>Stop</Button>
            ) : (
              <Button type="submit" look="primary">
                Review
              </Button>
            )}
            <Button look="quiet" onClick={sample} disabled={running}>
              Try the sample change
            </Button>
          </div>
          {error && (
            <div className="mt-4">
              <Notice tone="error">{error}</Notice>
            </div>
          )}
        </form>
        {started && (
          <section className="card self-start p-5 sm:p-6" aria-label="Progress">
            <Stages
              stages={STAGES}
              state={error ? Object.fromEntries(Object.entries(stages).map(([k, v]) => [k, v.status === "running" ? { ...v, status: "failed" } : v])) : stages}
              inside={{
                agents: (
                  <ul className="mt-2.5 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
                    {AGENTS.map((a) => {
                      const s = agents[a.id];
                      return (
                        <li key={a.id} className="flex items-center gap-2" title={s?.detail}>
                          <StageIcon status={s?.status ?? "waiting"} />
                          {a.name}
                          {s?.findings !== undefined && <span className="num ml-auto text-low">{s.findings} raised</span>}
                        </li>
                      );
                    })}
                  </ul>
                ),
              }}
            />
          </section>
        )}
      </div>
    </div>
  );
}
