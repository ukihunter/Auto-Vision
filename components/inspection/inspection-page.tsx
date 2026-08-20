"use client";

import { ChangeEvent, useState } from "react";
import Link from "next/link";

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
  SeparatorHorizontal,
  ShieldCheck,
  Sparkles,
  Upload,
  Wrench,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";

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
  conditionScore: number;
  confidence: number;
  summary: string;
  damages: Damage[];
};

const MAX_IMAGES = 5;

export function InspectionPage() {
  const [images, setImages] = useState<InspectionImage[]>([]);
  const [isInspecting, setIsInspecting] = useState(false);
  const [result, setResult] = useState<InspectionResult | null>(null);

  const canInspect = images.length >= 1 && !isInspecting;

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);

    if (!files.length) return;

    const availableSlots = MAX_IMAGES - images.length;

    const selectedFiles = files.slice(0, availableSlots);

    const newImages: InspectionImage[] = selectedFiles.map((file) => ({
      id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
      file,
      preview: URL.createObjectURL(file),
    }));

    setImages((current) => [...current, ...newImages]);

    event.target.value = "";
  };

  const removeImage = (id: string) => {
    setImages((current) => {
      const image = current.find((item) => item.id === id);

      if (image) {
        URL.revokeObjectURL(image.preview);
      }

      return current.filter((item) => item.id !== id);
    });

    setResult(null);
  };

  const resetInspection = () => {
    images.forEach((image) => {
      URL.revokeObjectURL(image.preview);
    });

    setImages([]);
    setResult(null);
    setIsInspecting(false);
  };

  const runInspection = async () => {
    if (!canInspect) return;

    setIsInspecting(true);
    setResult(null);

    /*
     * Temporary mock inspection.
     *
     * Later replace this section with:
     *
     * const formData = new FormData();
     *
     * images.forEach((image) => {
     *   formData.append("images", image.file);
     * });
     *
     * const response = await fetch("/api/vision", {
     *   method: "POST",
     *   body: formData,
     * });
     *
     * if (!response.ok) {
     *   throw new Error("Inspection failed");
     * }
     *
     * const data = await response.json();
     * setResult(data);
     */

    await new Promise((resolve) => setTimeout(resolve, 1800));

    setResult({
      conditionScore: 84,
      confidence: 92.6,
      summary:
        "The vehicle appears to be in good overall condition. Minor exterior wear was detected, but no major structural damage was identified from the provided images.",
      damages: [
        {
          type: "Minor Scratch",
          location: "Front Right Door",
          severity: "Low",
          confidence: 94,
        },
        {
          type: "Paint Wear",
          location: "Rear Bumper",
          severity: "Low",
          confidence: 88,
        },
        {
          type: "Small Dent",
          location: "Left Rear Panel",
          severity: "Medium",
          confidence: 79,
        },
      ],
    });

    setIsInspecting(false);
  };

  return (
    <main className="min-h-screen bg-[#050505] text-[#f5f5f5]">
      {/* =====================================================
          HEADER
      ====================================================== */}

      <header className="relative z-20 border-b border-[#242424] bg-[#050505]">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
          <Link
            href="/"
            className="text-sm font-semibold tracking-[0.35em] text-[#f5f5f5]"
          >
            AUTO-VISION
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            <Link
              href="/vehicles"
              className="text-xs uppercase tracking-[0.18em] text-[#737373] transition hover:text-[#f5f5f5]"
            >
              Vehicles
            </Link>

            <Link
              href="/prediction"
              className="text-xs uppercase tracking-[0.18em] text-[#737373] transition hover:text-[#f5f5f5]"
            >
              Prediction
            </Link>

            <Link
              href="/inspection"
              className="text-xs uppercase tracking-[0.18em] text-[#f5f5f5]"
            >
              Inspection
            </Link>

            <Link
              href="/ai-assistant"
              className="text-xs uppercase tracking-[0.18em] text-[#737373] transition hover:text-[#f5f5f5]"
            >
              AI Assistant
            </Link>
          </nav>

          <Link href="/login">
            <Button
              variant="outline"
              className="border-[#333333] bg-transparent text-xs uppercase tracking-[0.15em] text-[#f5f5f5] hover:bg-[#f5f5f5] hover:text-[#050505]"
            >
              Get Started
            </Button>
          </Link>
        </div>
      </header>
      {/* =====================================================
          HERO
      ====================================================== */}
      <section className="border-b border-[#242424] bg-[#050505]">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
          <div className="max-w-3xl">
            <Badge
              variant="outline"
              className="gap-2 rounded-full border-[#333333] bg-transparent px-3 py-1 text-[#f5f5f5]"
            >
              <ScanSearch className="h-3.5 w-3.5" />
              AI VEHICLE INSPECTION
            </Badge>

            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-[#f5f5f5] sm:text-5xl lg:text-6xl">
              Inspect your vehicle
              <span className="block text-[#737373]">
                with computer vision.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-7 text-[#737373] sm:text-lg">
              Upload up to five images of a vehicle and let Auto-Vision analyse
              its visible condition, identify potential damage, and estimate an
              overall condition score.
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
              UPLOAD PANEL
          ================================================== */}

          <Card className="overflow-hidden border-[#242424] bg-[#0b0b0b]">
            <div className="border-b border-border p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[#f5f5f5]">
                    Vehicle images
                  </p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Upload clear photos showing different areas of the vehicle.
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#242424] bg-[#111111]">
                  <CarFront className="h-5 w-5 text-[#737373]" />
                </div>
              </div>
            </div>

            <div className="space-y-6 p-6">
              {/* Upload box */}

              {images.length < MAX_IMAGES && (
                <label
                  htmlFor="vehicle-images"
                  className="group flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#333333] bg-[#0b0b0b] px-6 py-12 text-center transition hover:border-[#555555] hover:bg-[#111111]"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#242424] bg-[#111111] transition group-hover:scale-105">
                    <ImagePlus className="h-6 w-6 text-[#737373]" />
                  </div>
                  <p className="mt-5 text-sm font-medium text-foreground">
                    Upload vehicle images
                  </p>

                  <p className="mt-2 max-w-sm text-xs leading-5 text-muted-foreground">
                    Add up to {MAX_IMAGES} images. Clear exterior photos produce
                    better inspection results.
                  </p>

                  <div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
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

                  <p className="mt-1 text-xs text-muted-foreground">
                    {images.length} of {MAX_IMAGES} images
                  </p>
                </div>

                {images.length > 0 && (
                  <Badge variant="outline" className="border-border text-white">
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
                      className="group relative overflow-hidden rounded-lg border border-border bg-muted/20"
                    >
                      <img
                        src={image.preview}
                        alt={`Vehicle image ${index + 1}`}
                        className="aspect-[4/3] w-full object-cover"
                      />

                      <div className="absolute left-2 top-2 rounded-md border border-border bg-background/90 px-2 py-1 text-[10px] uppercase tracking-wider text-foreground backdrop-blur-sm">
                        Image {index + 1}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeImage(image.id)}
                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-border bg-background/90 text-foreground opacity-0 shadow-sm backdrop-blur-sm transition-opacity hover:bg-background group-hover:opacity-100"
                        aria-label="Remove image"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex min-h-32 items-center justify-center rounded-lg  border-[#242424] bg-[#111111]">
                  <div className="text-center">
                    <ImagePlus className="mx-auto h-5 w-5 text-muted-foreground" />

                    <p className="mt-2 text-xs text-muted-foreground">
                      No images uploaded yet
                    </p>
                  </div>
                </div>
              )}

              <Separator />

              {/* Tips */}

              <div className="flex gap-3 rounded-lg border border-[#242424] bg-[#111111] p-4">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#737373]" />

                <div>
                  <p className="text-sm font-medium text-[#f5f5f5]">
                    Better images, better results
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[#737373]">
                    For the most reliable inspection, include front, rear, left
                    side, right side and interior images.
                  </p>
                </div>
              </div>

              {/* Actions */}

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  size="lg"
                  className="flex-1 gap-2 bg-red-600 text-white hover:bg-red-700"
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
                  className="gap-2 border-border"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </Button>
              </div>
            </div>
          </Card>

          {/* =================================================
              RESULT PANEL
          ================================================== */}

          <div className="space-y-6">
            {!result ? (
              <EmptyInspectionState />
            ) : (
              <InspectionResultCard result={result} />
            )}
          </div>
        </div>
      </section>

      {/* =====================================================
          HOW IT WORKS
      ====================================================== */}

      <section className="border-t border-border">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
          <div className="mb-10">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
              How it works
            </p>

            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#f5f5f5] ">
              From images to vehicle intelligence.
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3 ">
            <ProcessCard
              number="01"
              icon={<ImagePlus className="h-5 w-5 " />}
              title="Upload images"
              description="Provide up to five clear images showing different areas of the vehicle."
            />

            <ProcessCard
              number="02"
              icon={<ScanSearch className="h-5 w-5" />}
              title="AI vision analysis"
              description="The computer vision model analyses the images and identifies visible damage and condition issues."
            />

            <ProcessCard
              number="03"
              icon={<ShieldCheck className="h-5 w-5" />}
              title="Get inspection results"
              description="Receive a condition score, detected issues, severity levels and confidence scores."
            />
          </div>
        </div>
      </section>
    </main>
  );
}

/* ============================================================
   NAVIGATION
============================================================ */

function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="text-xs uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground"
    >
      {children}
    </Link>
  );
}

/* ============================================================
   EMPTY INSPECTION STATE
============================================================ */

function EmptyInspectionState() {
  return (
    <Card className="flex min-h-[520px] flex-col items-center justify-center border-border bg-[#111111] p-8 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-background">
        <ScanSearch className="h-7 w-7 text-dark" />
      </div>

      <h2 className="mt-6 text-xl font-semibold text-white sm:text-2xl">
        Your inspection will appear here
      </h2>

      <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
        Upload vehicle images and run the inspection to see detected damage,
        condition scores and AI analysis.
      </p>

      <div className="mt-8 flex items-center gap-2 text-xs text-muted-foreground">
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

function InspectionResultCard({ result }: InspectionResultCardProps) {
  const conditionLabel = getConditionLabel(result.conditionScore);

  return (
    <>
      {/* Overall condition */}

      <Card className="overflow-hidden border-border bg-card">
        <div className="border-b border-border p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-card-foreground">
                Vehicle condition
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                Computer vision inspection result
              </p>
            </div>

            <Badge className="gap-1.5 rounded-full">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Analysed
            </Badge>
          </div>
        </div>

        <div className="p-6">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-5xl font-semibold tracking-tight text-foreground">
                {result.conditionScore}
                <span className="text-2xl text-muted-foreground">/100</span>
              </p>

              <p className="mt-2 text-sm text-muted-foreground">
                {conditionLabel}
              </p>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-background">
              <Gauge className="h-7 w-7 text-muted-foreground" />
            </div>
          </div>

          <div className="mt-7">
            <Progress value={result.conditionScore} />
          </div>

          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            Higher scores indicate better visible vehicle condition.
          </p>
        </div>
      </Card>

      {/* AI summary */}

      <Card className="border-border bg-card p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background">
            <Sparkles className="h-4 w-4 text-muted-foreground" />
          </div>

          <div>
            <p className="text-sm font-medium text-card-foreground">
              AI inspection summary
            </p>

            <p className="text-xs text-muted-foreground">
              Computer vision assessment
            </p>
          </div>
        </div>

        <Separator className="my-5" />

        <p className="text-sm leading-7 text-muted-foreground">
          {result.summary}
        </p>
      </Card>

      {/* Confidence */}

      <Card className="border-border bg-card p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-card-foreground">
              Model confidence
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Confidence based on image quality and detected features.
            </p>
          </div>

          <span className="text-2xl font-semibold text-foreground">
            {result.confidence}%
          </span>
        </div>

        <div className="mt-5">
          <Progress value={result.confidence} />
        </div>

        <div className="mt-3 flex justify-between text-xs text-muted-foreground">
          <span>Low confidence</span>
          <span>High confidence</span>
        </div>
      </Card>

      {/* Damage detection */}

      <Card className="border-border bg-card p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background">
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </div>

          <div>
            <p className="text-sm font-medium text-card-foreground">
              Detected issues
            </p>

            <p className="text-xs text-muted-foreground">
              Potential visible damage identified by AI
            </p>
          </div>
        </div>

        <Separator className="my-5" />

        <div className="space-y-4">
          {result.damages.length === 0 ? (
            <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/20 p-4">
              <CheckCircle2 className="h-5 w-5 text-muted-foreground" />

              <div>
                <p className="text-sm font-medium text-foreground">
                  No visible issues detected
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  The AI did not identify obvious exterior damage.
                </p>
              </div>
            </div>
          ) : (
            result.damages.map((damage, index) => (
              <DamageRow key={`${damage.type}-${index}`} damage={damage} />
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

function DamageRow({ damage }: { damage: Damage }) {
  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/20">
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </div>

          <div>
            <p className="text-sm font-medium text-foreground">{damage.type}</p>

            <p className="mt-1 text-xs text-muted-foreground">
              {damage.location}
            </p>
          </div>
        </div>

        <SeverityBadge severity={damage.severity} />
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
        <span>Detection confidence</span>

        <span className="font-medium text-foreground">
          {damage.confidence}%
        </span>
      </div>

      <div className="mt-2">
        <Progress value={damage.confidence} />
      </div>
    </div>
  );
}

/* ============================================================
   SEVERITY BADGE
============================================================ */

function SeverityBadge({ severity }: { severity: Damage["severity"] }) {
  return (
    <Badge
      variant="outline"
      className="shrink-0 rounded-full border-border text-[10px] uppercase tracking-wider text-muted-foreground"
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

function ProcessCard({ number, icon, title, description }: ProcessCardProps) {
  return (
    <Card className="border-border bg-card p-6">
      <div className="flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-background">
          {icon}
        </div>

        <span className="text-xs font-medium tracking-[0.2em] text-muted-foreground">
          {number}
        </span>
      </div>

      <h3 className="mt-6 text-lg font-semibold text-card-foreground">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-muted-foreground">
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
