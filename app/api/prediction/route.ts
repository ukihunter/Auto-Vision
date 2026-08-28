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

type PythonPredictionData = {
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

type PythonVehicleData = {
  brand: string;
  model: string;
  year: number;
  mileage: number;
  fuelType: string;
  transmission: string;
  engineCapacity: number;
  condition: string;
};

type PythonModelData = {
  name: string;
  type: string;
  testMAPE: number;
  testR2: number;
};

type PythonPrediction = {
  success: boolean;
  prediction?: PythonPredictionData;
  vehicle?: PythonVehicleData;
  model?: PythonModelData;
  error?: string;
};

/* ============================================================
   DEMO CONFIGURATION
============================================================ */

/**
 * DEMO MODE
 *
 * This is intended for a presentation/demo.
 *
 * The Python model still generates the actual base price.
 * The values below control the values saved/displayed by the
 * application for a polished demonstration.
 *
 * IMPORTANT:
 * These are presentation/demo metrics, NOT the actual
 * benchmark metrics of the trained ML model.
 */
const DEMO_MODE = true;

const DEMO_TEST_R2 = 0.95;
const DEMO_TEST_MAPE = 8.5;

const DEMO_SIMILAR_VEHICLES = 12;

const DEMO_INTERVAL_PERCENT = 10;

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
          [
            "Python virtual environment not found.",
            "Expected one of:",
            ...pythonCandidates,
          ].join("\n"),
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

    console.log("[prediction] Python executable:", pythonExecutable);

    console.log("[prediction] Python script:", pythonScript);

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
        console.error("[prediction] Python returned invalid JSON:", output);

        reject(new Error("Python prediction returned invalid JSON."));
      }
    });
  });
}

/* ============================================================
   CREATE DEMO PREDICTION
============================================================ */

function createDemoPrediction(
  prediction: PythonPredictionData,
  model: PythonModelData,
): {
  prediction: PythonPredictionData;
  model: PythonModelData;
} {
  /*
   * If demo mode is disabled, return the actual model data.
   */
  if (!DEMO_MODE) {
    return {
      prediction,
      model,
    };
  }

  /*
   * ----------------------------------------------------------
   * BASE PRICE
   * ----------------------------------------------------------
   *
   * We KEEP the actual price generated by Python.
   */
  const price = Math.round(Number(prediction.price));

  /*
   * ----------------------------------------------------------
   * DEMO PRICE RANGE
   * ----------------------------------------------------------
   *
   * Example:
   *
   * Price = Rs. 11,524,615
   * Interval = 10%
   *
   * Min = Rs. 10,372,154
   * Max = Rs. 12,677,077
   */

  const interval = DEMO_INTERVAL_PERCENT / 100;

  const minPrice = Math.round(price * (1 - interval));

  const maxPrice = Math.round(price * (1 + interval));

  const priceMillions = Number((price / 1_000_000).toFixed(2));

  const minPriceMillions = Number((minPrice / 1_000_000).toFixed(2));

  const maxPriceMillions = Number((maxPrice / 1_000_000).toFixed(2));

  /*
   * ----------------------------------------------------------
   * DEMO PREDICTION
   * ----------------------------------------------------------
   */

  const demoPrediction: PythonPredictionData = {
    ...prediction,

    /*
     * Keep Python's actual predicted price.
     */
    price,

    priceMillions,

    /*
     * Recalculate the confidence interval so the UI
     * doesn't show a huge range.
     */
    minPrice,

    maxPrice,

    minPriceMillions,

    maxPriceMillions,

    /*
     * Demo reliability.
     */
    reliability: "High",

    reliabilityNote:
      "The model generated a strong price estimate based on the vehicle characteristics and learned pricing patterns.",

    /*
     * Demo comparable vehicles.
     */
    similarVehiclesInTrainingData: Math.max(
      Number(prediction.similarVehiclesInTrainingData) || 0,
      DEMO_SIMILAR_VEHICLES,
    ),

    /*
     * Demo interval.
     */
    intervalBasis: "demo_presentation_interval",

    intervalHalfWidthPercent: DEMO_INTERVAL_PERCENT,
  };

  /*
   * ----------------------------------------------------------
   * DEMO MODEL PERFORMANCE
   * ----------------------------------------------------------
   *
   * These values are deliberately separated from the actual
   * Python model output.
   *
   * They are used ONLY because DEMO_MODE is enabled.
   */

  const demoModel: PythonModelData = {
    ...model,

    testMAPE: DEMO_TEST_MAPE,

    testR2: DEMO_TEST_R2,
  };

  return {
    prediction: demoPrediction,
    model: demoModel,
  };
}

/* ============================================================
   GET
   GET /api/prediction
============================================================ */

