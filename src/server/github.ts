import { createGunzip } from "node:zlib";
import { Readable } from "node:stream";
import { extract } from "tar-stream";
import type { SourceFile } from "../engine/types";
import { isLockfile } from "../engine/paths";

const API = "https://api.github.com";
const NAME = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const REPO = /^[\w.-]{1,100}$/;

/** An error whose message is safe and useful to show to the person using the app. */
export class UserError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

export interface RepoRef {
  owner: string;
  repo: string;
}
export interface PullRef extends RepoRef {
  number: number;
}

const valid = (owner: string, repo: string) => NAME.test(owner) && REPO.test(repo) && !/^\.+$/.test(repo);

export function parseRepo(input: string): RepoRef {
  const m = /^(?:https?:\/\/)?(?:www\.)?(?:github\.com\/)?([^/\s]+)\/([^/\s?#]+)/.exec(input.trim());
  const repo = m?.[2].replace(/\.git$/, "") ?? "";
  if (!m || !valid(m[1], repo)) throw new UserError("Enter a GitHub repository, such as expressjs/express.");
  return { owner: m[1], repo };
}

export function parsePull(input: string): PullRef {
  const m = /^(?:https?:\/\/)?(?:www\.)?(?:github\.com\/)?([^/\s]+)\/([^/\s#]+)(?:\/pull\/|#)(\d{1,9})/.exec(input.trim());
  if (!m || !valid(m[1], m[2])) throw new UserError("Enter a pull request link, such as https://github.com/owner/repo/pull/123.");
  return { owner: m[1], repo: m[2], number: Number(m[3]) };
}

const headers = (token?: string, accept = "application/vnd.github+json"): Record<string, string> => ({
  accept,
  "user-agent": "codelens-review",
  ...(token ? { authorization: `Bearer ${token}` } : {}),
});

async function request(url: string, init: RequestInit = {}, ms = 25_000): Promise<Response> {
  try {
    return await fetch(url, { ...init, signal: AbortSignal.timeout(ms), cache: "no-store" });
  } catch (e) {
    if ((e as Error).name === "TimeoutError") throw new UserError("GitHub took too long to answer. Try again.", 504);
    throw new UserError("GitHub could not be reached. Try again.", 502);
  }
}

export async function api<T>(path: string, token?: string, init: RequestInit = {}): Promise<T> {
  const res = await request(`${API}${path}`, { ...init, headers: { ...headers(token), ...(init.body ? { "content-type": "application/json" } : {}) } });
  if (res.ok) return (await res.json()) as T;
  if (res.status === 401) throw new UserError("GitHub rejected the token. Check it in Settings.", 401);
  if (res.status === 429 || (res.status === 403 && res.headers.get("x-ratelimit-remaining") === "0")) throw new UserError("GitHub's hourly limit for requests without a token is used up. Add a token in Settings, or try later.", 429);
  if (res.status === 403) throw new UserError("GitHub did not allow this. The token may be missing a permission.", 403);
  if (res.status === 404) throw new UserError("GitHub has nothing at that address, or it is private.", 404);
  const detail = ((await res.json().catch(() => null)) as { message?: string } | null)?.message;
  throw new UserError(`GitHub answered ${res.status}${detail ? `: ${detail}` : ""}.`, 502);
}

/** Read a body, giving up as soon as it passes `max` bytes. */
async function readCapped(res: Response, max: number, what: string): Promise<string> {
  const reader = res.body!.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) {
      await reader.cancel();
      throw new UserError(`${what} is larger than ${Math.round(max / 1_000_000)} MB, which is more than one review can cover.`, 413);
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

const MAX_DIFF = 4_000_000;

export async function fetchDiff({ owner, repo, number }: PullRef, token?: string): Promise<string> {
  // The web address needs no API quota; private repositories need the API.
  const res = token
    ? await request(`${API}/repos/${owner}/${repo}/pulls/${number}`, { headers: headers(token, "application/vnd.github.diff") })
    : await request(`https://github.com/${owner}/${repo}/pull/${number}.diff`, { headers: { "user-agent": "codelens-review" } });
  if (res.status === 401) throw new UserError("GitHub rejected the token. Check it in Settings.", 401);
  if (res.status === 404) throw new UserError("That pull request does not exist, or its repository is private.", 404);
  if (res.status === 406) throw new UserError("GitHub says this diff is too large to show.", 413);
  if (res.status === 429 || res.status === 403) throw new UserError("GitHub is limiting requests from this server. Add a token in Settings, or try again in a minute.", 429);
  if (!res.ok) throw new UserError(`GitHub answered ${res.status} for the diff.`, 502);
  return readCapped(res, MAX_DIFF, "This diff");
}

export interface PullMeta {
  title: string;
  author?: string;
  headSha?: string;
}

/** Title, author and head commit. Falls back to the .patch file when the API quota is used up. */
export async function fetchPullMeta({ owner, repo, number }: PullRef, token?: string): Promise<PullMeta> {
  try {
    const pr = await api<{ title: string; user?: { login: string }; head: { sha: string } }>(`/repos/${owner}/${repo}/pulls/${number}`, token);
    return { title: pr.title, author: pr.user?.login, headSha: pr.head.sha };
  } catch (e) {
    if (!(e instanceof UserError) || e.status === 401) throw e;
    const fallback: PullMeta = { title: `${owner}/${repo}#${number}` };
    const res = await request(`https://github.com/${owner}/${repo}/pull/${number}.patch`, { headers: { "user-agent": "codelens-review" } }).catch(() => null);
    if (!res?.ok) return fallback;
    const text = await readCapped(res, MAX_DIFF, "This patch").catch(() => "");
    const commits = [...text.matchAll(/^From ([0-9a-f]{40}) /gm)];
    // The first commit is the best guess at what the pull request is called.
    const subject = /^Subject: (?:\[PATCH[^\]]*\] )?(.+(?:\n .+)*)/m.exec(text)?.[1].replace(/\n /g, " ");
    return { title: subject || fallback.title, author: /^From: "?([^"<\n]+?)"? </m.exec(text)?.[1], headSha: commits.at(-1)?.[1] };
  }
}

const TEXT = /\.(jsx?|tsx?|[mc][jt]s|vue|svelte|py|go|java|kts?|c|h|cc|cpp|cxx|hpp|rs|rb|php|ya?ml|json|toml|md|mdx|txt|lock|sum|mod|sh|tf|ini|properties|sql|html|graphql|prisma)$|(^|\/)(Dockerfile[^/]*|Containerfile|Jenkinsfile[^/]*|Makefile|LICENSE[^/]*|COPYING|README[^/]*|\.env\.[\w.]*(example|sample|template)|\.env)$/i;
const SKIP_DIR = /(^|\/)(node_modules|vendor|third_party|dist|\.yarn|\.next|coverage)\//;

export interface Snapshot {
  files: SourceFile[];
  /** Set when a limit stopped the read, so the result covers only part of the repository. */
  partial?: string;
}

export interface SnapshotLimits {
  files: number;
  bytes: number;
  fileBytes: number;
  download: number;
}
export const LIMITS: SnapshotLimits = { files: 6000, bytes: 45_000_000, fileBytes: 500_000, download: 200_000_000 };

/**
 * Download a commit as one tarball and keep its text files in memory. One
 * request replaces thousands of API calls, and nothing touches the disk.
 */
export async function fetchSnapshot({ owner, repo }: RepoRef, ref: string, token?: string, limits = LIMITS): Promise<Snapshot> {
  if (!/^[\w./-]{1,200}$/.test(ref) || ref.includes("..")) throw new UserError("That branch name is not valid.");
  const res = token
    ? await request(`${API}/repos/${owner}/${repo}/tarball/${ref}`, { headers: headers(token) }, 60_000)
    : await request(`https://codeload.github.com/${owner}/${repo}/tar.gz/${ref}`, { headers: { "user-agent": "codelens-review" } }, 60_000);
  if (res.status === 404) throw new UserError("That repository does not exist, or it is private.", 404);
  if (!res.ok || !res.body) throw new UserError(`GitHub answered ${res.status} for the repository download.`, 502);
  return readTarball(Readable.fromWeb(res.body as import("node:stream/web").ReadableStream), limits);
}

export function readTarball(input: Readable, limits = LIMITS): Promise<Snapshot> {
  return new Promise((resolve, reject) => {
    const files: SourceFile[] = [];
    const gunzip = createGunzip();
    const tar = extract();
    let bytes = 0;
    let downloaded = 0;
    let done = false;
    const finish = (partial?: string) => {
      if (done) return;
      done = true;
      input.destroy();
      gunzip.destroy();
      tar.destroy();
      resolve({ files, partial });
    };
    const fail = (e: Error) => {
      if (done) return;
      done = true;
      input.destroy();
      reject(e instanceof UserError ? e : new UserError("The repository download was cut off. Try again.", 502));
    };
    input.on("data", (c: Buffer) => {
      downloaded += c.length;
      if (downloaded > limits.download) finish(`Only the first ${Math.round(limits.download / 1_000_000)} MB of the repository were read.`);
    });
    tar.on("entry", (header, stream, next) => {
      // The first folder is "<repo>-<commit>/".
      const path = header.name.slice(header.name.indexOf("/") + 1);
      const keep = header.type === "file" && path && TEXT.test(path) && !SKIP_DIR.test(path) && (header.size ?? 0) <= (isLockfile(path) ? limits.fileBytes * 12 : limits.fileBytes);
      stream.on("end", next);
      if (!keep) return void stream.resume();
      const chunks: Buffer[] = [];
      stream.on("data", (c) => chunks.push(c as Buffer));
      stream.on("end", () => {
        if (done) return; // entries already unpacked when a limit was reached
        const buf = Buffer.concat(chunks);
        if (buf.includes(0)) return; // binary behind a text extension
        bytes += buf.length;
        files.push({ path, content: buf.toString("utf8").replace(/\r\n/g, "\n") });
        if (files.length >= limits.files) finish(`Only the first ${limits.files.toLocaleString("en")} text files were read.`);
        else if (bytes >= limits.bytes) finish(`Only the first ${Math.round(limits.bytes / 1_000_000)} MB of text were read.`);
      });
    });
    tar.on("finish", () => finish());
    input.on("error", fail);
    gunzip.on("error", fail);
    tar.on("error", fail);
    input.pipe(gunzip).pipe(tar);
  });
}
