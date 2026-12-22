"use client";
import { RotateCw } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ScanView } from "@/components/ScanView";
import { Button, Empty, PageHead, seconds, when } from "@/components/ui";
import type { ScanReport } from "@/engine/scan";
import { setStart } from "@/lib/start";
import { getScan } from "@/lib/store";

export default function Repo() {
  const { owner, repo } = useParams<{ owner: string; repo: string }>();
  const router = useRouter();
  const [scan, setScan] = useState<ScanReport | null | undefined>(undefined);
  useEffect(() => {
    getScan(owner, repo).then((s) => setScan(s ?? null)).catch(() => setScan(null));
  }, [owner, repo]);
  const again = () => {
    setStart(`${owner}/${repo}`);
    router.push("/app/repos");
  };
  if (scan === undefined) return null;
  if (!scan)
    return (
      <Empty title={`${owner}/${repo} has not been scanned here`} action={<Button look="primary" onClick={again}>Scan it now</Button>}>
        Scans are kept only in the browser that ran them.
      </Empty>
    );
  return (
    <div>
      <PageHead
        title={`${scan.owner}/${scan.repo}`}
        actions={
          <Button onClick={again}>
            <RotateCw aria-hidden="true" /> Scan again
          </Button>
        }
      >
        Scanned {when(scan.createdAt)} in {seconds(scan.durationMs)}
      </PageHead>
      <ScanView scan={scan} />
    </div>
  );
}
