import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateSlug } from "@/lib/slug";

// GET /api/products - List all active products
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const featured = searchParams.get("featured");
    const active = searchParams.get("active");

    const where: Record<string, unknown> = {};

    if (active !== "false") {
      where.isActive = true;
    }

    if (category) {
      where.category = {
        slug: category,
      };
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (featured === "true") {
      where.isFeatured = true;
    }

    const products = await db.product.findMany({
      where,
      include: {
        category: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

// POST /api/products - Create a product
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      description,
      categoryId,
      price,
      discountPrice,
      discountEndsAt,
      stock,
      isActive,
      isFeatured,
      imageUrl,
      slug,
    } = body;

    if (!name || !categoryId || price === undefined) {
      return NextResponse.json(
        { error: "name, categoryId, and price are required" },
        { status: 400 }
      );
    }

    const productSlug = slug || generateSlug(name);

    // Check for slug uniqueness
    const existing = await db.product.findUnique({
      where: { slug: productSlug },
    });
    if (existing) {
      return NextResponse.json(
        { error: "A product with this slug already exists" },
        { status: 409 }
      );
    }

    const product = await db.product.create({
      data: {
        name,
        slug: productSlug,
        description: description || "",
        categoryId,
        price: Number(price),
        discountPrice: discountPrice ? Number(discountPrice) : null,
        discountEndsAt: discountEndsAt ? new Date(discountEndsAt) : null,
        stock: stock ?? 0,
        isActive: isActive ?? true,
        isFeatured: isFeatured ?? false,
        imageUrl: imageUrl || "",
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("Error creating product:", error);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}
