/** Score the detectors on the labelled corpus and write the numbers the benchmark page shows. */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { loadCases, runCase, score } from "../eval/harness";
import { RULES } from "../src/engine/rules/registry";

const results = loadCases().map(runCase);
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
for (const r of results) for (const [label, list] of [["missed", r.missed], ["false alarm", r.extra]] as const) for (const x of list) console.log(`${label.padEnd(12)} ${x.padEnd(28)} ${r.case.suite}: ${r.case.name}`);

const suites = [...new Set(results.map((r) => r.case.suite))].map((suite) => {
  const own = results.filter((r) => r.case.suite === suite);
  return { suite, cases: own.length, clean: own.filter((r) => r.case.name.startsWith("safe:")).length, ...score(own) };
});
const total = score(results);
const covered = new Set(results.flatMap((r) => r.hits));
for (const s of suites) console.log(`${s.suite.padEnd(10)} ${String(s.cases).padStart(3)} cases  precision ${pct(s.precision)}  recall ${pct(s.recall)}`);
console.log(`total      ${String(results.length).padStart(3)} cases  precision ${pct(total.precision)}  recall ${pct(total.recall)}  rules covered ${covered.size}/${RULES.length}`);
console.log("not covered here:", RULES.filter((r) => !covered.has(r.id)).map((r) => r.id).join(", ") || "none");

if (process.argv.includes("--write"))
  writeFileSync(
    join(import.meta.dirname, "../eval/results.json"),
    `${JSON.stringify({ cases: results.length, clean: results.filter((r) => r.case.name.startsWith("safe:")).length, rules: RULES.length, covered: covered.size, total, suites, detail: results.map((r) => ({ name: r.case.name, suite: r.case.suite, expected: r.case.expected.length + r.case.anywhere.length, hits: r.hits.length, missed: r.missed, extra: r.extra })) }, null, 2)}\n`,
  );
if (total.precision < 0.95 || total.recall < 0.95) {
  console.error("Below the 95% gate.");
  process.exit(1);
}
