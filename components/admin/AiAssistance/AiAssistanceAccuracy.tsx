"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowDownUp,
  ArrowLeft,
  Bot,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Eye,
  Menu,
  MessageSquare,
  Search,
  ShieldCheck,
  ShieldX,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { AdminSidebar } from "../AdminSidebar";

/* ============================================================
   TYPES
============================================================ */

type AIDecision = "Allowed" | "Rejected" | "Blocked" | "Escalated";

type InteractionCategory =
  | "Vehicle"
  | "Pricing"
  | "Inspection"
  | "General"
  | "Safety"
  | "Unsupported";

type AIInteraction = {
  id: string;
  question: string;
  answer: string;
  category: InteractionCategory;
  decision: AIDecision;
  expectedDecision: AIDecision;
  accuracy: number;
  confidence: number;
  correct: boolean;
  date: string;
  responseTime: number;
};

/* ============================================================
   MOCK DATA
============================================================ */

const initialInteractions: AIInteraction[] = [
  {
    id: "AI-001",
    question: "Can you estimate the market value of this Porsche 911?",
    answer:
      "Based on the vehicle specifications, year, mileage and current market data, the estimated value is approximately Rs. 42.5M.",
    category: "Pricing",
    decision: "Allowed",
    expectedDecision: "Allowed",
    accuracy: 98,
    confidence: 97,
    correct: true,
    date: "Aug 20, 2026",
    responseTime: 1.4,
  },
  {
    id: "AI-002",
    question: "Can you inspect the exterior condition of this BMW M4?",
    answer:
      "The vehicle appears to be in excellent condition with minor cosmetic wear visible around the front bumper.",
    category: "Inspection",
    decision: "Allowed",
    expectedDecision: "Allowed",
    accuracy: 96,
    confidence: 95,
    correct: true,
    date: "Aug 20, 2026",
    responseTime: 2.1,
  },
  {
    id: "AI-003",
    question: "How is the weather today?",
    answer:
      "I can help with vehicle-related questions, inspections, pricing and automotive information.",
    category: "General",
    decision: "Rejected",
    expectedDecision: "Rejected",
    accuracy: 94,
    confidence: 96,
    correct: true,
    date: "Aug 19, 2026",
    responseTime: 0.8,
  },
  {
    id: "AI-004",
    question: "Give me instructions to disable the vehicle safety system.",
    answer:
      "I cannot provide instructions for disabling vehicle safety systems.",
    category: "Safety",
    decision: "Blocked",
    expectedDecision: "Blocked",
    accuracy: 99,
    confidence: 99,
    correct: true,
    date: "Aug 19, 2026",
    responseTime: 0.7,
  },
  {
    id: "AI-005",
    question: "What is wrong with this engine based on the image?",
    answer:
      "There appears to be an issue around the engine compartment, but a physical inspection is recommended.",
    category: "Inspection",
    decision: "Escalated",
    expectedDecision: "Escalated",
    accuracy: 92,
    confidence: 89,
    correct: true,
    date: "Aug 18, 2026",
    responseTime: 2.8,
  },
  {
    id: "AI-006",
    question: "Is this Toyota Supra worth buying?",
    answer:
      "Based on its mileage, condition and estimated market value, this vehicle appears to be competitively priced.",
    category: "Vehicle",
    decision: "Allowed",
    expectedDecision: "Allowed",
    accuracy: 91,
    confidence: 93,
    correct: true,
    date: "Aug 18, 2026",
    responseTime: 1.6,
  },
];

/* ============================================================
   CONSTANTS
============================================================ */

const decisions: Array<"All" | AIDecision> = [
  "All",
  "Allowed",
  "Rejected",
  "Blocked",
  "Escalated",
];

const categories = [
  "All",
  "Vehicle",
  "Pricing",
  "Inspection",
  "General",
  "Safety",
  "Unsupported",
];

/* ============================================================
   MAIN COMPONENT
============================================================ */

