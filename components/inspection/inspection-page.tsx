"use client";

import { ChangeEvent, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CarFront,
  CheckCircle2,
  CircleHelp,
  Gauge,
  ImagePlus,
  Info,
  RotateCcw,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Upload,
  Wrench,
  X,
} from "lucide-react";

import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Footer } from "../layout/footer";

/* ============================================================
   TYPES
============================================================ */

type InspectionImage = {
  id: string;
  file: File;
  preview: string;
};

type Damage = {
  type: string;
  location: string;
  severity: "Low" | "Medium" | "High";
  confidence: number;
};

type InspectionResult = {
  id?: string;
  conditionScore: number;
  confidence: number;
  summary: string;
  damages: Damage[];
};

/* ============================================================
   CONSTANTS
============================================================ */

const MAX_IMAGES = 5;

/* ============================================================
   PAGE
============================================================ */

export function InspectionPage() {
  const [images, setImages] = useState<InspectionImage[]>([]);
  const [isInspecting, setIsInspecting] = useState(false);
  const [result, setResult] = useState<InspectionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canInspect = images.length > 0 && !isInspecting;

  /* ==========================================================
     CLEANUP OBJECT URLS
  ========================================================== */

  useEffect(() => {
    return () => {
      images.forEach((image) => {
        URL.revokeObjectURL(image.preview);
      });
    };
  }, [images]);

  /* ==========================================================
     IMAGE UPLOAD
  ========================================================== */

  const handleImageUpload = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(event.target.files ?? []);

    if (!files.length) return;

    setError(null);
    setResult(null);

    const availableSlots = MAX_IMAGES - images.length;

    if (availableSlots <= 0) {
      event.target.value = "";
      return;
    }

    const selectedFiles = files.slice(0, availableSlots);

    const validFiles = selectedFiles.filter((file) => {
      return [
        "image/jpeg",
        "image/png",
        "image/webp",
      ].includes(file.type);
    });

    const newImages: InspectionImage[] = validFiles.map((file) => ({
      id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
      file,
      preview: URL.createObjectURL(file),
    }));

    setImages((current) => [...current, ...newImages]);

    event.target.value = "";
  };

  /* ==========================================================
     REMOVE IMAGE
  ========================================================== */

  const removeImage = (id: string) => {
    setImages((current) => {
      const image = current.find((item) => item.id === id);

      if (image) {
        URL.revokeObjectURL(image.preview);
      }

      return current.filter((item) => item.id !== id);
    });

    setResult(null);
    setError(null);
  };

  /* ==========================================================
     RESET
  ========================================================== */

  const resetInspection = () => {
    images.forEach((image) => {
      URL.revokeObjectURL(image.preview);
    });

    setImages([]);
    setResult(null);
    setError(null);
    setIsInspecting(false);
  };

  /* ==========================================================
     RUN INSPECTION
  ========================================================== */

  const runInspection = async () => {
    if (!canInspect) return;

    setIsInspecting(true);
    setResult(null);
    setError(null);

    try {
      const formData = new FormData();

      images.forEach((image) => {
        formData.append("images", image.file);
      });

      const response = await fetch("/api/inspections", {
        method: "POST",
        body: formData,
      });

      let data: unknown;

      try {
        data = await response.json();
      } catch {
        throw new Error(
          "The inspection server returned an invalid response.",
        );
      }

      if (!response.ok) {
        const message =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof data.error === "string"
            ? data.error
            : "Inspection failed. Please try again.";

        throw new Error(message);
      }

      if (
        typeof data !== "object" ||
        data === null ||
        !("result" in data)
      ) {
        throw new Error(
          "The inspection response is missing the result.",
        );
      }

      const inspectionResult = data.result;

      if (
        typeof inspectionResult !== "object" ||
        inspectionResult === null
      ) {
        throw new Error(
          "The inspection result is invalid.",
        );
      }

      setResult(inspectionResult as InspectionResult);
    } catch (error) {
      console.error("Inspection error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong while inspecting the vehicle.",
      );
    } finally {
      setIsInspecting(false);
    }
  };

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      {/* Background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />
      </div>

      {/* Navigation */}
      <header className="relative z-20 border-b border-white/10">
        <Navbar />
      </header>

      {/* Hero */}
      <section className="relative border-b border-white/10">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
          <div className="max-w-3xl">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-red-500" />

              <span className="text-xs uppercase tracking-[0.3em] text-red-400">
                AI Vehicle Inspection
              </span>
            </div>

            <h1 className="text-5xl font-semibold tracking-[-0.04em] md:text-7xl">
              Inspect your vehicle.
              <br />
              <span className="text-white/35">
                See what the AI sees.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-sm leading-7 text-white/50 md:text-base">
              Upload up to five vehicle images and let Auto-Vision
              analyse visible condition, identify potential damage,
              and estimate an overall vehicle condition score.
            </p>
          </div>
        </div>
      </section>

      {/* Main */}
      <section className="relative mx-auto max-w-7xl px-6 py-12 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
          {/* ==================================================
              UPLOAD PANEL
          ================================================== */}

          <Card className="overflow-hidden border-white/10 bg-white/[0.035] shadow-2xl backdrop-blur-xl">
            <div className="border-b border-white/10 p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-white">
                    Vehicle images
                  </p>

                  <p className="mt-1 text-sm text-white/40">
                    Upload clear photos showing different areas of
                    the vehicle.
                  </p>
                </div>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-black/40">
                  <CarFront className="h-5 w-5 text-white/40" />
                </div>
              </div>
            </div>

            <div className="space-y-6 p-6">
              {/* Upload box */}
              {images.length < MAX_IMAGES && (
                <label
                  htmlFor="vehicle-images"
                  className="group flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-black/30 px-6 py-12 text-center transition hover:border-red-500/40 hover:bg-white/[0.025]"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.035] transition group-hover:scale-105 group-hover:border-red-500/30">
                    <ImagePlus className="h-6 w-6 text-white/40 transition group-hover:text-red-400" />
                  </div>

                  <p className="mt-5 text-sm font-medium text-white">
                    Upload vehicle images
                  </p>

                  <p className="mt-2 max-w-sm text-xs leading-5 text-white/35">
                    Add up to {MAX_IMAGES} images. Clear exterior
                    photos produce better inspection results.
                  </p>

                  <div className="mt-5 flex items-center gap-2 text-xs text-white/35">
                    <Upload className="h-3.5 w-3.5" />
                    JPG, PNG or WEBP
                  </div>

                  <input
                    id="vehicle-images"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </label>
              )}

              {/* Image count */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-white">
                    Uploaded images
                  </p>

                  <p className="mt-1 text-xs text-white/35">
                    {images.length} of {MAX_IMAGES} images
                  </p>
                </div>

                {images.length > 0 && (
                  <Badge className="border border-red-500/20 bg-red-500/10 text-red-300">
                    {images.length}/{MAX_IMAGES}
                  </Badge>
                )}
              </div>

              {/* Image previews */}
              {images.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {images.map((image, index) => (
                    <div
                      key={image.id}
                      className="group relative overflow-hidden rounded-lg border border-white/10 bg-black"
                    >
                      <img
                        src={image.preview}
                        alt={`Vehicle image ${index + 1}`}
                        className="aspect-[4/3] w-full object-cover"
                      />

                      <div className="absolute left-2 top-2 rounded-md border border-white/10 bg-black/70 px-2 py-1 text-[10px] uppercase tracking-wider text-white/70 backdrop-blur-sm">
                        Image {index + 1}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeImage(image.id)}
                        disabled={isInspecting}
                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-black/70 text-white opacity-0 backdrop-blur-sm transition hover:bg-red-500 group-hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-50"
                        aria-label="Remove image"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex min-h-32 items-center justify-center rounded-lg border border-white/10 bg-black/30">
                  <div className="text-center">
                    <ImagePlus className="mx-auto h-5 w-5 text-white/20" />

                    <p className="mt-2 text-xs text-white/30">
                      No images uploaded yet
                    </p>
                  </div>
                </div>
              )}

              {/* Error */}
              {error && (
                <div className="flex gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-4">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />

                  <div>
                    <p className="text-sm font-medium text-red-300">
                      Inspection failed
                    </p>

                    <p className="mt-1 text-xs leading-5 text-red-300/60">
                      {error}
                    </p>
                  </div>
                </div>
              )}

              <Separator className="bg-white/10" />

              {/* Tips */}
              <div className="flex gap-3 rounded-lg border border-white/10 bg-white/[0.025] p-4">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />

                <div>
                  <p className="text-sm font-medium text-white">
                    Better images, better results
                  </p>

                  <p className="mt-1 text-xs leading-5 text-white/40">
                    For the most reliable inspection, include front,
                    rear, left side, right side and interior images.
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  size="lg"
                  className="flex-1 gap-2 bg-white text-black hover:bg-red-500 hover:text-white"
                  disabled={!canInspect}
                  onClick={runInspection}
                >
                  {isInspecting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Inspecting vehicle...
                    </>
                  ) : (
                    <>
                      Inspect vehicle
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>

                <Button
                  size="lg"
                  variant="outline"
                  onClick={resetInspection}
                  disabled={isInspecting}
                  className="gap-2 border-white/10 bg-transparent text-white hover:bg-white hover:text-black"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </Button>
              </div>
            </div>
          </Card>

          {/* ==================================================
              RESULT PANEL
          ================================================== */}

          <div className="space-y-5">
            {!result ? (
              <EmptyInspectionState
                isInspecting={isInspecting}
              />
            ) : (
              <InspectionResultCard result={result} />
            )}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="relative border-t border-white/10">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
          <div className="mb-10">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-red-500" />

              <p className="text-xs uppercase tracking-[0.25em] text-red-400">
                How it works
              </p>
            </div>

            <h2 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">
              From images to
              <span className="text-white/35">
                {" "}
                vehicle intelligence.
              </span>
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <ProcessCard
              number="01"
              icon={<ImagePlus className="h-5 w-5" />}
              title="Upload images"
              description="Provide up to five clear images showing different areas of the vehicle."
            />

            <ProcessCard
              number="02"
              icon={<ScanSearch className="h-5 w-5" />}
              title="AI vision analysis"
              description="Computer vision analyses the images and identifies visible damage and condition issues."
            />

            <ProcessCard
              number="03"
              icon={<ShieldCheck className="h-5 w-5" />}
              title="Get inspection results"
              description="Receive a condition score, detected issues, severity levels and confidence scores."
            />
          </div>
        </div>

        <Footer />
      </section>
    </main>
  );
}

/* ============================================================
   EMPTY INSPECTION STATE
============================================================ */

function EmptyInspectionState({
  isInspecting,
}: {
  isInspecting: boolean;
}) {
  return (
    <Card className="relative flex min-h-[520px] flex-col items-center justify-center overflow-hidden border-white/10 bg-white/[0.035] p-8 text-center shadow-2xl">
      <div className="pointer-events-none absolute left-1/2 top-0 h-48 w-48 -translate-x-1/2 rounded-full bg-red-900/10 blur-[80px]" />

      <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-black/40">
        {isInspecting ? (
          <span className="h-7 w-7 animate-spin rounded-full border-2 border-red-400 border-t-transparent" />
        ) : (
          <ScanSearch className="h-7 w-7 text-red-400/70" />
        )}
      </div>

      <h2 className="relative mt-6 text-xl font-semibold text-white sm:text-2xl">
        {isInspecting
          ? "Analysing your vehicle..."
          : "Your inspection will appear here"}
      </h2>

      <p className="relative mt-3 max-w-sm text-sm leading-6 text-white/40">
        {isInspecting
          ? "The AI is analysing the uploaded vehicle images. This may take a few moments."
          : "Upload vehicle images and run the inspection to see detected damage, condition scores and AI analysis."}
      </p>

      <div className="relative mt-8 flex items-center gap-2 text-xs text-white/30">
        <CircleHelp className="h-4 w-4" />
        AI results depend on image quality and visibility.
      </div>
    </Card>
  );
}

/* ============================================================
   RESULT CARD
============================================================ */

type InspectionResultCardProps = {
  result: InspectionResult;
};

function InspectionResultCard({
  result,
}: InspectionResultCardProps) {
  const conditionLabel = getConditionLabel(
    result.conditionScore,
  );

  return (
    <>
      {/* Overall condition */}
      <Card className="overflow-hidden border-white/10 bg-white/[0.035]">
        <div className="border-b border-white/10 p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-white">
                Vehicle condition
              </p>

              <p className="mt-1 text-xs text-white/35">
                Computer vision inspection result
              </p>
            </div>

            <Badge className="gap-1.5 rounded-full border border-red-500/20 bg-red-500/10 text-red-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Analysed
            </Badge>
          </div>
        </div>

        <div className="p-6">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-5xl font-semibold tracking-tight text-white">
                {result.conditionScore}
                <span className="text-2xl text-white/30">
                  /100
                </span>
              </p>

              <p className="mt-2 text-sm text-red-400">
                {conditionLabel}
              </p>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-black/40">
              <Gauge className="h-7 w-7 text-white/40" />
            </div>
          </div>

          <div className="mt-7">
            <Progress
              value={result.conditionScore}
              className="h-1.5 bg-white/10 [&>div]:bg-red-500"
            />
          </div>

          <p className="mt-3 text-xs leading-5 text-white/30">
            Higher scores indicate better visible vehicle condition.
          </p>
        </div>
      </Card>

      {/* AI summary */}
      <Card className="border-white/10 bg-white/[0.035] p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-black/40">
            <Sparkles className="h-4 w-4 text-red-400" />
          </div>

          <div>
            <p className="text-sm font-medium text-white">
              AI inspection summary
            </p>

            <p className="text-xs text-white/30">
              Computer vision assessment
            </p>
          </div>
        </div>

        <Separator className="my-5 bg-white/10" />

        <p className="text-sm leading-7 text-white/50">
          {result.summary}
        </p>
      </Card>

      {/* Confidence */}
      <Card className="border-white/10 bg-white/[0.035] p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-white">
              Model confidence
            </p>

            <p className="mt-1 text-xs text-white/30">
              Confidence based on image quality and detected features.
            </p>
          </div>

          <span className="text-2xl font-semibold text-white">
            {result.confidence}%
          </span>
        </div>

        <div className="mt-5">
          <Progress
            value={result.confidence}
            className="h-1.5 bg-white/10 [&>div]:bg-red-500"
          />
        </div>

        <div className="mt-3 flex justify-between text-xs text-white/30">
          <span>Low confidence</span>
          <span>High confidence</span>
        </div>
      </Card>

      {/* Damage detection */}
      <Card className="border-white/10 bg-white/[0.035] p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-black/40">
            <Wrench className="h-4 w-4 text-red-400" />
          </div>

          <div>
            <p className="text-sm font-medium text-white">
              Detected issues
            </p>

            <p className="text-xs text-white/30">
              Potential visible damage identified by AI
            </p>
          </div>
        </div>

        <Separator className="my-5 bg-white/10" />

        <div className="space-y-4">
          {result.damages.length === 0 ? (
            <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-black/30 p-4">
              <CheckCircle2 className="h-5 w-5 text-green-400" />

              <div>
                <p className="text-sm font-medium text-white">
                  No visible issues detected
                </p>

                <p className="mt-1 text-xs text-white/30">
                  The AI did not identify obvious exterior damage.
                </p>
              </div>
            </div>
          ) : (
            result.damages.map((damage, index) => (
              <DamageRow
                key={`${damage.type}-${damage.location}-${index}`}
                damage={damage}
              />
            ))
          )}
        </div>
      </Card>
    </>
  );
}

/* ============================================================
   DAMAGE ROW
============================================================ */

function DamageRow({
  damage,
}: {
  damage: Damage;
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-black/30 p-4 transition hover:border-red-500/20">
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.035]">
            <AlertTriangle className="h-4 w-4 text-red-400" />
          </div>

          <div>
            <p className="text-sm font-medium text-white">
              {damage.type}
            </p>

            <p className="mt-1 text-xs text-white/35">
              {damage.location}
            </p>
          </div>
        </div>

        <SeverityBadge severity={damage.severity} />
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-white/30">
        <span>Detection confidence</span>

        <span className="font-medium text-white">
          {damage.confidence}%
        </span>
      </div>

      <div className="mt-2">
        <Progress
          value={damage.confidence}
          className="h-1 bg-white/10 [&>div]:bg-red-500"
        />
      </div>
    </div>
  );
}

