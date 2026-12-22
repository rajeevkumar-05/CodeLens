"use client";
import { clsx } from "clsx";
import { Check, Copy, Download } from "lucide-react";
import { useMemo, useState } from "react";
import { toCycloneDx } from "@/engine/packages";
import { toSarif } from "@/engine/sarif";
import type { ScanReport, Vulnerability } from "@/engine/scan";
import type { Severity } from "@/engine/types";
import { download } from "@/lib/client";
import { FindingList } from "./FindingList";
import { GraphCanvas } from "./GraphCanvas";
import { Tabs } from "./ReportView";
import { Button, GradeMark, Meter, Notice, SeverityTag } from "./ui";

const TABS = ["Health", "Graph", "Security", "Dependencies"] as const;
type Tab = (typeof TABS)[number];

export function ScanView({ scan: s }: { scan: ScanReport }) {
  const [tab, setTab] = useState<Tab>("Health");
  const security = useMemo(() => s.findings.filter((f) => f.agent === "security" || f.agent === "pipeline" || f.ruleId?.startsWith("deps.")), [s]);
  const hrefFor = (f: { file: string; line: number }) => `https://github.com/${s.owner}/${s.repo}/blob/${s.ref}/${f.file.split("/").map(encodeURIComponent).join("/")}#L${f.line}`;
  const total = s.languages.reduce((n, l) => n + l.lines, 0);

  return (
    <div>
      <section className="card grid gap-6 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-[1fr_1fr_1.4fr]">
        <div>
          <h2 className="mb-2.5 text-sm font-semibold">Code health</h2>
          <GradeMark grade={s.health.grade} score={s.health.score} />
        </div>
        <div>
          <h2 className="mb-2.5 text-sm font-semibold">Security posture</h2>
          <GradeMark grade={s.posture.grade} score={s.posture.score} />
        </div>
        <div className="sm:col-span-2 lg:col-span-1">
          <h2 className="mb-2.5 text-sm font-semibold">Size</h2>
          <p>
            <span className="num font-semibold text-hi">{s.lines.toLocaleString("en")}</span> lines of code, <span className="num font-semibold text-hi">{s.files.toLocaleString("en")}</span> files read
          </p>
          {total > 0 && <p className="mt-1 text-sm text-low">{s.languages.slice(0, 4).map((l) => `${l.name} ${Math.max(1, Math.round((l.lines / total) * 100))}%`).join(", ")}</p>}
        </div>
      </section>
      {s.notices.length > 0 && <div className="mt-3 space-y-2">{s.notices.map((n) => <Notice key={n}>{n}</Notice>)}</div>}

      <Tabs tabs={TABS} value={tab} onChange={setTab} counts={{ Security: security.length, Dependencies: s.packages.length }} />
      <div role="tabpanel" aria-label={tab}>
        {tab === "Health" && <Health scan={s} hrefFor={hrefFor} />}
        {tab === "Graph" && (
          <div className="space-y-4">
            <GraphCanvas graph={s.graph} cycles={s.cycles} />
            {s.cycles.length > 0 && (
              <section className="card p-5">
                <h2 className="text-sm font-semibold">Import cycles</h2>
                <p className="mt-1 text-sm">Files that load each other in a circle. They are hard to test apart, and the load order can leave a value undefined.</p>
                <ul className="mt-3 space-y-2.5">
                  {s.cycles.slice(0, 8).map((c) => (
                    <li key={c.join()} className="break-all font-mono text-[12.5px] text-hi">
                      {c.slice(0, 6).join("  →  ")}
                      {c.length > 6 && <span className="text-low"> and {c.length - 6} more</span>}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
        {tab === "Security" && (
          <div>
            <div className="mb-3 flex justify-end">
              <Button onClick={() => download(`codelens-${s.repo}.sarif`, JSON.stringify(toSarif(security), null, 2))}>
                <Download aria-hidden="true" /> SARIF
              </Button>
            </div>
            <FindingList findings={security} hrefFor={hrefFor} emptyText="No security or pipeline problem was found in the files read." />
          </div>
        )}
        {tab === "Dependencies" && <Dependencies scan={s} />}
      </div>
    </div>
  );
}

function Health({ scan: s, hrefFor }: { scan: ScanReport; hrefFor: (f: { file: string; line: number }) => string }) {
  const other = s.findings.filter((f) => !(f.agent === "security" || f.agent === "pipeline" || f.ruleId?.startsWith("deps.")));
  return (
    <div className="space-y-8">
      <div className="grid gap-4 lg:grid-cols-[1fr_1.35fr]">
        <section className="card p-5">
          <h2 className="mb-4 text-sm font-semibold">What the grade is made of</h2>
          <div className="space-y-4">
            {s.health.signals.map((x) => (
              <Meter key={x.id} label={x.label} value={x.score} max={100} detail={x.detail} text={`${x.score}, counts ${x.weight}%`} />
            ))}
          </div>
        </section>
        <section className="card overflow-hidden">
          <div className="border-b border-line px-5 py-3.5">
            <h2 className="text-sm font-semibold">Where a bug would cost the most</h2>
            <p className="mt-0.5 text-[13px] text-low">Complex files that many others import. Good places for tests or a refactor.</p>
          </div>
          {s.hotspots.length ? (
            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Hotspots">
              <table className="w-full text-left text-sm">
                <thead className="text-[13px] text-low">
                  <tr>
                    <th className="px-5 py-2 font-medium">File</th>
                    <th className="px-3 py-2 text-right font-medium">Complexity</th>
                    <th className="px-5 py-2 text-right font-medium">Imported by</th>
                  </tr>
                </thead>
                <tbody>
                  {s.hotspots.map((h) => (
                    <tr key={h.path} className="border-t border-line align-top">
                      <td className="px-5 py-2">
                        <a href={hrefFor({ file: h.path, line: h.worst?.line ?? 1 })} target="_blank" rel="noreferrer" className="break-all font-mono text-[12.5px] text-hi hover:text-accent">
                          {h.path}
                        </a>
                        {h.worst && h.worst.complexity > 10 && (
                          <span className="block text-[13px] text-low">
                            Busiest: {h.worst.name}, {h.worst.complexity} paths
                          </span>
                        )}
                      </td>
                      <td className="num px-3 py-2 text-right">{h.complexity}</td>
                      <td className="num px-5 py-2 text-right">{h.dependents}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="px-5 py-8">No file stands out.</p>
          )}
        </section>
      </div>
      {other.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Bugs, performance and readability</h2>
          <FindingList findings={other} hrefFor={hrefFor} emptyText="Nothing found." />
        </section>
      )}
      <Badge owner={s.owner} repo={s.repo} />
    </div>
  );
}

function Badge({ owner, repo }: { owner: string; repo: string }) {
  const [copied, setCopied] = useState(false);
  const text = `[![CodeLens](${typeof location === "undefined" ? "" : location.origin}/api/badge/${owner}/${repo})](${typeof location === "undefined" ? "" : location.origin})`;
  return (
    <section className="card p-5">
      <h2 className="text-sm font-semibold">README badge</h2>
      <p className="mt-1 text-sm">Shows the current health grade. Refreshed once a day. Public repositories only.</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <code className="min-w-0 flex-1 basis-64 overflow-x-auto whitespace-nowrap rounded-lg border border-line bg-canvas px-3 py-2.5 font-mono text-[12.5px] text-hi">{text}</code>
        <Button
          onClick={async () => {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
        >
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />} {copied ? "Copied" : "Copy"}
        </Button>
      </div>
    </section>
  );
}

const asSeverity = (v: Vulnerability["severity"]): Severity => (v === "unknown" ? "info" : v);

function Dependencies({ scan: s }: { scan: ScanReport }) {
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(50);
  const list = useMemo(() => s.packages.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase())), [s, query]);
  if (!s.packages.length) return <p className="card px-5 py-8 text-center">CodeLens reads exact versions from lockfiles, and this repository has none it can read.</p>;
  const direct = s.packages.filter((p) => p.direct).length;
  const shipped = s.vulnerabilities.filter((v) => !v.dev).length;
  return (
    <div className="space-y-6">
      <section className="card overflow-hidden">
        <h2 className="border-b border-line px-5 py-3.5 text-sm font-semibold">
          {s.vulnerabilities.length ? `${s.vulnerabilities.length} known ${s.vulnerabilities.length === 1 ? "vulnerability" : "vulnerabilities"}` : "No known vulnerabilities in the locked versions"}
          {s.vulnerabilities.length > 0 && <span className="font-normal text-low">, {shipped ? `${shipped} in runtime packages` : "none in runtime packages"}</span>}
        </h2>
        {s.vulnerabilities.length > 0 && (
          <div className="max-h-[460px] overflow-auto" tabIndex={0} role="region" aria-label="Known vulnerabilities">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-surface text-[13px] text-low">
                <tr>
                  <th className="px-5 py-2 font-medium">Package</th>
                  <th className="px-3 py-2 font-medium">Severity</th>
                  <th className="hidden px-3 py-2 font-medium md:table-cell">Problem</th>
                  <th className="px-5 py-2 font-medium">Fixed in</th>
                </tr>
              </thead>
              <tbody>
                {s.vulnerabilities.map((v) => (
                  <tr key={`${v.id}${v.package}${v.version}`} className="border-t border-line align-top">
                    <td className="px-5 py-2">
                      <span className="break-all font-mono text-[12.5px] text-hi">{v.package}@{v.version}</span>
                      <span className="block text-[13px] text-low">{v.direct ? "Direct" : "Transitive"}{v.dev && ", development only"}</span>
                    </td>
                    <td className="px-3 py-2">{v.severity === "unknown" ? <span className="text-[13px]">Not rated</span> : <SeverityTag severity={asSeverity(v.severity)} />}</td>
                    <td className="hidden max-w-md px-3 py-2 md:table-cell">
                      {v.summary}{" "}
                      <a href={`https://osv.dev/vulnerability/${v.id}`} target="_blank" rel="noreferrer" className="whitespace-nowrap text-accent hover:underline">{v.id}</a>
                    </td>
                    <td className="num whitespace-nowrap px-5 py-2">{v.fixed ?? "No fix yet"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section>
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <p className="mr-auto text-sm">
            <span className="num font-semibold text-hi">{s.packages.length.toLocaleString("en")}</span> locked packages, <span className="num">{direct.toLocaleString("en")}</span> named directly
          </p>
          <input type="search" value={query} onChange={(e) => (setQuery(e.target.value), setLimit(50))} placeholder="Find a package" aria-label="Find a package" className="field w-52" />
          <Button onClick={() => download(`${s.repo}.cdx.json`, JSON.stringify(toCycloneDx(`${s.owner}/${s.repo}`, s.packages, s.createdAt), null, 2))}>
            <Download aria-hidden="true" /> CycloneDX SBOM
          </Button>
        </div>
        <div className="card overflow-x-auto" tabIndex={0} role="region" aria-label="Packages">
          <table className="w-full text-left text-sm">
            <thead className="text-[13px] text-low">
              <tr>
                <th className="px-5 py-2.5 font-medium">Package</th>
                <th className="px-3 py-2.5 font-medium">Version</th>
                <th className="hidden px-3 py-2.5 font-medium sm:table-cell">Ecosystem</th>
                <th className="hidden px-3 py-2.5 font-medium sm:table-cell">Licence</th>
                <th className="px-5 py-2.5 font-medium">Use</th>
              </tr>
            </thead>
            <tbody>
              {list.slice(0, limit).map((p) => (
                <tr key={`${p.ecosystem}${p.name}${p.version}`} className="border-t border-line">
                  <td className={clsx("break-all px-5 py-1.5 font-mono text-[12.5px]", p.direct ? "font-medium text-hi" : "text-mid")}>{p.name}</td>
                  <td className="num px-3 py-1.5">{p.version}</td>
                  <td className="hidden px-3 py-1.5 sm:table-cell">{p.ecosystem}</td>
                  <td className="hidden px-3 py-1.5 sm:table-cell">{p.license ?? <span className="text-low">Not in lockfile</span>}</td>
                  <td className="whitespace-nowrap px-5 py-1.5">{p.dev ? "Development" : "Runtime"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <p className="px-5 py-6 text-center">No package matches.</p>}
        </div>
        {list.length > limit && <Button look="quiet" className="mt-2 w-full" onClick={() => setLimit(limit + 200)}>Show more of {list.length.toLocaleString("en")}</Button>}
      </section>
    </div>
  );
}
