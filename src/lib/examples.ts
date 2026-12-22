import type { ReviewReport } from "@/engine/types";
import type { ScanReport } from "@/engine/scan";
import { saveReview, saveScan } from "./store";

/** Reports made by scripts/examples.ts from real public repositories, so an empty workspace has something to explore. */
export async function loadExamples(): Promise<void> {
  const index = (await (await fetch("/examples/index.json")).json()) as { reviews: string[]; scans: string[] };
  const get = async <T>(name: string) => (await (await fetch(`/examples/${name}`)).json()) as T;
  await Promise.all([...index.reviews.map(async (n) => saveReview(await get<ReviewReport>(n))), ...index.scans.map(async (n) => saveScan(await get<ScanReport>(n)))]);
}
