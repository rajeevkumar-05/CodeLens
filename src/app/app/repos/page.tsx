"use client";
import { Trash2 } from "lucide-react";
import Link from "next/link";
import { ScanForm } from "@/components/ScanForm";
import { PageHead, when } from "@/components/ui";
import { removeItem, scanKey, useStored } from "@/lib/store";

export default function Repos() {
  const { items } = useStored("scans");
  return (
    <div>
      <PageHead title="Repositories">Grades a whole repository, maps how its files depend on each other, and checks its pipeline and packages.</PageHead>
      <ScanForm />
      {items && items.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-semibold">Scanned</h2>
          <ul className="card divide-y divide-line">
            {items.map((s) => (
              <li key={s.id} className="relative flex flex-wrap items-center gap-x-8 gap-y-1 px-5 py-3.5 pr-14 hover:bg-raised/50">
                <div className="min-w-0 flex-1 basis-56">
                  <Link href={`/app/repos/${s.owner}/${s.repo}`} className="block truncate font-semibold text-hi after:absolute after:inset-0">
                    {s.owner}/{s.repo}
                  </Link>
                  <span className="text-[13px] text-low">
                    {s.lines.toLocaleString("en")} lines, scanned {when(s.createdAt)}
                  </span>
                </div>
                <span className="text-sm">
                  Health <b className="text-hi">{s.health.grade}</b>
                </span>
                <span className="text-sm">
                  Posture <b className="text-hi">{s.posture.grade}</b>
                </span>
                <span className="text-sm">
                  <b className="num text-hi">{s.vulnerabilities.length}</b> advisories
                </span>
                <button type="button" onClick={() => confirm(`Remove the scan of ${s.owner}/${s.repo} from the browser?`) && removeItem("scans", scanKey(s.owner, s.repo))} aria-label={`Remove scan of ${s.owner}/${s.repo}`} className="absolute right-3 top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-low hover:bg-raised hover:text-critical">
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
