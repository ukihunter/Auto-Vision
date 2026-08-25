"use client";

import { useEffect, useMemo, useState } from "react";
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

type AIDecision =
  | "Allowed"
  | "Rejected"
  | "Blocked"
  | "Escalated"
  | "Unknown";

type AIMessage = {
  id: string;
  role: string;
  content: string;
  category: string | null;
  responseTime: number | null;
  decision: string | null;
  confidence: number | null;
  accuracy: number | null;
  createdAt: string;
};

type AIUser = {
  id: string;
  name: string | null;
  email: string | null;
};

type AIConversation = {
  id: string;
  userId: string | null;
  title: string | null;
  createdAt: string;
  updatedAt: string;
  user: AIUser | null;
  messages: AIMessage[];
};

type AIResponse = {
  conversations: AIConversation[];
  error?: string;
};

type InteractionCategory =
  | "Vehicle"
  | "Pricing"
  | "Inspection"
  | "General"
  | "Safety"
  | "Maintenance"
  | "Unsupported"
  | "Other";

type AIInteraction = {
  id: string;

  conversationId: string;

  question: string;

  answer: string;

  category: InteractionCategory;

  decision: AIDecision;

  accuracy: number | null;

  confidence: number | null;

  correct: boolean | null;

  date: string;

  responseTime: number | null;
};

/* ============================================================
   CONSTANTS
============================================================ */

const decisions: Array<"All" | AIDecision> = [
  "All",
  "Allowed",
  "Rejected",
  "Blocked",
  "Escalated",
  "Unknown",
];

const categories = [
  "All",
  "Vehicle",
  "Pricing",
  "Inspection",
  "General",
  "Safety",
  "Maintenance",
  "Unsupported",
  "Other",
];

type SortType =
  | "latest"
  | "accuracy-high"
  | "accuracy-low"
  | "confidence";

/* ============================================================
   MAIN COMPONENT
============================================================ */

