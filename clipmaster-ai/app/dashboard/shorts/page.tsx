import { Suspense } from "react";
import { ShortsGenerator } from "@/components/dashboard/ShortsGenerator";

export default function ShortsPage() {
  return (
    <Suspense>
      <ShortsGenerator />
    </Suspense>
  );
}
