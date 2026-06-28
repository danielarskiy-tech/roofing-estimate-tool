import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const type = searchParams.get("type");
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");

  if (!lat || !lng || !type) {
    return NextResponse.json({ error: "Missing params" }, { status: 400 });
  }

  const apiKey = process.env.SOLAR_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "API key not configured" }, { status: 500 });
  }

  let googleUrl: string;

  if (type === "streetview") {
    googleUrl = `https://maps.googleapis.com/maps/api/streetview?size=800x500&location=${lat},${lng}&fov=90&pitch=5&key=${apiKey}`;
  } else if (type === "satellite") {
    googleUrl = `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=20&size=800x500&maptype=satellite&key=${apiKey}`;
  } else {
    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  }

  const imgRes = await fetch(googleUrl);
  if (!imgRes.ok) {
    return NextResponse.json({ error: "Failed to fetch image" }, { status: 502 });
  }

  const buffer = await imgRes.arrayBuffer();
  const contentType = imgRes.headers.get("content-type") ?? "image/jpeg";

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=86400",
    },
  });
}
