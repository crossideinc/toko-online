import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { formatOrderMessage, generateWhatsAppUrl } from "@/lib/whatsapp";

// POST /api/whatsapp/generate-message - Generate WhatsApp message text for an order
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { order } = body;

    if (!order) {
      return NextResponse.json(
        { error: "order data is required" },
        { status: 400 }
      );
    }

    const settings = await db.storeSettings.findFirst();
    const storeName = settings?.storeName || "Toko Online";
    const waNumber = settings?.whatsappNumber || "6281234567890";

    const message = formatOrderMessage(order, storeName);
    const waUrl = generateWhatsAppUrl(waNumber, message);

    return NextResponse.json({ message, waUrl });
  } catch (error) {
    console.error("Error generating WhatsApp message:", error);
    return NextResponse.json(
      { error: "Failed to generate WhatsApp message" },
      { status: 500 }
    );
  }
}
