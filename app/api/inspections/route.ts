import { NextResponse } from "next/server";

import { inspectVehicleImages } from "@/lib/ai/vision-gemini";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const MAX_IMAGES = 5;

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function POST(request: Request) {
  try {
    // ---------------------------------------------------------
    // 1. Get logged-in user
    // ---------------------------------------------------------
    const currentUser = await auth();

    if (!currentUser?.user?.id) {
      return NextResponse.json(
        {
          error: "You must be logged in to perform an inspection.",
        },
        {
          status: 401,
        },
      );
    }

    // ---------------------------------------------------------
    // 2. Read uploaded images
    // ---------------------------------------------------------
    const formData = await request.formData();
    const files = formData.getAll("images");

    if (!files.length) {
      return NextResponse.json(
        {
          error: "Please upload at least one vehicle image.",
        },
        {
          status: 400,
        },
      );
    }

    if (files.length > MAX_IMAGES) {
      return NextResponse.json(
        {
          error: `You can upload a maximum of ${MAX_IMAGES} images.`,
        },
        {
          status: 400,
        },
      );
    }

    // ---------------------------------------------------------
    // 3. Validate and prepare images
    // ---------------------------------------------------------
    const images: {
      buffer: Buffer;
      mimeType: string;
    }[] = [];

    for (const file of files) {
      if (!(file instanceof File)) {
        return NextResponse.json(
          {
            error: "Invalid image upload.",
          },
          {
            status: 400,
          },
        );
      }

      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        return NextResponse.json(
          {
            error: "Only JPG, PNG and WEBP images are supported.",
          },
          {
            status: 400,
          },
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());

      images.push({
        buffer,
        mimeType: file.type,
      });
    }

    // ---------------------------------------------------------
    // 4. Send images to Gemini
    // ---------------------------------------------------------
    const result = await inspectVehicleImages(images);

    // ---------------------------------------------------------
    // 5. Extract summary if Gemini provides one
    // ---------------------------------------------------------
    let summary: string | null = null;

    if (
      result &&
      typeof result === "object" &&
      "summary" in result &&
      typeof result.summary === "string"
    ) {
      summary = result.summary;
    }

    // ---------------------------------------------------------
    // 6. Save successful inspection
    // ---------------------------------------------------------
    const inspection = await prisma.aIInspection.create({
      data: {
        userId: currentUser.user.id,
        userName: currentUser.user.name ?? null,

        inspector: "Gemini Vision AI",

        imageCount: images.length,

        summary,

        result,

        status: "COMPLETED",
      },
    });

    // ---------------------------------------------------------
    // 7. Return the same result to the user
    // ---------------------------------------------------------
    return NextResponse.json({
      result,
      inspectionId: inspection.id,
    });
  } catch (error) {
    console.error("Inspection API error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Vehicle inspection failed.",
      },
      {
        status: 500,
      },
    );
  }
}
