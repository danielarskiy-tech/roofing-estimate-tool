"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { EstimateData } from "@/lib/calculations";

export default function DemoLoader({ estimate }: { estimate: EstimateData }) {
  const router = useRouter();

  useEffect(() => {
    sessionStorage.setItem("estimate", JSON.stringify(estimate));
    router.replace("/estimate");
  }, [estimate, router]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <p className="text-slate-500 text-sm">Loading demo…</p>
    </div>
  );
}
