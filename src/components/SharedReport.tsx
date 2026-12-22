"use client";
import { useEffect, useState } from "react";
import type { ReviewReport } from "@/engine/types";
import { unpackReport } from "@/lib/client";
import { ReportView } from "./ReportView";
import { Empty, LinkButton, Notice } from "./ui";

export function SharedReport() {
  const [report, setReport] = useState<ReviewReport | null | undefined>(undefined);
  useEffect(() => {
    const read = () => unpackReport(location.hash.slice(1)).then(setReport).catch(() => setReport(null));
    void read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-20 pt-10 sm:px-8">
      {report === null && (
        <Empty title="This link does not hold a full report" action={<LinkButton href="/app/review" look="primary">Review a pull request</LinkButton>}>
          The report travels inside the link, so a link that was cut short cannot be opened. Ask for it again, or for the exported file.
        </Empty>
      )}
      {report && (
        <>
          <div className="mb-6">
            <Notice>Someone shared this report through its link. CodeLens did not check that it is unchanged, so run the review yourself if it matters.</Notice>
          </div>
          <ReportView report={report} readOnly />
        </>
      )}
    </div>
  );
}
