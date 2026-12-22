/** Look for pull requests that show the product well: real findings, a real blast radius. */
import { api } from "../src/server/github";
import { pool } from "../src/ai/provider";
import { runReview } from "../src/server/review";
import { live } from "../src/engine/synthesize";

for (const repo of process.argv.slice(2)) {
  const prs = await api<{ number: number; title: string }[]>(`/repos/${repo}/pulls?state=closed&sort=updated&direction=desc&per_page=14`);
  await pool(prs, 3, async (p) => {
    const r = await runReview({ url: `${repo}#${p.number}` }, () => {}).catch((e) => e as Error);
    if (r instanceof Error) return console.log(repo, p.number, r.message);
    const l = live(r.findings);
    if (l.length || (r.blast?.total ?? 0) > 15) console.log(`${repo}#${p.number} ${r.verdict} risk=${r.risk.score} files=${r.stats.files} +${r.stats.additions} blast=${r.blast?.total} ${r.durationMs}ms | ${l.map((f) => `${f.severity}:${f.ruleId}@${f.file}:${f.line}`).slice(0, 5).join(" ")} | ${p.title.slice(0, 60)}`);
  });
}
