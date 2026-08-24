import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [totalInspections, completedInspections, failedInspections] =
      await Promise.all([
        prisma.aIInspection.count(),

        prisma.aIInspection.count({
          where: {
            status: "COMPLETED",
          },
        }),

        prisma.aIInspection.count({
          where: {
            status: "FAILED",
          },
        }),
      ]);

    return NextResponse.json({
      success: true,
      data: {
        totalInspections,
        completedInspections,
        failedInspections,
      },
    });
  } catch (error) {
    console.error("Failed to load inspection statistics:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load inspection statistics",
      },
      {
        status: 500,
      },
    );
  }
}
