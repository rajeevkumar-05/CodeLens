import Link from "next/link";
import { FindingCard } from "@/components/FindingCard";
import { HeroForm } from "@/components/HeroForm";
import { Rings } from "@/components/Rings";
import { LinkButton } from "@/components/ui";
import { RULES } from "@/engine/rules/registry";
import { AGENTS, type ReviewReport } from "@/engine/types";
import results from "../../../eval/results.json";
import fastify from "../../../public/examples/review-fastify-fastify-7446.json";
import sample from "../../../public/examples/review-sample.json";

const real = fastify as unknown as ReviewReport;
const planted = sample as unknown as ReviewReport;
const shown = planted.findings.find((f) => f.ruleId === "js.sql-injection")!;

const STEPS = [
  ["Raised", "Seven reviewers read the change, each with one job. Rules parse the code and follow request data from where it enters to where it does harm. With your own API key, a model reads it too."],
  ["Checked against the code", "Every finding must quote the line it is about. If the quote is not in the diff, the finding is thrown out."],
  ["Argued against", "A second pass tries to prove each model finding wrong. What it refutes is set aside, and you can still read why."],
  ["Decided by fixed rules", "The verdict comes from what survived. A model cannot talk its way into approving a critical finding."],
];

const MORE = [
  ["Repository scans", "A health grade with its reasons, an import graph you can explore, import cycles, and the files where a bug would cost the most."],
  ["Supply chain", "Exact package versions from npm, pnpm, Yarn, Bun, Python, Go and Rust lockfiles, checked against OSV, with a CycloneDX export."],
  ["Pipeline security", "GitHub Actions, Dockerfiles and lockfiles, including the workflow mistakes that hand your secrets to a stranger’s pull request."],
  ["In your own workflow", "A GitHub Action and a command line tool run the same engine. Results export as SARIF for code scanning."],
];

export default function Home() {
  return (
    <>
      <section className="mx-auto grid max-w-[1180px] items-center gap-x-14 gap-y-12 px-4 pb-20 pt-12 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:pt-20">
        <div>
          <h1 className="max-w-[15ch] text-[40px] font-extrabold leading-[1.06] tracking-[-0.03em] sm:text-[56px]">Code review that checks its own findings</h1>
          <p className="mt-5 max-w-[54ch] text-lg">Paste a pull request link. CodeLens traces untrusted data through the change, maps every file that depends on it, and shows you only the findings that survive a second look.</p>
          <div className="mt-8 max-w-xl">
            <HeroForm />
          </div>
          <p className="mt-6 text-sm text-low">Free, with no sign-up and no API key. Reports stay in your browser.</p>
        </div>
        <div>
          <Rings blast={real.blast!} />
          <p className="mx-auto max-w-sm text-center text-sm">
            <a href={real.target.url} className="font-semibold text-accent hover:text-accent-hi">
              {real.target.owner} #{real.target.number}
            </a>{" "}
            changes {real.stats.files} files. {real.blast!.total} others depend on them.
          </p>
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="mx-auto grid max-w-[1180px] gap-x-14 gap-y-10 px-4 py-20 sm:px-8 lg:grid-cols-[1fr_1.35fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="text-3xl font-bold tracking-tight">How a finding earns its place</h2>
            <ol className="mt-7 space-y-6">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="flex gap-4">
                  <span className="num mt-px grid size-7 shrink-0 place-items-center rounded-full border border-line-strong text-sm font-semibold text-hi">{i + 1}</span>
                  <div>
                    <h3 className="font-semibold">{title}</h3>
                    <p className="mt-0.5">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="min-w-0 self-center">
            <FindingCard finding={shown} excerpt={planted.excerpts[shown.file]} open />
            <p className="mt-3 text-sm text-low">Real output, from a change we planted bugs in. The query looks harmless on its own line. The trace shows a visitor’s input reaching it through another function.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 py-20 sm:px-8">
        <h2 className="max-w-xl text-3xl font-bold tracking-tight">Seven reviewers, {RULES.length} rules that run without a model</h2>
        <dl className="mt-8 grid border-t border-line md:grid-cols-2 md:gap-x-14">
          {AGENTS.map((a) => (
            <div key={a.id} className="flex items-baseline gap-4 border-b border-line py-4">
              <dt className="w-28 shrink-0 font-semibold text-hi">{a.name}</dt>
              <dd className="flex-1">{a.focus}</dd>
              <dd className="num whitespace-nowrap text-sm text-low">
                {RULES.filter((r) => r.agent === a.id).length} {RULES.filter((r) => r.agent === a.id).length === 1 ? "rule" : "rules"}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 max-w-[70ch]">
          The rules are tested on {results.cases} labelled cases, {results.clean} of them safe code that looks risky. We wrote both the rules and the cases, so treat the score as a guard against regressions, not as a claim about your code.{" "}
          <Link href="/benchmark" className="font-semibold text-accent hover:text-accent-hi">See every case</Link>
        </p>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-[1180px] px-4 py-20 sm:px-8">
          <h2 className="text-3xl font-bold tracking-tight">Beyond a single pull request</h2>
          <div className="mt-8 grid gap-x-14 gap-y-8 md:grid-cols-2">
            {MORE.map(([title, text]) => (
              <div key={title}>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-1 max-w-[56ch]">{text}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-2">
            <LinkButton href="/app/repos" look="primary">Scan a repository</LinkButton>
            <LinkButton href="/docs">Read the docs</LinkButton>
          </div>
        </div>
      </section>
    </>
  );
}
