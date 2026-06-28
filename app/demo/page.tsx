import { calculateEstimate } from "@/lib/calculations";
import DemoLoader from "@/components/DemoLoader";

export default function DemoPage() {
  const estimate = calculateEstimate({
    address: "2847 Maple Grove Drive, Austin, TX 78745",
    squareFootage: 2200,
    roofType: "architectural",
    pitch: "medium",
    existingLayers: "1",
    complexity: "moderate",
    tearOff: true,
    includePermit: true,
    permitFee: 275,
    companyName: "Peak Roofing Solutions",
    companyPhone: "(512) 834-7701",
    companyEmail: "estimates@peakroofing.com",
    companyAddress: "4910 Burnet Rd Suite 200, Austin, TX 78756",
    licenseNumber: "TX-ROC-488321",
    manufacturerWarranty: "30-year",
    workmanshipWarranty: "10-year",
  });

  return <DemoLoader estimate={estimate} />;
}
