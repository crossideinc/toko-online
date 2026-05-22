import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/orders/[id] - Get single order with items
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const order = await db.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error("Error fetching order:", error);
    return NextResponse.json(
      { error: "Failed to fetch order" },
      { status: 500 }
    );
  }
}

// PATCH /api/orders/[id] - Update order status
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    const validStatuses = ["pending", "confirmed", "delivered", "cancelled"];
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Valid status is required (pending/confirmed/delivered/cancelled)" },
        { status: 400 }
      );
    }

    const existing = await db.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // When status changes to "confirmed", reduce product stock and create stock movement records
    if (status === "confirmed" && existing.status !== "confirmed") {
      await db.$transaction(async (tx) => {
        // Update order status
        await tx.order.update({
          where: { id },
          data: { status },
        });

        // Reduce stock for each item
        for (const item of existing.items) {
          const product = await tx.product.findUnique({
            where: { id: item.productId },
          });

          if (!product) continue;

          const newStock = Math.max(0, product.stock - item.qty);

          await tx.product.update({
            where: { id: item.productId },
            data: { stock: newStock },
          });

          // Create stock movement record
          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              type: "out",
              qty: item.qty,
              note: `Order ${existing.orderCode} confirmed`,
              relatedOrderId: existing.id,
            },
          });
        }
      });
    } else {
      // Just update the status
      await db.order.update({
        where: { id },
        data: { status },
      });
    }

    // Fetch updated order
    const updatedOrder = await db.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error("Error updating order status:", error);
    return NextResponse.json(
      { error: "Failed to update order status" },
      { status: 500 }
    );
  }
}
