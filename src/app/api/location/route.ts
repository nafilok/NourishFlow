import { NextRequest, NextResponse } from "next/server";
import { reverseGeocodeCoordinates } from "@/lib/nearbyPlaces";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const latParam = request.nextUrl.searchParams.get("lat");
  const lngParam = request.nextUrl.searchParams.get("lng");

  const lat = Number(latParam);
  const lng = Number(lngParam);

  if (
    !latParam ||
    !lngParam ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return NextResponse.json(
      { error: "Koordinat tidak valid." },
      { status: 400 }
    );
  }

  const resolved = await reverseGeocodeCoordinates({ lat, lng });
  if (!resolved) {
    return NextResponse.json(
      { areaLabel: "", city: "", district: "" },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      areaLabel: resolved.areaLabel,
      city: resolved.city,
      district: resolved.district,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
