import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import type { ProviderId } from "./models";

export interface AiConfig {
  provider: ProviderId;
  model: string;
  apiKey: string;
  /** Tests point this at a local stand-in. */
  baseUrl?: string;
}

export interface Ask<T extends z.ZodType> {
  /** Shared by every call of a review, so the provider can cache it. */
  shared: string;
  prompt: string;
  schema: T;
  effort: "low" | "medium" | "high";
  signal?: AbortSignal;
}

/** The part of a change one request may hold, in characters. */
export const CONTEXT_CHARS: Record<ProviderId, number> = { anthropic: 260_000, groq: 14_000 };
/** Groq's free tier allows few tokens per minute, so its calls run one at a time. */
export const CONCURRENCY: Record<ProviderId, number> = { anthropic: 6, groq: 1 };

export class AiError extends Error {
  constructor(
    message: string,
    /** True when the other agents would fail the same way. */
    readonly fatal = false,
  ) {
    super(message);
  }
}

export function askJson<T extends z.ZodType>(cfg: AiConfig, ask: Ask<T>): Promise<z.infer<T>> {
  return cfg.provider === "anthropic" ? askAnthropic(cfg, ask) : askGroq(cfg, ask);
}

async function askAnthropic<T extends z.ZodType>(cfg: AiConfig, { shared, prompt, schema, effort, signal }: Ask<T>): Promise<z.infer<T>> {
  const client = new Anthropic({ apiKey: cfg.apiKey, baseURL: cfg.baseUrl, timeout: 150_000, maxRetries: 2 });
  // Haiku has no server-side fallback for declined requests; the larger models do.
  const fallback = cfg.model.includes("haiku") ? {} : { betas: ["server-side-fallback-2026-07-01" as const], fallbacks: "default" as const };
  try {
    const res = await client.beta.messages.parse(
      {
        model: cfg.model,
        max_tokens: 16_000,
        thinking: { type: "adaptive" },
        output_config: { effort, format: betaZodOutputFormat(schema) },
        system: [{ type: "text", text: shared, cache_control: { type: "ephemeral" } }],
        messages: [{ role: "user", content: prompt }],
        ...fallback,
      },
      { signal },
    );
    if (res.stop_reason === "refusal") throw new AiError("The model declined to review this change.");
    if (res.stop_reason === "max_tokens") throw new AiError("The model's answer was cut off.");
    if (res.stop_reason !== "end_turn" || res.parsed_output == null) throw new AiError("The model's answer did not have the expected shape.");
    return res.parsed_output as z.infer<T>;
  } catch (e) {
    if (e instanceof AiError) throw e;
    if (e instanceof Anthropic.AuthenticationError) throw new AiError("Anthropic rejected the API key. Check it in Settings.", true);
    if (e instanceof Anthropic.PermissionDeniedError) throw new AiError("This Anthropic key may not use that model.", true);
    if (e instanceof Anthropic.NotFoundError) throw new AiError(`Anthropic does not offer ${cfg.model} to this key.`, true);
    if (e instanceof Anthropic.RateLimitError) throw new AiError("Anthropic's rate limit was reached.");
    if (e instanceof Anthropic.APIConnectionTimeoutError) throw new AiError("The model took too long to answer.");
    if (e instanceof Anthropic.APIConnectionError) throw new AiError("Anthropic could not be reached.");
    if (e instanceof Anthropic.APIError) throw new AiError(e.status === 402 ? "The Anthropic account has no credit left." : `Anthropic answered with an error (${e.status ?? "unknown"}).`, e.status === 402 || e.status === 400);
    throw new AiError("The model's answer did not have the expected shape.");
  }
}

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => (clearTimeout(t), reject(new AiError("The model took too long to answer."))), { once: true });
  });

async function askGroq<T extends z.ZodType>(cfg: AiConfig, { shared, prompt, schema, signal }: Ask<T>): Promise<z.infer<T>> {
  const body = JSON.stringify({
    model: cfg.model,
    messages: [
      { role: "system", content: shared },
      { role: "user", content: `${prompt}\n\nAnswer with one JSON object that follows this JSON Schema, and nothing else:\n${JSON.stringify(z.toJSONSchema(schema))}` },
    ],
    response_format: { type: "json_object" },
    max_completion_tokens: 3000,
    temperature: 0.2,
  });
  for (let attempt = 0; ; attempt++) {
    let res: Response;
    try {
      res = await fetch(`${cfg.baseUrl ?? "https://api.groq.com/openai/v1"}/chat/completions`, {
        method: "POST",
        headers: { authorization: `Bearer ${cfg.apiKey}`, "content-type": "application/json" },
        body,
        signal: AbortSignal.any([AbortSignal.timeout(60_000), ...(signal ? [signal] : [])]),
      });
    } catch {
      throw new AiError("Groq could not be reached in time.");
    }
    if (res.status === 429 && attempt < 3) {
      const after = Number(res.headers.get("retry-after"));
      if (after > 45) throw new AiError("Groq's free allowance is used up for now.", true);
      await wait((Number.isFinite(after) && after > 0 ? after : 2 ** attempt * 2) * 1000 + Math.random() * 400, signal);
      continue;
    }
    if (res.status === 401) throw new AiError("Groq rejected the API key. Check it in Settings.", true);
    if (res.status === 413) throw new AiError("The change is too large for this Groq plan.", true);
    if (res.status === 429) throw new AiError("Groq's rate limit was reached.");
    if (!res.ok) throw new AiError(`Groq answered with an error (${res.status}).`);
    const text = ((await res.json()) as { choices?: { message?: { content?: string } }[] }).choices?.[0]?.message?.content ?? "";
    try {
      return schema.parse(JSON.parse(text)) as z.infer<T>;
    } catch {
      if (attempt < 1) continue;
      throw new AiError("The model's answer did not have the expected shape.");
    }
  }
}

/** Run tasks with at most `limit` in flight, keeping their order. */
export async function pool<A, B>(items: A[], limit: number, fn: (item: A) => Promise<B>): Promise<B[]> {
  const out = new Array<B>(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}
