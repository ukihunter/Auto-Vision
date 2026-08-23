import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { cloudinary } from "@/lib/cloudinary";

const VALID_STATUSES = ["ACTIVE", "DRAFT", "ARCHIVED"] as const;

type VehicleStatus = (typeof VALID_STATUSES)[number];

function normalizeStatus(value: unknown): VehicleStatus {
  const normalized = String(value ?? "DRAFT")
    .trim()
    .toUpperCase();

  if (!VALID_STATUSES.includes(normalized as VehicleStatus)) {
    throw new Error(`Invalid vehicle status: ${value}`);
  }

  return normalized as VehicleStatus;
}

/**
 * GET /api/admin/vehicles/[id]
 */
export async function GET(
  request: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  },
) {
  try {
    const { id } = await context.params;

    const vehicle = await prisma.vehicle.findUnique({
      where: {
        id,
      },
    });

    if (!vehicle) {
      return NextResponse.json(
        {
          success: false,
          message: "Vehicle not found",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: vehicle,
    });
  } catch (error) {
    console.error("GET /api/admin/vehicles/[id] error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch vehicle",
      },
      { status: 500 },
    );
  }
}

/**
 * PATCH /api/admin/vehicles/[id]
 */
export async function PATCH(
  request: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  },
) {
  try {
    const { id } = await context.params;

    // ---------------------------------------------------------
    // Get existing vehicle
    // ---------------------------------------------------------

    const existingVehicle = await prisma.vehicle.findUnique({
      where: {
        id,
      },
    });

    if (!existingVehicle) {
      return NextResponse.json(
        {
          success: false,
          message: "Vehicle not found",
        },
        { status: 404 },
      );
    }

    // ---------------------------------------------------------
    // Read multipart/form-data
    // ---------------------------------------------------------

    const formData = await request.formData();

    const brand = formData.get("brand");
    const model = formData.get("model");
    const year = formData.get("year");
    const price = formData.get("price");
    const mileage = formData.get("mileage");
    const fuel = formData.get("fuel");
    const transmission = formData.get("transmission");
    const bodyType = formData.get("bodyType");
    const condition = formData.get("condition");
    const status = formData.get("status");
    const image = formData.get("image");
    const description = formData.get("description");

    // ---------------------------------------------------------
    // Required string fields
    // ---------------------------------------------------------

    if (typeof brand !== "string" || !brand.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Brand is required",
        },
        { status: 400 },
      );
    }

    if (typeof model !== "string" || !model.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Model is required",
        },
        { status: 400 },
      );
    }

    if (typeof fuel !== "string" || !fuel.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Fuel type is required",
        },
        { status: 400 },
      );
    }

    if (typeof transmission !== "string" || !transmission.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Transmission is required",
        },
        { status: 400 },
      );
    }

    if (typeof bodyType !== "string" || !bodyType.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Body type is required",
        },
        { status: 400 },
      );
    }

    if (typeof condition !== "string" || !condition.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Condition is required",
        },
        { status: 400 },
      );
    }
    if (typeof description !== "string" || !description.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Description is required",
        },
        { status: 400 },
      );
    }

    // ---------------------------------------------------------
    // Required numeric fields
    // ---------------------------------------------------------

    if (year === null || year === "") {
      return NextResponse.json(
        {
          success: false,
          message: "Year is required",
        },
        { status: 400 },
      );
    }

    if (price === null || price === "") {
      return NextResponse.json(
        {
          success: false,
          message: "Price is required",
        },
        { status: 400 },
      );
    }

    if (mileage === null || mileage === "") {
      return NextResponse.json(
        {
          success: false,
          message: "Mileage is required",
        },
        { status: 400 },
      );
    }

    // ---------------------------------------------------------
    // Parse numbers
    // ---------------------------------------------------------

    const parsedYear = Number(year);
    const parsedPrice = Number(price);
    const parsedMileage = Number(mileage);

    if (
      !Number.isInteger(parsedYear) ||
      parsedYear < 1900 ||
      parsedYear > new Date().getFullYear() + 1
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid vehicle year",
        },
        { status: 400 },
      );
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid vehicle price",
        },
        { status: 400 },
      );
    }

    if (!Number.isInteger(parsedMileage) || parsedMileage < 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid vehicle mileage",
        },
        { status: 400 },
      );
    }

    // ---------------------------------------------------------
    // Normalize status
    // ---------------------------------------------------------

    let normalizedStatus: VehicleStatus;

    try {
      normalizedStatus = normalizeStatus(status);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: `Invalid vehicle status: ${status}`,
        },
        { status: 400 },
      );
    }

    // ---------------------------------------------------------
    // Image handling
    // ---------------------------------------------------------

    let imageUrl = existingVehicle.image;

    // A new image was selected
    if (image instanceof File && image.size > 0) {
      // Validate type
      if (!image.type.startsWith("image/")) {
        return NextResponse.json(
          {
            success: false,
            message: "Vehicle image must be an image file",
          },
          { status: 400 },
        );
      }

      // Validate size
      const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

      if (image.size > MAX_IMAGE_SIZE) {
        return NextResponse.json(
          {
            success: false,
            message: "Vehicle image must be smaller than 5MB",
          },
          { status: 400 },
        );
      }

      // -------------------------------------------------------
      // Upload new image to Cloudinary
      // -------------------------------------------------------

      const bytes = await image.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const uploadResult = await new Promise<{
        secure_url: string;
        public_id: string;
      }>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "auto-vision/vehicles",
            resource_type: "image",
          },
          (error, result) => {
            if (error) {
              reject(error);
              return;
            }

            if (!result?.secure_url || !result.public_id) {
              reject(new Error("Cloudinary returned an invalid upload result"));
              return;
            }

            resolve({
              secure_url: result.secure_url,
              public_id: result.public_id,
            });
          },
        );

        uploadStream.end(buffer);
      });

      imageUrl = uploadResult.secure_url;

      // -------------------------------------------------------
      // Optional:
      // Delete old Cloudinary image
      //
      // We can add this later once we store public_id separately.
      // -------------------------------------------------------
    }

    // ---------------------------------------------------------
    // Update vehicle
    // ---------------------------------------------------------

    const vehicle = await prisma.vehicle.update({
      where: {
        id,
      },
      data: {
        brand: brand.trim(),
        model: model.trim(),
        year: parsedYear,
        price: parsedPrice,
        mileage: parsedMileage,
        fuel: fuel.trim(),
        transmission: transmission.trim(),
        bodyType: bodyType.trim(),
        condition: condition.trim(),
        status: normalizedStatus,
        image: imageUrl,
        description: description.trim(),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Vehicle updated successfully",
      data: vehicle,
    });
  } catch (error) {
    console.error("PATCH /api/admin/vehicles/[id] error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update vehicle",
      },
      { status: 500 },
    );
  }
}

/**
 * DELETE /api/admin/vehicles/[id]
 */
export async function DELETE(
  request: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  },
) {
  try {
    const { id } = await context.params;

    const existingVehicle = await prisma.vehicle.findUnique({
      where: {
        id,
      },
    });

    if (!existingVehicle) {
      return NextResponse.json(
        {
          success: false,
          message: "Vehicle not found",
        },
        { status: 404 },
      );
    }

    await prisma.vehicle.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Vehicle deleted successfully",
    });
  } catch (error) {
    console.error("DELETE /api/admin/vehicles/[id] error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete vehicle",
      },
      { status: 500 },
    );
  }
}
