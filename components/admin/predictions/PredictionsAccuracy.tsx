"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import Link from "next/link";

import {
  ArrowDownUp,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock3,
  Gauge,
  Menu,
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

/* ============================================================
   TYPES
============================================================ */

type Prediction = {
  id: string;
  userId: string;
  brand: string;
  model: string;
  year: number;
  mileage: number;
  fuelType: string;
  transmission: string;
  engineCapacity: number;
  condition: string;
  price: number;
  priceMillions: number;
  minPrice: number;
  maxPrice: number;
  minPriceMillions: number;
  maxPriceMillions: number;
  reliability: string;
  reliabilityNote: string;
  similarVehiclesInTrainingData: number;
  intervalBasis: string | null;
  intervalHalfWidthPercent: number;
  modelName: string;
  modelType: string;
  testMAPE: number;
  testR2: number;
  createdAt: string;
};

type SortType = "latest" | "price-high" | "price-low" | "r2-high" | "mape-low";

type ReliabilityFilter = "All" | "High" | "Medium" | "Low";

/* ============================================================
   CONSTANTS
============================================================ */

const reliabilityOptions = ["All", "High", "Medium", "Low"];

const ITEMS_PER_PAGE = 5;

/* ============================================================
   HELPERS
============================================================ */

const formatPrice = (price: number) => {
  if (!Number.isFinite(price)) return "Rs. 0";

  if (price >= 1_000_000) {
    return `Rs. ${(price / 1_000_000).toFixed(1)}M`;
  }

  if (price >= 1_000) {
    return `Rs. ${(price / 1_000).toFixed(0)}K`;
  }

  return `Rs. ${price.toFixed(0)}`;
};

const formatFullPrice = (price: number) => {
  if (!Number.isFinite(price)) return "Rs. 0";

  return `Rs. ${new Intl.NumberFormat("en-LK").format(Math.round(price))}`;
};

const formatDate = (date: string) => {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Unknown";
  }

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const formatNumber = (value: number) => {
  return new Intl.NumberFormat("en-US").format(value);
};

const normalizeReliability = (value: string) => {
  const normalized = value.toLowerCase();

  if (normalized.includes("high")) return "High";
  if (normalized.includes("medium")) return "Medium";
  if (normalized.includes("low")) return "Low";

  return value;
};

const getReliabilityClass = (reliability: string) => {
  const value = normalizeReliability(reliability);

  if (value === "High") {
    return "border-emerald-500/20 bg-emerald-500/10 text-emerald-400";
  }

  if (value === "Medium") {
    return "border-yellow-500/20 bg-yellow-500/10 text-yellow-400";
  }

  return "border-red-500/20 bg-red-500/10 text-red-400";
};

const getR2Percentage = (r2: number) => {
  if (!Number.isFinite(r2)) return 0;

  /*
   * R² normally ranges from 0 to 1.
   * If your Python model already returns a percentage,
   * values > 1 are handled as percentages.
   */

  if (r2 <= 1) {
    return Math.max(0, Math.min(100, r2 * 100));
  }

  return Math.max(0, Math.min(100, r2));
};

const getMAPEPercentage = (mape: number) => {
  if (!Number.isFinite(mape)) return 0;

  return mape;
};

/* ============================================================
   MAIN PAGE
============================================================ */

export default function PredictionAccuracyPage() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const [predictions, setPredictions] = useState<Prediction[]>([]);

  const [search, setSearch] = useState("");

  const [reliability, setReliability] = useState<ReliabilityFilter>("All");

  const [sort, setSort] = useState<SortType>("latest");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  /* ==========================================================
     PAGINATION
  ========================================================== */

  const [currentPage, setCurrentPage] = useState(1);

  /* ==========================================================
     FETCH DATABASE PREDICTIONS
  ========================================================== */

  const fetchPredictions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/admin/predictions", {
        method: "GET",
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to load predictions.");
      }

      setPredictions(data.predictions ?? []);
    } catch (err) {
      console.error("[PredictionsAccuracy] Fetch error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load prediction records.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPredictions();
  }, [fetchPredictions]);

  /* ==========================================================
     MODEL STATISTICS
  ========================================================== */

  const averageR2 = useMemo(() => {
    if (!predictions.length) return 0;

    return (
      predictions.reduce(
        (total, prediction) => total + getR2Percentage(prediction.testR2),
        0,
      ) / predictions.length
    );
  }, [predictions]);

  const averageMAPE = useMemo(() => {
    if (!predictions.length) return 0;

    return (
      predictions.reduce(
        (total, prediction) => total + getMAPEPercentage(prediction.testMAPE),
        0,
      ) / predictions.length
    );
  }, [predictions]);

  const averageInterval = useMemo(() => {
    if (!predictions.length) return 0;

    return (
      predictions.reduce(
        (total, prediction) => total + prediction.intervalHalfWidthPercent,
        0,
      ) / predictions.length
    );
  }, [predictions]);

  const highReliabilityCount = useMemo(() => {
    return predictions.filter(
      (prediction) => normalizeReliability(prediction.reliability) === "High",
    ).length;
  }, [predictions]);

  /* ==========================================================
     RELIABILITY DISTRIBUTION
  ========================================================== */

  const reliabilityDistribution = useMemo(() => {
    const high = predictions.filter(
      (prediction) => normalizeReliability(prediction.reliability) === "High",
    ).length;

    const medium = predictions.filter(
      (prediction) => normalizeReliability(prediction.reliability) === "Medium",
    ).length;

    const low = predictions.filter(
      (prediction) => normalizeReliability(prediction.reliability) === "Low",
    ).length;

    return {
      high,
      medium,
      low,
      total: predictions.length,
    };
  }, [predictions]);

  /* ==========================================================
     FILTER + SORT
  ========================================================== */

  const filteredPredictions = useMemo(() => {
    let result = predictions.filter((prediction) => {
      const searchable = `
        ${prediction.brand}
        ${prediction.model}
        ${prediction.id}
        ${prediction.modelName}
        ${prediction.modelType}
        ${prediction.fuelType}
        ${prediction.transmission}
        ${prediction.condition}
      `.toLowerCase();

      const searchMatch = searchable.includes(search.toLowerCase());

      const reliabilityMatch =
        reliability === "All" ||
        normalizeReliability(prediction.reliability) === reliability;

      return searchMatch && reliabilityMatch;
    });

    switch (sort) {
      case "price-high":
        result = [...result].sort((a, b) => b.price - a.price);
        break;

      case "price-low":
        result = [...result].sort((a, b) => a.price - b.price);
        break;

      case "r2-high":
        result = [...result].sort(
          (a, b) => getR2Percentage(b.testR2) - getR2Percentage(a.testR2),
        );
        break;

      case "mape-low":
        result = [...result].sort((a, b) => a.testMAPE - b.testMAPE);
        break;

      case "latest":
      default:
        result = [...result].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
        break;
    }

    return result;
  }, [predictions, search, reliability, sort]);

  /* ==========================================================
     PAGINATION
  ========================================================== */

  const totalPages = Math.ceil(filteredPredictions.length / ITEMS_PER_PAGE);

  const paginatedPredictions = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

    return filteredPredictions.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredPredictions, currentPage]);

  /* ==========================================================
     RESET PAGINATION WHEN FILTERS CHANGE
  ========================================================== */

  useEffect(() => {
    setCurrentPage(1);
  }, [search, reliability, sort]);

  /* ==========================================================
     CLEAR FILTERS
  ========================================================== */

  const clearFilters = () => {
    setSearch("");
    setReliability("All");
    setSort("latest");
  };

  const filtersApplied = search.length > 0 || reliability !== "All";

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      <div className="flex min-h-screen">
        {/* ====================================================
            SIDEBAR
        ==================================================== */}

        <AdminSidebar
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />

        <div className="min-w-0 flex-1 lg:pl-[260px]">
          {/* ==================================================
              BACKGROUND GLOW
          ================================================== */}

          <div className="pointer-events-none fixed inset-0 overflow-hidden">
            <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />

            <div className="absolute bottom-[-300px] right-[-200px] h-[500px] w-[500px] rounded-full bg-red-950/10 blur-[140px]" />
          </div>

          {/* ==================================================
              HEADER
          ================================================== */}

          <header className="relative z-20 border-b border-white/[0.07]">
            <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between px-5 sm:px-6 lg:px-10">
              <div className="flex items-center gap-4 sm:gap-5">
                {/* Mobile menu */}

                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] lg:hidden"
                  aria-label="Open navigation"
                >
                  <Menu className="h-4 w-4" />
                </button>

                {/* Desktop back */}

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

              {/* Right side */}

              <div className="flex items-center gap-3">
                {!loading && (
                  <div className="hidden items-center gap-2 sm:flex">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

                    <span className="text-[9px] uppercase tracking-[0.2em] text-white/30">
                      Live Database
                    </span>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* ==================================================
              PAGE HEADER
          ================================================== */}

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
                  Monitor Auto-Vision prediction performance, model reliability,
                  price ranges, and historical prediction activity.
                </p>
              </div>

              {/* Database status */}

              <div className="flex items-center gap-3">
                <div className="rounded-lg border border-white/10 bg-white/[0.025] px-4 py-3">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
                    Records
                  </p>

                  <p className="mt-1 text-lg font-semibold">
                    {predictions.length}
                  </p>
                </div>

                <Button
                  variant="outline"
                  onClick={fetchPredictions}
                  disabled={loading}
                  className="h-[58px] border-white/10 bg-white/[0.025] text-white hover:bg-white/10"
                >
                  {loading ? "Loading..." : "Refresh"}
                </Button>
              </div>
            </div>
          </section>

          {/* ==================================================
              ERROR
          ================================================== */}

          {error && (
            <section className="relative mx-auto max-w-[1600px] px-5 sm:px-6 lg:px-10">
              <div className="rounded-xl border border-red-500/20 bg-red-500/[0.06] p-5">
                <div className="flex items-start gap-3">
                  <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />

                  <div>
                    <p className="text-sm font-medium text-red-300">
                      Unable to load prediction data
                    </p>

                    <p className="mt-1 text-xs text-red-300/50">{error}</p>
                  </div>

                  <Button
                    onClick={fetchPredictions}
                    variant="outline"
                    className="ml-auto border-red-500/20 bg-transparent text-red-300 hover:bg-red-500/10"
                  >
                    Retry
                  </Button>
                </div>
              </div>
            </section>
          )}

          {/* ==================================================
              STATISTICS
          ================================================== */}

          <section className="relative mx-auto max-w-[1600px] px-5 sm:px-6 lg:px-10">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                label="Model R²"
                value={loading ? "—" : `${averageR2.toFixed(1)}%`}
                description="Model explanatory power"
                icon={Gauge}
              />

              <MetricCard
                label="Predictions"
                value={loading ? "—" : formatNumber(predictions.length)}
                description="Historical database records"
                icon={BarChart3}
              />

              <MetricCard
                label="Model MAPE"
                value={loading ? "—" : `${averageMAPE.toFixed(2)}%`}
                description="Mean absolute percentage error"
                icon={TrendingDown}
                lowerIsBetter
              />

              <MetricCard
                label="High Reliability"
                value={loading ? "—" : formatNumber(highReliabilityCount)}
                description="Reliable prediction records"
                icon={CheckCircle2}
              />
            </div>
          </section>

          {/* ==================================================
              GRAPH + DISTRIBUTION
          ================================================== */}

          <section className="relative mx-auto mt-5 max-w-[1600px] px-5 sm:px-6 lg:px-10">
            <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
              {/* ==============================================
                  GRAPH
              ============================================== */}

              <Card className="overflow-hidden border-white/10 bg-white/[0.025]">
                <div className="border-b border-white/10 p-5 sm:p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-lg font-bold text-white">
                        Model Performance
                      </p>

                      <p className="mt-1 text-xs text-white/30">
                        R² performance from real prediction records
                      </p>
                    </div>

                    <div className="flex items-center gap-4 text-[9px] uppercase tracking-[0.15em] text-white/30">
                      <span className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                        R² Score
                      </span>

                      <span className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                        80% Target
                      </span>
                    </div>
                  </div>
                </div>

                <AccuracyChart predictions={predictions} />
              </Card>

              {/* ==============================================
                  DISTRIBUTION
              ============================================== */}

              <Card className="border-white/10 bg-white/[0.025]">
                <div className="border-b border-white/10 p-5">
                  <p className="text-sm font-medium">
                    Reliability Distribution
                  </p>

                  <p className="mt-1 text-xs text-white/30">
                    Real prediction reliability breakdown
                  </p>
                </div>

                <div className="space-y-6 p-5">
                  <DistributionRow
                    label="High Reliability"
                    count={reliabilityDistribution.high}
                    total={reliabilityDistribution.total}
                    className="bg-emerald-400"
                  />

                  <DistributionRow
                    label="Medium Reliability"
                    count={reliabilityDistribution.medium}
                    total={reliabilityDistribution.total}
                    className="bg-yellow-400"
                  />

                  <DistributionRow
                    label="Low Reliability"
                    count={reliabilityDistribution.low}
                    total={reliabilityDistribution.total}
                    className="bg-red-400"
                  />

                  <Separator className="bg-white/10" />

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
                        Average interval
                      </p>

                      <p className="mt-1 text-2xl font-semibold text-white">
                        {loading ? "—" : `±${averageInterval.toFixed(1)}%`}
                      </p>
                    </div>

                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
                      <Gauge className="h-5 w-5 text-white/50" />
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </section>

          {/* ==================================================
              PREDICTION TABLE
          ================================================== */}

          <section className="relative mx-auto max-w-[1600px] px-5 pb-24 pt-5 sm:px-6 lg:px-10">
            <Card className="overflow-hidden border-white/10 bg-white/[0.025]">
              {/* ==============================================
                  TOOLBAR
              ============================================== */}

              <div className="border-b border-white/10 p-4">
                <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
                  {/* Search */}

                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />

                    <Input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search vehicle, model or prediction ID..."
                      className="h-11 border-white/10 bg-black/40 pl-11 text-white placeholder:text-white/25 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:flex">
                    <SelectFilter
                      value={reliability}
                      options={reliabilityOptions}
                      onChange={(value) =>
                        setReliability(value as ReliabilityFilter)
                      }
                    />

                    <Button
                      variant="outline"
                      onClick={() =>
                        setSort((current) => {
                          if (current === "latest") {
                            return "price-high";
                          }

                          if (current === "price-high") {
                            return "price-low";
                          }

                          if (current === "price-low") {
                            return "r2-high";
                          }

                          if (current === "r2-high") {
                            return "mape-low";
                          }

                          return "latest";
                        })
                      }
                      className="h-11 border-white/10 bg-black/40 text-white hover:bg-white/10"
                    >
                      <ArrowDownUp className="mr-2 h-4 w-4" />

                      <span className="hidden sm:inline">
                        {sort === "latest"
                          ? "Latest"
                          : sort === "price-high"
                            ? "Highest Price"
                            : sort === "price-low"
                              ? "Lowest Price"
                              : sort === "r2-high"
                                ? "Best R²"
                                : "Lowest MAPE"}
                      </span>
                    </Button>
                  </div>
                </div>

                {filtersApplied && (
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

              {/* ==============================================
                  LOADING
              ============================================== */}

              {loading && <PredictionLoading />}

              {/* ==============================================
                  DESKTOP TABLE
              ============================================== */}

              {!loading && filteredPredictions.length > 0 && (
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full min-w-[1200px]">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/[0.015]">
                        <TableHeader>Vehicle</TableHeader>

                        <TableHeader>Predicted Price</TableHeader>

                        <TableHeader>Price Range</TableHeader>

                        <TableHeader>Reliability</TableHeader>

                        <TableHeader>R²</TableHeader>

                        <TableHeader>MAPE</TableHeader>

                        <TableHeader>Training Data</TableHeader>

                        <TableHeader>Evaluated</TableHeader>
                      </tr>
                    </thead>

                    <tbody>
                      {paginatedPredictions.map((prediction) => (
                        <PredictionRow
                          key={prediction.id}
                          prediction={prediction}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* ==============================================
                  MOBILE CARDS
              ============================================== */}

              {!loading && filteredPredictions.length > 0 && (
                <div className="divide-y divide-white/10 lg:hidden">
                  {paginatedPredictions.map((prediction) => (
                    <PredictionMobileCard
                      key={prediction.id}
                      prediction={prediction}
                    />
                  ))}
                </div>
              )}

              {/* ==============================================
                  EMPTY
              ============================================== */}

              {!loading && filteredPredictions.length === 0 && !error && (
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

              {/* ==============================================
                  PAGINATION FOOTER
              ============================================== */}

              {!loading && filteredPredictions.length > 0 && (
                <div className="flex flex-col gap-4 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  {/* Record count */}

                  <p className="text-xs text-white/30">
                    Showing{" "}
                    <span className="text-white/60">
                      {(currentPage - 1) * ITEMS_PER_PAGE + 1}
                      {"–"}
                      {Math.min(
                        currentPage * ITEMS_PER_PAGE,
                        filteredPredictions.length,
                      )}
                    </span>{" "}
                    of{" "}
                    <span className="text-white/60">
                      {filteredPredictions.length}
                    </span>{" "}
                    prediction records
                  </p>

                  {/* Pagination */}

                  {totalPages > 1 && (
                    <div className="flex items-center gap-2">
                      {/* Previous */}

                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() =>
                          setCurrentPage((page) => Math.max(1, page - 1))
                        }
                        disabled={currentPage === 1}
                        className="h-8 w-8 border-white/10 bg-black/40 text-white hover:bg-white/10 disabled:pointer-events-none disabled:opacity-30"
                        aria-label="Previous page"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>

                      {/* Page numbers */}

                      <div className="flex items-center gap-1">
                        {Array.from(
                          { length: totalPages },
                          (_, index) => index + 1,
                        ).map((page) => (
                          <button
                            key={page}
                            type="button"
                            onClick={() => setCurrentPage(page)}
                            aria-current={
                              currentPage === page ? "page" : undefined
                            }
                            className={`flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-xs transition ${
                              currentPage === page
                                ? "bg-red-500 text-white"
                                : "text-white/30 hover:bg-white/[0.05] hover:text-white"
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                      </div>

                      {/* Next */}

                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() =>
                          setCurrentPage((page) =>
                            Math.min(totalPages, page + 1),
                          )
                        }
                        disabled={currentPage === totalPages}
                        className="h-8 w-8 border-white/10 bg-black/40 text-white hover:bg-white/10 disabled:pointer-events-none disabled:opacity-30"
                        aria-label="Next page"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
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
  lowerIsBetter,
}: {
  label: string;
  value: string;
  description: string;
  icon: React.ElementType;
  trend?: string;
  positive?: boolean;
  lowerIsBetter?: boolean;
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
          {lowerIsBetter ? (
            <TrendingDown className="h-3 w-3" />
          ) : (
            <TrendingUp className="h-3 w-3" />
          )}

          {trend}
        </div>
      )}
    </Card>
  );
}

/* ============================================================
   ACCURACY / R² CHART
============================================================ */

function AccuracyChart({ predictions }: { predictions: Prediction[] }) {
  const width = 1000;
  const height = 280;

  const min = 60;
  const max = 100;

  const chartPredictions = [...predictions]
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    )
    .slice(-20);

  /*
   * No database records yet.
   */

  if (!chartPredictions.length) {
    return (
      <div className="flex h-[340px] items-center justify-center p-6">
        <div className="text-center">
          <BarChart3 className="mx-auto h-8 w-8 text-white/15" />

          <p className="mt-4 text-sm text-white/40">
            No prediction data available
          </p>

          <p className="mt-1 text-xs text-white/20">
            The performance graph will appear once predictions are stored.
          </p>
        </div>
      </div>
    );
  }

  const points = chartPredictions.map((prediction) =>
    getR2Percentage(prediction.testR2),
  );

  const getX = (index: number) => {
    if (points.length <= 1) {
      return width / 2;
    }

    return (index / (points.length - 1)) * width;
  };

  const getY = (value: number) => {
    const clamped = Math.max(min, Math.min(max, value));

    return height - ((clamped - min) / (max - min)) * height;
  };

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

  const dates = chartPredictions.map((prediction) =>
    formatDate(prediction.createdAt),
  );

  const visibleDates =
    dates.length <= 6
      ? dates
      : [
          dates[0],
          dates[Math.floor((dates.length - 1) * 0.2)],
          dates[Math.floor((dates.length - 1) * 0.4)],
          dates[Math.floor((dates.length - 1) * 0.6)],
          dates[Math.floor((dates.length - 1) * 0.8)],
          dates[dates.length - 1],
        ];

  return (
    <div className="p-5 sm:p-6">
      <div className="relative h-[300px] w-full overflow-hidden">
        {/* Grid */}

        <div className="absolute inset-0 flex flex-col justify-between">
          {[100, 90, 80, 70, 60].map((value) => (
            <div key={value} className="flex items-center gap-3">
              <span className="w-8 text-right text-[9px] text-white/20">
                {value}%
              </span>

              <div className="h-px flex-1 bg-white/[0.05]" />
            </div>
          ))}
        </div>

        {/* Target line */}

        <div
          className="pointer-events-none absolute left-11 right-0 border-t border-dashed border-white/10"
          style={{
            top: `${((max - 80) / (max - min)) * 250}px`,
          }}
        />

        {/* SVG */}

        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          className="absolute bottom-5 left-11 right-0 h-[250px] w-[calc(100%-44px)]"
        >
          <defs>
            <linearGradient id="accuracyGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(239 68 68)" stopOpacity="0.25" />

              <stop offset="100%" stopColor="rgb(239 68 68)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Area */}

          <path d={area} fill="url(#accuracyGradient)" />

          {/* Line */}

          <path
            d={line}
            fill="none"
            stroke="rgb(239 68 68)"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
          />

          {/* Points */}

          {points.map((point, index) => (
            <circle
              key={`${point}-${index}`}
              cx={getX(index)}
              cy={getY(point)}
              r="4"
              fill="rgb(239 68 68)"
            />
          ))}
        </svg>

        {/* X axis */}

        <div className="absolute bottom-0 left-11 right-0 flex justify-between">
          {visibleDates.map((date, index) => (
            <span key={`${date}-${index}`} className="text-[9px] text-white/20">
              {date}
            </span>
          ))}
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
  const percentage = total > 0 ? (count / total) * 100 : 0;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs text-white/50">{label}</span>

        <span className="text-xs text-white/60">{count}</span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className={`h-full rounded-full transition-all duration-500 ${className}`}
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>

      <p className="mt-1 text-[9px] text-white/20">{percentage.toFixed(0)}%</p>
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
  const r2 = getR2Percentage(prediction.testR2);

  return (
    <tr className="group border-b border-white/[0.06] transition hover:bg-white/[0.025]">
      {/* Vehicle */}

      <td className="px-5 py-5">
        <div>
          <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
            {prediction.id}
          </p>

          <p className="mt-1 text-sm font-medium text-white">
            {prediction.brand} {prediction.model}
          </p>

          <p className="mt-1 text-xs text-white/25">
            {prediction.year} · {formatNumber(prediction.mileage)} km
          </p>
        </div>
      </td>

      {/* Predicted */}

      <td className="px-5 py-5">
        <p className="text-sm font-medium text-white/80">
          {formatPrice(prediction.price)}
        </p>

        <p className="mt-1 text-[10px] text-white/25">
          {formatFullPrice(prediction.price)}
        </p>
      </td>

      {/* Price Range */}

      <td className="px-5 py-5">
        <div>
          <p className="text-xs text-white/60">
            {formatPrice(prediction.minPrice)}
          </p>

          <div className="my-1 h-px w-20 bg-white/10" />

          <p className="text-xs text-white/40">
            {formatPrice(prediction.maxPrice)}
          </p>
        </div>
      </td>

      {/* Reliability */}

      <td className="px-5 py-5">
        <ReliabilityBadge reliability={prediction.reliability} />
      </td>

      {/* R2 */}

      <td className="px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-red-500"
              style={{
                width: `${r2}%`,
              }}
            />
          </div>

          <span className="text-xs text-white/60">{r2.toFixed(1)}%</span>
        </div>
      </td>

      {/* MAPE */}

      <td className="px-5 py-5">
        <div className="flex items-center gap-2">
          <TrendingDown className="h-3.5 w-3.5 text-white/30" />

          <span className="text-xs text-white/60">
            {prediction.testMAPE.toFixed(2)}%
          </span>
        </div>
      </td>

      {/* Training data */}

      <td className="px-5 py-5">
        <p className="text-sm text-white/60">
          {formatNumber(prediction.similarVehiclesInTrainingData)}
        </p>

        <p className="mt-1 text-[9px] uppercase tracking-wider text-white/20">
          Similar vehicles
        </p>
      </td>

      {/* Date */}

      <td className="px-5 py-5">
        <div className="flex items-center gap-2">
          <Clock3 className="h-3.5 w-3.5 text-white/20" />

          <span className="text-xs text-white/35">
            {formatDate(prediction.createdAt)}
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
  const r2 = getR2Percentage(prediction.testR2);

  return (
    <div className="p-5">
      {/* Header */}

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
            {prediction.id}
          </p>

          <h3 className="mt-1 truncate text-sm font-medium text-white">
            {prediction.brand} {prediction.model}
          </h3>

          <p className="mt-1 text-xs text-white/25">
            {prediction.year} · {formatNumber(prediction.mileage)} km
          </p>
        </div>

        <ReliabilityBadge reliability={prediction.reliability} />
      </div>

      <Separator className="my-5 bg-white/10" />

      {/* Basic information */}

      <div className="grid grid-cols-2 gap-5">
        <MobileMetric label="Predicted" value={formatPrice(prediction.price)} />

        <MobileMetric
          label="Min Price"
          value={formatPrice(prediction.minPrice)}
        />

        <MobileMetric
          label="Max Price"
          value={formatPrice(prediction.maxPrice)}
        />

        <MobileMetric
          label="MAPE"
          value={`${prediction.testMAPE.toFixed(2)}%`}
        />
      </div>

      {/* R2 */}

      <div className="mt-5 rounded-lg border border-white/[0.07] bg-white/[0.02] p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
              Model R²
            </p>

            <p className="mt-1 text-2xl font-semibold text-white">
              {r2.toFixed(1)}%
            </p>
          </div>

          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10">
            <Gauge className="h-5 w-5 text-white/50" />
          </div>
        </div>

        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-red-500"
            style={{
              width: `${r2}%`,
            }}
          />
        </div>
      </div>

      {/* Details */}

      <div className="mt-5 grid grid-cols-2 gap-4">
        <MobileMetric label="Fuel" value={prediction.fuelType} />

        <MobileMetric label="Transmission" value={prediction.transmission} />

        <MobileMetric label="Condition" value={prediction.condition} />

        <MobileMetric
          label="Engine"
          value={`${prediction.engineCapacity} cc`}
        />
      </div>

      {/* Training */}

      <div className="mt-5 rounded-lg border border-white/[0.07] bg-white/[0.02] p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
              Similar vehicles
            </p>

            <p className="mt-1 text-lg font-semibold text-white">
              {formatNumber(prediction.similarVehiclesInTrainingData)}
            </p>
          </div>

          <BarChart3 className="h-5 w-5 text-white/30" />
        </div>
      </div>

      {/* Date */}

      <div className="mt-4 flex items-center gap-2 text-[10px] text-white/25">
        <Clock3 className="h-3.5 w-3.5" />

        {formatDate(prediction.createdAt)}
      </div>
    </div>
  );
}

/* ============================================================
   MOBILE METRIC
============================================================ */

function MobileMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[9px] uppercase tracking-[0.15em] text-white/25">
        {label}
      </p>

      <p className="mt-1 truncate text-sm text-white/70">{value}</p>
    </div>
  );
}

/* ============================================================
   RELIABILITY BADGE
============================================================ */

function ReliabilityBadge({ reliability }: { reliability: string }) {
  const normalized = normalizeReliability(reliability);

  const Icon = normalized === "High" ? CheckCircle2 : CircleAlert;

  return (
    <Badge
      variant="outline"
      className={`gap-1.5 rounded-full ${getReliabilityClass(reliability)}`}
    >
      <Icon className="h-3 w-3" />

      {normalized}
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
        className="h-11 min-w-[140px] appearance-none rounded-md border border-white/10 bg-black/40 px-4 pr-9 text-sm text-white outline-none transition focus:border-red-500"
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

/* ============================================================
   LOADING STATE
============================================================ */

function PredictionLoading() {
  return (
    <div className="p-5 sm:p-8">
      <div className="space-y-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-16 animate-pulse rounded-lg bg-white/[0.03]"
          />
        ))}
      </div>
    </div>
  );
}
