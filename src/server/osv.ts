import { type Package, purl } from "../engine/packages";
import type { Vulnerability } from "../engine/scan";
import { pool } from "../ai/provider";

const API = "https://api.osv.dev/v1";
const MAX_DETAILS = 200;

interface OsvVuln {
  id: string;
  aliases?: string[];
  summary?: string;
  details?: string;
  database_specific?: { severity?: string };
  affected?: { package?: { name?: string; ecosystem?: string }; ranges?: { events?: { introduced?: string; fixed?: string }[] }[] }[];
}

const parts = (v: string) => v.replace(/^v/, "").split(/[.+-]/).map((x) => (/^\d+$/.test(x) ? Number(x) : 0));
export function newer(a: string, b: string): boolean {
  const [x, y] = [parts(a), parts(b)];
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  return false;
}

async function json<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`OSV answered ${res.status}`);
  return (await res.json()) as T;
}

/** Known vulnerabilities for the exact versions a repository locks, from osv.dev. */
export async function findVulnerabilities(packages: Package[]): Promise<{ list: Vulnerability[]; notice?: string }> {
  if (!packages.length) return { list: [] };
  const chunks: Package[][] = [];
  for (let i = 0; i < packages.length; i += 1000) chunks.push(packages.slice(i, i + 1000));
  const pairs: { id: string; pkg: Package }[] = [];
  try {
    await pool(chunks, 4, async (chunk) => {
      const body = JSON.stringify({ queries: chunk.map((p) => ({ package: { purl: purl(p) } })) });
      const { results } = await json<{ results: { vulns?: { id: string }[] }[] }>(`${API}/querybatch`, { method: "POST", body });
      results.forEach((r, i) => r.vulns?.forEach((v) => pairs.push({ id: v.id, pkg: chunk[i] })));
    });
  } catch {
    return { list: [], notice: "The vulnerability database did not answer, so dependencies were not checked." };
  }

  // Direct, production dependencies first, in case the detail limit cuts the list.
  pairs.sort((a, b) => Number(b.pkg.direct) - Number(a.pkg.direct) || Number(a.pkg.dev) - Number(b.pkg.dev));
  const ids = [...new Set(pairs.map((p) => p.id))];
  const details = new Map<string, OsvVuln>();
  await pool(ids.slice(0, MAX_DETAILS), 16, async (id) => {
    const v = await json<OsvVuln>(`${API}/vulns/${encodeURIComponent(id)}`).catch(() => null);
    if (v) details.set(id, v);
  });

  const seen = new Set<string>();
  const list: Vulnerability[] = [];
  // GHSA entries carry a severity; the same issue may also be listed under another id.
  for (const { id, pkg } of pairs.sort((a, b) => Number(b.id.startsWith("GHSA")) - Number(a.id.startsWith("GHSA")))) {
    const v = details.get(id);
    const names = [id, ...(v?.aliases ?? [])].map((x) => `${purl(pkg)}|${x}`);
    if (names.some((n) => seen.has(n))) continue;
    names.forEach((n) => seen.add(n));
    const fixed = v?.affected
      ?.filter((a) => a.package?.name?.toLowerCase() === pkg.name.toLowerCase())
      .flatMap((a) => a.ranges?.flatMap((r) => r.events?.flatMap((e) => e.fixed ?? []) ?? []) ?? [])
      .filter((f) => newer(f, pkg.version))
      .sort((a, b) => (newer(a, b) ? 1 : -1))[0];
    const level = v?.database_specific?.severity?.toLowerCase();
    list.push({
      id,
      package: pkg.name,
      version: pkg.version,
      severity: level === "moderate" ? "medium" : level === "critical" || level === "high" || level === "low" || level === "medium" ? level : "unknown",
      summary: v?.summary ?? v?.details?.split("\n")[0].slice(0, 180) ?? "See osv.dev for details.",
      fixed,
      dev: pkg.dev,
      direct: pkg.direct,
    });
  }
  const order = ["critical", "high", "medium", "low", "unknown"];
  list.sort((a, b) => Number(a.dev) - Number(b.dev) || order.indexOf(a.severity) - order.indexOf(b.severity) || a.package.localeCompare(b.package));
  return { list, notice: ids.length > MAX_DETAILS ? `Details were loaded for ${MAX_DETAILS} of ${ids.length} advisories.` : undefined };
}