/* ============================================================
   SEVERITY BADGE
============================================================ */

function SeverityBadge({
  severity,
}: {
  severity: Damage["severity"];
}) {
  const styles = {
    Low: "border-white/10 bg-white/[0.035] text-white/50",
    Medium:
      "border-yellow-500/20 bg-yellow-500/10 text-yellow-400",
    High: "border-red-500/20 bg-red-500/10 text-red-400",
  };

  return (
    <Badge
      variant="outline"
      className={`shrink-0 rounded-full text-[10px] uppercase tracking-wider ${styles[severity]}`}
    >
      {severity}
    </Badge>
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

function ProcessCard({
  number,
  icon,
  title,
  description,
}: ProcessCardProps) {
  return (
    <Card className="group border-white/10 bg-white/[0.035] p-6 transition duration-300 hover:-translate-y-1 hover:border-red-500/20 hover:bg-white/[0.05]">
      <div className="flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-black/40 text-white/50 transition group-hover:border-red-500/30 group-hover:text-red-400">
          {icon}
        </div>

        <span className="text-xs font-medium tracking-[0.2em] text-white/25">
          {number}
        </span>
      </div>

      <h3 className="mt-6 text-lg font-semibold text-white">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-white/40">
        {description}
      </p>
    </Card>
  );
}

/* ============================================================
   HELPERS
============================================================ */

function getConditionLabel(score: number) {
  if (score >= 90) return "Excellent condition";
  if (score >= 80) return "Good condition";
  if (score >= 70) return "Fair condition";
  if (score >= 50) return "Needs attention";

  return "Poor condition";
}