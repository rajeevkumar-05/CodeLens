import { UserError } from "./github";

/**
 * A sliding window per address, held in this instance's memory. It slows down
 * a single noisy client; it is not a guarantee across instances.
 */
const hits = new Map<string, number[]>();
export function rateLimit(req: Request, bucket: string, max: number, windowMs = 600_000): void {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) throw new UserError(`That is ${max} in ${windowMs / 60_000} minutes. Try again in ${Math.ceil((windowMs - (now - recent[0])) / 60_000)} min.`, 429);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k);
}

export const publicMessage = (e: unknown): string => {
  if (e instanceof UserError) return e.message;
  // Name only: messages from libraries may repeat request data.
  console.error("unexpected failure:", e instanceof Error ? `${e.name} ${e.stack?.split("\n")[1]?.trim() ?? ""}` : typeof e);
  return "Something went wrong on the server. Try again.";
};

export const errorResponse = (e: unknown) => Response.json({ error: publicMessage(e) }, { status: e instanceof UserError ? e.status : 500 });

/** Stream events as one JSON object per line. */
export function streamEvents<E extends object>(run: (emit: (e: E) => void, signal: AbortSignal) => Promise<void>, onError: (message: string) => E): Response {
  const encoder = new TextEncoder();
  const abort = new AbortController();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const emit = (e: E) => {
        if (!abort.signal.aborted) controller.enqueue(encoder.encode(`${JSON.stringify(e)}\n`));
      };
      try {
        await run(emit, abort.signal);
      } catch (e) {
        emit(onError(publicMessage(e)));
      }
      if (!abort.signal.aborted) controller.close();
    },
    cancel() {
      abort.abort();
    },
  });
  return new Response(body, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" } });
}
