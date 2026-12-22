"use client";
import { useRouter } from "next/navigation";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Button, LinkButton, Notice, PageHead, Spinner, when } from "@/components/ui";
import { github } from "@/lib/client";
import { setStart } from "@/lib/start";
import { useSettings } from "@/lib/store";

interface Pull {
  number: number;
  title: string;
  html_url: string;
  updated_at: string;
  draft?: boolean;
  user: { login: string } | null;
}
const repoOf = (p: Pull) => p.html_url.split("/").slice(3, 5).join("/");

export default function Pulls() {
  const router = useRouter();
  const { githubToken } = useSettings();
  const [repo, setRepo] = useState("");
  const [list, setList] = useState<{ heading: string; pulls: Pull[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (heading: string, get: () => Promise<Pull[]>) => {
    setBusy(true);
    setError(null);
    try {
      setList({ heading, pulls: await get() });
    } catch (e) {
      setError(e instanceof TypeError ? "GitHub could not be reached. Check your connection and try again." : (e as Error).message);
    } finally {
      setBusy(false);
    }
  }, []);
  const mine = useCallback(() => load("Waiting on you", async () => (await github<{ items: Pull[] }>(`/search/issues?q=${encodeURIComponent("is:pr is:open archived:false involves:@me")}&sort=updated&per_page=50`)).items), [load]);
  useEffect(() => {
    if (githubToken) void mine();
  }, [githubToken, mine]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const m = repo.trim().match(/^(?:https?:\/\/github\.com\/)?([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:\/.*)?$/);
    if (!m) return setError("Write the repository as owner/repo.");
    void load(`Open in ${m[1]}/${m[2]}`, () => github<Pull[]>(`/repos/${m[1]}/${m[2]}/pulls?state=open&sort=updated&direction=desc&per_page=50`));
  };
  return (
    <div>
      <PageHead title="Pull requests">Pick an open pull request and review it. Your browser asks GitHub directly.</PageHead>
      <form onSubmit={submit} className="card mb-5 flex flex-wrap items-end gap-2 p-5">
        <label className="min-w-0 flex-1 basis-64">
          <span className="text-sm font-semibold text-hi">Repository</span>
          <input required value={repo} onChange={(e) => setRepo(e.target.value)} placeholder="owner/repo" className="field mt-1.5" autoComplete="off" spellCheck={false} />
        </label>
        <Button type="submit" look="primary" disabled={busy}>
          {busy && <Spinner />} Show open pull requests
        </Button>
        {githubToken ? <Button onClick={mine} disabled={busy}>Mine</Button> : <LinkButton href="/app/settings" look="quiet">Add a token to see yours</LinkButton>}
      </form>
      {error && <Notice tone="error">{error}</Notice>}
      {list && !error && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">{list.heading}</h2>
          {list.pulls.length ? (
            <ul className="card divide-y divide-line">
              {list.pulls.map((p) => (
                <li key={p.html_url} className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3">
                  <div className="min-w-0 flex-1 basis-64">
                    <a href={p.html_url} target="_blank" rel="noreferrer" className="block truncate font-medium text-hi hover:text-accent">
                      {p.title}
                    </a>
                    <span className="block truncate text-[13px] text-low">
                      {repoOf(p)} #{p.number}
                      {p.user && ` by ${p.user.login}`}
                      {p.draft && ", draft"}, updated {when(p.updated_at)}
                    </span>
                  </div>
                  <Button
                    aria-label={`Review ${p.title}`}
                    onClick={() => {
                      setStart(p.html_url);
                      router.push("/app/review");
                    }}
                  >
                    Review
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="card px-5 py-8 text-center">No open pull requests.</p>
          )}
        </section>
      )}
    </div>
  );
}
