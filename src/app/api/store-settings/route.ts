import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const defaultSettings = {
  storeName: "Toko Online",
  logoUrl: "",
  address: "",
  latitude: -6.2088,
  longitude: 106.8456,
  whatsappNumber: "6281234567890",
  shippingRatePerKm: 5000,
  shippingMaxRadiusKm: 10,
  openTime: "08:00",
  closeTime: "21:00",
  isOpenOverride: null,
  paymentInfo:
    "Transfer BCA: 123-456-7890 a.n. Toko Online\nQRIS tersedia",
};

// GET /api/store-settings - Get store settings
export async function GET() {
  try {
    let settings = await db.storeSettings.findFirst();

    if (!settings) {
      settings = await db.storeSettings.create({
        data: defaultSettings,
      });
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error fetching store settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch store settings" },
      { status: 500 }
    );
  }
}

// PUT /api/store-settings - Update store settings
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    let settings = await db.storeSettings.findFirst();

    if (!settings) {
      settings = await db.storeSettings.create({
        data: defaultSettings,
      });
    }

    const {
      storeName,
      logoUrl,
      address,
      latitude,
      longitude,
      whatsappNumber,
      shippingRatePerKm,
      shippingMaxRadiusKm,
      openTime,
      closeTime,
      isOpenOverride,
      paymentInfo,
    } = body;

    const updated = await db.storeSettings.update({
      where: { id: settings.id },
      data: {
        ...(storeName !== undefined && { storeName }),
        ...(logoUrl !== undefined && { logoUrl }),
        ...(address !== undefined && { address }),
        ...(latitude !== undefined && { latitude: Number(latitude) }),
        ...(longitude !== undefined && { longitude: Number(longitude) }),
        ...(whatsappNumber !== undefined && { whatsappNumber }),
        ...(shippingRatePerKm !== undefined && {
          shippingRatePerKm: Number(shippingRatePerKm),
        }),
        ...(shippingMaxRadiusKm !== undefined && {
          shippingMaxRadiusKm: Number(shippingMaxRadiusKm),
        }),
        ...(openTime !== undefined && { openTime }),
        ...(closeTime !== undefined && { closeTime }),
        ...(isOpenOverride !== undefined && { isOpenOverride }),
        ...(paymentInfo !== undefined && { paymentInfo }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating store settings:", error);
    return NextResponse.json(
      { error: "Failed to update store settings" },
      { status: 500 }
    );
  }
}
