import { EstimateData } from "@/lib/calculations";
import DemoLoader from "@/components/DemoLoader";

async function getDemoEstimate(): Promise<EstimateData> {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

  const res = await fetch(`${baseUrl}/api/webhook`, { cache: "no-store" });
  const json = await res.json();
  return json.estimate;
}

export default async function DemoPage() {
  const estimate = await getDemoEstimate();
  return <DemoLoader estimate={estimate} />;
}
