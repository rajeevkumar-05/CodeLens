import { z } from "zod";
import { PROVIDERS } from "@/ai/models";
import { UserError } from "@/server/github";
import { errorResponse, rateLimit, streamEvents } from "@/server/http";
import { type ReviewEvent, runReview } from "@/server/review";

export const maxDuration = 300;

const Policy = z.record(z.string().max(60), z.enum(["block", "warn", "off"])).optional();
const Body = z
  .object({
    url: z.string().max(300).optional(),
    diff: z.string().max(3_000_000).optional(),
    title: z.string().max(200).optional(),
    policy: Policy,
    ai: z.object({ provider: z.enum(["anthropic", "groq"]), model: z.string().max(80) }).optional(),
  })
  .refine((b) => !!b.url !== !!b.diff);

export async function POST(req: Request) {
  try {
    rateLimit(req, "review", 20);
    const body = Body.safeParse(await req.json().catch(() => null));
    if (!body.success) throw new UserError("Send either a pull request link or a diff.");
    const { ai, ...rest } = body.data;
    // Keys arrive in headers, are used for this request only, and are never stored or logged.
    const apiKey = req.headers.get("x-llm-key")?.trim();
    if (ai && !PROVIDERS[ai.provider].models.some((m) => m.id === ai.model)) throw new UserError("That model is not supported.");
    return streamEvents<ReviewEvent>(
      async (emit, signal) => {
        const report = await runReview({ ...rest, ai: ai && apiKey ? { ...ai, apiKey } : undefined, githubToken: req.headers.get("x-github-token")?.trim() || undefined, signal }, emit);
        emit({ type: "report", report });
      },
      (message) => ({ type: "error", message }),
    );
  } catch (e) {
    return errorResponse(e);
  }
}
