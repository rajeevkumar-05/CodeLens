"use client";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { requestScan } from "@/lib/client";
import { onStart } from "@/lib/start";
import { saveScan } from "@/lib/store";
import { Stages, type StageState } from "./Stages";
import { Button, Notice } from "./ui";

const STAGES = [
  { id: "download", label: "Download the repository" },
  { id: "analyse", label: "Parse, map and check the code" },
  { id: "dependencies", label: "Look up known vulnerabilities" },
];

export function ScanForm() {
  const router = useRouter();
  const [repo, setRepo] = useState("");
  const [stages, setStages] = useState<Record<string, StageState> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);

  const run = async (name: string) => {
    const controller = (abort.current = new AbortController());
    setError(null);
    setStages({});
    try {
      const report = await requestScan(name, (e) => e.type === "stage" && setStages((s) => ({ ...s, [e.stage]: { status: e.status, detail: e.detail } })), controller.signal);
      await saveScan(report).catch(() => {
        throw new Error("The scan finished, but this browser did not allow CodeLens to save it. Private windows often block this.");
      });
      router.push(`/app/repos/${report.owner}/${report.repo}`);
    } catch (e) {
      if (controller.signal.aborted) return;
      setStages(null);
      setError((e as Error).message);
    }
  };
  useEffect(() => {
    const cancel = onStart((start) => {
      setRepo(start);
      void run(start);
    });
    return () => {
      cancel();
      abort.current?.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="card p-5 sm:p-6">
      <form onSubmit={(e: FormEvent) => (e.preventDefault(), void run(repo.trim()))} className="flex flex-wrap items-end gap-2">
        <label className="min-w-0 flex-1 basis-64">
          <span className="text-sm font-semibold text-hi">Repository</span>
          <input required value={repo} onChange={(e) => setRepo(e.target.value)} placeholder="owner/repo or a GitHub link" className="field mt-1.5" autoComplete="off" spellCheck={false} />
        </label>
        <Button type="submit" look="primary" disabled={!!stages}>
          Scan
        </Button>
        {!stages && (
          <Button look="quiet" onClick={() => (setRepo("expressjs/express"), void run("expressjs/express"))}>
            Try expressjs/express
          </Button>
        )}
      </form>
      {stages && (
        <div className="mt-5 border-t border-line pt-5">
          <Stages stages={STAGES} state={stages} />
        </div>
      )}
      {error && (
        <div className="mt-4">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
    </div>
  );
}
