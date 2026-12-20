"use client";

import { Suspense } from "react";
import DocPageInner from "./DocPageInner";

export default function DocPage() {
  return (
    <Suspense fallback={<main className="p-8">Loading…</main>}>
      <DocPageInner />
    </Suspense>
  );
}
