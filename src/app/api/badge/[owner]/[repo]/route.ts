import type { Grade } from "@/engine/scan";
import { errorResponse, rateLimit } from "@/server/http";
import { runScan } from "@/server/scan";

export const maxDuration = 120;

const COLOR: Record<Grade, string> = { A: "#12805c", B: "#3f7d2a", C: "#8a6a00", D: "#b25412", F: "#c02d3c" };

/** A README badge. The CDN keeps it for a day, so a busy README costs one scan per day. */
export async function GET(req: Request, { params }: { params: Promise<{ owner: string; repo: string }> }) {
  try {
    rateLimit(req, "badge", 20);
    const { owner, repo } = await params;
    const metric = new URL(req.url).searchParams.get("metric") === "security" ? "security" : "health";
    const report = await runScan({ repo: `${owner}/${repo}` }, () => {});
    const { grade, score } = metric === "security" ? report.posture : report.health;
    const label = `codelens ${metric}`;
    const value = `${grade} ${score}`;
    const [w1, w2] = [label.length * 6.4 + 14, value.length * 7 + 14];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w1 + w2}" height="20" role="img" aria-label="${label}: ${value}"><title>${label}: ${value}</title><clipPath id="r"><rect width="${w1 + w2}" height="20" rx="4"/></clipPath><g clip-path="url(#r)"><rect width="${w1}" height="20" fill="#20282b"/><rect x="${w1}" width="${w2}" height="20" fill="${COLOR[grade]}"/></g><g fill="#fff" font-family="Verdana,DejaVu Sans,sans-serif" font-size="11" text-anchor="middle"><text x="${w1 / 2}" y="14">${label}</text><text x="${w1 + w2 / 2}" y="14" font-weight="bold">${value}</text></g></svg>`;
    return new Response(svg, { headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" } });
  } catch (e) {
    return errorResponse(e);
  }
}