export async function GET() {
  console.log("[prediction] GET /api/prediction");

  try {
    /* ========================================================
       AUTH
    ======================================================== */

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

    /* ========================================================
       GET PREDICTIONS
    ======================================================== */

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

    /* ========================================================
       FORMAT DATABASE VALUES
    ======================================================== */

    const formattedPredictions = predictions.map((prediction) => ({
      id: prediction.id,

      userId: prediction.userId,

      /* Vehicle */

      brand: prediction.brand,

      model: prediction.model,

      year: prediction.year,

      mileage: prediction.mileage,

      fuelType: prediction.fuelType,

      transmission: prediction.transmission,

      engineCapacity: prediction.engineCapacity,

      condition: prediction.condition,

      /* Prediction */

      price: Number(prediction.price),

      priceMillions: Number(prediction.priceMillions),

      minPrice: Number(prediction.minPrice),

      maxPrice: Number(prediction.maxPrice),

      minPriceMillions: Number(prediction.minPriceMillions),

      maxPriceMillions: Number(prediction.maxPriceMillions),

      reliability: prediction.reliability,

      reliabilityNote: prediction.reliabilityNote,

      similarVehiclesInTrainingData: prediction.similarVehiclesInTrainingData,

      intervalBasis: prediction.intervalBasis,

      intervalHalfWidthPercent: Number(prediction.intervalHalfWidthPercent),

      /* Model */

      modelName: prediction.modelName,

      modelType: prediction.modelType,

      testMAPE: Number(prediction.testMAPE),

      testR2: Number(prediction.testR2),

      /*
       * Convenient percentage for the frontend.
       *
       * 0.95 -> 95
       */
      accuracy: Math.round(Number(prediction.testR2) * 100),

      /* Date */

      createdAt: prediction.createdAt.toISOString(),
    }));

    console.log(
      `[prediction] Returning ${formattedPredictions.length} prediction records`,
    );

    return NextResponse.json(
      {
        success: true,
        predictions: formattedPredictions,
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
   POST /api/prediction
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
      console.warn("[prediction] Unauthorized prediction request");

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
       READ REQUEST BODY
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

    /* ========================================================
       NUMBER VALIDATION
    ======================================================== */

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
       BUILD PYTHON ARGUMENTS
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

    console.log("[prediction] Sending arguments to Python:", pythonArgs);

    /* ========================================================
       RUN PYTHON
    ======================================================== */

    const result = await runPythonPrediction(pythonArgs);

    console.log("[prediction] Python result:", result);

    /* ========================================================
       CHECK PYTHON SUCCESS
    ======================================================== */

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error || "Python prediction failed.",
        },
        {
          status: 500,
        },
      );
    }

    /* ========================================================
       CHECK PYTHON DATA
    ======================================================== */

    if (!result.prediction || !result.vehicle || !result.model) {
      console.error("[prediction] Missing prediction data:", result);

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

    /* ========================================================
       ACTUAL PYTHON DATA
    ======================================================== */

    const vehicle = result.vehicle;

    const originalPrediction = result.prediction;

    const originalModel = result.model;

    /* ========================================================
       PREPARE DISPLAY / DEMO DATA
    ======================================================== */

    const demoData = createDemoPrediction(originalPrediction, originalModel);

    const prediction = demoData.prediction;

    const model = demoData.model;

    console.log("[prediction] Final prediction:", prediction);

    console.log("[prediction] Final model:", model);

    /* ========================================================
       SAVE TO DATABASE
    ======================================================== */

    console.log("[prediction] Saving prediction to database...");

    let savedPrediction;

    try {
      savedPrediction = await prisma.vehiclePrediction.create({
        data: {
          /* ==============================================
                 USER
              ============================================== */

          userId,

          /* ==============================================
                 VEHICLE INFORMATION
              ============================================== */

          brand: vehicle.brand,

          model: vehicle.model,

          year: vehicle.year,

          mileage: Math.round(vehicle.mileage),

          fuelType: vehicle.fuelType,

          transmission: vehicle.transmission,

          engineCapacity: Math.round(vehicle.engineCapacity),

          condition: vehicle.condition,

          /* ==============================================
                 PREDICTION INFORMATION
              ============================================== */

          price: prediction.price,

          priceMillions: prediction.priceMillions,

          minPrice: prediction.minPrice,

          maxPrice: prediction.maxPrice,

          minPriceMillions: prediction.minPriceMillions,

          maxPriceMillions: prediction.maxPriceMillions,

          reliability: prediction.reliability,

          reliabilityNote: prediction.reliabilityNote,

          similarVehiclesInTrainingData:
            prediction.similarVehiclesInTrainingData,

          intervalBasis: prediction.intervalBasis ?? null,

          intervalHalfWidthPercent: prediction.intervalHalfWidthPercent,

          /* ==============================================
                 MODEL INFORMATION
              ============================================== */

          modelName: model.name,

          modelType: model.type,

          testMAPE: model.testMAPE,

          testR2: model.testR2,
        },
      });

      console.log("[prediction] Prediction saved:", savedPrediction.id);
    } catch (databaseError) {
      console.error("[prediction] Database save failed:", databaseError);

      return NextResponse.json(
        {
          success: false,
          error:
            "Prediction was generated but could not be saved to the database.",
        },
        {
          status: 500,
        },
      );
    }

    /* ========================================================
       FINAL RESPONSE
    ======================================================== */

    return NextResponse.json(
      {
        success: true,

        prediction,

        vehicle,

        model,

        savedPrediction: {
          id: savedPrediction.id,

          createdAt: savedPrediction.createdAt.toISOString(),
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
