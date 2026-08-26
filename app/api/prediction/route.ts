import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized",
        },
        { status: 401 },
      );
    }

    const predictions = await prisma.vehiclePrediction.findMany({
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        userId: true,

        brand: true,
        model: true,
        year: true,
        mileage: true,
        fuelType: true,
        transmission: true,
        engineCapacity: true,
        condition: true,

        price: true,
        priceMillions: true,
        minPrice: true,
        maxPrice: true,
        minPriceMillions: true,
        maxPriceMillions: true,

        reliability: true,
        reliabilityNote: true,
        similarVehiclesInTrainingData: true,

        intervalBasis: true,
        intervalHalfWidthPercent: true,

        modelName: true,
        modelType: true,
        testMAPE: true,
        testR2: true,

        createdAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      predictions,
    });
  } catch (error) {
    console.error("[admin/predictions] GET error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch prediction records.",
      },
      { status: 500 },
    );
  }
}
