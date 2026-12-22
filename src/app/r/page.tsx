import type { Metadata } from "next";
import { SharedReport } from "@/components/SharedReport";
import { SiteChrome } from "@/components/SiteChrome";

export const metadata: Metadata = { title: "Shared report", robots: { index: false } };
export default function Page() {
  return (
    <SiteChrome>
      <SharedReport />
    </SiteChrome>
  );
}