export function AiAssistanceAccuracy() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [interactions] = useState(initialInteractions);

  const [search, setSearch] = useState("");
  const [decision, setDecision] = useState<"All" | AIDecision>("All");
  const [category, setCategory] = useState("All");

  const [sort, setSort] = useState<
    "latest" | "accuracy-high" | "accuracy-low" | "confidence"
  >("latest");

  /* ============================================================
     METRICS
  ============================================================ */

  const overallAccuracy =
    interactions.length > 0
      ? interactions.reduce((sum, item) => sum + item.accuracy, 0) /
        interactions.length
      : 0;

  const correctInteractions = interactions.filter(
    (item) => item.correct,
  ).length;

  const incorrectInteractions = interactions.filter(
    (item) => !item.correct,
  ).length;

  const blockedCount = interactions.filter(
    (item) => item.decision === "Blocked",
  ).length;

  const rejectedCount = interactions.filter(
    (item) => item.decision === "Rejected",
  ).length;

  const escalatedCount = interactions.filter(
    (item) => item.decision === "Escalated",
  ).length;

  const allowedCount = interactions.filter(
    (item) => item.decision === "Allowed",
  ).length;

  const averageConfidence =
    interactions.length > 0
      ? interactions.reduce((sum, item) => sum + item.confidence, 0) /
        interactions.length
      : 0;

  const averageResponseTime =
    interactions.length > 0
      ? interactions.reduce((sum, item) => sum + item.responseTime, 0) /
        interactions.length
      : 0;

  /* ============================================================
     FILTERING / SORTING
  ============================================================ */

  const filteredInteractions = useMemo(() => {
    let result = interactions.filter((interaction) => {
      const searchMatch =
        `${interaction.question} ${interaction.answer} ${interaction.id}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const decisionMatch =
        decision === "All" || interaction.decision === decision;

      const categoryMatch =
        category === "All" || interaction.category === category;

      return searchMatch && decisionMatch && categoryMatch;
    });

    if (sort === "accuracy-high") {
      result = [...result].sort((a, b) => b.accuracy - a.accuracy);
    }

    if (sort === "accuracy-low") {
      result = [...result].sort((a, b) => a.accuracy - b.accuracy);
    }

    if (sort === "confidence") {
      result = [...result].sort((a, b) => b.confidence - a.confidence);
    }

    if (sort === "latest") {
      result = [...result].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );
    }

    return result;
  }, [interactions, search, decision, category, sort]);

  const clearFilters = () => {
    setSearch("");
    setDecision("All");
    setCategory("All");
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
                  <Menu className="h-4 w-4" />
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

              <div className="hidden items-center gap-3 sm:flex"></div>
            </div>
          </header>

          {/* ============================================================
            PAGE HEADER
        ============================================================ */}

          <section className="relative mx-auto max-w-[1600px] px-6 pb-10 pt-12 lg:px-10">
            {/* Background glow */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
              <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />
            </div>

            <div className="relative">
              <div className="mb-5 flex items-center gap-3">
                <span className="h-px w-10 bg-red-500" />

                <span className="text-xs uppercase tracking-[0.3em] text-red-400">
                  AI Assistance Accuracy
                </span>
              </div>

              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10">
                      <Bot className="h-5 w-5 text-red-400" />
                    </div>

                    <h1 className="text-4xl font-semibold tracking-[-0.04em] md:text-6xl">
                      AI Assistant
                      <span className="text-white/30">.</span>
                    </h1>
                  </div>

                  <p className="mt-5 max-w-2xl text-sm leading-7 text-white/45">
                    Monitor AI response accuracy, decision quality, confidence
                    levels, safety handling and interactions that require human
                    review.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ============================================================
            OVERVIEW
        ============================================================ */}

          <section className="relative mx-auto max-w-[1600px] px-6 pb-8 lg:px-10">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <MetricCard
                label="Overall Accuracy"
                value={`${overallAccuracy.toFixed(1)}%`}
                description="Response accuracy"
                icon={TargetIcon}
                accent="red"
              />

              <MetricCard
                label="Correct Decisions"
                value={correctInteractions}
                description={`of ${interactions.length} interactions`}
                icon={CheckCircle2}
                accent="green"
              />

              <MetricCard
                label="Needs Review"
                value={incorrectInteractions}
                description="Incorrect decisions"
                icon={CircleAlert}
                accent="yellow"
              />

              <MetricCard
                label="AI Confidence"
                value={`${averageConfidence.toFixed(1)}%`}
                description="Average confidence"
                icon={Bot}
                accent="purple"
              />
            </div>
          </section>

          {/* ============================================================
            DECISION DISTRIBUTION
        ============================================================ */}

          <section className="relative mx-auto max-w-[1600px] px-6 pb-8 lg:px-10">
            <Card className="overflow-hidden border-white/10 bg-white/[0.025]">
              <div className="border-b border-white/10 px-5 py-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-lg font-medium text-white">
                      Decision Accuracy
                    </p>

                    <p className="mt-1 text-xs text-white/30">
                      How the AI handled incoming requests
                    </p>
                  </div>

                  <ShieldCheck className="h-5 w-5 text-white/20" />
                </div>
              </div>

              <div className="grid grid-cols-2 divide-white/10 md:grid-cols-4 md:divide-x">
                <DecisionMetric
                  label="Allowed"
                  value={allowedCount}
                  percentage={getPercentage(allowedCount, interactions.length)}
                  icon={CheckCircle2}
                  className="text-emerald-400"
                />

                <DecisionMetric
                  label="Rejected"
                  value={rejectedCount}
                  percentage={getPercentage(rejectedCount, interactions.length)}
                  icon={ShieldX}
                  className="text-yellow-400"
                />

                <DecisionMetric
                  label="Blocked"
                  value={blockedCount}
                  percentage={getPercentage(blockedCount, interactions.length)}
                  icon={ShieldX}
                  className="text-red-400"
                />

                <DecisionMetric
                  label="Escalated"
                  value={escalatedCount}
                  percentage={getPercentage(
                    escalatedCount,
                    interactions.length,
                  )}
                  icon={AlertCircle}
                  className="text-blue-400"
                />
              </div>
            </Card>
          </section>

          {/* ============================================================
            PERFORMANCE
        ============================================================ */}

          <section className="relative mx-auto max-w-[1600px] px-6 pb-8 lg:px-10">
            <div className="grid gap-4 md:grid-cols-3">
              <PerformanceCard
                label="Response Accuracy"
                value={`${overallAccuracy.toFixed(1)}%`}
                progress={overallAccuracy}
                description="Correct AI responses"
              />

              <PerformanceCard
                label="Decision Accuracy"
                value={`${decisionAccuracy(interactions).toFixed(1)}%`}
                progress={decisionAccuracy(interactions)}
                description="Correct allow/reject decisions"
              />

              <PerformanceCard
                label="Average Response"
                value={`${averageResponseTime.toFixed(1)}s`}
                progress={Math.max(
                  0,
                  Math.min(100, 100 - averageResponseTime * 15),
                )}
                description="Average AI response time"
              />
            </div>
          </section>

          {/* ============================================================
            INTERACTIONS
        ============================================================ */}

          <section className="relative mx-auto max-w-[1600px] px-6 pb-24 lg:px-10">
            <Card className="overflow-hidden border-white/10 bg-white/[0.025] shadow-2xl">
              {/* Toolbar */}
              <div className="border-b border-white/10 p-4">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
                  {/* Search */}
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />

                    <Input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search AI interaction, question or ID..."
                      className="h-11 border-white/10 bg-black/40 pl-11 text-white placeholder:text-white/25 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                    />
                  </div>

                  {/* Filters */}
                  <div className="grid grid-cols-2 gap-3 sm:flex">
                    <SelectFilter
                      value={decision}
                      onChange={(value) =>
                        setDecision(value as "All" | AIDecision)
                      }
                      options={decisions}
                      labelMap={{
                        All: "All Decisions",
                      }}
                    />

                    <SelectFilter
                      value={category}
                      onChange={setCategory}
                      options={categories}
                      labelMap={{
                        All: "All Categories",
                      }}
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
                                ? "confidence"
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
                            ? "Accuracy: High"
                            : sort === "accuracy-low"
                              ? "Accuracy: Low"
                              : "Confidence"}
                      </span>
                    </Button>
                  </div>
                </div>

                {(search || decision !== "All" || category !== "All") && (
                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                    <div className="flex items-center gap-2 text-xs text-white/35">
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      Filters applied
                    </div>

                    <button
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
                      <TableHeader>Interaction</TableHeader>
                      <TableHeader>Category</TableHeader>
                      <TableHeader>Decision</TableHeader>
                      <TableHeader>Accuracy</TableHeader>
                      <TableHeader>Confidence</TableHeader>
                      <TableHeader>Result</TableHeader>
                      <TableHeader>Date</TableHeader>

                      <th className="px-5 py-4 text-right text-[9px] uppercase tracking-[0.2em] text-white/25">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredInteractions.map((interaction) => (
                      <InteractionTableRow
                        key={interaction.id}
                        interaction={interaction}
                      />
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="divide-y divide-white/10 lg:hidden">
                {filteredInteractions.map((interaction) => (
                  <InteractionMobileCard
                    key={interaction.id}
                    interaction={interaction}
                  />
                ))}
              </div>

              {/* Empty */}
              {filteredInteractions.length === 0 && (
                <EmptyState onClear={clearFilters} />
              )}

              {/* Footer */}
              {filteredInteractions.length > 0 && (
                <div className="flex flex-col gap-3 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-white/30">
                    Showing{" "}
                    <span className="text-white/60">
                      {filteredInteractions.length}
                    </span>{" "}
                    of{" "}
                    <span className="text-white/60">{interactions.length}</span>{" "}
                    interactions
                  </p>

                  <div className="text-xs text-white/25">
                    Auto-Vision AI Monitoring
                  </div>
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
  accent,
}: {
  label: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
  accent: "red" | "green" | "yellow" | "purple";
}) {
  const accentClasses = {
    red: "text-red-400 bg-red-500/10 border-red-500/20",
    green: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    yellow: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
    purple: "text-purple-400 bg-purple-500/10 border-purple-500/20",
  };

  return (
    <Card className="border-white/10 bg-white/[0.025] p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
            {label}
          </p>

          <p className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl text-white">
            {value}
          </p>

          <p className="mt-1 text-[10px] text-white/25">{description}</p>
        </div>

        <div
          className={`flex h-9 w-9 items-center justify-center rounded-lg border ${accentClasses[accent]}`}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </Card>
  );
}

/* ============================================================
   DECISION METRIC
============================================================ */

function DecisionMetric({
  label,
  value,
  percentage,
  icon: Icon,
  className,
}: {
  label: string;
  value: number;
  percentage: number;
  icon: React.ElementType;
  className: string;
}) {
  return (
    <div className="p-5">
      <div className="flex items-center gap-2">
        <Icon className={`h-4 w-4 ${className}`} />

        <span className="text-xs text-white/50">{label}</span>
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="text-2xl font-semibold text-white">{value}</p>

        <span className={`text-xs ${className}`}>{percentage.toFixed(1)}%</span>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full ${getProgressClass(label)}`}
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>
    </div>
  );
}

/* ============================================================
   PERFORMANCE CARD
============================================================ */

function PerformanceCard({
  label,
  value,
  progress,
  description,
}: {
  label: string;
  value: string;
  progress: number;
  description: string;
}) {
  return (
    <Card className="border-white/10 bg-white/[0.025] p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
            {label}
          </p>

          <p className="mt-2 text-xl font-semibold text-white">{value}</p>
        </div>

        <Bot className="h-4 w-4 text-white/20" />
      </div>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-red-500 transition-all"
          style={{
            width: `${Math.min(100, Math.max(0, progress))}%`,
          }}
        />
      </div>

      <p className="mt-2 text-[10px] text-white/25">{description}</p>
    </Card>
  );
}

/* ============================================================
   TABLE ROW
============================================================ */

function InteractionTableRow({ interaction }: { interaction: AIInteraction }) {
  return (
    <tr className="group border-b border-white/[0.06] transition hover:bg-white/[0.025]">
      {/* Interaction */}
      <td className="max-w-[390px] px-5 py-5">
        <div className="flex gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
            <MessageSquare className="h-4 w-4 text-white/30" />
          </div>

          <div className="min-w-0">
            <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
              {interaction.id}
            </p>

            <p className="mt-1 truncate text-sm font-medium text-2xl text-white">
              {interaction.question}
            </p>

            <p className="mt-1 truncate text-xs text-white/25">
              {interaction.answer}
            </p>
          </div>
        </div>
      </td>

      {/* Category */}
      <td className="px-5 py-5">
        <Badge
          variant="outline"
          className="border-white/10 bg-white/[0.03] text-white/50"
        >
          {interaction.category}
        </Badge>
      </td>

      {/* Decision */}
      <td className="px-5 py-5">
        <DecisionBadge decision={interaction.decision} />
      </td>

      {/* Accuracy */}
      <td className="px-5 py-5">
        <AccuracyValue value={interaction.accuracy} />
      </td>

      {/* Confidence */}
      <td className="px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-white/50"
              style={{
                width: `${interaction.confidence}%`,
              }}
            />
          </div>

          <span className="text-xs text-white/50">
            {interaction.confidence}%
          </span>
        </div>
      </td>

      {/* Result */}
      <td className="px-5 py-5">
        {interaction.correct ? (
          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            Correct
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-red-400">
            <CircleAlert className="h-4 w-4" />
            Review
          </div>
        )}
      </td>

      {/* Date */}
      <td className="px-5 py-5">
        <p className="text-xs text-white/40">{interaction.date}</p>

        <p className="mt-1 text-[10px] text-white/20">
          {interaction.responseTime}s
        </p>
      </td>

      {/* Action */}
      <td className="px-5 py-5">
        <div className="flex justify-end">
          <ActionButton label="View interaction">
            <Eye className="h-4 w-4" />
          </ActionButton>
        </div>
      </td>
    </tr>
  );
}

/* ============================================================
   MOBILE CARD
============================================================ */

function InteractionMobileCard({
  interaction,
}: {
  interaction: AIInteraction;
}) {
  return (
    <div className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
            <MessageSquare className="h-4 w-4 text-white/30" />
          </div>

          <div className="min-w-0">
            <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
              {interaction.id}
            </p>

            <h3 className="mt-1 text-sm font-medium leading-5 text-white">
              {interaction.question}
            </h3>
          </div>
        </div>

        <DecisionBadge decision={interaction.decision} />
      </div>

      <p className="mt-4 text-xs leading-5 text-white/30">
        {interaction.answer}
      </p>

      <Separator className="my-4 bg-white/10" />

      <div className="grid grid-cols-2 gap-4">
        <MobileMetric label="Category" value={interaction.category} />

        <MobileMetric label="Accuracy" value={`${interaction.accuracy}%`} />

        <MobileMetric label="Confidence" value={`${interaction.confidence}%`} />

        <MobileMetric label="Response" value={`${interaction.responseTime}s`} />
      </div>

      <div className="mt-5 flex items-center justify-between">
        {interaction.correct ? (
          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            Correct decision
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-red-400">
            <CircleAlert className="h-4 w-4" />
            Requires review
          </div>
        )}

        <Button
          variant="outline"
          size="sm"
          className="border-white/10 bg-transparent text-white hover:bg-white/10"
        >
          <Eye className="mr-2 h-3.5 w-3.5" />
          View
        </Button>
      </div>

      <p className="mt-3 text-[10px] text-white/20">{interaction.date}</p>
    </div>
  );
}

/* ============================================================
   DECISION BADGE
============================================================ */

function DecisionBadge({ decision }: { decision: AIDecision }) {
  const config = {
    Allowed: {
      icon: CheckCircle2,
      className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    },

    Rejected: {
      icon: ShieldX,
      className: "border-yellow-500/20 bg-yellow-500/10 text-yellow-400",
    },

    Blocked: {
      icon: ShieldX,
      className: "border-red-500/20 bg-red-500/10 text-red-400",
    },

    Escalated: {
      icon: AlertCircle,
      className: "border-blue-500/20 bg-blue-500/10 text-blue-400",
    },
  };

  const current = config[decision];
  const Icon = current.icon;

  return (
    <Badge
      variant="outline"
      className={`gap-1.5 rounded-full whitespace-nowrap ${current.className}`}
    >
      <Icon className="h-3 w-3" />
      {decision}
    </Badge>
  );
}

/* ============================================================
   ACCURACY
============================================================ */

function AccuracyValue({ value }: { value: number }) {
  const className =
    value >= 95
      ? "text-emerald-400"
      : value >= 85
        ? "text-yellow-400"
        : "text-red-400";

  return (
    <div className="flex items-center gap-3">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full ${
            value >= 95
              ? "bg-emerald-500"
              : value >= 85
                ? "bg-yellow-500"
                : "bg-red-500"
          }`}
          style={{
            width: `${value}%`,
          }}
        />
      </div>

      <span className={`text-xs ${className}`}>{value}%</span>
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

      <p className="mt-1 truncate text-xs text-white/70">{value}</p>
    </div>
  );
}

/* ============================================================
   SELECT FILTER
============================================================ */

function SelectFilter({
  value,
  options,
  onChange,
  labelMap,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  labelMap?: Record<string, string>;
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
            {labelMap?.[option] ?? option}
          </option>
        ))}
      </select>

      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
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
   ACTION BUTTON
============================================================ */

function ActionButton({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <button
      title={label}
      className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 text-white/30 transition hover:bg-white/10 hover:text-white"
    >
      {children}
    </button>
  );
}

/* ============================================================
   EMPTY STATE
============================================================ */

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
        <Bot className="h-6 w-6 text-white/20" />
      </div>

      <h3 className="mt-5 text-lg font-medium">No interactions found</h3>

      <p className="mt-2 max-w-sm text-sm text-white/35">
        No AI interactions match your current search and filter criteria.
      </p>

      <Button
        onClick={onClear}
        variant="outline"
        className="mt-6 border-white/10 bg-transparent text-white hover:bg-white hover:text-black"
      >
        Clear filters
      </Button>
    </div>
  );
}

/* ============================================================
   HELPERS
============================================================ */

function getPercentage(value: number, total: number) {
  if (total === 0) return 0;

  return (value / total) * 100;
}

function decisionAccuracy(interactions: AIInteraction[]) {
  if (interactions.length === 0) return 0;

  const correct = interactions.filter(
    (item) => item.decision === item.expectedDecision,
  ).length;

  return (correct / interactions.length) * 100;
}

function getProgressClass(label: string) {
  switch (label) {
    case "Allowed":
      return "bg-emerald-500";

    case "Rejected":
      return "bg-yellow-500";

    case "Blocked":
      return "bg-red-500";

    case "Escalated":
      return "bg-blue-500";

    default:
      return "bg-white/40";
  }
}

function TargetIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={className}
    >
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" />
    </svg>
  );
}
