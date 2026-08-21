"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import {
  ArrowDownUp,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Clock3,
  Gauge,
  Search,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";

import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

type PredictionStatus = "Accurate" | "Close" | "Needs Review";

type Prediction = {
  id: string;
  vehicleId: string;
  brand: string;
  model: string;
  year: number;

  predictedPrice: number;
  actualPrice: number;

  confidence: number;
  accuracy: number;
  errorPercentage: number;

  status: PredictionStatus;
  predictedAt: string;
};

const initialPredictions: Prediction[] = [
  {
    id: "PR-001",
    vehicleId: "AV-001",
    brand: "Porsche",
    model: "911 Carrera",
    year: 2023,
    predictedPrice: 42500000,
    actualPrice: 43100000,
    confidence: 96,
    accuracy: 98.61,
    errorPercentage: 1.39,
    status: "Accurate",
    predictedAt: "Aug 18, 2026",
  },
  {
    id: "PR-002",
    vehicleId: "AV-002",
    brand: "BMW",
    model: "M4 Competition",
    year: 2022,
    predictedPrice: 36500000,
    actualPrice: 35800000,
    confidence: 93,
    accuracy: 98.04,
    errorPercentage: 1.96,
    status: "Accurate",
    predictedAt: "Aug 17, 2026",
  },
  {
    id: "PR-003",
    vehicleId: "AV-003",
    brand: "Mercedes-Benz",
    model: "C-Class AMG",
    year: 2023,
    predictedPrice: 31800000,
    actualPrice: 32600000,
    confidence: 91,
    accuracy: 97.55,
    errorPercentage: 2.45,
    status: "Accurate",
    predictedAt: "Aug 16, 2026",
  },
  {
    id: "PR-004",
    vehicleId: "AV-004",
    brand: "Toyota",
    model: "GR Supra",
    year: 2022,
    predictedPrice: 28900000,
    actualPrice: 26900000,
    confidence: 88,
    accuracy: 92.57,
    errorPercentage: 7.43,
    status: "Close",
    predictedAt: "Aug 15, 2026",
  },
  {
    id: "PR-005",
    vehicleId: "AV-005",
    brand: "Audi",
    model: "RS5",
    year: 2021,
    predictedPrice: 26400000,
    actualPrice: 24900000,
    confidence: 86,
    accuracy: 93.98,
    errorPercentage: 6.02,
    status: "Close",
    predictedAt: "Aug 14, 2026",
  },
  {
    id: "PR-006",
    vehicleId: "AV-006",
    brand: "Tesla",
    model: "Model 3",
    year: 2023,
    predictedPrice: 22400000,
    actualPrice: 20100000,
    confidence: 79,
    accuracy: 88.56,
    errorPercentage: 11.44,
    status: "Needs Review",
    predictedAt: "Aug 12, 2026",
  },
];

const periods = ["Last 7 days", "Last 30 days", "Last 90 days", "All time"];

const statuses = ["All", "Accurate", "Close", "Needs Review"];

const formatPrice = (price: number) => `Rs. ${(price / 1_000_000).toFixed(1)}M`;

const getAccuracyClass = (accuracy: number) => {
  if (accuracy >= 95) {
    return "text-emerald-400";
  }

  if (accuracy >= 90) {
    return "text-yellow-400";
  }

  return "text-red-400";
};

