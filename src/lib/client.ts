"use client";
import type { ReviewReport } from "@/engine/types";
import type { ScanReport } from "@/engine/scan";
import type { ReviewEvent } from "@/server/review";
import type { ScanEvent } from "@/server/scan";
import { readSettings } from "./store";

async function readEvents<E extends { type: string }>(res: Response, onEvent: (e: E) => void): Promise<void> {
  const type = res.headers.get("content-type") ?? "";
  if (!res.ok || !type.includes("ndjson")) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? (res.status === 413 ? "That diff is too large to send. Use a pull request link instead." : `The server answered ${res.status}. Try again.`));
  }
  const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    buffer += value ?? "";
    const lines = buffer.split("\n");
    buffer = lines.pop()!;
    for (const l of lines) if (l) onEvent(JSON.parse(l));
    if (done) break;
  }
}

function headers(): Record<string, string> {
  const s = readSettings();
  const key = s.keys[s.provider];
  return { "content-type": "application/json", ...(key ? { "x-llm-key": key } : {}), ...(s.githubToken ? { "x-github-token": s.githubToken } : {}) };
}

async function stream<E extends { type: string }, R>(path: string, body: object, onEvent: (e: E) => void, signal?: AbortSignal): Promise<R> {
  let report: R | undefined;
  let error: string | undefined;
  let res: Response;
  try {
    res = await fetch(path, { method: "POST", headers: headers(), body: JSON.stringify(body), signal });
  } catch (e) {
    if (signal?.aborted) throw e;
    throw new Error("The server could not be reached. Check your connection and try again.");
  }
  await readEvents<E>(res, (e) => {
    const x = e as unknown as { type: string; report?: R; message?: string };
    if (x.type === "report") report = x.report;
    else if (x.type === "error") error = x.message;
    onEvent(e);
  });
  if (error) throw new Error(error);
  if (!report) throw new Error("The connection closed before the result arrived. Try again.");
  return report;
}

export function requestReview(input: { url?: string; diff?: string; title?: string }, onEvent: (e: ReviewEvent) => void, signal?: AbortSignal): Promise<ReviewReport> {
  const s = readSettings();
  return stream("/api/review", { ...input, policy: s.policy, ai: s.keys[s.provider] ? { provider: s.provider, model: s.model } : undefined }, onEvent, signal);
}
export const requestScan = (repo: string, onEvent: (e: ScanEvent) => void, signal?: AbortSignal): Promise<ScanReport> => stream("/api/scan", { repo, policy: readSettings().policy }, onEvent, signal);

/** Calls GitHub from the browser, so the token does not pass through the CodeLens server. */
export async function github<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = readSettings().githubToken;
  const res = await fetch(`https://api.github.com${path}`, { ...init, headers: { accept: "application/vnd.github+json", ...(token ? { authorization: `Bearer ${token}` } : {}) } });
  if (res.ok) return (await res.json()) as T;
  const detail = ((await res.json().catch(() => null)) as { message?: string } | null)?.message;
  throw new Error(res.status === 401 ? "GitHub rejected the token. Check it in Settings." : res.status === 404 ? "GitHub did not find that. Private repositories need a token in Settings." : res.headers.get("x-ratelimit-remaining") === "0" ? "GitHub's hourly limit is used up. Add a token in Settings to raise it, or wait." : res.status === 403 ? "The token may not do this. Give it write access to pull requests." : `GitHub answered ${res.status}${detail ? `: ${detail}` : ""}.`);
}

/** A report packed into the part of the address after #, which browsers never send to a server. */
export async function packReport(r: ReviewReport): Promise<string> {
  const stream = new Blob([JSON.stringify(r)]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export async function unpackReport(text: string): Promise<ReviewReport> {
  const bytes = Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  const report = JSON.parse(await new Response(stream).text());
  if (report?.schema !== 1 || !Array.isArray(report.findings)) throw new Error("Not a CodeLens report");
  return report;
}

export function download(name: string, content: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
