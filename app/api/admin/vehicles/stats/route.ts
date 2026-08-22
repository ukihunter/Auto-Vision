import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [totalVehicles, activeVehicles, draftVehicles, archivedVehicles] =
      await Promise.all([
        prisma.vehicle.count(),

        prisma.vehicle.count({
          where: {
            status: "ACTIVE",
          },
        }),

        prisma.vehicle.count({
          where: {
            status: "DRAFT",
          },
        }),

        prisma.vehicle.count({
          where: {
            status: "ARCHIVED",
          },
        }),
      ]);

    return NextResponse.json({
      success: true,
      data: {
        totalVehicles,
        activeVehicles,
        draftVehicles,
        archivedVehicles,
      },
    });
  } catch (error) {
    console.error("GET /api/admin/stats error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch dashboard statistics",
      },
      {
        status: 500,
      },
    );
  }
}
