"use client";
import { RotateCw } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ReportView } from "@/components/ReportView";
import { Button, Empty, LinkButton } from "@/components/ui";
import type { ReviewReport } from "@/engine/types";
import { setStart } from "@/lib/start";
import { getReview } from "@/lib/store";

export default function Review() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [report, setReport] = useState<ReviewReport | null | undefined>(undefined);
  useEffect(() => {
    getReview(id).then((r) => setReport(r ?? null)).catch(() => setReport(null));
  }, [id]);
  if (report === undefined) return null;
  if (!report)
    return (
      <Empty title="This review is not in this browser" action={<LinkButton href="/app/reviews">See your reviews</LinkButton>}>
        Reports are saved only where they were made. To open one elsewhere, use its share link.
      </Empty>
    );
  return (
    <ReportView
      report={report}
      actions={
        report.target.url && (
          <Button
            onClick={() => {
              setStart(report.target.url!);
              router.push("/app/review");
            }}
          >
            <RotateCw aria-hidden="true" /> Review again
          </Button>
        )
      }
    />
  );
}
