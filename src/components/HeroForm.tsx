"use client";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { setStart } from "@/lib/start";
import { Button } from "./ui";

const TRY = [
  { label: "fastify #7446", url: "https://github.com/fastify/fastify/pull/7446" },
  { label: "hono #5795", url: "https://github.com/honojs/hono/pull/5795" },
];

export function HeroForm() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const go = (value: string) => {
    setStart(value);
    router.push(value === "sample" ? "/app/review" : `/app/review?url=${encodeURIComponent(value)}`);
  };
  return (
    <div>
      <form onSubmit={(e: FormEvent) => (e.preventDefault(), go(url.trim()))} className="flex flex-col gap-2 sm:flex-row">
        <input required value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Pull request link" placeholder="https://github.com/owner/repo/pull/123" autoComplete="off" spellCheck={false} className="field min-h-12 flex-1 text-base" />
        <Button type="submit" look="primary" className="min-h-12 px-6 text-base">
          Review
        </Button>
      </form>
      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span>Or try</span>
        {TRY.map((t) => (
          <button key={t.url} type="button" onClick={() => go(t.url)} className="min-h-8 font-semibold text-accent hover:text-accent-hi">
            {t.label}
          </button>
        ))}
        <button type="button" onClick={() => go("sample")} className="min-h-8 font-semibold text-accent hover:text-accent-hi">
          a change with planted bugs
        </button>
      </p>
    </div>
  );
}
