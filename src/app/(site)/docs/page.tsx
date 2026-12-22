import type { Metadata } from "next";
import { RULES } from "@/engine/rules/registry";
import { REPO_URL } from "@/lib/site";

export const metadata: Metadata = { title: "Docs", description: "How CodeLens reviews a change, what it checks, and where its limits are." };

const TOC = [
  ["review", "Review a change"],
  ["findings", "How findings are checked"],
  ["verdict", "Verdict and risk"],
  ["scan", "Scan a repository"],
  ["model", "Add an AI model"],
  ["action", "GitHub Action"],
  ["cli", "Command line"],
  ["policy", "Rule settings"],
  ["api", "HTTP API"],
  ["privacy", "Where your code goes"],
  ["limits", "Limits"],
];

const Code = ({ children, label }: { children: string; label: string }) => (
  <pre tabIndex={0} role="region" aria-label={label} className="my-4 overflow-x-auto rounded-lg border border-line bg-surface p-4 font-mono text-[13px] leading-relaxed text-hi">
    <code>{children}</code>
  </pre>
);

export default function Docs() {
  return (
    <div className="mx-auto grid max-w-[1180px] gap-x-14 px-4 py-14 sm:px-8 lg:grid-cols-[200px_minmax(0,1fr)]">
      <nav aria-label="On this page" className="mb-8 lg:sticky lg:top-24 lg:mb-0 lg:self-start">
        <ul className="flex flex-wrap gap-x-5 text-sm lg:block">
          {TOC.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} className="block py-1.5 hover:text-hi">{label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <article className="prose-doc min-w-0">
        <h1 className="text-4xl font-bold tracking-tight">Docs</h1>
        <p className="mt-3 text-lg">CodeLens reviews pull requests and scans repositories. The same engine runs on this site, in GitHub Actions and on your computer.</p>

        <h2 id="review">Review a change</h2>
        <p>Paste a pull request link such as <code>https://github.com/fastify/fastify/pull/7446</code>, or the short form <code>fastify/fastify#7446</code>. CodeLens reads the diff, downloads the repository at that commit, and works out which files import the changed ones.</p>
        <p>You can also paste the output of <code>git diff</code>. That works without GitHub, but the review sees only part of each file, and there is no blast radius.</p>

        <h2 id="findings">How findings are checked</h2>
        <p>Seven reviewers look at the change. {RULES.length} rules run on the parsed code. The JavaScript and TypeScript rules track request data through assignments, template strings and calls between functions in a file, so a query built in one function from input read in another is still found.</p>
        <ul>
          <li><b>Evidence.</b> A finding from a model must quote the line it is about. The quote is looked up in the diff, and a finding whose quote is not there is thrown out.</li>
          <li><b>Context.</b> Findings in tests, examples and fixtures are thrown out, and so are lines with a <code>codelens-ignore</code> comment.</li>
          <li><b>Second opinion.</b> A separate model call argues against each model finding. What it refutes stays in the report, marked “Thrown out”, with the reason.</li>
          <li><b>Duplicates.</b> When two reviewers describe the same problem, you see it once, with both names on it.</li>
        </ul>

        <h2 id="verdict">Verdict and risk</h2>
        <p>The verdict follows fixed rules. A proven finding that is critical, or that your settings mark as Block, means “Changes needed”, and so do two proven findings rated high. One high or any medium finding means “Needs a look”. Everything else is “Ready to merge”.</p>
        <p>Merge risk is a separate number from 0 to 100. It adds up open findings (45 points at most), blast radius (20), sensitive areas such as authentication and payments (15), size (12) and missing tests (8). The report shows each part.</p>

        <h2 id="scan">Scan a repository</h2>
        <p>A scan grades a whole repository twice. Health looks at complexity, file size, tests, import cycles, project basics and likely defects. Posture starts at 100 and falls with security problems, risky pipelines and known vulnerabilities. Development-only packages count for less.</p>
        <p>The graph draws the files that most of the code rests on. Pick one to see what a change to it can reach. Exact package versions are read from npm, pnpm, Yarn, Bun, Poetry, uv, pip, Cargo and Go files, checked against <a className="text-accent hover:underline" href="https://osv.dev">OSV</a>, and can be exported as a CycloneDX bill of materials.</p>

        <h2 id="model">Add an AI model</h2>
        <p>Everything above works without one. If you add an Anthropic or Groq key in Settings, six reviewers also ask a model, which can catch mistakes in logic that no rule describes. Groq has a free tier. Claude Opus 5.6 needs an Anthropic organisation with 30-day data retention.</p>

        <h2 id="action">GitHub Action</h2>
        <p>Reviews every pull request with the rules, writes a summary on the run page, and puts findings on the diff through code scanning.</p>
        <Code label="Workflow file">{`name: CodeLens
on: pull_request
permissions:
  contents: read
  security-events: write
jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - uses: rajeevkumar-05/CodeLens@main # pin a commit once you rely on it
        with:
          fail-on: block
      - uses: github/codeql-action/upload-sarif@v4
        if: always()
        with:
          sarif_file: codelens.sarif`}</Code>
        <p>The job fails when a finding reaches <code>fail-on</code>: <code>block</code>, <code>critical</code>, <code>high</code>, <code>medium</code> or <code>never</code>. Code scanning is free for public repositories. Private ones need GitHub’s paid code security product, so leave out the last step there.</p>

        <h2 id="cli">Command line</h2>
        <p>The tool is one file with no dependencies besides Node 20 and git. It reads your working copy and sends nothing anywhere.</p>
        <Code label="Command line examples">{`git clone ${REPO_URL}
node CodeLens/dist/codelens.mjs --cwd path/to/your/repo
node CodeLens/dist/codelens.mjs scan --cwd path/to/your/repo --format markdown`}</Code>
        <p>Add <code>--help</code> for all options. Exit code 1 means a finding reached the <code>--fail-on</code> level, and 2 means the tool could not run.</p>

        <h2 id="policy">Rule settings</h2>
        <p>On this site, set each rule to Block, Warn or Off on the Rules page. For the Action and the command line, put a <code>.codelens.json</code> file at the top of the repository:</p>
        <Code label="Policy file">{`{
  "rules": {
    "js.query-in-loop": "block",
    "docs.env-undocumented": "off"
  }
}`}</Code>
        <p>To silence one line, add a comment with <code>codelens-ignore</code> on it or on the line above.</p>

        <h2 id="api">HTTP API</h2>
        <p>The site’s own endpoints are open. They answer with one JSON object per line, so you can show progress. The last line has type <code>report</code> or <code>error</code>.</p>
        <Code label="API examples">{`curl -N https://YOUR-DEPLOYMENT/api/review \\
  -H "content-type: application/json" \\
  -d '{"url":"https://github.com/fastify/fastify/pull/7446"}'

curl -N https://YOUR-DEPLOYMENT/api/scan \\
  -H "content-type: application/json" \\
  -d '{"repo":"expressjs/express"}'`}</Code>
        <p>Each address may start 20 reviews and 12 scans in ten minutes. <code>/api/badge/owner/repo</code> returns a health badge for a README, or the posture with <code>?metric=security</code>.</p>

        <h2 id="privacy">Where your code goes</h2>
        <ul>
          <li>The server downloads the repository, analyses it in memory, answers, and forgets it. There is no database.</li>
          <li>Reports, scans and settings are stored in your browser. Clearing its data deletes them.</li>
          <li>A model provider sees the change and nearby code only when you add a key. The key and GitHub token are sent with each request and are not stored or logged on the server.</li>
          <li>Package names and versions are sent to OSV during a scan.</li>
          <li>A share link contains the whole report after the <code>#</code>, a part of the address browsers do not send to servers. Anyone with the link can read it.</li>
        </ul>

        <h2 id="limits">Limits</h2>
        <ul>
          <li>Data flow is followed inside one file, not across files. It covers JavaScript and TypeScript. Python has a smaller set of pattern rules, and other languages get secrets, graph and size checks only.</li>
          <li>A repository is read up to 6,000 files or 45 MB of text. The report says when it stopped early.</li>
          <li>Complexity is counted for JavaScript, TypeScript and Python.</li>
          <li>No finding does not mean no bug. Use CodeLens next to a human reviewer, not in place of one.</li>
        </ul>
      </article>
    </div>
  );
}
