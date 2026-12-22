"use client";
import { clsx } from "clsx";
import { useState } from "react";
import { PROVIDERS, type ProviderId } from "@/ai/models";
import { Button, Notice, PageHead } from "@/components/ui";
import { loadExamples } from "@/lib/examples";
import { clearAll, useSettings, writeSettings } from "@/lib/store";

export default function Settings() {
  const s = useSettings();
  const p = PROVIDERS[s.provider];
  const [note, setNote] = useState<string | null>(null);
  return (
    <div className="max-w-2xl">
      <PageHead title="Settings">Saved in this browser as you type. CodeLens has no accounts and no database.</PageHead>
      <div className="space-y-5">
        <section className="card p-5 sm:p-6">
          <h2 className="text-lg font-semibold">AI model</h2>
          <p className="mt-1 text-sm">Optional. With your own key, six model reviewers join the rules, and another pass argues against each thing they find.</p>
          <fieldset className="mt-5">
            <legend className="text-sm font-semibold text-hi">Provider</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {(Object.keys(PROVIDERS) as ProviderId[]).map((id) => (
                <label key={id} className={clsx("cursor-pointer rounded-lg border p-3.5", s.provider === id ? "border-accent bg-accent-soft" : "border-line hover:bg-raised")}>
                  <span className="flex items-center gap-2 font-semibold text-hi">
                    <input type="radio" name="provider" checked={s.provider === id} onChange={() => writeSettings({ provider: id, model: PROVIDERS[id].models[0].id })} className="size-4 accent-(--accent)" />
                    {PROVIDERS[id].name}
                  </span>
                  <span className="mt-1 block text-[13px]">{PROVIDERS[id].note}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="mt-4 block">
            <span className="text-sm font-semibold text-hi">Model</span>
            <select value={s.model} onChange={(e) => writeSettings({ model: e.target.value })} className="field mt-1.5">
              {p.models.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
            </select>
          </label>
          <label className="mt-4 block">
            <span className="text-sm font-semibold text-hi">{p.name} API key</span>
            <input type="password" value={s.keys[s.provider] ?? ""} onChange={(e) => writeSettings({ keys: { ...s.keys, [s.provider]: e.target.value.trim() } })} placeholder={p.keyHint} autoComplete="off" spellCheck={false} className="field mt-1.5 font-mono" />
          </label>
          <p className="mt-2 text-[13px] text-low">
            The key passes through the CodeLens server to reach {p.name} during a review. It is not stored or logged there.{" "}
            <a href={p.keyUrl} target="_blank" rel="noreferrer" className="text-accent hover:underline">Get a key</a>
          </p>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="text-lg font-semibold">GitHub</h2>
          <p className="mt-1 text-sm">Optional. Needed for private repositories, for your own list of pull requests, and to post a review as a comment.</p>
          <label className="mt-4 block">
            <span className="text-sm font-semibold text-hi">Personal access token</span>
            <input type="password" value={s.githubToken} onChange={(e) => writeSettings({ githubToken: e.target.value.trim() })} placeholder="github_pat_…" autoComplete="off" spellCheck={false} className="field mt-1.5 font-mono" />
          </label>
          <p className="mt-2 text-[13px] text-low">
            A fine-grained token with read access to contents is enough to review. Add write access to pull requests if you want to post.{" "}
            <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer" className="text-accent hover:underline">Create a token</a>
          </p>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="text-lg font-semibold">This browser</h2>
          <label className="mt-3 flex items-start gap-3">
            <input type="checkbox" checked={s.remember} onChange={(e) => writeSettings({ remember: e.target.checked })} className="mt-1 size-4 accent-(--accent)" />
            <span>
              <span className="font-semibold text-hi">Remember keys after the tab closes</span>
              <span className="block text-sm">Leave this off on a shared computer.</span>
            </span>
          </label>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button onClick={() => loadExamples().then(() => setNote("Example reports added.")).catch(() => setNote("The examples could not be loaded."))}>Load example reports</Button>
            <Button
              look="danger"
              onClick={() => {
                if (!confirm("Delete every saved review, scan, key and rule change from this browser? This cannot be undone.")) return;
                writeSettings({ keys: {}, githubToken: "", policy: {} });
                clearAll().then(() => setNote("Everything was deleted.")).catch(() => setNote("Keys and rules were deleted, but the browser blocked access to saved reports."));
              }}
            >
              Delete everything
            </Button>
          </div>
          <div aria-live="polite">{note && <div className="mt-4"><Notice>{note}</Notice></div>}</div>
        </section>
      </div>
    </div>
  );
}
