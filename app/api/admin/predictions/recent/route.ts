import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const predictions = await prisma.vehiclePrediction.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 4,
      select: {
        id: true,
        brand: true,
        model: true,
        priceMillions: true,
        reliability: true,
        createdAt: true,
        user: {
          select: {
            name: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: predictions,
    });
  } catch (error) {
    console.error("Failed to load recent predictions:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load recent predictions",
      },
      { status: 500 },
    );
  }
}
