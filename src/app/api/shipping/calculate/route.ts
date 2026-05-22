import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { calculateDistance } from "@/lib/haversine";

// POST /api/shipping/calculate - Calculate shipping cost
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customerLat, customerLng } = body;

    if (
      customerLat === undefined ||
      customerLng === undefined ||
      isNaN(Number(customerLat)) ||
      isNaN(Number(customerLng))
    ) {
      return NextResponse.json(
        { error: "customerLat and customerLng are required" },
        { status: 400 }
      );
    }

    const settings = await db.storeSettings.findFirst();
    if (!settings) {
      return NextResponse.json(
        { error: "Store settings not configured" },
        { status: 500 }
      );
    }

    const lat = Number(customerLat);
    const lng = Number(customerLng);

    const distanceKm = calculateDistance(
      settings.latitude,
      settings.longitude,
      lat,
      lng
    );

    const isWithinRadius = distanceKm <= settings.shippingMaxRadiusKm;
    const shippingFee = isWithinRadius
      ? Math.round(distanceKm * settings.shippingRatePerKm)
      : 0;

    return NextResponse.json({
      distanceKm: Math.round(distanceKm * 10) / 10,
      shippingFee,
      maxRadius: settings.shippingMaxRadiusKm,
      isWithinRadius,
    });
  } catch (error) {
    console.error("Error calculating shipping:", error);
    return NextResponse.json(
      { error: "Failed to calculate shipping" },
      { status: 500 }
    );
  }
}
