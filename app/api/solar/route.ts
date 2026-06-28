import { NextRequest, NextResponse } from "next/server";

export interface SolarSegment {
  pitchDegrees: number;
  azimuthDegrees: number;
  areaMeters2: number;
  areaFt2: number;
}

export interface SolarData {
  roofAreaFt2: number;
  groundFootprintFt2: number;
  pitchDegrees: number;
  pitchCategory: "low" | "medium" | "steep" | "very-steep";
  pitchRise: string;
  complexityCategory: "simple" | "moderate" | "complex";
  segmentCount: number;
  segments: SolarSegment[];
  imageryDate: string;
  imageryQuality: string;
  latitude: number;
  longitude: number;
  streetViewUrl: string;
  satelliteUrl: string;
}

function degreesToPitchCategory(deg: number): {
  category: "low" | "medium" | "steep" | "very-steep";
  rise: string;
} {
  if (deg < 18) return { category: "low", rise: "3/12" };
  if (deg < 30) return { category: "medium", rise: "6/12" };
  if (deg < 40) return { category: "steep", rise: "9/12" };
  return { category: "very-steep", rise: "12/12" };
}

function segmentsToComplexity(count: number): "simple" | "moderate" | "complex" {
  if (count <= 2) return "simple";
  if (count <= 5) return "moderate";
  return "complex";
}

export async function GET(req: NextRequest) {
  const address = req.nextUrl.searchParams.get("address");
  if (!address) {
    return NextResponse.json({ error: "Address is required" }, { status: 400 });
  }

  const apiKey = process.env.SOLAR_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Solar API key not configured" }, { status: 500 });
  }

  // Step 1: Geocode the address
  const geoRes = await fetch(
    `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`
  );
  const geoData = await geoRes.json();

  if (!geoData.results?.length) {
    return NextResponse.json({ error: "Address not found" }, { status: 404 });
  }

  const { lat, lng } = geoData.results[0].geometry.location;

  // Step 2: Call Google Solar API
  const solarRes = await fetch(
    `https://solar.googleapis.com/v1/buildingInsights:findClosest?location.latitude=${lat}&location.longitude=${lng}&requiredQuality=LOW&key=${apiKey}`
  );

  if (!solarRes.ok) {
    const err = await solarRes.json();
    return NextResponse.json(
      { error: err.error?.message ?? "Solar API error" },
      { status: solarRes.status }
    );
  }

  const solar = await solarRes.json();
  const potential = solar.solarPotential;
  const wholeRoof = potential.wholeRoofStats;

  // Convert segments
  const segments: SolarSegment[] = (potential.roofSegmentStats ?? []).map(
    (seg: { pitchDegrees: number; azimuthDegrees: number; stats: { areaMeters2: number } }) => ({
      pitchDegrees: Math.round(seg.pitchDegrees * 10) / 10,
      azimuthDegrees: Math.round(seg.azimuthDegrees),
      areaMeters2: seg.stats.areaMeters2,
      areaFt2: Math.round(seg.stats.areaMeters2 * 10.7639),
    })
  );

  // Dominant pitch = weighted average by area
  const totalArea = segments.reduce((s, seg) => s + seg.areaMeters2, 0);
  const weightedPitch =
    totalArea > 0
      ? segments.reduce((s, seg) => s + seg.pitchDegrees * seg.areaMeters2, 0) / totalArea
      : 0;

  const { category: pitchCategory, rise: pitchRise } = degreesToPitchCategory(weightedPitch);

  const { year, month, day } = solar.imageryDate ?? {};
  const imageryDate =
    year && month && day
      ? new Date(year, month - 1, day).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "Unknown";

  const baseUrl = req.nextUrl.origin;

  const result: SolarData = {
    roofAreaFt2: Math.round(wholeRoof.areaMeters2 * 10.7639),
    groundFootprintFt2: Math.round(wholeRoof.groundAreaMeters2 * 10.7639),
    pitchDegrees: Math.round(weightedPitch * 10) / 10,
    pitchCategory,
    pitchRise,
    complexityCategory: segmentsToComplexity(segments.length),
    segmentCount: segments.length,
    segments,
    imageryDate,
    imageryQuality: solar.imageryQuality ?? "UNKNOWN",
    latitude: lat,
    longitude: lng,
    streetViewUrl: `${baseUrl}/api/image?type=streetview&lat=${lat}&lng=${lng}`,
    satelliteUrl: `${baseUrl}/api/image?type=satellite&lat=${lat}&lng=${lng}`,
  };

  return NextResponse.json({ success: true, data: result });
}
