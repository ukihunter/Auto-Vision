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

export async function GET() {
  try {
    const vehicles = await prisma.vehicle.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      data: vehicles,
    });
  } catch (error) {
    console.error("GET /api/admin/vehicles error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch vehicles",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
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

    // ---------------------------------------------------------
    // Required numeric fields
    // ---------------------------------------------------------

    if (year === undefined || year === null || year === "") {
      return NextResponse.json(
        {
          success: false,
          message: "Year is required",
        },
        { status: 400 },
      );
    }

    if (price === undefined || price === null || price === "") {
      return NextResponse.json(
        {
          success: false,
          message: "Price is required",
        },
        { status: 400 },
      );
    }

    if (mileage === undefined || mileage === null || mileage === "") {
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
    // Create vehicle
    // ---------------------------------------------------------

    const vehicle = await prisma.vehicle.create({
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

    return NextResponse.json(
      {
        success: true,
        message: "Vehicle created successfully",
        data: vehicle,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/admin/vehicles error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create vehicle",
      },
      { status: 500 },
    );
  }
}