export function AiAssistanceAccuracy() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const [conversations, setConversations] = useState<AIConversation[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");

  const [decision, setDecision] =
    useState<"All" | AIDecision>("All");

  const [category, setCategory] = useState("All");

  const [sort, setSort] = useState<SortType>("latest");

  /* ============================================================
     FETCH REAL DATABASE DATA
  ============================================================ */

  useEffect(() => {
    let cancelled = false;

    async function loadConversations() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          "/api/admin/ai-assistant",
          {
            method: "GET",
            cache: "no-store",
          },
        );

        const data: AIResponse = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Failed to load AI conversations",
          );
        }

        if (!cancelled) {
          setConversations(data.conversations ?? []);
        }
      } catch (err) {
        console.error("AI assistant admin fetch error:", err);

        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load AI conversations",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadConversations();

    return () => {
      cancelled = true;
    };
  }, []);

  /* ============================================================
     CONVERT DATABASE DATA TO INTERACTIONS
  ============================================================ */

  const interactions = useMemo(() => {
    return conversations.flatMap((conversation) => {
      const messages = conversation.messages ?? [];

      const result: AIInteraction[] = [];

      messages.forEach((message, index) => {
        /*
         * We only want assistant messages to appear as
         * AI interactions.
         */
        if (message.role.toLowerCase() !== "assistant") {
          return;
        }

        /*
         * Find the previous user message.
         *
         * Example:
         *
         * user       -> What is the best mileage...
         * assistant  -> The ideal mileage is...
         *
         * The user message becomes the question.
         */
        const previousUserMessage = [...messages]
          .slice(0, index)
          .reverse()
          .find(
            (item) =>
              item.role.toLowerCase() === "user",
          );

        const question =
          previousUserMessage?.content ??
          conversation.title ??
          "AI interaction";

        result.push({
          id: message.id,

          conversationId: conversation.id,

          question,

          answer: message.content,

          category: normalizeCategory(message.category),

          decision: normalizeDecision(message.decision),

          accuracy:
            typeof message.accuracy === "number"
              ? message.accuracy
              : null,

          confidence:
            typeof message.confidence === "number"
              ? message.confidence
              : null,

          /*
           * We only mark something as correct if we actually
           * have an accuracy value.
           *
           * This prevents us from pretending that null
           * accuracy means "correct".
           */
          correct:
            typeof message.accuracy === "number"
              ? message.accuracy >= 80
              : null,

          date: message.createdAt,

          responseTime:
            typeof message.responseTime === "number"
              ? message.responseTime / 1000
              : null,
        });
      });

      return result;
    });
  }, [conversations]);

  /* ============================================================
     METRICS
  ============================================================ */

  const interactionsWithAccuracy = interactions.filter(
    (item) => item.accuracy !== null,
  );

  const overallAccuracy =
    interactionsWithAccuracy.length > 0
      ? interactionsWithAccuracy.reduce(
          (sum, item) => sum + (item.accuracy ?? 0),
          0,
        ) / interactionsWithAccuracy.length
      : null;

  const correctInteractions = interactions.filter(
    (item) => item.correct === true,
  ).length;

  const incorrectInteractions = interactions.filter(
    (item) => item.correct === false,
  ).length;

  const interactionsWithoutAccuracy = interactions.filter(
    (item) => item.accuracy === null,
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

  const unknownCount = interactions.filter(
    (item) => item.decision === "Unknown",
  ).length;

  const interactionsWithConfidence = interactions.filter(
    (item) => item.confidence !== null,
  );

  const averageConfidence =
    interactionsWithConfidence.length > 0
      ? interactionsWithConfidence.reduce(
          (sum, item) => sum + (item.confidence ?? 0),
          0,
        ) / interactionsWithConfidence.length
      : null;

  const interactionsWithResponseTime = interactions.filter(
    (item) => item.responseTime !== null,
  );

  const averageResponseTime =
    interactionsWithResponseTime.length > 0
      ? interactionsWithResponseTime.reduce(
          (sum, item) => sum + (item.responseTime ?? 0),
          0,
        ) / interactionsWithResponseTime.length
      : null;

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
        decision === "All" ||
        interaction.decision === decision;

      const categoryMatch =
        category === "All" ||
        interaction.category === category;

      return (
        searchMatch &&
        decisionMatch &&
        categoryMatch
      );
    });

    if (sort === "accuracy-high") {
      result = [...result].sort((a, b) => {
        if (a.accuracy === null) return 1;
        if (b.accuracy === null) return -1;

        return b.accuracy - a.accuracy;
      });
    }

    if (sort === "accuracy-low") {
      result = [...result].sort((a, b) => {
        if (a.accuracy === null) return 1;
        if (b.accuracy === null) return -1;

        return a.accuracy - b.accuracy;
      });
    }

    if (sort === "confidence") {
      result = [...result].sort((a, b) => {
        if (a.confidence === null) return 1;
        if (b.confidence === null) return -1;

        return b.confidence - a.confidence;
      });
    }

    if (sort === "latest") {
      result = [...result].sort(
        (a, b) =>
          new Date(b.date).getTime() -
          new Date(a.date).getTime(),
      );
    }

    return result;
  }, [
    interactions,
    search,
    decision,
    category,
    sort,
  ]);

  /* ============================================================
     DECISION ACCURACY
  ============================================================ */

  const decisionAccuracyValue =
    interactionsWithAccuracy.length > 0
      ? (correctInteractions /
          interactionsWithAccuracy.length) *
        100
      : null;

  /* ============================================================
     CLEAR FILTERS
  ============================================================ */

  const clearFilters = () => {
    setSearch("");
    setDecision("All");
    setCategory("All");
    setSort("latest");
  };

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      <div className="flex min-h-screen">
        <AdminSidebar
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />

        <div className="min-w-0 flex-1 lg:pl-[260px]">
          {/* ====================================================
              BACKGROUND
          ==================================================== */}

          <div className="pointer-events-none fixed inset-0 overflow-hidden">
            <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />
          </div>

          {/* ====================================================
              HEADER
          ==================================================== */}

          <header className="relative z-20 border-b border-white/[0.07]">
            <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between px-5 sm:px-6 lg:px-10">
              <div className="flex items-center gap-4 sm:gap-5">
                <button
                  type="button"
                  onClick={() =>
                    setMobileOpen(true)
                  }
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
            </div>
          </header>

          {/* ====================================================
              PAGE HEADER
          ==================================================== */}

          <section className="relative mx-auto max-w-[1600px] px-6 pb-10 pt-12 lg:px-10">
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
                      <span className="text-white/30">
                        .
                      </span>
                    </h1>
                  </div>

                  <p className="mt-5 max-w-2xl text-sm leading-7 text-white/45">
                    Monitor actual AI assistant interactions,
                    rejection decisions, response accuracy and
                    confidence using data stored in the database.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ====================================================
              ERROR
          ==================================================== */}

          {error && (
            <section className="relative mx-auto max-w-[1600px] px-6 pb-8 lg:px-10">
              <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4">
                <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />

                <div>
                  <p className="text-sm font-medium text-red-300">
                    Failed to load AI assistant data
                  </p>

                  <p className="mt-1 text-xs text-red-300/60">
                    {error}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* ====================================================
              LOADING
          ==================================================== */}

          {loading ? (
            <LoadingState />
          ) : (
            <>
              {/* ==================================================
                  OVERVIEW
              ================================================== */}

              <section className="relative mx-auto max-w-[1600px] px-6 pb-8 lg:px-10">
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  <MetricCard
                    label="Overall Accuracy"
                    value={
                      overallAccuracy !== null
                        ? `${overallAccuracy.toFixed(1)}%`
                        : "N/A"
                    }
                    description={
                      interactionsWithAccuracy.length > 0
                        ? `${interactionsWithAccuracy.length} evaluated responses`
                        : "No accuracy data stored"
                    }
                    icon={TargetIcon}
                    accent="red"
                  />

                  <MetricCard
                    label="Rejected"
                    value={rejectedCount}
                    description={
                      interactions.length > 0
                        ? `${getPercentage(
                            rejectedCount,
                            interactions.length,
                          ).toFixed(1)}% of interactions`
                        : "No interactions"
                    }
                    icon={ShieldX}
                    accent="yellow"
                  />

                  <MetricCard
                    label="Needs Review"
                    value={incorrectInteractions}
                    description={
                      interactionsWithoutAccuracy > 0
                        ? `${interactionsWithoutAccuracy} without accuracy`
                        : "Based on stored accuracy"
                    }
                    icon={CircleAlert}
                    accent="yellow"
                  />

                  <MetricCard
                    label="AI Confidence"
                    value={
                      averageConfidence !== null
                        ? `${averageConfidence.toFixed(1)}%`
                        : "N/A"
                    }
                    description={
                      interactionsWithConfidence.length > 0
                        ? `${interactionsWithConfidence.length} evaluated`
                        : "No confidence data stored"
                    }
                    icon={Bot}
                    accent="purple"
                  />
                </div>
              </section>

              {/* ==================================================
                  DECISION DISTRIBUTION
              ================================================== */}

              <section className="relative mx-auto max-w-[1600px] px-6 pb-8 lg:px-10">
                <Card className="overflow-hidden border-white/10 bg-white/[0.025]">
                  <div className="border-b border-white/10 px-5 py-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-lg font-medium text-white">
                          Decision Accuracy
                        </p>

                        <p className="mt-1 text-xs text-white/30">
                          Actual decisions stored by the AI assistant
                        </p>
                      </div>

                      <ShieldCheck className="h-5 w-5 text-white/20" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 divide-white/10 md:grid-cols-5 md:divide-x">
                    <DecisionMetric
                      label="Allowed"
                      value={allowedCount}
                      percentage={getPercentage(
                        allowedCount,
                        interactions.length,
                      )}
                      icon={CheckCircle2}
                      className="text-emerald-400"
                    />

                    <DecisionMetric
                      label="Rejected"
                      value={rejectedCount}
                      percentage={getPercentage(
                        rejectedCount,
                        interactions.length,
                      )}
                      icon={ShieldX}
                      className="text-yellow-400"
                    />

                    <DecisionMetric
                      label="Blocked"
                      value={blockedCount}
                      percentage={getPercentage(
                        blockedCount,
                        interactions.length,
                      )}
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

                    <DecisionMetric
                      label="Unknown"
                      value={unknownCount}
                      percentage={getPercentage(
                        unknownCount,
                        interactions.length,
                      )}
                      icon={CircleAlert}
                      className="text-white/40"
                    />
                  </div>
                </Card>
              </section>

              {/* ==================================================
                  PERFORMANCE
              ================================================== */}

              <section className="relative mx-auto max-w-[1600px] px-6 pb-8 lg:px-10">
                <div className="grid gap-4 md:grid-cols-3">
                  <PerformanceCard
                    label="Response Accuracy"
                    value={
                      overallAccuracy !== null
                        ? `${overallAccuracy.toFixed(1)}%`
                        : "N/A"
                    }
                    progress={
                      overallAccuracy ?? 0
                    }
                    description={
                      overallAccuracy !== null
                        ? "Based on stored accuracy values"
                        : "No accuracy values available"
                    }
                  />

                  <PerformanceCard
                    label="Decision Accuracy"
                    value={
                      decisionAccuracyValue !== null
                        ? `${decisionAccuracyValue.toFixed(1)}%`
                        : "N/A"
                    }
                    progress={
                      decisionAccuracyValue ?? 0
                    }
                    description={
                      decisionAccuracyValue !== null
                        ? "Based on evaluated responses"
                        : "No evaluated responses available"
                    }
                  />

                  <PerformanceCard
                    label="Average Response"
                    value={
                      averageResponseTime !== null
                        ? `${averageResponseTime.toFixed(2)}s`
                        : "N/A"
                    }
                    progress={
                      averageResponseTime !== null
                        ? Math.max(
                            0,
                            Math.min(
                              100,
                              100 -
                                averageResponseTime * 15,
                            ),
                          )
                        : 0
                    }
                    description={
                      averageResponseTime !== null
                        ? "Average stored response time"
                        : "No response time data"
                    }
                  />
                </div>
              </section>

              {/* ==================================================
                  INTERACTIONS
              ================================================== */}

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
                          onChange={(event) =>
                            setSearch(event.target.value)
                          }
                          placeholder="Search AI interaction or question..."
                          className="h-11 border-white/10 bg-black/40 pl-11 text-white placeholder:text-white/25 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                        />
                      </div>

                      {/* Filters */}

                      <div className="grid grid-cols-2 gap-3 sm:flex">
                        <SelectFilter
                          value={decision}
                          onChange={(value) =>
                            setDecision(
                              value as
                                | "All"
                                | AIDecision,
                            )
                          }
                          options={decisions}
                          labelMap={{
                            All: "All Decisions",
                            Unknown: "Unknown Decisions",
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
                                : current ===
                                    "accuracy-high"
                                  ? "accuracy-low"
                                  : current ===
                                      "accuracy-low"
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
                              : sort ===
                                  "accuracy-high"
                                ? "Accuracy: High"
                                : sort ===
                                    "accuracy-low"
                                  ? "Accuracy: Low"
                                  : "Confidence"}
                          </span>
                        </Button>
                      </div>
                    </div>

                    {(search ||
                      decision !== "All" ||
                      category !== "All") && (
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

                  {/* ==================================================
                      DESKTOP TABLE
                  ================================================== */}

                  <div className="hidden overflow-x-auto lg:block">
                    <table className="w-full min-w-[1100px]">
                      <thead>
                        <tr className="border-b border-white/10 bg-white/[0.015]">
                          <TableHeader>
                            Interaction
                          </TableHeader>

                          <TableHeader>
                            Category
                          </TableHeader>

                          <TableHeader>
                            Decision
                          </TableHeader>

                          <TableHeader>
                            Accuracy
                          </TableHeader>

                          <TableHeader>
                            Confidence
                          </TableHeader>

                          <TableHeader>
                            Result
                          </TableHeader>

                          <TableHeader>
                            Date
                          </TableHeader>

                          <th className="px-5 py-4 text-right text-[9px] uppercase tracking-[0.2em] text-white/25">
                            Action
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredInteractions.map(
                          (interaction) => (
                            <InteractionTableRow
                              key={interaction.id}
                              interaction={
                                interaction
                              }
                            />
                          ),
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* ==================================================
                      MOBILE
                  ================================================== */}

                  <div className="divide-y divide-white/10 lg:hidden">
                    {filteredInteractions.map(
                      (interaction) => (
                        <InteractionMobileCard
                          key={interaction.id}
                          interaction={
                            interaction
                          }
                        />
                      ),
                    )}
                  </div>

                  {/* ==================================================
                      EMPTY
                  ================================================== */}

                  {filteredInteractions.length === 0 && (
                    <EmptyState
                      onClear={clearFilters}
                      hasFilters={
                        Boolean(search) ||
                        decision !== "All" ||
                        category !== "All"
                      }
                    />
                  )}

                  {/* ==================================================
                      FOOTER
                  ================================================== */}

                  {filteredInteractions.length > 0 && (
                    <div className="flex flex-col gap-3 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-white/30">
                        Showing{" "}
                        <span className="text-white/60">
                          {
                            filteredInteractions.length
                          }
                        </span>{" "}
                        of{" "}
                        <span className="text-white/60">
                          {interactions.length}
                        </span>{" "}
                        interactions
                      </p>

                      <div className="text-xs text-white/25">
                        Auto-Vision AI Monitoring
                      </div>
                    </div>
                  )}
                </Card>
              </section>
            </>
          )}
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
  accent:
    | "red"
    | "green"
    | "yellow"
    | "purple";
}) {
  const accentClasses = {
    red: "text-red-400 bg-red-500/10 border-red-500/20",
    green:
      "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    yellow:
      "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
    purple:
      "text-purple-400 bg-purple-500/10 border-purple-500/20",
  };

  return (
    <Card className="border-white/10 bg-white/[0.025] p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
            {label}
          </p>

          <p className="mt-2 text-2xl font-semibold tracking-tight text-white md:text-3xl">
            {value}
          </p>

          <p className="mt-1 text-[10px] text-white/25">
            {description}
          </p>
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
        <Icon
          className={`h-4 w-4 ${className}`}
        />

        <span className="text-xs text-white/50">
          {label}
        </span>
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="text-2xl font-semibold text-white">
          {value}
        </p>

        <span
          className={`text-xs ${className}`}
        >
          {percentage.toFixed(1)}%
        </span>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full ${getProgressClass(
            label,
          )}`}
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

          <p className="mt-2 text-xl font-semibold text-white">
            {value}
          </p>
        </div>

        <Bot className="h-4 w-4 text-white/20" />
      </div>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-red-500 transition-all"
          style={{
            width: `${Math.min(
              100,
              Math.max(0, progress),
            )}%`,
          }}
        />
      </div>

      <p className="mt-2 text-[10px] text-white/25">
        {description}
      </p>
    </Card>
  );
}

/* ============================================================
   TABLE ROW
============================================================ */

function InteractionTableRow({
  interaction,
}: {
  interaction: AIInteraction;
}) {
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
              {interaction.id.slice(0, 12)}
            </p>

            <p className="mt-1 truncate text-sm font-medium text-white">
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
        <DecisionBadge
          decision={interaction.decision}
        />
      </td>

      {/* Accuracy */}

      <td className="px-5 py-5">
        <AccuracyValue
          value={interaction.accuracy}
        />
      </td>

      {/* Confidence */}

      <td className="px-5 py-5">
        <ConfidenceValue
          value={interaction.confidence}
        />
      </td>

      {/* Result */}

      <td className="px-5 py-5">
        <ResultValue
          correct={interaction.correct}
        />
      </td>

      {/* Date */}

      <td className="px-5 py-5">
        <p className="text-xs text-white/40">
          {formatDate(interaction.date)}
        </p>

        <p className="mt-1 text-[10px] text-white/20">
          {formatResponseTime(
            interaction.responseTime,
          )}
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
              {interaction.id.slice(0, 12)}
            </p>

            <h3 className="mt-1 text-sm font-medium leading-5 text-white">
              {interaction.question}
            </h3>
          </div>
        </div>

        <DecisionBadge
          decision={interaction.decision}
        />
      </div>

      <p className="mt-4 text-xs leading-5 text-white/30">
        {interaction.answer}
      </p>

      <Separator className="my-4 bg-white/10" />

      <div className="grid grid-cols-2 gap-4">
        <MobileMetric
          label="Category"
          value={interaction.category}
        />

        <MobileMetric
          label="Accuracy"
          value={
            interaction.accuracy !== null
              ? `${interaction.accuracy}%`
              : "N/A"
          }
        />

        <MobileMetric
          label="Confidence"
          value={
            interaction.confidence !== null
              ? `${interaction.confidence}%`
              : "N/A"
          }
        />

        <MobileMetric
          label="Response"
          value={formatResponseTime(
            interaction.responseTime,
          )}
        />
      </div>

      <div className="mt-5 flex items-center justify-between">
        <ResultValue
          correct={interaction.correct}
        />

        <Button
          variant="outline"
          size="sm"
          className="border-white/10 bg-transparent text-white hover:bg-white/10"
        >
          <Eye className="mr-2 h-3.5 w-3.5" />

          View
        </Button>
      </div>

      <p className="mt-3 text-[10px] text-white/20">
        {formatDate(interaction.date)}
      </p>
    </div>
  );
}

/* ============================================================
   DECISION BADGE
============================================================ */

function DecisionBadge({
  decision,
}: {
  decision: AIDecision;
}) {
  const config: Record<
    AIDecision,
    {
      icon: React.ElementType;
      className: string;
    }
  > = {
    Allowed: {
      icon: CheckCircle2,
      className:
        "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    },

    Rejected: {
      icon: ShieldX,
      className:
        "border-yellow-500/20 bg-yellow-500/10 text-yellow-400",
    },

    Blocked: {
      icon: ShieldX,
      className:
        "border-red-500/20 bg-red-500/10 text-red-400",
    },

    Escalated: {
      icon: AlertCircle,
      className:
        "border-blue-500/20 bg-blue-500/10 text-blue-400",
    },

    Unknown: {
      icon: CircleAlert,
      className:
        "border-white/10 bg-white/[0.03] text-white/40",
    },
  };

  const current = config[decision];

  const Icon = current.icon;

  return (
    <Badge
      variant="outline"
      className={`gap-1.5 whitespace-nowrap rounded-full ${current.className}`}
    >
      <Icon className="h-3 w-3" />

      {decision}
    </Badge>
  );
}

/* ============================================================
   ACCURACY VALUE
============================================================ */

function AccuracyValue({
  value,
}: {
  value: number | null;
}) {
  if (value === null) {
    return (
      <span className="text-xs text-white/25">
        Not evaluated
      </span>
    );
  }

  const className =
    value >= 95
      ? "text-emerald-400"
      : value >= 85
        ? "text-yellow-400"
        : "text-red-400";

  const progressClass =
    value >= 95
      ? "bg-emerald-500"
      : value >= 85
        ? "bg-yellow-500"
        : "bg-red-500";

  return (
    <div className="flex items-center gap-3">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full ${progressClass}`}
          style={{
            width: `${Math.min(
              100,
              Math.max(0, value),
            )}%`,
          }}
        />
      </div>

      <span className={`text-xs ${className}`}>
        {value}%
      </span>
    </div>
  );
}

/* ============================================================
   CONFIDENCE VALUE
============================================================ */

function ConfidenceValue({
  value,
}: {
  value: number | null;
}) {
  if (value === null) {
    return (
      <span className="text-xs text-white/25">
        N/A
      </span>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-white/50"
          style={{
            width: `${Math.min(
              100,
              Math.max(0, value),
            )}%`,
          }}
        />
      </div>

      <span className="text-xs text-white/50">
        {value}%
      </span>
    </div>
  );
}

/* ============================================================
   RESULT
============================================================ */

function ResultValue({
  correct,
}: {
  correct: boolean | null;
}) {
  if (correct === null) {
    return (
      <div className="flex items-center gap-2 text-xs text-white/30">
        <CircleAlert className="h-4 w-4" />

        Not evaluated
      </div>
    );
  }

  if (correct) {
    return (
      <div className="flex items-center gap-2 text-xs text-emerald-400">
        <CheckCircle2 className="h-4 w-4" />

        Correct
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-xs text-red-400">
      <CircleAlert className="h-4 w-4" />

      Review
    </div>
  );
}

/* ============================================================
   MOBILE METRIC
============================================================ */

function MobileMetric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-[9px] uppercase tracking-[0.15em] text-white/25">
        {label}
      </p>

      <p className="mt-1 truncate text-xs text-white/70">
        {value}
      </p>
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
  options: readonly string[];
  onChange: (value: string) => void;
  labelMap?: Record<string, string>;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="h-11 min-w-[130px] appearance-none rounded-md border border-white/10 bg-black/40 px-4 pr-9 text-sm text-white outline-none transition focus:border-red-500"
      >
        {options.map((option) => (
          <option
            key={option}
            value={option}
            className="bg-[#0b0b0b]"
          >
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

function TableHeader({
  children,
}: {
  children: React.ReactNode;
}) {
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
      type="button"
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

function EmptyState({
  onClear,
  hasFilters,
}: {
  onClear: () => void;
  hasFilters: boolean;
}) {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
        <Bot className="h-6 w-6 text-white/20" />
      </div>

      <h3 className="mt-5 text-lg font-medium">
        {hasFilters
          ? "No interactions found"
          : "No AI interactions yet"}
      </h3>

      <p className="mt-2 max-w-sm text-sm text-white/35">
        {hasFilters
          ? "No AI interactions match your current search and filter criteria."
          : "There are currently no AI assistant conversations stored in the database."}
      </p>

      {hasFilters && (
        <Button
          onClick={onClear}
          variant="outline"
          className="mt-6 border-white/10 bg-transparent text-white hover:bg-white hover:text-black"
        >
          Clear filters
        </Button>
      )}
    </div>
  );
}

/* ============================================================
   LOADING STATE
============================================================ */

function LoadingState() {
  return (
    <section className="relative mx-auto max-w-[1600px] px-6 pb-24 lg:px-10">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <Card
            key={item}
            className="border-white/10 bg-white/[0.025] p-5"
          >
            <div className="h-3 w-24 animate-pulse rounded bg-white/10" />

            <div className="mt-4 h-8 w-20 animate-pulse rounded bg-white/10" />

            <div className="mt-2 h-2 w-32 animate-pulse rounded bg-white/5" />
          </Card>
        ))}
      </div>

      <Card className="mt-8 min-h-[350px] border-white/10 bg-white/[0.025]">
        <div className="flex h-[350px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-red-500" />

            <p className="mt-4 text-sm text-white/40">
              Loading AI assistant data...
            </p>
          </div>
        </div>
      </Card>
    </section>
  );
}

/* ============================================================
   HELPERS
============================================================ */

function normalizeDecision(
  decision: string | null,
): AIDecision {
  if (!decision) {
    return "Unknown";
  }

  const normalized =
    decision.trim().toLowerCase();

  switch (normalized) {
    case "allowed":
    case "allow":
      return "Allowed";

    case "rejected":
    case "reject":
      return "Rejected";

    case "blocked":
    case "block":
      return "Blocked";

    case "escalated":
    case "escalate":
      return "Escalated";

    default:
      return "Unknown";
  }
}

/* ============================================================
   CATEGORY NORMALIZER
============================================================ */

function normalizeCategory(
  category: string | null,
): InteractionCategory {
  if (!category) {
    return "Other";
  }

  const normalized =
    category.trim().toLowerCase();

  switch (normalized) {
    case "vehicle":
      return "Vehicle";

    case "pricing":
    case "price":
    case "valuation":
      return "Pricing";

    case "inspection":
    case "inspect":
      return "Inspection";

    case "general":
      return "General";

    case "safety":
      return "Safety";

    case "maintenance":
    case "maintain":
      return "Maintenance";

    case "unsupported":
      return "Unsupported";

    default:
      return "Other";
  }
}

/* ============================================================
   PERCENTAGE
============================================================ */

function getPercentage(
  value: number,
  total: number,
) {
  if (total === 0) {
    return 0;
  }

  return (value / total) * 100;
}

/* ============================================================
   PROGRESS CLASS
============================================================ */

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

/* ============================================================
   DATE FORMAT
============================================================ */

function formatDate(
  date: string,
) {
  try {
    return new Intl.DateTimeFormat(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric",
      },
    ).format(new Date(date));
  } catch {
    return date;
  }
}

/* ============================================================
   RESPONSE TIME
============================================================ */

function formatResponseTime(
  seconds: number | null,
) {
  if (seconds === null) {
    return "N/A";
  }

  if (seconds < 1) {
    return `${Math.round(
      seconds * 1000,
    )}ms`;
  }

  return `${seconds.toFixed(2)}s`;
}

/* ============================================================
   TARGET ICON
============================================================ */

function TargetIcon({
  className,
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={className}
    >
      <circle
        cx="12"
        cy="12"
        r="9"
      />

      <circle
        cx="12"
        cy="12"
        r="5"
      />

      <circle
        cx="12"
        cy="12"
        r="1.5"
      />
    </svg>
  );
}