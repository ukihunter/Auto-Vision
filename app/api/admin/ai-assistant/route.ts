import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 },
      );
    }

    if (session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 },
      );
    }

    const conversations = await prisma.aIConversation.findMany({
      orderBy: {
        updatedAt: "desc",
      },

      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },

        messages: {
          orderBy: {
            createdAt: "asc",
          },

          select: {
              id: true,
  role: true,
  content: true,
  category: true,
  responseTime: true,
  decision: true,
  confidence: true,
  accuracy: true,
  createdAt: true,
          },
        },
      },
    });

    return NextResponse.json({
      conversations,
    });
    } catch (error) {
    console.error("Admin AI conversations error:", error);

    return NextResponse.json(
      {
        error: "Failed to load AI conversations",
        details: error instanceof Error ? error.message : String(error),
      },
      {
        status: 500,
      },
    );
  }
}