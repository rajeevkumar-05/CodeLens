/** Write one example report into public/examples. Usage: tsx scripts/examples.ts review <owner/repo#n> | scan <owner/repo> | sample */
import { writeFileSync } from "node:fs";
import { SAMPLE_DIFF, SAMPLE_TITLE } from "../src/lib/sample";
import { live } from "../src/engine/synthesize";
import { runReview } from "../src/server/review";
import { runScan } from "../src/server/scan";

const [kind, target = ""] = process.argv.slice(2);
const name = kind === "sample" ? "review-sample" : `${kind}-${target.replace(/[^\w.-]+/g, "-")}`;
const quiet = () => {};
if (kind === "scan") {
  const r = await runScan({ repo: target }, quiet);
  // The full dependency list of a large project would make every visitor download megabytes.
  writeFileSync(`public/examples/${name}.json`, JSON.stringify({ ...r, id: name }));
  console.log(name, r.health.grade, r.health.score, r.posture.grade, r.posture.score, `${r.lines} lines, ${r.packages.length} packages, ${r.vulnerabilities.length} advisories, ${r.findings.length} findings, ${r.cycles.length} cycles, ${r.durationMs} ms`, r.notices.join(" | "));
} else {
  const r = await runReview(kind === "sample" ? { diff: SAMPLE_DIFF, title: SAMPLE_TITLE } : { url: target }, quiet);
  writeFileSync(`public/examples/${name}.json`, JSON.stringify({ ...r, id: name }));
  console.log(name, r.verdict, r.risk.score, `blast ${r.blast?.total ?? "-"}`, `${r.durationMs} ms`, r.notices.join(" | "));
  for (const f of live(r.findings)) console.log("  ", f.severity, f.ruleId, `${f.file}:${f.line}`, "|", f.evidence.trim().slice(0, 140));
}
