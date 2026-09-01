import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const predictionCount = await prisma.vehiclePrediction.count();

    return NextResponse.json({
      success: true,
      data: {
        predictionCount,
      },
    });
  } catch (error) {
    console.error("Failed to load prediction statistics:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load prediction statistics",
      },
      { status: 500 },
    );
  }
}
