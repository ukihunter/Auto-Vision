import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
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
      predictions: predictions.map((prediction) => ({
        ...prediction,

        // Prisma Decimal cannot be returned directly as JSON.
        price: Number(prediction.price),
        priceMillions: Number(prediction.priceMillions),
        minPrice: Number(prediction.minPrice),
        maxPrice: Number(prediction.maxPrice),
        minPriceMillions: Number(prediction.minPriceMillions),
        maxPriceMillions: Number(prediction.maxPriceMillions),

        intervalHalfWidthPercent: Number(prediction.intervalHalfWidthPercent),

        testMAPE: Number(prediction.testMAPE),
        testR2: Number(prediction.testR2),

        createdAt: prediction.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Failed to fetch vehicle predictions:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch prediction records.",
      },
      {
        status: 500,
      },
    );
  }
}
