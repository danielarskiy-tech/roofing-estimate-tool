import { NextRequest, NextResponse } from "next/server";
import { FormInputs, SolarMeasurement, calculateEstimate } from "@/lib/calculations";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { solarMeasurement, ...inputs }: FormInputs & { solarMeasurement?: SolarMeasurement } = body;

    const estimate = calculateEstimate(inputs as FormInputs, solarMeasurement);

    return NextResponse.json({ success: true, estimate });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to generate estimate" },
      { status: 400 }
    );
  }
}

export async function GET() {
  const demoInputs: FormInputs = {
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
  };

  const estimate = calculateEstimate(demoInputs);

  return NextResponse.json({ success: true, estimate });
}
