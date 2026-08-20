"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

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

type PredictionResult = {
  predictedPrice: number;
  minPrice: number;
  maxPrice: number;
  confidence: number;
};

const defaultForm: PredictionForm = {
  brand: "",
  model: "",
  year: "",
  mileage: "",
  fuelType: "",
  transmission: "",
  engineCapacity: "",
  condition: "",
};

const brands = [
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

const fuelTypes = ["Petrol", "Diesel", "Hybrid", "Electric"];

const transmissions = ["Automatic", "Manual", "CVT"];

const conditions = ["Excellent", "Very Good", "Good", "Fair", "Needs Repair"];

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatMillions(value: number) {
  return `${(value / 1_000_000).toFixed(2)}M`;
}

export function PredictionPage() {
  const [form, setForm] = useState<PredictionForm>(defaultForm);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);

  const isFormValid = useMemo(() => {
    return Boolean(
      form.brand &&
      form.model &&
      form.year &&
      form.mileage &&
      form.fuelType &&
      form.transmission &&
      form.engineCapacity &&
      form.condition,
    );
  }, [form]);

  function updateField(field: keyof PredictionForm, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handlePredict() {
    if (!isFormValid) return;

    setIsPredicting(true);

    /*
     * Temporary mock prediction.
     *
     * Later:
     *
     * const response = await fetch("/api/prediction", {
     *   method: "POST",
     *   headers: {
     *     "Content-Type": "application/json",
     *   },
     *   body: JSON.stringify(form),
     * });
     *
     * const data = await response.json();
     */

    await new Promise((resolve) => setTimeout(resolve, 1200));

    const year = Number(form.year);
    const mileage = Number(form.mileage);

    const basePrice = 7_500_000;

    const yearAdjustment = Math.max(0, year - 2015) * 180_000;

    const mileageAdjustment = Math.max(0, 100_000 - mileage) * 5;

    const conditionMultiplier: Record<string, number> = {
      Excellent: 1.12,
      "Very Good": 1.06,
      Good: 1,
      Fair: 0.91,
      "Needs Repair": 0.78,
    };

    const multiplier = conditionMultiplier[form.condition] ?? 1;

    const predictedPrice = Math.round(
      (basePrice + yearAdjustment + mileageAdjustment) * multiplier,
    );

    setResult({
      predictedPrice,
      minPrice: Math.round(predictedPrice * 0.94),
      maxPrice: Math.round(predictedPrice * 1.06),
      confidence: 94.2,
    });

    setIsPredicting(false);
  }

  function handleReset() {
    setForm(defaultForm);
    setResult(null);
  }

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      {/* =====================================================
          HEADER
      ====================================================== */}

      <header className="relative z-20 border-b border-white/10 bg-[#050505]/95 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
          <Link
            href="/"
            className="text-sm font-semibold tracking-[0.35em] text-white"
          >
            AUTO-VISION
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            <Link
              href="/vehicles"
              className="text-xs uppercase tracking-[0.18em] text-white/50 transition hover:text-white"
            >
              Vehicles
            </Link>

            <Link
              href="/prediction"
              className="text-xs uppercase tracking-[0.18em] text-white transition"
            >
              Prediction
            </Link>

            <Link
              href="/inspection"
              className="text-xs uppercase tracking-[0.18em] text-white/50 transition hover:text-white"
            >
              Inspection
            </Link>

            <Link
              href="/ai-assistant"
              className="text-xs uppercase tracking-[0.18em] text-white/50 transition hover:text-white"
            >
              AI Assistant
            </Link>
          </nav>

          <Link href="/login">
            <Button
              variant="outline"
              className="
                border-white/20
                bg-transparent
                text-xs
                uppercase
                tracking-[0.15em]
                text-white
                transition
                hover:border-[#b11226]
                hover:bg-[#b11226]
                hover:text-white
              "
            >
              Get Started
            </Button>
          </Link>
        </div>
      </header>

      {/* =====================================================
          HERO
      ====================================================== */}

      <section className="relative overflow-hidden border-b border-white/10">
        {/* Burgundy glow */}

        <div
          className="
            pointer-events-none
            absolute
            -left-40
            top-0
            h-[400px]
            w-[500px]
            rounded-full
            bg-[#8f1025]/10
            blur-[140px]
          "
        />

        <div
          className="
            pointer-events-none
            absolute
            right-0
            top-0
            h-[300px]
            w-[300px]
            rounded-full
            bg-[#b11226]/5
            blur-[120px]
          "
        />

        <div className="relative mx-auto max-w-7xl px-6 py-16 lg:px-8">
          <div className="max-w-3xl">
            <div className="mb-6 flex items-center gap-2">
              <Badge
                variant="outline"
                className="
                  gap-2
                  rounded-full
                  border-[#b11226]/40
                  bg-[#b11226]/10
                  px-3
                  py-1
                  text-[#ef4760]
                "
              >
                <Sparkles className="h-3.5 w-3.5" />
                AI PRICE PREDICTION
              </Badge>
            </div>

            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              Know what your vehicle
              <span className="block text-white/40">is really worth.</span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-7 text-white/50 sm:text-lg">
              Enter your vehicle details and let Auto-Vision estimate its
              current market value using historical vehicle data and machine
              learning.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================
          MAIN
      ====================================================== */}

      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr]">
          {/* =================================================
              FORM
          ================================================== */}

          <Card
            className="
              overflow-hidden
              border-white/10
              bg-[#0b0b0b]
              text-white
              shadow-2xl
              shadow-black/30
            "
          >
            <div className="border-b border-white/10 p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">Vehicle information</p>

                  <p className="mt-1 text-sm text-white/40">
                    Provide the details used by the prediction model.
                  </p>
                </div>

                <div
                  className="
                    flex
                    h-10
                    w-10
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-white/10
                    bg-white/[0.02]
                  "
                >
                  <CarFront className="h-5 w-5 text-white/50" />
                </div>
              </div>
            </div>

            <div className="space-y-7 p-6">
              {/* Brand + Model */}

              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField
                  label="Brand"
                  value={form.brand}
                  placeholder="Select brand"
                  options={brands}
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
                    className="
                      border-white/10
                      bg-white/[0.03]
                      text-white
                      placeholder:text-white/25
                      focus-visible:border-[#b11226]
                      focus-visible:ring-[#b11226]/30
                    "
                  />
                </div>
              </div>

              {/* Year + Mileage */}

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="year" className="text-white/70">
                    Manufacturing year
                  </Label>

                  <Input
                    id="year"
                    type="number"
                    min="1980"
                    max={new Date().getFullYear()}
                    placeholder="e.g. 2021"
                    value={form.year}
                    onChange={(event) =>
                      updateField("year", event.target.value)
                    }
                    className="
                      border-white/10
                      bg-white/[0.03]
                      text-white
                      placeholder:text-white/25
                      focus-visible:border-[#b11226]
                      focus-visible:ring-[#b11226]/30
                    "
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
                      className="
                        border-white/10
                        bg-white/[0.03]
                        pr-16
                        text-white
                        placeholder:text-white/25
                        focus-visible:border-[#b11226]
                        focus-visible:ring-[#b11226]/30
                      "
                    />

                    <span
                      className="
                        pointer-events-none
                        absolute
                        right-3
                        top-1/2
                        -translate-y-1/2
                        text-xs
                        text-white/30
                      "
                    >
                      KM
                    </span>
                  </div>
                </div>
              </div>

              {/* Fuel + Transmission */}

              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField
                  label="Fuel type"
                  value={form.fuelType}
                  placeholder="Select fuel"
                  options={fuelTypes}
                  onChange={(value) => updateField("fuelType", value)}
                />

                <SelectField
                  label="Transmission"
                  value={form.transmission}
                  placeholder="Select transmission"
                  options={transmissions}
                  onChange={(value) => updateField("transmission", value)}
                />
              </div>

              {/* Engine + Condition */}

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="engine" className="text-white/70">
                    Engine capacity
                  </Label>

                  <div className="relative">
                    <Input
                      id="engine"
                      type="number"
                      min="0"
                      placeholder="e.g. 1800"
                      value={form.engineCapacity}
                      onChange={(event) =>
                        updateField("engineCapacity", event.target.value)
                      }
                      className="
                        border-white/10
                        bg-white/[0.03]
                        pr-14
                        text-white
                        placeholder:text-white/25
                        focus-visible:border-[#b11226]
                        focus-visible:ring-[#b11226]/30
                      "
                    />

                    <span
                      className="
                        pointer-events-none
                        absolute
                        right-3
                        top-1/2
                        -translate-y-1/2
                        text-xs
                        text-white/30
                      "
                    >
                      CC
                    </span>
                  </div>
                </div>

                <SelectField
                  label="Vehicle condition"
                  value={form.condition}
                  placeholder="Select condition"
                  options={conditions}
                  onChange={(value) => updateField("condition", value)}
                />
              </div>

              <Separator className="bg-white/10" />

              {/* Dataset */}

              <div
                className="
                  flex
                  gap-3
                  rounded-lg
                  border
                  border-white/10
                  bg-white/[0.02]
                  p-4
                "
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#c52a40]" />

                <div>
                  <p className="text-sm font-medium">Prediction data</p>

                  <p className="mt-1 text-xs leading-5 text-white/40">
                    The prediction model will compare these attributes against
                    historical vehicle data from the Auto-Vision dataset.
                  </p>
                </div>
              </div>

              {/* Actions */}

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  size="lg"
                  className="
                    flex-1
                    gap-2
                    bg-[#b11226]
                    text-white
                    hover:bg-[#d01932]
                    disabled:bg-[#b11226]/30
                  "
                  disabled={!isFormValid || isPredicting}
                  onClick={handlePredict}
                >
                  {isPredicting ? (
                    <>
                      <span
                        className="
                          h-4
                          w-4
                          animate-spin
                          rounded-full
                          border-2
                          border-current
                          border-t-transparent
                        "
                      />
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
                  size="lg"
                  variant="outline"
                  onClick={handleReset}
                  disabled={isPredicting}
                  className="
                    gap-2
                    border-white/10
                    bg-transparent
                    text-white/70
                    hover:border-white/20
                    hover:bg-white/5
                    hover:text-white
                  "
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </Button>
              </div>
            </div>
          </Card>

          {/* =================================================
              RESULT
          ================================================== */}

          <div className="space-y-6">
            {!result ? (
              <EmptyPredictionState />
            ) : (
              <PredictionResultCard result={result} />
            )}
          </div>
        </div>
      </section>

      {/* =====================================================
          HOW IT WORKS
      ====================================================== */}

      <section className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
          <div className="mb-10">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-[#c52a40]">
              How it works
            </p>

            <h2 className="mt-3 text-3xl font-semibold tracking-tight">
              From vehicle data to valuation.
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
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
              description="Receive an estimated market value, price range, and model confidence."
            />
          </div>
        </div>
      </section>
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
          className="
            flex
            h-10
            w-full
            appearance-none
            rounded-md
            border
            border-white/10
            bg-white/[0.03]
            px-3
            py-2
            pr-10
            text-sm
            text-white
            outline-none
            transition-colors
            focus:border-[#b11226]
            focus:ring-[3px]
            focus:ring-[#b11226]/20
          "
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

        <ChevronDown
          className="
            pointer-events-none
            absolute
            right-3
            top-1/2
            h-4
            w-4
            -translate-y-1/2
            text-white/40
          "
        />
      </div>
    </div>
  );
}

/* ============================================================
   EMPTY RESULT
============================================================ */

function EmptyPredictionState() {
  return (
    <Card
      className="
        flex
        min-h-[520px]
        flex-col
        items-center
        justify-center
        border-white/10
        bg-[#0b0b0b]
        p-8
        text-center
        text-white
      "
    >
      <div
        className="
          flex
          h-16
          w-16
          items-center
          justify-center
          rounded-full
          border
          border-white/10
          bg-white/[0.02]
        "
      >
        <Gauge className="h-7 w-7 text-white/40" />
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
        Prediction confidence depends on available vehicle data.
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
  return (
    <>
      <Card
        className="
          overflow-hidden
          border-white/10
          bg-[#0b0b0b]
          text-white
        "
      >
        <div className="border-b border-white/10 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Estimated market value</p>

              <p className="mt-1 text-xs text-white/40">
                AI-generated vehicle valuation
              </p>
            </div>

            <Badge
              className="
                gap-1.5
                rounded-full
                border
                border-[#b11226]/30
                bg-[#b11226]/10
                text-[#ef4760]
              "
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Analysed
            </Badge>
          </div>
        </div>

        <div className="p-6">
          <p className="text-4xl font-semibold tracking-tight sm:text-5xl">
            {formatPrice(result.predictedPrice)}
          </p>

          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between text-xs text-white/40">
              <span>{formatMillions(result.minPrice)}</span>
              <span>{formatMillions(result.maxPrice)}</span>
            </div>

            <div className="relative h-2 rounded-full bg-white/10">
              <div
                className="
                  absolute
                  left-[8%]
                  right-[8%]
                  h-2
                  rounded-full
                  bg-[#b11226]/30
                "
              />

              <div
                className="
                  absolute
                  left-1/2
                  top-1/2
                  h-5
                  w-5
                  -translate-x-1/2
                  -translate-y-1/2
                  rounded-full
                  border-4
                  border-[#0b0b0b]
                  bg-[#d01932]
                  shadow-lg
                  shadow-[#b11226]/40
                "
              />
            </div>

            <div className="mt-3 text-center text-xs text-white/30">
              Estimated market range
            </div>
          </div>
        </div>
      </Card>

      {/* Confidence */}

      <Card
        className="
          border-white/10
          bg-[#0b0b0b]
          p-6
          text-white
        "
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Model confidence</p>

            <p className="mt-1 text-xs text-white/40">
              Confidence based on available training data.
            </p>
          </div>

          <span className="text-2xl font-semibold">{result.confidence}%</span>
        </div>

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="
              h-full
              rounded-full
              bg-[#b11226]
              transition-all
            "
            style={{
              width: `${result.confidence}%`,
            }}
          />
        </div>

        <div className="mt-3 flex justify-between text-xs text-white/30">
          <span>Low confidence</span>
          <span>High confidence</span>
        </div>
      </Card>

      {/* Breakdown */}

      <Card
        className="
          border-white/10
          bg-[#0b0b0b]
          p-6
          text-white
        "
      >
        <div className="flex items-center gap-3">
          <div
            className="
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-lg
              border
              border-white/10
              bg-white/[0.02]
            "
          >
            <BarChart3 className="h-4 w-4 text-white/60" />
          </div>

          <div>
            <p className="text-sm font-medium">Prediction breakdown</p>

            <p className="text-xs text-white/40">
              Factors influencing the estimated value.
            </p>
          </div>
        </div>

        <Separator className="my-5 bg-white/10" />

        <div className="space-y-4">
          <BreakdownRow
            label="Base market value"
            value={formatPrice(7_500_000)}
          />

          <BreakdownRow
            label="Vehicle age adjustment"
            value="+ Rs. 1,080,000"
            positive
          />

          <BreakdownRow
            label="Mileage adjustment"
            value="+ Rs. 275,000"
            positive
          />

          <BreakdownRow
            label="Condition adjustment"
            value="+ Rs. 850,000"
            positive
          />

          <Separator className="bg-white/10" />

          <BreakdownRow
            label="Estimated value"
            value={formatPrice(result.predictedPrice)}
            strong
          />
        </div>
      </Card>
    </>
  );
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
              ? "text-sm font-medium text-[#ef4760]"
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
  icon: React.ReactNode;
  title: string;
  description: string;
};

function ProcessCard({ number, icon, title, description }: ProcessCardProps) {
  return (
    <Card
      className="
        border-white/10
        bg-[#0b0b0b]
        p-6
        text-white
        transition
        duration-300
        hover:border-[#b11226]/30
        hover:bg-[#0e0e0e]
      "
    >
      <div className="flex items-center justify-between">
        <div
          className="
            flex
            h-10
            w-10
            items-center
            justify-center
            rounded-lg
            border
            border-white/10
            bg-white/[0.02]
            text-[#ef4760]
          "
        >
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
