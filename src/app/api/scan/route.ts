import { z } from "zod";
import { UserError } from "@/server/github";
import { errorResponse, rateLimit, streamEvents } from "@/server/http";
import { runScan, type ScanEvent } from "@/server/scan";

export const maxDuration = 300;

const Body = z.object({ repo: z.string().max(200), ref: z.string().max(200).optional(), policy: z.record(z.string().max(60), z.enum(["block", "warn", "off"])).optional() });

export async function POST(req: Request) {
  try {
    rateLimit(req, "scan", 12);
    const body = Body.safeParse(await req.json().catch(() => null));
    if (!body.success) throw new UserError("Send a repository, such as expressjs/express.");
    return streamEvents<ScanEvent>(
      async (emit) => {
        const report = await runScan({ ...body.data, githubToken: req.headers.get("x-github-token")?.trim() || undefined }, emit);
        emit({ type: "report", report });
      },
      (message) => ({ type: "error", message }),
    );
  } catch (e) {
    return errorResponse(e);
  }
}
