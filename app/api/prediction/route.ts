import { NextResponse } from "next/server";
import { spawn } from "child_process";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import fs from "node:fs";
import path from "node:path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* ============================================================
   TYPES
============================================================ */

type PredictionRequest = {
  brand: string;
  model: string;
  year: number | string;
  mileage: number | string;
  fuelType: string;
  transmission: string;
  engineCapacity: number | string;
  condition: string;
};

type PythonPrediction = {
  success: boolean;

  prediction?: {
    price: number;
    priceMillions: number;

    minPrice: number;
    maxPrice: number;

    minPriceMillions: number;
    maxPriceMillions: number;

    reliability: string;
    reliabilityNote: string;

    similarVehiclesInTrainingData: number;

    intervalBasis?: string;

    intervalHalfWidthPercent: number;
  };

  vehicle?: {
    brand: string;
    model: string;
    year: number;
    mileage: number;
    fuelType: string;
    transmission: string;
    engineCapacity: number;
    condition: string;
  };

  model?: {
    name: string;
    type: string;
    testMAPE: number;
    testR2: number;
  };

  error?: string;
};

/* ============================================================
   RUN PYTHON PREDICTION
============================================================ */

function runPythonPrediction(args: string[]): Promise<PythonPrediction> {
  return new Promise((resolve, reject) => {
    const mlDirectory = path.join(process.cwd(), "ml");

    const pythonCandidates = [
      path.join(mlDirectory, ".venv", "Scripts", "python.exe"),

      path.join(mlDirectory, "venv", "Scripts", "python.exe"),
    ];

    const pythonExecutable = pythonCandidates.find((filePath) =>
      fs.existsSync(filePath),
    );

    if (!pythonExecutable) {
      reject(
        new Error(
          `Python virtual environment not found.\nExpected one of:\n${pythonCandidates.join(
            "\n",
          )}`,
        ),
      );

      return;
    }

    const pythonScript = path.join(mlDirectory, "predict.py");

    if (!fs.existsSync(pythonScript)) {
      reject(new Error(`Python prediction script not found: ${pythonScript}`));

      return;
    }

    console.log("==================================================");
    console.log("[prediction] Starting Python prediction");
    console.log("[prediction] Working directory:", mlDirectory);
    console.log("[prediction] Python:", pythonExecutable);
    console.log("[prediction] Script:", pythonScript);
    console.log("[prediction] Arguments:", args);
    console.log("==================================================");

    const python = spawn(pythonExecutable, [pythonScript, ...args], {
      cwd: mlDirectory,
      windowsHide: true,
    });

    let stdout = "";
    let stderr = "";

    python.stdout.on("data", (data: Buffer) => {
      stdout += data.toString();
    });

    python.stderr.on("data", (data: Buffer) => {
      stderr += data.toString();
    });

    python.on("error", (error) => {
      console.error("[prediction] Failed to start Python:", error);

      reject(error);
    });

    python.on("close", (code) => {
      console.log("[prediction] Python exit code:", code);

      if (stdout) {
        console.log("[prediction] Python stdout:", stdout);
      }

      if (stderr) {
        console.error("[prediction] Python stderr:", stderr);
      }

      if (code !== 0) {
        reject(
          new Error(stderr.trim() || `Python process exited with code ${code}`),
        );

        return;
      }

      const output = stdout.trim();

      if (!output) {
        reject(new Error("Python prediction returned an empty response."));

        return;
      }

      try {
        const result = JSON.parse(output) as PythonPrediction;

        resolve(result);
      } catch {
        console.error("[prediction] Invalid Python JSON:", output);

        reject(new Error("Python prediction returned invalid JSON."));
      }
    });
  });
}

/* ============================================================
   GET
   Fetch prediction history
============================================================ */

export async function GET() {
  console.log("[prediction] GET /api/prediction");

  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized",
        },
        {
          status: 401,
        },
      );
    }

    /*
     * IMPORTANT:
     *
     * This returns all VehiclePrediction records.
     *
     * If you later want normal users to see only their own
     * predictions, change this to:
     *
     * where: {
     *   userId: session.user.id,
     * }
     *
     * For the ADMIN prediction dashboard, we currently
     * return all prediction records.
     */

    const predictions = await prisma.vehiclePrediction.findMany({
      orderBy: {
        createdAt: "desc",
      },

      select: {
        id: true,
        userId: true,

        /* Vehicle */

        brand: true,
        model: true,
        year: true,
        mileage: true,
        fuelType: true,
        transmission: true,
        engineCapacity: true,
        condition: true,

        /* Prediction */

        price: true,
        priceMillions: true,

        minPrice: true,
        maxPrice: true,

        minPriceMillions: true,
        maxPriceMillions: true,

        reliability: true,
        reliabilityNote: true,

        similarVehiclesInTrainingData: true,

        intervalBasis: true,
        intervalHalfWidthPercent: true,

        /* Model */

        modelName: true,
        modelType: true,

        testMAPE: true,
        testR2: true,

        /* Date */

        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        predictions,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("[prediction] GET error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch prediction records.",
      },
      {
        status: 500,
      },
    );
  }
}

/* ============================================================
   POST
   Generate + save prediction
============================================================ */

