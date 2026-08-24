import { NextResponse } from "next/server";

import { inspectVehicleImages } from "@/lib/ai/vision-gemini";

export const runtime = "nodejs";

const MAX_IMAGES = 5;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export async function POST(request: Request) {
  try {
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

    const images = [];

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
            error:
              "Only JPG, PNG and WEBP images are supported.",
          },
          {
            status: 400,
          },
        );
      }

      const buffer = Buffer.from(
        await file.arrayBuffer(),
      );

      images.push({
        buffer,
        mimeType: file.type,
      });
    }

    const result = await inspectVehicleImages(images);

    return NextResponse.json({
      result,
    });
  } catch (error) {
    console.error("Inspection API error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Vehicle inspection failed.",
      },
      {
        status: 500,
      },
    );
  }
}