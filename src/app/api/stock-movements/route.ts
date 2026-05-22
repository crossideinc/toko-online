import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/stock-movements - List stock movements
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");

    const where: Record<string, unknown> = {};
    if (productId) {
      where.productId = productId;
    }

    const movements = await db.stockMovement.findMany({
      where,
      include: {
        product: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(movements);
  } catch (error) {
    console.error("Error fetching stock movements:", error);
    return NextResponse.json(
      { error: "Failed to fetch stock movements" },
      { status: 500 }
    );
  }
}

// POST /api/stock-movements - Create a stock movement
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, type, qty, note, relatedOrderId } = body;

    if (!productId || !type || qty === undefined) {
      return NextResponse.json(
        { error: "productId, type, and qty are required" },
        { status: 400 }
      );
    }

    const validTypes = ["in", "out", "adjustment"];
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { error: "type must be 'in', 'out', or 'adjustment'" },
        { status: 400 }
      );
    }

    const product = await db.product.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    // Calculate new stock
    let newStock = product.stock;
    switch (type) {
      case "in":
        newStock = product.stock + Number(qty);
        break;
      case "out":
        newStock = Math.max(0, product.stock - Number(qty));
        break;
      case "adjustment":
        newStock = Number(qty); // adjustment sets the absolute value
        break;
    }

    // Use transaction to ensure atomicity
    const movement = await db.$transaction(async (tx) => {
      const movement = await tx.stockMovement.create({
        data: {
          productId,
          type,
          qty: Number(qty),
          note: note || "",
          relatedOrderId: relatedOrderId || null,
        },
        include: {
          product: true,
        },
      });

      await tx.product.update({
        where: { id: productId },
        data: { stock: newStock },
      });

      return movement;
    });

    return NextResponse.json(movement, { status: 201 });
  } catch (error) {
    console.error("Error creating stock movement:", error);
    return NextResponse.json(
      { error: "Failed to create stock movement" },
      { status: 500 }
    );
  }
}
