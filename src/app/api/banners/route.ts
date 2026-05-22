import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/banners - List banners
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const active = searchParams.get("active");

    const where: Record<string, unknown> = {};
    if (active === "true") {
      where.isActive = true;
    }

    const banners = await db.banner.findMany({
      where,
      orderBy: { sortOrder: "asc" },
    });

    return NextResponse.json(banners);
  } catch (error) {
    console.error("Error fetching banners:", error);
    return NextResponse.json(
      { error: "Failed to fetch banners" },
      { status: 500 }
    );
  }
}

// POST /api/banners - Create a banner
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageUrl, title, targetType, targetValue, sortOrder, isActive } =
      body;

    if (!imageUrl) {
      return NextResponse.json(
        { error: "imageUrl is required" },
        { status: 400 }
      );
    }

    const banner = await db.banner.create({
      data: {
        imageUrl,
        title: title || "",
        targetType: targetType || "none",
        targetValue: targetValue || "",
        sortOrder: sortOrder ?? 0,
        isActive: isActive ?? true,
      },
    });

    return NextResponse.json(banner, { status: 201 });
  } catch (error) {
    console.error("Error creating banner:", error);
    return NextResponse.json(
      { error: "Failed to create banner" },
      { status: 500 }
    );
  }
}
