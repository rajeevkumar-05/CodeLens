import type { Metadata } from "next";
import { REPO_URL } from "@/lib/site";
import results from "../../../../eval/results.json";

export const metadata: Metadata = { title: "Benchmark", description: "How the CodeLens rules score on a labelled set of vulnerable and safe code." };

const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
const SUITE: Record<string, string> = { security: "Security", quality: "Bugs, performance and practices", pipeline: "Pipeline" };

export default function Benchmark() {
  return (
    <div className="mx-auto max-w-[1180px] px-4 py-14 sm:px-8">
      <h1 className="text-4xl font-bold tracking-tight">Benchmark</h1>
      <p className="mt-3 max-w-[68ch] text-lg">
        {results.cases} short files, each marked with the exact lines the rules should report. {results.clean} are safe code that resembles a problem, where any report counts as a false alarm.
      </p>
      <dl className="card mt-8 grid grid-cols-2 divide-line max-lg:divide-y lg:grid-cols-4 lg:divide-x">
        {([["Precision", pct(results.total.precision)], ["Recall", pct(results.total.recall)], ["Expected findings", results.total.tp + results.total.fn], ["Rules exercised", `${results.covered} of ${results.rules}`]] as const).map(([k, v]) => (
          <div key={k} className="flex flex-col-reverse px-5 py-5">
            <dt className="text-sm">{k}</dt>
            <dd className="num text-3xl font-bold text-hi">{v}</dd>
          </div>
        ))}
      </dl>
      <section className="mt-12 max-w-[70ch]">
        <h2 className="text-2xl font-bold tracking-tight">What this does not tell you</h2>
        <p className="mt-3">
          The same people wrote the rules and the cases, and the rules were corrected until the cases passed. A perfect score here means nothing has broken since. It does not predict how often CodeLens is right about your code.
        </p>
        <p className="mt-3">
          To look for mistakes outside the set, the rules were also run on eight open-source projects, among them Express, Fastify, Hono, Flask and Cal.com, and the serious reports were read by hand. That turned up false alarms, which were fixed and, where possible, added here as cases. Reviews by an AI model are not part of this score.
        </p>
        <p className="mt-3">
          The set runs on every push, and a score below 95% fails the build. Run it yourself with <code className="rounded bg-raised px-1.5 py-0.5 font-mono text-[13px] text-hi">npm run eval</code>, or{" "}
          <a href={`${REPO_URL}/tree/main/eval/corpus`} className="font-semibold text-accent hover:text-accent-hi">read the cases</a>.
        </p>
      </section>
      {results.suites.map((s) => (
        <section key={s.suite} className="mt-12">
          <h2 className="text-xl font-semibold">{SUITE[s.suite] ?? s.suite}</h2>
          <p className="mt-1 text-sm">
            {s.cases} cases, {s.clean} of them safe. Precision {pct(s.precision)}, recall {pct(s.recall)}.
          </p>
          <div className="card mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label={`${s.suite} cases`}>
            <table className="w-full text-left text-sm">
              <thead className="text-[13px] text-low">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Case</th>
                  <th className="px-3 py-2.5 text-right font-medium">Expected</th>
                  <th className="px-3 py-2.5 text-right font-medium">Found</th>
                  <th className="px-5 py-2.5 text-right font-medium">Result</th>
                </tr>
              </thead>
              <tbody>
                {results.detail.filter((d) => d.suite === s.suite).map((d) => {
                  const ok = !d.missed.length && !d.extra.length;
                  return (
                    <tr key={d.name} className="border-t border-line">
                      <td className="px-5 py-2 text-hi">{d.name.replace(/^safe: /, "Safe: ").replace(/^./, (c) => c.toUpperCase())}</td>
                      <td className="num px-3 py-2 text-right">{d.expected}</td>
                      <td className="num px-3 py-2 text-right">{d.hits}</td>
                      <td className={`whitespace-nowrap px-5 py-2 text-right font-medium ${ok ? "text-pass" : "text-critical"}`}>{ok ? "Correct" : [...d.missed, ...d.extra].join(", ")}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
