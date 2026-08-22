import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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
 * GET /api/admin/vehicles/:id
 */
export async function GET(
  _request: NextRequest,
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
 * PATCH /api/admin/vehicles/:id
 */
export async function PATCH(
  request: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  },
) {
  try {
    const { id } = await context.params;

    const body = await request.json();

    const {
      brand,
      model,
      year,
      price,
      mileage,
      fuel,
      transmission,
      bodyType,
      condition,
      status,
      image,
    } = body;

    // ---------------------------------------------------------
    // Check vehicle exists
    // ---------------------------------------------------------

    const existingVehicle = await prisma.vehicle.findUnique({
      where: { id },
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
    // Validate strings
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

        image: typeof image === "string" && image.trim() ? image.trim() : null,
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
 * DELETE /api/admin/vehicles/:id
 */
export async function DELETE(
  _request: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  },
) {
  try {
    const { id } = await context.params;

    // ---------------------------------------------------------
    // Check vehicle exists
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
    // Delete vehicle
    // ---------------------------------------------------------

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
