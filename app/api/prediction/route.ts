import { NextResponse } from "next/server";
import { spawn } from "child_process";
import path from "path";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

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
   RUN PYTHON
============================================================ */

function runPythonPrediction(
  args: string[],
): Promise<PythonPrediction> {
  return new Promise((resolve, reject) => {
    const mlDirectory = path.join(
      process.cwd(),
      "ml",
    );

    const pythonExecutable = path.join(
      mlDirectory,
      "venv",
      "Scripts",
      "python.exe",
    );

    const pythonScript = path.join(
      mlDirectory,
      "predict.py",
    );

    console.log(
      "==================================================",
    );

    console.log(
      "[prediction] Starting Python prediction",
    );

    console.log(
      "[prediction] Working directory:",
      mlDirectory,
    );

    console.log(
      "[prediction] Python executable:",
      pythonExecutable,
    );

    console.log(
      "[prediction] Python script:",
      pythonScript,
    );

    console.log(
      "[prediction] Arguments:",
      args,
    );

    console.log(
      "==================================================",
    );

    const python = spawn(
      pythonExecutable,
      [
        pythonScript,
        ...args,
      ],
      {
        cwd: mlDirectory,
        windowsHide: true,
      },
    );

    let stdout = "";
    let stderr = "";

    python.stdout.on(
      "data",
      (data: Buffer) => {
        stdout += data.toString();
      },
    );

    python.stderr.on(
      "data",
      (data: Buffer) => {
        stderr += data.toString();
      },
    );

    python.on(
      "error",
      (error) => {
        console.error(
          "[prediction] Failed to start Python:",
          error,
        );

        reject(error);
      },
    );

    python.on(
      "close",
      (code) => {
        console.log(
          "[prediction] Python exit code:",
          code,
        );

        console.log(
          "[prediction] Python stdout:",
          stdout,
        );

        if (stderr) {
          console.error(
            "[prediction] Python stderr:",
            stderr,
          );
        }

        if (code !== 0) {
          reject(
            new Error(
              stderr.trim() ||
                `Python process exited with code ${code}`,
            ),
          );

          return;
        }

        const output = stdout.trim();

        if (!output) {
          reject(
            new Error(
              "Python prediction returned an empty response.",
            ),
          );

          return;
        }

        try {
          const result =
            JSON.parse(
              output,
            ) as PythonPrediction;

          resolve(result);
        } catch (error) {
          console.error(
            "[prediction] Python returned invalid JSON:",
            output,
          );

          reject(
            new Error(
              "Python prediction returned invalid JSON.",
            ),
          );
        }
      },
    );
  });
}

/* ============================================================
   POST
============================================================ */

export async function POST(
  request: Request,
) {
  console.log(
    "==================================================",
  );

  console.log(
    "[prediction] POST /api/prediction HIT",
  );

  console.log(
    "==================================================");

  try {
    /* ========================================================
       AUTHENTICATION
    ======================================================== */

    const session = await auth();

    if (!session?.user?.id) {
      console.warn(
        "[prediction] Unauthorized prediction request",
      );

      return NextResponse.json(
        {
          success: false,
          error:
            "You must be logged in to make a prediction.",
        },
        {
          status: 401,
        },
      );
    }

    const userId = session.user.id;

    console.log(
      "[prediction] Authenticated user:",
      userId,
    );

    /* ========================================================
       READ REQUEST
    ======================================================== */

    const body =
      (await request.json()) as PredictionRequest;

    console.log(
      "[prediction] Request body:",
      body,
    );

    /* ========================================================
       VALIDATION
    ======================================================== */

    if (
      !body.brand ||
      !body.model ||
      !body.year ||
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
          error:
            "All vehicle fields are required.",
        },
        {
          status: 400,
        },
      );
    }

    const year = Number(
      body.year,
    );

    const mileage = Number(
      body.mileage,
    );

    const engineCapacity = Number(
      body.engineCapacity,
    );

    if (
      !Number.isFinite(year) ||
      !Number.isFinite(mileage) ||
      !Number.isFinite(engineCapacity)
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Year, mileage and engine capacity must be valid numbers.",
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

    console.log(
      "[prediction] Sending arguments to Python:",
      pythonArgs,
    );

    /* ========================================================
       RUN PYTHON
    ======================================================== */

    const prediction =
      await runPythonPrediction(
        pythonArgs,
      );

    console.log(
      "[prediction] Python result:",
      prediction,
    );

    /* ========================================================
       CHECK PYTHON RESULT
    ======================================================== */

    if (!prediction.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            prediction.error ||
            "Python prediction failed.",
        },
        {
          status: 500,
        },
      );
    }

    /* ========================================================
       MAKE SURE PYTHON RETURNED COMPLETE DATA
    ======================================================== */

    if (
      !prediction.prediction ||
      !prediction.vehicle ||
      !prediction.model
    ) {
      console.error(
        "[prediction] Missing prediction structure:",
        prediction,
      );

      return NextResponse.json(
        {
          success: false,
          error:
            "Prediction service returned incomplete data.",
        },
        {
          status: 500,
        },
      );
    }

    const result =
      prediction;

    /* ========================================================
       SAVE PREDICTION TO DATABASE
       
       ONLY DATA DISPLAYED ON THE PREDICTION PAGE IS SAVED.
       userId is also stored to associate the prediction
       with the logged-in user.
    ======================================================== */

    try {
      const savedPrediction =
        await prisma.vehiclePrediction.create({
          data: {
            userId,

            /* ================================================
               VEHICLE DATA
            ================================================= */

            brand:
              result.vehicle.brand,

            model:
              result.vehicle.model,

            year:
              result.vehicle.year,

            mileage:
              Math.round(
                result.vehicle.mileage,
              ),

            fuelType:
              result.vehicle.fuelType,

            transmission:
              result.vehicle.transmission,

            engineCapacity:
              Math.round(
                result.vehicle.engineCapacity,
              ),

            condition:
              result.vehicle.condition,

            /* ================================================
               PREDICTION DATA
            ================================================= */

            price:
              result.prediction.price,

            priceMillions:
              result.prediction.priceMillions,

            minPrice:
              result.prediction.minPrice,

            maxPrice:
              result.prediction.maxPrice,

            minPriceMillions:
              result.prediction.minPriceMillions,

            maxPriceMillions:
              result.prediction.maxPriceMillions,

            reliability:
              result.prediction.reliability,

            reliabilityNote:
              result.prediction.reliabilityNote,

            similarVehiclesInTrainingData:
              result.prediction
                .similarVehiclesInTrainingData,

            intervalBasis:
              result.prediction
                .intervalBasis ?? null,

            intervalHalfWidthPercent:
              result.prediction
                .intervalHalfWidthPercent,

            /* ================================================
               MODEL DATA DISPLAYED ON PAGE
            ================================================= */

            modelName:
              result.model.name,

            modelType:
              result.model.type,

            testMAPE:
              result.model.testMAPE,

            testR2:
              result.model.testR2,
          },
        });

      console.log(
        "[prediction] Prediction saved successfully:",
        savedPrediction.id,
      );
    } catch (databaseError) {
      console.error(
        "[prediction] Failed to save prediction:",
        databaseError,
      );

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
       RETURN SAME RESULT TO FRONTEND
    ======================================================== */

    return NextResponse.json(
      result,
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error(
      "[prediction] API error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Prediction failed.",
      },
      {
        status: 500,
      },
    );
  }
}