export default function PredictionAccuracyPage() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const [predictions] = useState(initialPredictions);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [period, setPeriod] = useState("Last 30 days");

  const [sort, setSort] = useState<
    "latest" | "accuracy-high" | "accuracy-low" | "error-high"
  >("latest");

  const overallAccuracy = useMemo(() => {
    if (!predictions.length) return 0;

    return (
      predictions.reduce(
        (total, prediction) => total + prediction.accuracy,
        0,
      ) / predictions.length
    );
  }, [predictions]);

  const averageError = useMemo(() => {
    if (!predictions.length) return 0;

    return (
      predictions.reduce(
        (total, prediction) => total + prediction.errorPercentage,
        0,
      ) / predictions.length
    );
  }, [predictions]);

  const averageConfidence = useMemo(() => {
    if (!predictions.length) return 0;

    return (
      predictions.reduce(
        (total, prediction) => total + prediction.confidence,
        0,
      ) / predictions.length
    );
  }, [predictions]);

  const accurateCount = predictions.filter(
    (prediction) => prediction.status === "Accurate",
  ).length;

  const filteredPredictions = useMemo(() => {
    let result = predictions.filter((prediction) => {
      const searchable = `
        ${prediction.brand}
        ${prediction.model}
        ${prediction.vehicleId}
        ${prediction.id}
      `.toLowerCase();

      const searchMatch = searchable.includes(search.toLowerCase());

      const statusMatch = status === "All" || prediction.status === status;

      return searchMatch && statusMatch;
    });

    if (sort === "accuracy-high") {
      result = [...result].sort((a, b) => b.accuracy - a.accuracy);
    }

    if (sort === "accuracy-low") {
      result = [...result].sort((a, b) => a.accuracy - b.accuracy);
    }

    if (sort === "error-high") {
      result = [...result].sort(
        (a, b) => b.errorPercentage - a.errorPercentage,
      );
    }

    if (sort === "latest") {
      result = [...result].sort(
        (a, b) =>
          new Date(b.predictedAt).getTime() - new Date(a.predictedAt).getTime(),
      );
    }

    return result;
  }, [predictions, search, status, sort]);

  const clearFilters = () => {
    setSearch("");
    setStatus("All");
    setPeriod("Last 30 days");
    setSort("latest");
  };

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      <div className="flex min-h-screen">
        <AdminSidebar
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />

        <div className="min-w-0 flex-1 lg:pl-[260px]">
          {/* Background glow */}
          <div className="pointer-events-none fixed inset-0 overflow-hidden">
            <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />
          </div>

          {/* Header */}
          <header className="relative z-20 border-b border-white/[0.07]">
            <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between px-5 sm:px-6 lg:px-10">
              <div className="flex items-center gap-4 sm:gap-5">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] lg:hidden"
                >
                  <BarChart3 className="h-4 w-4" />
                </button>

                <Link
                  href="/admin"
                  className="hidden h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] transition hover:border-red-500/30 hover:bg-red-500/10 lg:flex"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Link>

                <div>
                  <p className="text-sm font-semibold tracking-[0.25em]">
                    AUTO-VISION
                  </p>

                  <p className="mt-0.5 text-[9px] uppercase tracking-[0.2em] text-white/30">
                    Prediction Intelligence
                  </p>
                </div>
              </div>

              <div className="hidden items-center gap-3 sm:flex">
                <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-3 py-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

                  <span className="text-[9px] uppercase tracking-[0.15em] text-emerald-400">
                    Model Operational
                  </span>
                </div>
              </div>
            </div>
          </header>

          {/* Page header */}
          <section className="relative mx-auto max-w-[1600px] px-5 pb-8 pt-10 sm:px-6 sm:pt-14 lg:px-10">
            <div className="flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <div className="mb-5 flex items-center gap-3">
                  <span className="h-px w-10 bg-red-500" />

                  <span className="text-xs uppercase tracking-[0.3em] text-red-400">
                    Prediction Accuracy
                  </span>
                </div>

                <h1 className="text-4xl font-semibold tracking-[-0.04em] sm:text-5xl lg:text-6xl">
                  Model Performance
                  <span className="text-white/30">.</span>
                </h1>

                <p className="mt-5 max-w-2xl text-sm leading-7 text-white/45">
                  Monitor how accurately Auto-Vision predicts vehicle valuations
                  and identify predictions that require review.
                </p>
              </div>

              {/* Period */}
              <SelectFilter
                value={period}
                options={periods}
                onChange={setPeriod}
              />
            </div>
          </section>

          {/* Statistics */}
          <section className="relative mx-auto max-w-[1600px] px-5 sm:px-6 lg:px-10">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 ">
              <MetricCard
                label="Overall Accuracy"
                value={`${overallAccuracy.toFixed(1)}%`}
                description="Prediction correctness"
                icon={Gauge}
                trend="+2.8%"
                positive
              />

              <MetricCard
                label="Predictions Evaluated"
                value={predictions.length.toString()}
                description="Historical predictions"
                icon={BarChart3}
              />

              <MetricCard
                label="Average Error"
                value={`${averageError.toFixed(1)}%`}
                description="Mean prediction deviation"
                icon={TrendingDown}
                trend="-1.4%"
                positive
              />

              <MetricCard
                label="Model Confidence"
                value={`${averageConfidence.toFixed(1)}%`}
                description="Average AI confidence"
                icon={CheckCircle2}
                trend="+1.9%"
                positive
              />
            </div>
          </section>

          {/* Accuracy overview */}
          <section className="relative mx-auto mt-5 max-w-[1600px] px-5 sm:px-6 lg:px-10">
            <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
              {/* Main chart */}
              <Card className="overflow-hidden border-white/10 bg-white/[0.025]">
                <div className="border-b border-white/10 p-5 sm:p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-lg   font-bold text-white ">
                        Accuracy Overview
                      </p>

                      <p className="mt-1 text-xs text-white/30">
                        Prediction performance over recent evaluations
                      </p>
                    </div>

                    <div className="flex items-center gap-4 text-[9px] uppercase tracking-[0.15em] text-white/30">
                      <span className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                        Accuracy
                      </span>

                      <span className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                        Target
                      </span>
                    </div>
                  </div>
                </div>

                <AccuracyChart />
              </Card>

              {/* Distribution */}
              <Card className="border-white/10 bg-white/[0.025]">
                <div className="border-b border-white/10 p-5">
                  <p className="text-sm font-medium">Accuracy Distribution</p>

                  <p className="mt-1 text-xs text-white/30">
                    Prediction quality breakdown
                  </p>
                </div>

                <div className="space-y-6 p-5">
                  <DistributionRow
                    label="95–100%"
                    count={3}
                    total={predictions.length}
                    className="bg-emerald-400"
                  />

                  <DistributionRow
                    label="90–94%"
                    count={2}
                    total={predictions.length}
                    className="bg-yellow-400"
                  />

                  <DistributionRow
                    label="Below 90%"
                    count={1}
                    total={predictions.length}
                    className="bg-red-400"
                  />

                  <Separator className="bg-white/10" />

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
                        Accurate predictions
                      </p>

                      <p className="mt-1 text-2xl font-semibold text-2xl text-white">
                        {accurateCount}
                      </p>
                    </div>

                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10">
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </section>

          {/* Prediction table */}
          <section className="relative mx-auto max-w-[1600px] px-5 pb-24 pt-5 sm:px-6 lg:px-10">
            <Card className="overflow-hidden border-white/10 bg-white/[0.025]">
              {/* Toolbar */}
              <div className="border-b border-white/10 p-4">
                <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
                  {/* Search */}
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />

                    <Input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search vehicle or prediction ID..."
                      className="h-11 border-white/10 bg-black/40 pl-11 text-white placeholder:text-white/25 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:flex">
                    <SelectFilter
                      value={status}
                      options={statuses}
                      onChange={setStatus}
                    />

                    <Button
                      variant="outline"
                      onClick={() =>
                        setSort((current) =>
                          current === "latest"
                            ? "accuracy-high"
                            : current === "accuracy-high"
                              ? "accuracy-low"
                              : current === "accuracy-low"
                                ? "error-high"
                                : "latest",
                        )
                      }
                      className="h-11 border-white/10 bg-black/40 text-white hover:bg-white/10"
                    >
                      <ArrowDownUp className="mr-2 h-4 w-4" />

                      <span className="hidden sm:inline">
                        {sort === "latest"
                          ? "Latest"
                          : sort === "accuracy-high"
                            ? "Best Accuracy"
                            : sort === "accuracy-low"
                              ? "Lowest Accuracy"
                              : "Highest Error"}
                      </span>
                    </Button>
                  </div>
                </div>

                {(search || status !== "All") && (
                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                    <div className="text-xs text-white/35">Filters applied</div>

                    <button
                      type="button"
                      onClick={clearFilters}
                      className="flex items-center gap-2 text-xs uppercase tracking-wider text-white/50 transition hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                      Clear
                    </button>
                  </div>
                )}
              </div>

              {/* Desktop table */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full min-w-[1050px]">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[0.015]">
                      <TableHeader>Vehicle</TableHeader>
                      <TableHeader>Predicted</TableHeader>
                      <TableHeader>Actual</TableHeader>
                      <TableHeader>Variance</TableHeader>
                      <TableHeader>Confidence</TableHeader>
                      <TableHeader>Accuracy</TableHeader>
                      <TableHeader>Status</TableHeader>
                      <TableHeader>Evaluated</TableHeader>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredPredictions.map((prediction) => (
                      <PredictionRow
                        key={prediction.id}
                        prediction={prediction}
                      />
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="divide-y divide-white/10 lg:hidden">
                {filteredPredictions.map((prediction) => (
                  <PredictionMobileCard
                    key={prediction.id}
                    prediction={prediction}
                  />
                ))}
              </div>

              {/* Empty */}
              {filteredPredictions.length === 0 && (
                <div className="flex min-h-[350px] flex-col items-center justify-center px-6 text-center">
                  <Search className="h-7 w-7 text-white/20" />

                  <h3 className="mt-4 text-lg font-medium">
                    No predictions found
                  </h3>

                  <p className="mt-2 max-w-sm text-sm text-white/35">
                    No prediction records match your current filters.
                  </p>

                  <Button
                    onClick={clearFilters}
                    variant="outline"
                    className="mt-5 border-white/10 bg-transparent text-white"
                  >
                    Clear filters
                  </Button>
                </div>
              )}

              {/* Footer */}
              {filteredPredictions.length > 0 && (
                <div className="border-t border-white/10 px-5 py-4">
                  <p className="text-xs text-white/30">
                    Showing{" "}
                    <span className="text-white/60">
                      {filteredPredictions.length}
                    </span>{" "}
                    of{" "}
                    <span className="text-white/60">{predictions.length}</span>{" "}
                    prediction records
                  </p>
                </div>
              )}
            </Card>
          </section>
        </div>
      </div>
    </main>
  );
}

/* ============================================================
   METRIC CARD
============================================================ */

function MetricCard({
  label,
  value,
  description,
  icon: Icon,
  trend,
  positive,
}: {
  label: string;
  value: string;
  description: string;
  icon: React.ElementType;
  trend?: string;
  positive?: boolean;
}) {
  return (
    <Card className="border-white/10 bg-white/[0.025] p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
            {label}
          </p>

          <p className="mt-3 text-3xl font-semibold tracking-tight text-white">
            {value}
          </p>

          <p className="mt-1 text-xs text-white/30">{description}</p>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
          <Icon className="h-4 w-4 text-white/40" />
        </div>
      </div>

      {trend && (
        <div
          className={`mt-4 flex items-center gap-1 text-[10px] ${
            positive ? "text-emerald-400" : "text-red-400"
          }`}
        >
          <TrendingUp className="h-3 w-3" />
          {trend}
          <span className="text-white/20">vs previous period</span>
        </div>
      )}
    </Card>
  );
}

/* ============================================================
   ACCURACY CHART
============================================================ */

function AccuracyChart() {
  const points = [88, 91, 89, 94, 92, 95, 93, 96, 95, 97, 96, 98];

  const width = 1000;
  const height = 280;

  const min = 80;
  const max = 100;

  const getX = (index: number) => (index / (points.length - 1)) * width;

  const getY = (value: number) =>
    height - ((value - min) / (max - min)) * height;

  const line = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${getX(index)} ${getY(point)}`,
    )
    .join(" ");

  const area = `
    ${line}
    L ${width} ${height}
    L 0 ${height}
    Z
  `;

  return (
    <div className="p-5 sm:p-6">
      <div className="relative h-[280px] w-full overflow-hidden">
        {/* Grid */}
        <div className="absolute inset-0 flex flex-col justify-between">
          {[100, 95, 90, 85, 80].map((value) => (
            <div key={value} className="flex items-center gap-3">
              <span className="w-8 text-right text-[9px] text-white/20">
                {value}%
              </span>

              <div className="h-px flex-1 bg-white/[0.05]" />
            </div>
          ))}
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          className="absolute bottom-0 left-11 right-0 h-[250px] w-[calc(100%-44px)]"
        >
          <defs>
            <linearGradient id="accuracyGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(239 68 68)" stopOpacity="0.25" />

              <stop offset="100%" stopColor="rgb(239 68 68)" stopOpacity="0" />
            </linearGradient>
          </defs>

          <path d={area} fill="url(#accuracyGradient)" />

          <path
            d={line}
            fill="none"
            stroke="rgb(239 68 68)"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
          />

          {points.map((point, index) => (
            <circle
              key={index}
              cx={getX(index)}
              cy={getY(point)}
              r="4"
              fill="rgb(239 68 68)"
            />
          ))}
        </svg>

        {/* X axis */}
        <div className="absolute bottom-0 left-11 right-0 flex justify-between">
          {["Aug 10", "Aug 12", "Aug 14", "Aug 16", "Aug 18", "Aug 20"].map(
            (date) => (
              <span key={date} className="text-[9px] text-white/20">
                {date}
              </span>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   DISTRIBUTION
============================================================ */

function DistributionRow({
  label,
  count,
  total,
  className,
}: {
  label: string;
  count: number;
  total: number;
  className: string;
}) {
  const percentage = (count / total) * 100;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs text-white/50">{label}</span>

        <span className="text-xs text-white/60">{count}</span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className={`h-full rounded-full ${className}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

/* ============================================================
   TABLE HEADER
============================================================ */

function TableHeader({ children }: { children: React.ReactNode }) {
  return (
    <th className="px-5 py-4 text-left text-[9px] uppercase tracking-[0.2em] text-white/25">
      {children}
    </th>
  );
}

/* ============================================================
   TABLE ROW
============================================================ */

function PredictionRow({ prediction }: { prediction: Prediction }) {
  return (
    <tr className="group border-b border-white/[0.06] transition hover:bg-white/[0.025]">
      {/* Vehicle */}
      <td className="px-5 py-5">
        <div>
          <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
            {prediction.vehicleId}
          </p>

          <p className="mt-1 text-sm font-medium  text-white">
            {prediction.brand} {prediction.model}
          </p>

          <p className="mt-1 text-xs text-white/25">
            {prediction.year} · {prediction.id}
          </p>
        </div>
      </td>

      {/* Predicted */}
      <td className="px-5 py-5">
        <p className="text-sm text-white/70">
          {formatPrice(prediction.predictedPrice)}
        </p>
      </td>

      {/* Actual */}
      <td className="px-5 py-5">
        <p className="text-sm text-white/70">
          {formatPrice(prediction.actualPrice)}
        </p>
      </td>

      {/* Variance */}
      <td className="px-5 py-5">
        <div className="flex items-center gap-2">
          {prediction.predictedPrice <= prediction.actualPrice ? (
            <TrendingUp className="h-3.5 w-3.5 text-red-400" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5 text-yellow-400" />
          )}

          <span className="text-xs text-white/50">
            {prediction.errorPercentage.toFixed(2)}%
          </span>
        </div>
      </td>

      {/* Confidence */}
      <td className="px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-white/50"
              style={{
                width: `${prediction.confidence}%`,
              }}
            />
          </div>

          <span className="text-xs text-white/50">
            {prediction.confidence}%
          </span>
        </div>
      </td>

      {/* Accuracy */}
      <td className="px-5 py-5">
        <p
          className={`text-sm font-semibold ${getAccuracyClass(
            prediction.accuracy,
          )}`}
        >
          {prediction.accuracy.toFixed(2)}%
        </p>

        <p className="mt-1 text-[9px] uppercase tracking-wider text-white/20">
          Accuracy
        </p>
      </td>

      {/* Status */}
      <td className="px-5 py-5">
        <PredictionStatusBadge status={prediction.status} />
      </td>

      {/* Date */}
      <td className="px-5 py-5">
        <div className="flex items-center gap-2">
          <Clock3 className="h-3.5 w-3.5 text-white/20" />

          <span className="text-xs text-white/35">
            {prediction.predictedAt}
          </span>
        </div>
      </td>
    </tr>
  );
}

/* ============================================================
   MOBILE CARD
============================================================ */

function PredictionMobileCard({ prediction }: { prediction: Prediction }) {
  return (
    <div className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
            {prediction.vehicleId}
          </p>

          <h3 className="mt-1 truncate text-sm font-medium">
            {prediction.brand} {prediction.model}
          </h3>

          <p className="mt-1 text-xs text-white/25">
            {prediction.year} · {prediction.id}
          </p>
        </div>

        <PredictionStatusBadge status={prediction.status} />
      </div>

      <Separator className="my-5 bg-white/10" />

      <div className="grid grid-cols-2 gap-5">
        <MobileMetric
          label="Predicted"
          value={formatPrice(prediction.predictedPrice)}
        />

        <MobileMetric
          label="Actual"
          value={formatPrice(prediction.actualPrice)}
        />

        <MobileMetric label="Confidence" value={`${prediction.confidence}%`} />

        <MobileMetric
          label="Variance"
          value={`${prediction.errorPercentage.toFixed(2)}%`}
        />
      </div>

      <div className="mt-5 rounded-lg border border-white/[0.07] bg-white/[0.02] p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
              Prediction Accuracy
            </p>

            <p
              className={`mt-1 text-2xl font-semibold ${getAccuracyClass(
                prediction.accuracy,
              )}`}
            >
              {prediction.accuracy.toFixed(2)}%
            </p>
          </div>

          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10">
            <Gauge
              className={`h-5 w-5 ${getAccuracyClass(prediction.accuracy)}`}
            />
          </div>
        </div>

        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-red-500"
            style={{
              width: `${prediction.accuracy}%`,
            }}
          />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-[10px] text-white/25">
        <Clock3 className="h-3.5 w-3.5" />
        Evaluated {prediction.predictedAt}
      </div>
    </div>
  );
}

/* ============================================================
   MOBILE METRIC
============================================================ */

function MobileMetric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[9px] uppercase tracking-[0.15em] text-white/25">
        {label}
      </p>

      <p className="mt-1 text-sm text-white/70">{value}</p>
    </div>
  );
}

/* ============================================================
   STATUS BADGE
============================================================ */

function PredictionStatusBadge({ status }: { status: PredictionStatus }) {
  const config = {
    Accurate: {
      icon: CheckCircle2,
      className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    },

    Close: {
      icon: CircleAlert,
      className: "border-yellow-500/20 bg-yellow-500/10 text-yellow-400",
    },

    "Needs Review": {
      icon: CircleAlert,
      className: "border-red-500/20 bg-red-500/10 text-red-400",
    },
  };

  const current = config[status];
  const Icon = current.icon;

  return (
    <Badge
      variant="outline"
      className={`gap-1.5 rounded-full ${current.className}`}
    >
      <Icon className="h-3 w-3" />

      {status}
    </Badge>
  );
}

/* ============================================================
   SELECT FILTER
============================================================ */

function SelectFilter({
  value,
  options,
  onChange,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 min-w-[130px] appearance-none rounded-md border border-white/10 bg-black/40 px-4 pr-9 text-sm text-white outline-none transition focus:border-red-500"
      >
        {options.map((option) => (
          <option key={option} value={option} className="bg-[#0b0b0b]">
            {option}
          </option>
        ))}
      </select>

      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
    </div>
  );
}
