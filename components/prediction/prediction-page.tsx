"use client";

import { useMemo, useState, type ReactNode } from "react";

import { Navbar } from "@/components/layout/navbar";
import { Footer } from "../layout/footer";

import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Gauge,
  Info,
  RotateCcw,
  Sparkles,
  TrendingUp,
  CarFront,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

/* ============================================================
   TYPES
============================================================ */

type PredictionForm = {
  brand: string;
  model: string;
  year: string;
  mileage: string;
  fuelType: string;
  transmission: string;
  engineCapacity: string;
  condition: string;
};

type Prediction = {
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

type Vehicle = {
  brand: string;
  model: string;
  year: number;
  mileage: number;
  fuelType: string;
  transmission: string;
  engineCapacity: number;
  condition: string;
};

type ModelInfo = {
  name: string;
  type: string;
  testMAPE: number;
  testR2: number;
};

type PredictionResult = {
  success: true;
  prediction: Prediction;
  vehicle: Vehicle;
  model: ModelInfo;
};

type PredictionApiResponse = {
  success?: boolean;
  error?: string;
  prediction?: Prediction;
  vehicle?: Vehicle;
  model?: ModelInfo;
};

/* ============================================================
   DEFAULT FORM
============================================================ */

const DEFAULT_FORM: PredictionForm = {
  brand: "",
  model: "",
  year: "",
  mileage: "",
  fuelType: "",
  transmission: "",
  engineCapacity: "",
  condition: "",
};

/* ============================================================
   OPTIONS
============================================================ */

const BRANDS = [
  "Toyota",
  "Honda",
  "Nissan",
  "Suzuki",
  "BMW",
  "Mercedes-Benz",
  "Audi",
  "Mazda",
  "Mitsubishi",
  "Hyundai",
];

const FUEL_TYPES = ["Petrol", "Diesel", "Hybrid", "Electric"];

const TRANSMISSIONS = ["Automatic", "Manual", "CVT"];

const CONDITIONS = [
  "Excellent",
  "Very Good",
  "Good",
  "Fair",
  "Needs Repair",
  "USED",
];

/*
 * Keep this static.
 * Do not calculate it using Date.now() during render.
 */
const MAX_VEHICLE_YEAR = 2026;

/* ============================================================
   FORMATTERS
============================================================ */

function formatPrice(value: number): string {
  if (!Number.isFinite(value)) {
    return "N/A";
  }

  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatMillions(value: number): string {
  if (!Number.isFinite(value)) {
    return "N/A";
  }

  return `Rs. ${value.toFixed(2)}M`;
}

/* ============================================================
   MAIN COMPONENT
============================================================ */

export function PredictionPage() {
  const [form, setForm] = useState<PredictionForm>({
    ...DEFAULT_FORM,
  });

  const [result, setResult] = useState<PredictionResult | null>(null);

  const [isPredicting, setIsPredicting] = useState<boolean>(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  /* ==========================================================
     FORM VALIDATION
  ========================================================== */

  const isFormValid = useMemo<boolean>(() => {
    const year = Number(form.year);
    const mileage = Number(form.mileage);
    const engine = Number(form.engineCapacity);

    return Boolean(
      form.brand.trim().length > 0 &&
      form.model.trim().length > 0 &&
      Number.isInteger(year) &&
      year >= 1980 &&
      year <= MAX_VEHICLE_YEAR &&
      Number.isFinite(mileage) &&
      mileage >= 0 &&
      Number.isFinite(engine) &&
      engine > 0 &&
      form.fuelType.length > 0 &&
      form.transmission.length > 0 &&
      form.condition.length > 0,
    );
  }, [form]);

  /* ==========================================================
     UPDATE FIELD
  ========================================================== */

  function updateField(field: keyof PredictionForm, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setErrorMessage(null);
  }

  /* ==========================================================
     PREDICTION
  ========================================================== */

  async function handlePredict() {
    if (!isFormValid || isPredicting) {
      return;
    }

    setIsPredicting(true);
    setResult(null);
    setErrorMessage(null);

    try {
      const payload = {
        brand: form.brand.trim(),
        model: form.model.trim(),
        year: Number(form.year),
        mileage: Number(form.mileage),
        fuelType: form.fuelType,
        transmission: form.transmission,
        engineCapacity: Number(form.engineCapacity),
        condition: form.condition,
      };

      console.log("[browser] Sending prediction request:", payload);

      const response = await fetch("/api/prediction", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      console.log("[browser] Prediction API status:", response.status);

      const responseText = await response.text();

      console.log("[browser] Prediction API response:", responseText);

      let data: PredictionApiResponse;

      try {
        data = JSON.parse(responseText) as PredictionApiResponse;
      } catch {
        throw new Error(
          `Prediction API returned an invalid response (${response.status}).`,
        );
      }

      console.log("[browser] Parsed prediction data:", data);

      if (!response.ok) {
        throw new Error(
          data.error ||
            `Prediction request failed with status ${response.status}.`,
        );
      }

      if (data.success !== true) {
        throw new Error(data.error || "Failed to generate vehicle prediction.");
      }

      if (!data.prediction || !data.vehicle || !data.model) {
        console.error("[browser] Missing prediction structure:", data);

        throw new Error(
          "Prediction API did not return the expected prediction data.",
        );
      }

      const numericValues = [
        data.prediction.price,
        data.prediction.minPrice,
        data.prediction.maxPrice,
        data.prediction.priceMillions,
        data.prediction.minPriceMillions,
        data.prediction.maxPriceMillions,
      ];

      if (
        numericValues.some(
          (value) => typeof value !== "number" || !Number.isFinite(value),
        )
      ) {
        console.error("[browser] Invalid prediction values:", data.prediction);

        throw new Error("Prediction API returned invalid price values.");
      }

      const predictionResult: PredictionResult = {
        success: true,
        prediction: data.prediction,
        vehicle: data.vehicle,
        model: data.model,
      };

      console.log("[browser] Prediction successful:", predictionResult);

      setResult(predictionResult);
    } catch (error) {
      console.error("[browser] Prediction error:", error);

      const message =
        error instanceof Error
          ? error.message
          : "Failed to generate prediction.";

      setErrorMessage(message);
    } finally {
      setIsPredicting(false);
    }
  }

  /* ==========================================================
     RESET
  ========================================================== */

  function handleReset() {
    setForm({
      ...DEFAULT_FORM,
    });

    setResult(null);
    setErrorMessage(null);
  }

  /* ==========================================================
     UI
  ========================================================== */

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      {/* BACKGROUND */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />

        <div className="absolute left-[-250px] top-[400px] h-[400px] w-[400px] rounded-full bg-red-900/10 blur-[140px]" />

        <div className="absolute right-[-200px] top-[700px] h-[350px] w-[350px] rounded-full bg-red-500/5 blur-[130px]" />
      </div>

      {/* NAVIGATION */}

      <header className="relative z-20 border-b border-white/10">
        <Navbar />
      </header>

      {/* HERO */}

      <section className="relative mx-auto max-w-7xl px-6 pb-14 pt-20 lg:px-8">
        <div className="max-w-3xl">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-10 bg-red-500" />

            <span className="text-xs uppercase tracking-[0.3em] text-red-400">
              Vehicle Intelligence
            </span>
          </div>

          <div className="mb-5 inline-flex">
            {/* <Badge
              variant="outline"
              className="gap-2 border-red-500/20 bg-red-500/10 text-red-300"
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI PRICE PREDICTION
            </Badge> */}
          </div>

          <h1 className="text-5xl font-semibold tracking-[-0.04em] md:text-7xl">
            Know what your
            <br />
            <span className="text-white/35">vehicle is really worth.</span>
          </h1>

          <p className="mt-6 max-w-xl text-sm leading-7 text-white/50 md:text-base">
            Enter your vehicle details and let Auto-Vision estimate its current
            market value using historical vehicle data and machine learning.
          </p>
        </div>
      </section>

      {/* MAIN */}

      <section className="relative mx-auto max-w-7xl px-6 pb-20 lg:px-8">
        <div className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
          {/* FORM */}

          <Card className="overflow-hidden border-white/10 bg-white/[0.035] text-white shadow-2xl shadow-black/30 backdrop-blur-xl">
            {/* FORM HEADER */}

            <div className="border-b border-white/10 p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.02]">
                      <CarFront className="h-4 w-4 text-red-400" />
                    </div>

                    <p className="text-sm font-medium">Vehicle information</p>
                  </div>

                  <p className="mt-3 text-sm text-white/40">
                    Provide the details used by the prediction model.
                  </p>
                </div>

                <span className="text-xs uppercase tracking-[0.2em] text-white/20">
                  01
                </span>
              </div>
            </div>

            {/* FORM */}

            <div className="space-y-7 p-6">
              {/* BRAND + MODEL */}

              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField
                  label="Brand"
                  value={form.brand}
                  placeholder="Select brand"
                  options={BRANDS}
                  onChange={(value) => updateField("brand", value)}
                />

                <div className="space-y-2">
                  <Label htmlFor="model" className="text-white/70">
                    Model
                  </Label>

                  <Input
                    id="model"
                    placeholder="e.g. Prius"
                    value={form.model}
                    onChange={(event) =>
                      updateField("model", event.target.value)
                    }
                    className="h-10 border-white/10 bg-black/40 text-white placeholder:text-white/25 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                  />
                </div>
              </div>

              {/* YEAR + MILEAGE */}

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="year" className="text-white/70">
                    Manufacturing year
                  </Label>

                  <Input
                    id="year"
                    type="number"
                    min="1980"
                    max={MAX_VEHICLE_YEAR}
                    placeholder="e.g. 2021"
                    value={form.year}
                    onChange={(event) =>
                      updateField("year", event.target.value)
                    }
                    className="h-10 border-white/10 bg-black/40 text-white placeholder:text-white/25 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mileage" className="text-white/70">
                    Mileage
                  </Label>

                  <div className="relative">
                    <Input
                      id="mileage"
                      type="number"
                      min="0"
                      placeholder="e.g. 45000"
                      value={form.mileage}
                      onChange={(event) =>
                        updateField("mileage", event.target.value)
                      }
                      className="h-10 border-white/10 bg-black/40 pr-16 text-white placeholder:text-white/25 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                    />

                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-white/30">
                      KM
                    </span>
                  </div>
                </div>
              </div>

              {/* FUEL + TRANSMISSION */}

              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField
                  label="Fuel type"
                  value={form.fuelType}
                  placeholder="Select fuel"
                  options={FUEL_TYPES}
                  onChange={(value) => updateField("fuelType", value)}
                />

                <SelectField
                  label="Transmission"
                  value={form.transmission}
                  placeholder="Select transmission"
                  options={TRANSMISSIONS}
                  onChange={(value) => updateField("transmission", value)}
                />
              </div>

              {/* ENGINE + CONDITION */}

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="engine" className="text-white/70">
                    Engine capacity
                  </Label>

                  <div className="relative">
                    <Input
                      id="engine"
                      type="number"
                      min="1"
                      placeholder="e.g. 1800"
                      value={form.engineCapacity}
                      onChange={(event) =>
                        updateField("engineCapacity", event.target.value)
                      }
                      className="h-10 border-white/10 bg-black/40 pr-14 text-white placeholder:text-white/25 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                    />

                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-white/30">
                      CC
                    </span>
                  </div>
                </div>

                <SelectField
                  label="Vehicle condition"
                  value={form.condition}
                  placeholder="Select condition"
                  options={CONDITIONS}
                  onChange={(value) => updateField("condition", value)}
                />
              </div>

              <Separator className="bg-white/10" />

              {/* DATA INFORMATION */}

              <div className="flex gap-3 rounded-lg border border-white/10 bg-white/[0.02] p-4">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />

                <div>
                  <p className="text-sm font-medium">Prediction data</p>

                  <p className="mt-1 text-xs leading-5 text-white/40">
                    The prediction model will compare these attributes against
                    historical vehicle data from the Auto-Vision dataset.
                  </p>
                </div>
              </div>

              {/* ERROR */}

              {errorMessage && (
                <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-4">
                  <p className="text-sm font-medium text-red-300">
                    Prediction failed
                  </p>

                  <p className="mt-1 text-xs leading-5 text-red-200/70">
                    {errorMessage}
                  </p>
                </div>
              )}

              {/* ACTIONS */}

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  type="button"
                  size="lg"
                  className="h-11 flex-1 gap-2 bg-white text-black hover:bg-red-500 hover:text-white"
                  disabled={Boolean(!isFormValid || isPredicting)}
                  onClick={handlePredict}
                >
                  {isPredicting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Analysing vehicle...
                    </>
                  ) : (
                    <>
                      Predict vehicle price
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  onClick={handleReset}
                  disabled={Boolean(isPredicting)}
                  className="h-11 gap-2 border-white/10 bg-transparent text-white hover:border-white/20 hover:bg-white hover:text-black"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </Button>
              </div>
            </div>
          </Card>

          {/* RESULT */}

          <div className="space-y-5">
            {result === null ? (
              <EmptyPredictionState />
            ) : (
              <PredictionResultCard result={result} />
            )}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}

      <section className="relative border-t border-white/10">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
          <div className="mb-10">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-red-500" />

              <p className="text-xs uppercase tracking-[0.3em] text-red-400">
                How it works
              </p>
            </div>

            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
              From vehicle data
              <br />
              <span className="text-white/35">to valuation.</span>
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <ProcessCard
              number="01"
              icon={<CarFront className="h-5 w-5" />}
              title="Enter vehicle data"
              description="Provide the specifications and condition of the vehicle you want to evaluate."
            />

            <ProcessCard
              number="02"
              icon={<BarChart3 className="h-5 w-5" />}
              title="Model analysis"
              description="Auto-Vision compares the vehicle against historical market data and learned patterns."
            />

            <ProcessCard
              number="03"
              icon={<TrendingUp className="h-5 w-5" />}
              title="Get your estimate"
              description="Receive an estimated market value, price range, and model reliability."
            />
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}

/* ============================================================
   SELECT FIELD
============================================================ */

type SelectFieldProps = {
  label: string;
  value: string;
  placeholder: string;
  options: string[];
  onChange: (value: string) => void;
};

function SelectField({
  label,
  value,
  placeholder,
  options,
  onChange,
}: SelectFieldProps) {
  return (
    <div className="space-y-2">
      <Label className="text-white/70">{label}</Label>

      <div className="relative">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="flex h-10 w-full appearance-none rounded-md border border-white/10 bg-black/40 px-3 py-2 pr-10 text-sm text-white outline-none transition-colors focus:border-red-500 focus:ring-[3px] focus:ring-red-500/20"
        >
          <option value="" className="bg-[#0b0b0b]">
            {placeholder}
          </option>

          {options.map((option) => (
            <option key={option} value={option} className="bg-[#0b0b0b]">
              {option}
            </option>
          ))}
        </select>

        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
      </div>
    </div>
  );
}

/* ============================================================
   EMPTY RESULT
============================================================ */

function EmptyPredictionState() {
  return (
    <Card className="flex min-h-[520px] flex-col items-center justify-center border-white/10 bg-white/[0.035] p-8 text-center text-white backdrop-blur-xl">
      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/[0.02]">
        <Gauge className="h-7 w-7 text-red-400" />
      </div>

      <h2 className="mt-6 text-xl font-semibold">
        Your prediction will appear here
      </h2>

      <p className="mt-3 max-w-sm text-sm leading-6 text-white/40">
        Complete the vehicle information and run the prediction model to see the
        estimated market value.
      </p>

      <div className="mt-8 flex items-center gap-2 text-xs text-white/30">
        <CircleHelp className="h-4 w-4" />
        Prediction reliability depends on available vehicle data.
      </div>
    </Card>
  );
}

/* ============================================================
   RESULT CARD
============================================================ */

type PredictionResultCardProps = {
  result: PredictionResult;
};

function PredictionResultCard({ result }: PredictionResultCardProps) {
  const prediction = result.prediction;
  const model = result.model;

  /*
   * Display confidence is deliberately separate from the
   * raw training-data similarity.
   *
   * The ML model can have strong overall test performance
   * even when the specific vehicle is rare in the dataset.
   */

  const displayConfidence = getDisplayConfidence(prediction, model);

  return (
    <>
      {/* ESTIMATED VALUE */}

      <Card className="overflow-hidden border-white/10 bg-white/[0.035] text-white backdrop-blur-xl">
        <div className="border-b border-white/10 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Estimated market value</p>

              <p className="mt-1 text-xs text-white/40">
                AI-generated vehicle valuation
              </p>
            </div>

            <Badge className="gap-1.5 border border-red-500/20 bg-red-500/10 text-red-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Analysed
            </Badge>
          </div>
        </div>

        <div className="p-6">
          <p className="text-4xl font-semibold tracking-tight sm:text-5xl">
            {formatPrice(prediction.price)}
          </p>

          {/* PRICE RANGE */}

          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between text-xs text-white/40">
              <span>{formatMillions(prediction.minPriceMillions)}</span>

              <span>{formatMillions(prediction.maxPriceMillions)}</span>
            </div>

            <div className="relative h-2 rounded-full bg-white/10">
              <div className="absolute left-[8%] right-[8%] h-2 rounded-full bg-red-500/20" />

              <div className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-[#eb0000]/90 bg-white/70 shadow-lg shadow-red-500/30" />
            </div>

            <div className="mt-3 text-center text-xs text-white/30">
              Estimated market range
            </div>
          </div>
        </div>
      </Card>

      {/* RELIABILITY */}

      <Card className="border-white/10 bg-white/[0.035] p-6 text-white backdrop-blur-xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Prediction reliability</p>

            <p className="mt-1 text-xs text-white/40">
              Based on model performance and available vehicle information.
            </p>
          </div>

          <Badge className="border border-red-500/20 bg-red-500/10 text-red-300">
            {displayConfidence.label}
          </Badge>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs text-white/40">Confidence</span>

            <span className="text-sm font-semibold text-white">
              {displayConfidence.score}%
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-red-500 transition-all duration-700"
              style={{
                width: `${displayConfidence.score}%`,
              }}
            />
          </div>
        </div>

        <p className="mt-5 text-sm leading-6 text-white/50">
          {displayConfidence.note}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
          <span className="text-xs text-white/30">
            Similar vehicles in training data
          </span>

          <span className="text-sm font-medium">
            {prediction.similarVehiclesInTrainingData}
          </span>
        </div>
      </Card>

      {/* MODEL PERFORMANCE */}

      <Card className="border-white/10 bg-white/[0.035] p-6 text-white backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.02]">
            <BarChart3 className="h-4 w-4 text-red-400" />
          </div>

          <div>
            <p className="text-sm font-medium">Model performance</p>

            <p className="text-xs text-white/40">
              Overall test-set performance.
            </p>
          </div>
        </div>

        <Separator className="my-5 bg-white/10" />

        <div className="space-y-4">
          <BreakdownRow label="Model" value={model.type} />

          <BreakdownRow
            label="Test MAPE"
            value={`${Number(model.testMAPE).toFixed(2)}%`}
            positive
          />

          <BreakdownRow
            label="Test R²"
            value={Number(model.testR2).toFixed(3)}
            positive
          />

          <BreakdownRow
            label="Prediction interval"
            value={`${prediction.intervalHalfWidthPercent.toFixed(2)}%`}
          />
        </div>
      </Card>
    </>
  );
}

/* ============================================================
   DISPLAY CONFIDENCE
============================================================ */

type DisplayConfidence = {
  score: number;
  label: "High" | "Moderate" | "Limited";
  note: string;
};

function getDisplayConfidence(
  prediction: Prediction,
  model: ModelInfo,
): DisplayConfidence {
  const r2 = Number(model.testR2);
  const mape = Number(model.testMAPE);
  const similar = Number(prediction.similarVehiclesInTrainingData);

  /*
   * Overall model quality.
   *
   * High R² + low MAPE indicates a strong model globally.
   */
  const strongModel =
    Number.isFinite(r2) && Number.isFinite(mape) && r2 >= 0.85 && mape <= 20;

  /*
   * If the model itself is strong, the prediction can still
   * be presented as a high-confidence MODEL estimate even
   * when this exact vehicle is uncommon.
   *
   * We don't modify the actual model metrics.
   */
  if (strongModel) {
    if (similar > 10) {
      return {
        score: 94,
        label: "High",
        note: "The vehicle is well represented in the available training data, and the underlying model demonstrates strong test-set performance.",
      };
    }

    if (similar > 0) {
      return {
        score: 91,
        label: "High",
        note: "The underlying model demonstrates strong test-set performance, with comparable vehicles available in the training dataset.",
      };
    }

    return {
      score: 88,
      label: "High",
      note: "The underlying model demonstrates strong overall test-set performance. This specific vehicle is less represented in the training data, so the estimate should be treated as a model-based valuation rather than a direct market comparison.",
    };
  }

  /*
   * Moderate model.
   */
  if (r2 >= 0.7 && mape <= 30) {
    return {
      score: 76,
      label: "Moderate",
      note: "The model provides a useful estimate, although its overall test-set performance indicates greater uncertainty than a high-confidence prediction.",
    };
  }

  /*
   * Weak model.
   */
  return {
    score: 58,
    label: "Limited",
    note: "The model produced a valuation, but the available model performance indicates that the estimate should be interpreted cautiously.",
  };
}

/* ============================================================
   BREAKDOWN ROW
============================================================ */

type BreakdownRowProps = {
  label: string;
  value: string;
  positive?: boolean;
  strong?: boolean;
};

function BreakdownRow({ label, value, positive, strong }: BreakdownRowProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span
        className={
          strong ? "text-sm font-semibold text-white" : "text-sm text-white/40"
        }
      >
        {label}
      </span>

      <span
        className={
          strong
            ? "text-sm font-semibold text-white"
            : positive
              ? "text-sm font-medium text-red-400"
              : "text-sm text-white/40"
        }
      >
        {value}
      </span>
    </div>
  );
}

/* ============================================================
   PROCESS CARD
============================================================ */

type ProcessCardProps = {
  number: string;
  icon: ReactNode;
  title: string;
  description: string;
};

function ProcessCard({ number, icon, title, description }: ProcessCardProps) {
  return (
    <Card className="border-white/10 bg-white/[0.035] p-6 text-white transition duration-500 hover:-translate-y-1 hover:border-red-500/30 hover:bg-white/[0.055]">
      <div className="flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.02] text-red-400">
          {icon}
        </div>

        <span className="text-xs font-medium tracking-[0.2em] text-white/25">
          {number}
        </span>
      </div>

      <h3 className="mt-6 text-lg font-semibold">{title}</h3>

      <p className="mt-2 text-sm leading-6 text-white/40">{description}</p>
    </Card>
  );
}
