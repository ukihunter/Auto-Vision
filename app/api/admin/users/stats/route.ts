import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { UserStatus } from "@/generated/prisma/client";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [totalUsers, activeUsers, pendingUsers, suspendedUsers] =
      await Promise.all([
        prisma.user.count(),

        prisma.user.count({
          where: {
            status: UserStatus.ACTIVE,
          },
        }),

        prisma.user.count({
          where: {
            status: UserStatus.PENDING,
          },
        }),

        prisma.user.count({
          where: {
            status: UserStatus.SUSPENDED,
          },
        }),
      ]);

    return NextResponse.json({
      totalUsers,
      activeUsers,
      pendingUsers,
      suspendedUsers,
    });
  } catch (error) {
    console.error("GET /api/admin/users/stats:", error);

    return NextResponse.json(
      { error: "Failed to load user statistics" },
      { status: 500 },
    );
  }
}
