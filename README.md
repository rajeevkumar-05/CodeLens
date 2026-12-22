# CodeLens

Code review that checks its own findings.

**Live site: [codelens-pied.vercel.app](https://codelens-pied.vercel.app)**

Paste a GitHub pull request link. CodeLens traces untrusted data through the change, maps every file that depends on it, and shows only the findings that survive a second look. It works with no sign-up, no database and no API key.

## What it does

**Reviews a pull request or a pasted diff**

- 61 rules on parsed code, split over seven reviewers: security, bugs, performance, readability, practices, docs and pipeline.
- Taint tracking for JavaScript and TypeScript. It follows request data through variables, template strings and calls between functions, and shows each step.
- A blast radius: the files that import what changed, up to three steps away.
- A merge risk from 0 to 100, with every part of the sum shown.
- With your own Anthropic or Groq key, a model reviews the change too. Each thing it reports must quote real code from the diff, and a second model call then tries to disprove it.

**Scans a repository**

- Health and security grades, with the reasons behind them.
- An interactive import graph. Pick a file to see what a change to it can reach.
- Import cycles, and the complex files that many others rest on.
- Locked packages from npm, pnpm, Yarn, Bun, Poetry, uv, pip, Cargo and Go, checked against [OSV](https://osv.dev). Development-only packages are told apart by following the lockfile's own links.

**Fits into a workflow**

- A GitHub Action and a single-file command line tool that run the same engine.
- SARIF 2.1.0 for code scanning, a CycloneDX 1.6 bill of materials, Markdown, and a README badge.
- Reviews posted to GitHub as inline comments, after you confirm.
- Share links that carry the whole report inside the link, so nothing is stored on a server.

## How a review runs

```mermaid
flowchart LR
  A[Pull request link] --> B[Diff and one repository archive]
  B --> C[Import graph and blast radius]
  B --> D[Rules on the syntax tree]
  C --> E[Six model reviewers, optional]
  B --> E
  D --> F[Evidence check]
  E --> F
  F --> G[Second model tries to disprove]
  G --> H[Fixed rules decide the verdict]
  H --> I[Report, saved in the browser]
```

| Folder | What is in it |
| --- | --- |
| `src/engine` | Parsing, taint tracking, rules, graph, scoring and exports. Plain TypeScript with no network access. |
| `src/ai` | Model providers, the reviewer prompts and the disproving pass. |
| `src/server` | GitHub and OSV access, and the two pipelines that stream their progress. |
| `src/app`, `src/components` | The Next.js site. |
| `cli`, `action.yml` | The command line tool and the GitHub Action. `dist/codelens.mjs` is built from `cli`. |
| `eval` | The labelled corpus and its results. |

### Choices worth knowing

- **One archive instead of many API calls.** The repository is read as a single tarball stream in memory. That avoids GitHub's limit of 60 anonymous API calls an hour, and nothing is written to disk.
- **The verdict is not up to the model.** It follows fixed rules over the findings that held up, so a model cannot approve a critical one.
- **No server-side state.** Reports live in IndexedDB. Keys travel in request headers and are neither stored nor logged.
- **Findings thrown out stay visible**, with the reason, so you can judge the checker as well.

## Run it

Needs Node 20.9 or newer.

```bash
npm install
npm run dev
```

No environment variables are needed. To deploy your own copy, import the repository on Vercel and keep the defaults; `vercel.json` sets the framework.

## GitHub Action

```yaml
name: CodeLens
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
          sarif_file: codelens.sarif
```

## Command line

```bash
node dist/codelens.mjs --cwd ../your-repo            # what changed since the base branch
node dist/codelens.mjs scan --cwd ../your-repo       # the whole repository
```

Set rules per repository in `.codelens.json`:

```json
{ "rules": { "js.query-in-loop": "block", "docs.env-undocumented": "off" } }
```

## Tests

```bash
npm test             # unit and integration tests
npm run eval         # labelled corpus; fails below 95% precision or recall
npm run typecheck
```

The corpus holds 69 short files with the expected findings marked, 30 of them safe code that looks risky. All of them pass. The rules and the cases were written together, so that score guards against regressions and does not predict accuracy on other code. The rules were also run on Express, Fastify, Hono, Flask, Requests, Commander, Payload and Cal.com, and the false alarms found there were fixed.

## Limits

- Data flow stays inside one file and covers JavaScript and TypeScript. Python has pattern rules only. Other languages get secret, graph and size checks.
- Repositories are read up to 6,000 files or 45 MB of text, and the report says when it stopped early.
- Rate limits are kept per server instance, which slows a noisy client but is not a hard guarantee.
- No finding does not mean no bug.

## Credit

The product idea and several features are inspired by [VeriForge](https://github.com/ashutoshsharma1309/veriforge). The code here was written from scratch.
