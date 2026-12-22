import { randomUUID } from "node:crypto";
import { postureOf, type ScanReport, scanRepository } from "../engine/scan";
import type { Policy } from "../engine/types";
import { fetchSnapshot, parseRepo, UserError } from "./github";
import { findVulnerabilities } from "./osv";

export type ScanStage = "download" | "analyse" | "dependencies";
export type ScanEvent = { type: "stage"; stage: ScanStage; status: "running" | "done"; detail?: string } | { type: "report"; report: ScanReport } | { type: "error"; message: string };

export async function runScan(req: { repo: string; ref?: string; policy?: Policy; githubToken?: string }, emit: (e: ScanEvent) => void): Promise<ScanReport> {
  const started = Date.now();
  const { owner, repo } = parseRepo(req.repo);
  const ref = req.ref?.trim() || "HEAD";
  emit({ type: "stage", stage: "download", status: "running" });
  const snapshot = await fetchSnapshot({ owner, repo }, ref, req.githubToken);
  if (!snapshot.files.length) throw new UserError("This repository has no text files to analyse.", 422);
  emit({ type: "stage", stage: "download", status: "done", detail: `${snapshot.files.length.toLocaleString("en")} files` });

  emit({ type: "stage", stage: "analyse", status: "running" });
  const core = scanRepository(snapshot.files, req.policy);
  emit({ type: "stage", stage: "analyse", status: "done", detail: `${core.findings.length} findings` });

  emit({ type: "stage", stage: "dependencies", status: "running" });
  const { list, notice } = await findVulnerabilities(core.packages);
  emit({ type: "stage", stage: "dependencies", status: "done", detail: core.packages.length ? `${core.packages.length.toLocaleString("en")} packages, ${list.length} advisories` : "No lockfile" });

  const notices = [snapshot.partial, notice, core.packages.length ? undefined : "No lockfile was found, so dependencies could not be checked."].filter((x): x is string => !!x);
  return { schema: 1, id: randomUUID(), createdAt: new Date().toISOString(), owner, repo, ref, ...core, posture: postureOf(core.findings, list), vulnerabilities: list, notices, durationMs: Date.now() - started };
}
