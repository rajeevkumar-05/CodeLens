/** Run the scanner over a real repository and list what it says, to look for false alarms by hand. */
import { fetchSnapshot, parseRepo } from "../src/server/github";
import { scanRepository } from "../src/engine/scan";

const [name, filter] = process.argv.slice(2);
const t0 = Date.now();
const snap = await fetchSnapshot(parseRepo(name), "HEAD");
const t1 = Date.now();
const r = scanRepository(snap.files);
const by = new Map<string, number>();
r.findings.forEach((f) => by.set(f.ruleId!, (by.get(f.ruleId!) ?? 0) + 1));
console.log(`\n## ${name}: ${r.files} files, ${r.lines} lines, fetch ${t1 - t0} ms, scan ${Date.now() - t1} ms, health ${r.health.grade} ${r.health.score}, posture ${r.posture.grade} ${r.posture.score}, ${r.graph.totalNodes} nodes ${r.graph.totalEdges} edges, ${r.cycles.length} cycles, ${r.packages.length} packages ${snap.partial ?? ""}`);
console.log(r.health.signals.map((s) => `${s.label} ${s.score}`).join(" | "));
console.log([...by].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k}=${n}`).join(" "));
const shown = new Map<string, number>();
for (const f of r.findings) {
  if (filter ? !new RegExp(filter).test(f.ruleId!) : f.severity !== "critical" && f.severity !== "high") continue;
  const n = (shown.get(f.ruleId!) ?? 0) + 1;
  shown.set(f.ruleId!, n);
  if (n <= 6) console.log(`  ${f.severity.padEnd(8)} ${f.ruleId} ${f.file}:${f.line}  ${f.evidence.slice(0, 140)}`);
}