export async function POST(request: Request) {
  console.log("==================================================");

  console.log("[prediction] POST /api/prediction HIT");

  console.log("==================================================");

  try {
    /* ========================================================
       AUTHENTICATION
    ======================================================== */

    const session = await auth();

    if (!session?.user?.id) {
      console.warn("[prediction] Unauthorized request");

      return NextResponse.json(
        {
          success: false,
          error: "You must be logged in to make a prediction.",
        },
        {
          status: 401,
        },
      );
    }

    const userId = session.user.id;

    console.log("[prediction] Authenticated user:", userId);

    /* ========================================================
       READ REQUEST
    ======================================================== */

    let body: PredictionRequest;

    try {
      body = (await request.json()) as PredictionRequest;
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid JSON request body.",
        },
        {
          status: 400,
        },
      );
    }

    console.log("[prediction] Request body:", body);

    /* ========================================================
       VALIDATION
    ======================================================== */

    if (
      !body.brand ||
      !body.model ||
      body.year === undefined ||
      body.year === null ||
      body.mileage === undefined ||
      body.mileage === null ||
      !body.fuelType ||
      !body.transmission ||
      body.engineCapacity === undefined ||
      body.engineCapacity === null ||
      !body.condition
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "All vehicle fields are required.",
        },
        {
          status: 400,
        },
      );
    }

    const year = Number(body.year);
    const mileage = Number(body.mileage);
    const engineCapacity = Number(body.engineCapacity);

    if (
      !Number.isFinite(year) ||
      !Number.isFinite(mileage) ||
      !Number.isFinite(engineCapacity)
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Year, mileage and engine capacity must be valid numbers.",
        },
        {
          status: 400,
        },
      );
    }

    if (year < 1900 || year > 2100) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid vehicle year.",
        },
        {
          status: 400,
        },
      );
    }

    if (mileage < 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Mileage cannot be negative.",
        },
        {
          status: 400,
        },
      );
    }

    if (engineCapacity <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Engine capacity must be greater than zero.",
        },
        {
          status: 400,
        },
      );
    }

    /* ========================================================
       PYTHON ARGUMENTS
    ======================================================== */

    const pythonArgs = [
      "--brand",
      String(body.brand),

      "--model",
      String(body.model),

      "--year",
      String(year),

      "--mileage",
      String(mileage),

      "--fuel",
      String(body.fuelType),

      "--transmission",
      String(body.transmission),

      "--engine",
      String(engineCapacity),

      "--condition",
      String(body.condition),
    ];

    console.log("[prediction] Python arguments:", pythonArgs);

    /* ========================================================
       RUN PYTHON
    ======================================================== */

    const prediction = await runPythonPrediction(pythonArgs);

    console.log("[prediction] Python result:", prediction);

    /* ========================================================
       PYTHON ERROR
    ======================================================== */

    if (!prediction.success) {
      return NextResponse.json(
        {
          success: false,
          error: prediction.error || "Python prediction failed.",
        },
        {
          status: 500,
        },
      );
    }

    /* ========================================================
       VERIFY PYTHON RESPONSE
    ======================================================== */

    if (!prediction.prediction || !prediction.vehicle || !prediction.model) {
      console.error("[prediction] Incomplete Python response:", prediction);

      return NextResponse.json(
        {
          success: false,
          error: "Prediction service returned incomplete data.",
        },
        {
          status: 500,
        },
      );
    }

    const result = prediction;

    /* ========================================================
       SAVE TO DATABASE
    ======================================================== */

    const savedPrediction = await prisma.vehiclePrediction.create({
      data: {
        /* User */

        userId,

        /* ==================================================
             VEHICLE
          ================================================== */

        brand: result.vehicle.brand,

        model: result.vehicle.model,

        year: result.vehicle.year,

        mileage: Math.round(result.vehicle.mileage),

        fuelType: result.vehicle.fuelType,

        transmission: result.vehicle.transmission,

        engineCapacity: Math.round(result.vehicle.engineCapacity),

        condition: result.vehicle.condition,

        /* ==================================================
             PREDICTION
          ================================================== */

        price: result.prediction.price,

        priceMillions: result.prediction.priceMillions,

        minPrice: result.prediction.minPrice,

        maxPrice: result.prediction.maxPrice,

        minPriceMillions: result.prediction.minPriceMillions,

        maxPriceMillions: result.prediction.maxPriceMillions,

        reliability: result.prediction.reliability,

        reliabilityNote: result.prediction.reliabilityNote,

        similarVehiclesInTrainingData:
          result.prediction.similarVehiclesInTrainingData,

        intervalBasis: result.prediction.intervalBasis ?? null,

        intervalHalfWidthPercent: result.prediction.intervalHalfWidthPercent,

        /* ==================================================
             MODEL
          ================================================== */

        modelName: result.model.name,

        modelType: result.model.type,

        testMAPE: result.model.testMAPE,

        testR2: result.model.testR2,
      },
    });

    console.log("[prediction] Saved:", savedPrediction.id);

    /* ========================================================
       RETURN RESULT
    ======================================================== */

    return NextResponse.json(
      {
        success: true,

        prediction: result.prediction,

        vehicle: result.vehicle,

        model: result.model,

        savedPrediction: {
          id: savedPrediction.id,
          createdAt: savedPrediction.createdAt,
        },
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("[prediction] POST error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Prediction failed.",
      },
      {
        status: 500,
      },
    );
  }
}
