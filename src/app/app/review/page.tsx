import type { Metadata } from "next";
import { Suspense } from "react";
import { ReviewRunner } from "@/components/ReviewRunner";

export const metadata: Metadata = { title: "New review" };
export default function Page() {
  return (
    <Suspense>
      <ReviewRunner />
    </Suspense>
  );
}
