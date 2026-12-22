"use client";
/**
 * Everything a person makes with CodeLens stays in their own browser: reports
 * in IndexedDB, settings in localStorage. The server keeps nothing.
 */
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { ProviderId } from "@/ai/models";
import type { ScanReport } from "@/engine/scan";
import type { Policy, ReviewReport } from "@/engine/types";

const DB = "codelens";
type StoreName = "reviews" | "scans";
type Stored = { reviews: ReviewReport; scans: ScanReport };

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore("reviews", { keyPath: "id" });
      req.result.createObjectStore("scans", { keyPath: "key" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function tx<T>(store: StoreName, mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const t = db.transaction(store, mode);
      const req = run(t.objectStore(store));
      t.oncomplete = () => resolve(req.result);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    });
  } finally {
    db.close();
  }
}

const changed = new EventTarget();
const announce = () => changed.dispatchEvent(new Event("change"));

/** One scan is kept per repository: the latest. */
export const scanKey = (owner: string, repo: string) => `${owner}/${repo}`.toLowerCase();
export async function saveReview(r: ReviewReport) {
  await tx("reviews", "readwrite", (s) => s.put(r));
  announce();
}
export async function saveScan(r: ScanReport) {
  await tx("scans", "readwrite", (s) => s.put({ ...r, key: scanKey(r.owner, r.repo) }));
  announce();
}
export const getReview = (id: string) => tx<ReviewReport | undefined>("reviews", "readonly", (s) => s.get(id));
export const getScan = (owner: string, repo: string) => tx<ScanReport | undefined>("scans", "readonly", (s) => s.get(scanKey(owner, repo)));
export async function removeItem(store: StoreName, key: string) {
  await tx(store, "readwrite", (s) => s.delete(key) as IDBRequest<undefined>);
  announce();
}
export async function clearAll() {
  await tx("reviews", "readwrite", (s) => s.clear() as IDBRequest<undefined>);
  await tx("scans", "readwrite", (s) => s.clear() as IDBRequest<undefined>);
  announce();
}

/** Newest first. `null` while loading. */
export function useStored<K extends StoreName>(store: K): { items: Stored[K][] | null; failed: boolean } {
  const [items, setItems] = useState<Stored[K][] | null>(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    tx<Stored[K][]>(store, "readonly", (s) => s.getAll())
      .then((all) => setItems(all.sort((a, b) => b.createdAt.localeCompare(a.createdAt))))
      .catch(() => (setFailed(true), setItems([])));
  }, [store]);
  useEffect(() => {
    load();
    changed.addEventListener("change", load);
    return () => changed.removeEventListener("change", load);
  }, [load]);
  return { items, failed };
}

export interface Settings {
  provider: ProviderId;
  model: string;
  keys: Partial<Record<ProviderId, string>>;
  githubToken: string;
  /** Keep keys after the tab closes. Off by default. */
  remember: boolean;
  policy: Policy;
}
const DEFAULTS: Settings = { provider: "anthropic", model: "claude-opus-5-6", keys: {}, githubToken: "", remember: false, policy: {} };
const PLAIN = "codelens.settings";
const SECRET = "codelens.keys";

let cached: Settings | null = null;
const listeners = new Set<() => void>();
const parse = (text: string | null) => {
  try {
    return JSON.parse(text ?? "{}");
  } catch {
    return {};
  }
};
export function readSettings(): Settings {
  if (cached) return cached;
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const plain = parse(localStorage.getItem(PLAIN));
    const secret = parse((plain.remember ? localStorage : sessionStorage).getItem(SECRET));
    cached = { ...DEFAULTS, ...plain, keys: secret.keys ?? {}, githubToken: secret.githubToken ?? "" };
  } catch {
    cached = DEFAULTS; // storage blocked
  }
  return cached!;
}
export function writeSettings(patch: Partial<Settings>) {
  const next = { ...readSettings(), ...patch };
  cached = next;
  const { keys, githubToken, ...plain } = next;
  try {
    localStorage.setItem(PLAIN, JSON.stringify(plain));
    localStorage.removeItem(SECRET);
    sessionStorage.removeItem(SECRET);
    (next.remember ? localStorage : sessionStorage).setItem(SECRET, JSON.stringify({ keys, githubToken }));
  } catch {
    /* storage blocked: settings last until the page is closed */
  }
  listeners.forEach((l) => l());
}
export const useSettings = (): Settings =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    readSettings,
    () => DEFAULTS,
  );
