import { headers } from "next/headers";
import { calculateEstimate, SolarMeasurement } from "@/lib/calculations";
import DemoLoader from "@/components/DemoLoader";

async function getSolarMeasurement(baseUrl: string): Promise<SolarMeasurement | undefined> {
  try {
    const apiKey = process.env.SOLAR_API_KEY;
    if (!apiKey) return undefined;

    const address = "102 Bartlett Dr, North Wales, PA 19454";

    const geoRes = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`,
      { cache: "no-store" }
    );
    const geoData = await geoRes.json();
    if (!geoData.results?.length) return undefined;

    const { lat, lng } = geoData.results[0].geometry.location;

    const solarRes = await fetch(
      `https://solar.googleapis.com/v1/buildingInsights:findClosest?location.latitude=${lat}&location.longitude=${lng}&requiredQuality=LOW&key=${apiKey}`,
      { cache: "no-store" }
    );
    if (!solarRes.ok) return undefined;

    const solar = await solarRes.json();
    const potential = solar.solarPotential;
    const wholeRoof = potential.wholeRoofStats;
    const segments = potential.roofSegmentStats ?? [];

    const totalArea = segments.reduce((s: number, seg: { stats: { areaMeters2: number } }) => s + seg.stats.areaMeters2, 0);
    const weightedPitch =
      totalArea > 0
        ? segments.reduce((s: number, seg: { pitchDegrees: number; stats: { areaMeters2: number } }) => s + seg.pitchDegrees * seg.stats.areaMeters2, 0) / totalArea
        : 0;

    const pitchDeg = Math.round(weightedPitch * 10) / 10;
    const pitchRise =
      pitchDeg < 18 ? "3/12" : pitchDeg < 30 ? "6/12" : pitchDeg < 40 ? "9/12" : "12/12";

    const { year, month, day } = solar.imageryDate ?? {};
    const imageryDate =
      year && month && day
        ? new Date(year, month - 1, day).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
        : "Unknown";

    return {
      roofAreaFt2: Math.round(wholeRoof.areaMeters2 * 10.7639),
      groundFootprintFt2: Math.round(wholeRoof.groundAreaMeters2 * 10.7639),
      pitchDegrees: pitchDeg,
      pitchRise,
      segmentCount: segments.length,
      imageryDate,
      imageryQuality: solar.imageryQuality ?? "UNKNOWN",
      latitude: lat,
      longitude: lng,
      streetViewUrl: `${baseUrl}/api/image?type=streetview&lat=${lat}&lng=${lng}`,
      satelliteUrl: `${baseUrl}/api/image?type=satellite&lat=${lat}&lng=${lng}`,
    };
  } catch {
    return undefined;
  }
}

export default async function DemoPage() {
  const headersList = await headers();
  const host = headersList.get("host") ?? "localhost:3000";
  const proto = host.includes("localhost") ? "http" : "https";
  const baseUrl = `${proto}://${host}`;

  const solarMeasurement = await getSolarMeasurement(baseUrl);

  const pitchCategory = solarMeasurement
    ? solarMeasurement.pitchDegrees < 18
      ? ("low" as const)
      : solarMeasurement.pitchDegrees < 30
      ? ("medium" as const)
      : solarMeasurement.pitchDegrees < 40
      ? ("steep" as const)
      : ("very-steep" as const)
    : ("medium" as const);

  const complexityCategory = solarMeasurement
    ? solarMeasurement.segmentCount <= 2
      ? ("simple" as const)
      : solarMeasurement.segmentCount <= 5
      ? ("moderate" as const)
      : ("complex" as const)
    : ("moderate" as const);

  const squareFootage = solarMeasurement?.groundFootprintFt2 ?? 1850;

  const estimate = calculateEstimate(
    {
      address: "102 Bartlett Dr, North Wales, PA 19454",
      squareFootage,
      roofType: "architectural",
      pitch: pitchCategory,
      existingLayers: "1",
      complexity: complexityCategory,
      tearOff: true,
      includePermit: true,
      permitFee: 350,
      companyName: "Peak Roofing Solutions",
      companyPhone: "(215) 555-0187",
      companyEmail: "estimates@peakroofing.com",
      companyAddress: "800 N Broad St, Lansdale, PA 19446",
      licenseNumber: "PA-HIC-107432",
      manufacturerWarranty: "30-year",
      workmanshipWarranty: "10-year",
    },
    solarMeasurement
  );

  return <DemoLoader estimate={estimate} />;
}
