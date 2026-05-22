import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateOrderCode } from "@/lib/order-code";
import { formatOrderMessage, generateWhatsAppUrl } from "@/lib/whatsapp";

// GET /api/orders - List orders
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const where: Record<string, unknown> = {};
    if (status) {
      where.status = status;
    }

    const orders = await db.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

// POST /api/orders - Create a new order
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      customerName,
      customerPhone,
      customerAddress,
      customerLatitude,
      customerLongitude,
      deliveryType,
      distanceKm,
      shippingFee,
      items,
    } = body;

    if (!customerName || !customerAddress || !items || items.length === 0) {
      return NextResponse.json(
        { error: "customerName, customerAddress, and items are required" },
        { status: 400 }
      );
    }

    // Validate products exist and get current prices
    const productIds = items.map(
      (item: { productId: string }) => item.productId
    );
    const products = await db.product.findMany({
      where: { id: { in: productIds } },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));

    // Calculate totals
    let subtotal = 0;
    let discountTotal = 0;
    const orderItemsData = [];

    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product) {
        return NextResponse.json(
          { error: `Product ${item.productId} not found` },
          { status: 400 }
        );
      }

      // Check if discount is still valid
      const now = new Date();
      const hasValidDiscount =
        product.discountPrice !== null &&
        product.discountPrice !== undefined &&
        (product.discountEndsAt === null || product.discountEndsAt > now);

      const unitPrice = product.price;
      const unitDiscountPrice = hasValidDiscount ? product.discountPrice : null;
      const effectivePrice = unitDiscountPrice ?? unitPrice;
      const lineTotal = effectivePrice * item.qty;

      subtotal += unitPrice * item.qty;
      if (unitDiscountPrice !== null) {
        discountTotal += (unitPrice - unitDiscountPrice) * item.qty;
      }

      orderItemsData.push({
        productId: item.productId,
        productNameSnapshot: product.name,
        qty: item.qty,
        unitPrice,
        unitDiscountPrice,
        lineTotal,
      });
    }

    const finalShippingFee = shippingFee ?? 0;
    const grandTotal = subtotal - discountTotal + finalShippingFee;
    const orderCode = generateOrderCode();

    // Generate WhatsApp message
    const orderForMessage = {
      orderCode,
      customerName,
      customerPhone: customerPhone || "",
      customerAddress,
      deliveryType: deliveryType || "delivery",
      distanceKm: distanceKm ?? 0,
      shippingFee: finalShippingFee,
      subtotal,
      discountTotal,
      grandTotal,
      items: orderItemsData,
    };

    const storeSettings = await db.storeSettings.findFirst();
    const storeName = storeSettings?.storeName || "Toko Online";
    const waMessage = formatOrderMessage(orderForMessage, storeName);
    const waNumber = storeSettings?.whatsappNumber || "6281234567890";
    const waUrl = generateWhatsAppUrl(waNumber, waMessage);

    const order = await db.order.create({
      data: {
        orderCode,
        customerName,
        customerPhone: customerPhone || "",
        customerAddress,
        customerLatitude: customerLatitude ?? null,
        customerLongitude: customerLongitude ?? null,
        deliveryType: deliveryType || "delivery",
        distanceKm: distanceKm ?? 0,
        shippingFee: finalShippingFee,
        subtotal,
        discountTotal,
        grandTotal,
        waMessage,
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    return NextResponse.json({ order, waUrl }, { status: 201 });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}
