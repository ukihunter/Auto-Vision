"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  AlertCircle,
  ArrowDownUp,
  ArrowLeft,
  BarChart3,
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

type AIDecision = "Allowed" | "Rejected" | "Blocked" | "Escalated" | "Unknown";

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

type SortType = "latest" | "accuracy-high" | "accuracy-low" | "confidence";

/* ============================================================
   MAIN COMPONENT
============================================================ */

export function AiAssistanceAccuracy() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const [conversations, setConversations] = useState<AIConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [decision, setDecision] = useState<"All" | AIDecision>("All");

  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<SortType>("latest");

  /*
   * IMPORTANT:
   * selectedInteraction belongs to the parent component.
   * The table/mobile rows only receive a callback.
   */
  const [selectedInteraction, setSelectedInteraction] =
    useState<AIInteraction | null>(null);

  /* ============================================================
     FETCH DATABASE DATA
  ============================================================ */

  useEffect(() => {
    let cancelled = false;

    async function loadConversations() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api/admin/ai-assistant", {
          method: "GET",
          cache: "no-store",
        });

        const data: AIResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to load AI conversations");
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
     CONVERT DATABASE DATA
  ============================================================ */

  const interactions = useMemo<AIInteraction[]>(() => {
    return conversations.flatMap((conversation) => {
      const messages = conversation.messages ?? [];

      const result: AIInteraction[] = [];

      messages.forEach((message, index) => {
        if (message.role.toLowerCase() !== "assistant") {
          return;
        }

        const previousUserMessage = [...messages]
          .slice(0, index)
          .reverse()
          .find((item) => item.role.toLowerCase() === "user");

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
            typeof message.accuracy === "number" ? message.accuracy : null,

          confidence:
            typeof message.confidence === "number" ? message.confidence : null,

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

  const decisionAccuracyValue =
    interactionsWithAccuracy.length > 0
      ? (correctInteractions / interactionsWithAccuracy.length) * 100
      : null;

  /* ============================================================
     FILTERING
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
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );
    }

    return result;
  }, [interactions, search, decision, category, sort]);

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
     PAGE
  ============================================================ */

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* ======================================================
          DESKTOP SIDEBAR
      ====================================================== */}
      <AdminSidebar mobileOpen={false} onClose={() => {}} />

      {/* ======================================================
          MOBILE SIDEBAR
      ====================================================== */}
      {/* Background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />
      </div>

      <div className="xl:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((value) => !value)}
          className="fixed left-4 top-4 z-[60] flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-black/80 text-white backdrop-blur-xl"
          aria-label="Open admin navigation"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>

        {mobileOpen && (
          <div
            className="fixed inset-0 z-[55] bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
        )}

        <aside
          className={`fixed left-0 top-0 z-[56] h-full w-[280px] border-r border-white/10 bg-[#080808] transition-transform duration-300 ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="p-4">
            <AdminSidebar mobileOpen={false} onClose={() => {}} />
          </div>
        </aside>
      </div>

      {/* ======================================================
          MAIN CONTENT
      ====================================================== */}

      <main className="xl:ml-[280px] mb-10">
        <div className="mx-auto max-w-[1600px] px-5  sm:px-8 lg:px-10">
          {/* Header */}
          {/* Header */}
          <header className="relative z-20 border-b mb-10 border-white/[0.07]">
            <div className="mx-auto flex h-20 max-w-[1600px] items-center px-5 sm:px-6 lg:px-10">
              <div className="flex items-center gap-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] lg:hidden">
                  <Menu className="h-4 w-4" />
                </div>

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
          <div>
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="mb-3 flex items-center gap-3">
                  <span className="h-px w-8 bg-red-500" />

                  <span className="text-[9px] uppercase tracking-[0.3em] text-red-400">
                    AI Assistant
                  </span>
                </div>

                <h1 className="text-4xl font-semibold tracking-tight ">
                  AI Assistance Accuracy
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-6 text-white/35">
                  Monitor AI conversations, decisions, confidence, accuracy, and
                  response performance.
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 py-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />

                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>

                <span className="text-[10px] uppercase tracking-wider text-white/40">
                  Live database
                </span>
              </div>
            </div>
          </div>

          {/* ==================================================
              STAT CARDS
          ================================================== */}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Interactions"
              value={interactions.length}
              description="AI responses recorded"
              icon={MessageSquare}
              accent="red"
            />

            <StatCard
              label="Accuracy"
              value={
                overallAccuracy !== null
                  ? `${overallAccuracy.toFixed(1)}%`
                  : "N/A"
              }
              description="Average response accuracy"
              icon={BarChart3}
              accent="blue"
            />

            <StatCard
              label="Confidence"
              value={
                averageConfidence !== null
                  ? `${averageConfidence.toFixed(1)}%`
                  : "N/A"
              }
              description="Average model confidence"
              icon={ShieldCheck}
              accent="green"
            />

            <StatCard
              label="Response Time"
              value={
                averageResponseTime !== null
                  ? `${averageResponseTime.toFixed(2)}s`
                  : "N/A"
              }
              description="Average AI response time"
              icon={Bot}
              accent="purple"
            />
          </div>

          {/* ==================================================
              DECISION METRICS
          ================================================== */}

          <Card className="mt-6 overflow-hidden border-white/10 bg-white/[0.025]">
            <div className="border-b border-white/[0.07] px-5 py-4">
              <p className="text-sm font-medium">AI decisions</p>

              <p className="mt-1 text-xs text-white/30">
                How the assistant handled incoming requests.
              </p>
            </div>

            <div className="grid divide-y divide-white/[0.07] sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-5">
              <DecisionMetric
                label="Allowed"
                value={allowedCount}
                percentage={percentage(allowedCount, interactions.length)}
                icon={CheckCircle2}
                className="text-emerald-400"
              />

              <DecisionMetric
                label="Rejected"
                value={rejectedCount}
                percentage={percentage(rejectedCount, interactions.length)}
                icon={CircleAlert}
                className="text-yellow-400"
              />

              <DecisionMetric
                label="Blocked"
                value={blockedCount}
                percentage={percentage(blockedCount, interactions.length)}
                icon={ShieldX}
                className="text-red-400"
              />

              <DecisionMetric
                label="Escalated"
                value={escalatedCount}
                percentage={percentage(escalatedCount, interactions.length)}
                icon={AlertCircle}
                className="text-orange-400"
              />

              <DecisionMetric
                label="Unknown"
                value={unknownCount}
                percentage={percentage(unknownCount, interactions.length)}
                icon={CircleAlert}
                className="text-white/40"
              />
            </div>
          </Card>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <PerformanceCard
              label="Decision accuracy"
              value={
                decisionAccuracyValue !== null
                  ? `${decisionAccuracyValue.toFixed(1)}%`
                  : "N/A"
              }
              progress={decisionAccuracyValue ?? 0}
              description="Interactions with known accuracy."
            />

            <PerformanceCard
              label="Confidence"
              value={
                averageConfidence !== null
                  ? `${averageConfidence.toFixed(1)}%`
                  : "N/A"
              }
              progress={averageConfidence ?? 0}
              description="Average model confidence."
            />

            <PerformanceCard
              label="Accuracy coverage"
              value={
                interactions.length > 0
                  ? `${(
                      (interactionsWithAccuracy.length / interactions.length) *
                      100
                    ).toFixed(1)}%`
                  : "N/A"
              }
              progress={
                interactions.length > 0
                  ? (interactionsWithAccuracy.length / interactions.length) *
                    100
                  : 0
              }
              description={`${interactionsWithoutAccuracy} interactions without accuracy data.`}
            />
          </div>

          {/* ==================================================
              FILTERS
          ================================================== */}

          <Card className="mt-6 border-white/10 bg-white/[0.025] p-4">
            <div className="flex flex-col gap-3 xl:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/20" />

                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search questions, responses, or interaction ID..."
                  className="border-white/10 bg-white/[0.025] pl-9 text-white placeholder:text-white/20"
                />
              </div>

              <select
                value={decision}
                onChange={(event) =>
                  setDecision(event.target.value as "All" | AIDecision)
                }
                className="h-10 rounded-md border border-white/10 bg-[#0b0b0b] px-3 text-xs text-white/60 outline-none"
              >
                {decisions.map((item) => (
                  <option key={item} value={item}>
                    Decision: {item}
                  </option>
                ))}
              </select>

              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="h-10 rounded-md border border-white/10 bg-[#0b0b0b] px-3 text-xs text-white/60 outline-none"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    Category: {item}
                  </option>
                ))}
              </select>

              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortType)}
                className="h-10 rounded-md border border-white/10 bg-[#0b0b0b] px-3 text-xs text-white/60 outline-none"
              >
                <option value="latest">Latest</option>

                <option value="accuracy-high">Accuracy: High → Low</option>

                <option value="accuracy-low">Accuracy: Low → High</option>

                <option value="confidence">Confidence</option>
              </select>

              <Button
                type="button"
                variant="outline"
                onClick={clearFilters}
                className="border-white/10 bg-transparent text-white/50 hover:bg-white/[0.06] hover:text-white"
              >
                <X className="mr-2 h-3.5 w-3.5" />
                Clear
              </Button>
            </div>
          </Card>

          {/* ==================================================
              TABLE
          ================================================== */}

          <Card className="mt-6 overflow-hidden border-white/10 bg-white/[0.025]">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
              <div>
                <p className="text-sm font-medium text-white">
                  AI interactions
                </p>

                <p className="mt-1 text-xs text-white/30">
                  {filteredInteractions.length} interaction
                  {filteredInteractions.length !== 1 ? "s" : ""} found
                </p>
              </div>

              <SlidersHorizontal className="h-4 w-4 text-white/20" />
            </div>

            {loading ? (
              <div className="flex min-h-[300px] items-center justify-center">
                <p className="text-xs text-white/30">
                  Loading AI interactions...
                </p>
              </div>
            ) : error ? (
              <div className="flex min-h-[300px] items-center justify-center p-6">
                <div className="text-center">
                  <CircleAlert className="mx-auto h-6 w-6 text-red-400" />

                  <p className="mt-3 text-sm text-white/60">{error}</p>
                </div>
              </div>
            ) : filteredInteractions.length === 0 ? (
              <div className="flex min-h-[300px] items-center justify-center">
                <p className="text-xs text-white/30">No interactions found.</p>
              </div>
            ) : (
              <>
                {/* DESKTOP TABLE */}

                <div className="hidden overflow-x-auto lg:block  ">
                  <table className="w-full text-left ">
                    <thead>
                      <tr className="border-b border-white/[0.07] text-[9px] uppercase tracking-[0.18em] text-white/20">
                        <th className="px-5 py-4">Interaction</th>

                        <th className="px-5 py-4">Category</th>

                        <th className="px-5 py-4">Decision</th>

                        <th className="px-5 py-4">Accuracy</th>

                        <th className="px-5 py-4">Confidence</th>

                        <th className="px-5 py-4">Result</th>

                        <th className="px-5 py-4">Date</th>

                        <th className="px-5 py-4 text-right">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredInteractions.map((interaction) => (
                        <InteractionTableRow
                          key={interaction.id}
                          interaction={interaction}
                          onView={() => setSelectedInteraction(interaction)}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* MOBILE */}

                <div className="divide-y divide-white/[0.07] lg:hidden">
                  {filteredInteractions.map((interaction) => (
                    <InteractionMobileCard
                      key={interaction.id}
                      interaction={interaction}
                      onView={() => setSelectedInteraction(interaction)}
                    />
                  ))}
                </div>
              </>
            )}
          </Card>

          {/* ==================================================
              PERFORMANCE
          ================================================== */}
        </div>
      </main>

      {/* ======================================================
          IMPORTANT:
          MODAL IS OUTSIDE THE TABLE AND MOBILE CARDS.
          IT IS RENDERED AT PAGE LEVEL.
      ====================================================== */}

      {selectedInteraction && (
        <InteractionModal
          interaction={selectedInteraction}
          onClose={() => setSelectedInteraction(null)}
        />
      )}
    </div>
  );
}

/* ============================================================
   STAT CARD
============================================================ */

function StatCard({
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
  accent: "red" | "blue" | "green" | "purple";
}) {
  const accentClasses = {
    red: "border-red-500/20 bg-red-500/[0.08] text-red-400",
    blue: "border-blue-500/20 bg-blue-500/[0.08] text-blue-400",
    green: "border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-400",
    purple: "border-purple-500/20 bg-purple-500/[0.08] text-purple-400",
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
            width: `${Math.min(100, Math.max(0, percentage))}%`,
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
    <Card className="border-white/10 bg-white/[0.025] p-5 ">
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

function InteractionTableRow({
  interaction,
  onView,
}: {
  interaction: AIInteraction;
  onView: () => void;
}) {
  return (
    <tr className="group border-b border-white/[0.06] transition hover:bg-white/[0.025]  ">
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

      <td className="px-5 py-5">
        <Badge
          variant="outline"
          className="border-white/10 bg-white/[0.03] text-white/50"
        >
          {interaction.category}
        </Badge>
      </td>

      <td className="px-5 py-5">
        <DecisionBadge decision={interaction.decision} />
      </td>
      <td className="px-5 py-5">
        <AccuracyValue value={interaction.accuracy} />
      </td>

      <td className="px-5 py-5">
        <ConfidenceValue value={interaction.confidence} />
      </td>

      <td className="px-5 py-5">
        <ResultValue correct={interaction.correct} />
      </td>

      <td className="px-5 py-5">
        <p className="text-xs text-white/40">{formatDate(interaction.date)}</p>

        <p className="mt-1 text-[10px] text-white/20">
          {formatResponseTime(interaction.responseTime)}
        </p>
      </td>

      <td className="px-5 py-5">
        <div className="flex justify-end">
          <ActionButton label="View interaction" onClick={onView}>
            <Eye className="h-4 w-4" />
          </ActionButton>
        </div>
      </td>
    </tr>
  );
}

/* ============================================================
   ACTION BUTTON
============================================================ */

function ActionButton({
  label,
  children,
  onClick,
}: {
  label: string;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.025] px-3 py-2 text-xs text-white/50 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
    >
      {children}
      {label}
    </button>
  );
}

/* ============================================================
   MOBILE CARD
============================================================ */

function InteractionMobileCard({
  interaction,
  onView,
}: {
  interaction: AIInteraction;
  onView: () => void;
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

        <DecisionBadge decision={interaction.decision} />
      </div>

      <p className="mt-4 text-xs leading-5 text-white/30">
        {interaction.answer}
      </p>

      <Separator className="my-4 bg-white/10" />

      <div className="grid grid-cols-2 gap-4">
        <MobileMetric label="Category" value={interaction.category} />

        <MobileMetric
          label="Accuracy"
          value={
            interaction.accuracy !== null ? `${interaction.accuracy}%` : "N/A"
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
          value={formatResponseTime(interaction.responseTime)}
        />
      </div>

      <div className="mt-5 flex items-center justify-between">
        <ResultValue correct={interaction.correct} />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onView}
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
   INTERACTION MODAL
============================================================ */

function InteractionModal({
  interaction,
  onClose,
}: {
  interaction: AIInteraction;
  onClose: () => void;
}) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);

      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[40]">
      {/* BACKDROP */}

      <button
        type="button"
        aria-label="Close interaction modal"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-black/80 backdrop-blur-md"
      />

      {/* MODAL */}

      <div className="relative z-[101] flex h-full w-full items-center justify-center p-4 sm:p-6">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="interaction-modal-title"
          className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0bd5] shadow-2xl"
          onClick={(event) => event.stopPropagation()}
        >
          {/* HEADER */}

          <div className="flex shrink-0 items-start justify-between border-b border-white/[0.08] px-5 py-5 sm:px-6">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/[0.08]">
                  <Bot className="h-4 w-4 text-red-400" />
                </div>

                <div className="min-w-0">
                  <p
                    id="interaction-modal-title"
                    className="text-sm font-medium text-white"
                  >
                    AI Interaction
                  </p>

                  <p className="mt-1 truncate text-[10px] text-white/25">
                    {interaction.conversationId}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-white/40 transition hover:bg-white/[0.06] hover:text-white"
              aria-label="Close interaction"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* CONTENT */}

          <div className="min-h-0 overflow-y-auto p-5 sm:p-6">
            {/* TOP METRICS */}

            <div className="grid gap-3 sm:grid-cols-3">
              <InteractionMetric
                label="Decision"
                value={interaction.decision}
                icon={
                  interaction.decision === "Allowed" ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <ShieldX className="h-4 w-4 text-red-400" />
                  )
                }
              />

              <InteractionMetric
                label="Confidence"
                value={
                  interaction.confidence !== null
                    ? `${interaction.confidence}%`
                    : "—"
                }
                icon={<ShieldCheck className="h-4 w-4 text-white/30" />}
              />

              <InteractionMetric
                label="Accuracy"
                value={
                  interaction.accuracy !== null
                    ? `${interaction.accuracy}%`
                    : "—"
                }
                icon={<BarChart3 className="h-4 w-4 text-white/30" />}
              />
            </div>

            {/* CONFIDENCE */}

            {interaction.confidence !== null && (
              <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
                      AI Confidence
                    </p>

                    <p className="mt-1 text-xs text-white/60">
                      Model confidence in this response
                    </p>
                  </div>

                  <span className="text-sm font-semibold text-white">
                    {interaction.confidence}%
                  </span>
                </div>

                <ProgressBar value={interaction.confidence} />
              </div>
            )}

            {/* ACCURACY */}

            {interaction.accuracy !== null && (
              <div className="mt-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
                      Response Accuracy
                    </p>

                    <p className="mt-1 text-xs text-white/60">
                      Estimated response accuracy
                    </p>
                  </div>

                  <span className="text-sm font-semibold text-white">
                    {interaction.accuracy}%
                  </span>
                </div>

                <ProgressBar value={interaction.accuracy} />
              </div>
            )}

            {/* USER QUESTION */}

            <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.02]">
              <div className="border-b border-white/[0.07] px-4 py-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-3.5 w-3.5 text-white/30" />

                  <p className="text-[9px] uppercase tracking-[0.2em] text-white/30">
                    User Question
                  </p>
                </div>
              </div>

              <div className="px-4 py-4">
                <p className="whitespace-pre-wrap text-sm leading-7 text-white/75">
                  {interaction.question}
                </p>
              </div>
            </div>

            {/* AI ANSWER */}

            <div className="mt-3 rounded-xl border border-red-500/[0.12] bg-red-500/[0.025]">
              <div className="border-b border-red-500/[0.08] px-4 py-3">
                <div className="flex items-center gap-2">
                  <Bot className="h-3.5 w-3.5 text-red-400" />

                  <p className="text-[9px] uppercase tracking-[0.2em] text-red-400/70">
                    AI Response
                  </p>
                </div>
              </div>

              <div className="px-4 py-4">
                <p className="whitespace-pre-wrap text-sm leading-7 text-white/75">
                  {interaction.answer}
                </p>
              </div>
            </div>

            {/* METADATA */}

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <InteractionDetail
                label="Category"
                value={interaction.category}
              />

              <InteractionDetail
                label="Decision"
                value={interaction.decision}
              />

              <InteractionDetail
                label="Response Time"
                value={
                  interaction.responseTime !== null
                    ? `${interaction.responseTime.toFixed(2)}s`
                    : "—"
                }
              />

              <InteractionDetail
                label="Date"
                value={formatInteractionDate(interaction.date)}
              />

              <InteractionDetail
                label="Interaction ID"
                value={interaction.id}
              />

              <InteractionDetail
                label="Conversation ID"
                value={interaction.conversationId}
              />
            </div>
          </div>

          {/* FOOTER */}

          <div className="flex shrink-0 items-center justify-between border-t border-white/[0.08] px-5 py-4 sm:px-6">
            <p className="text-[10px] text-white/20">
              Auto-Vision AI interaction record
            </p>

            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-white/10 bg-transparent text-white/60 hover:bg-white/[0.06] hover:text-white"
            >
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   SUPPORTING COMPONENTS
============================================================ */

function InteractionMetric({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
      <div className="flex items-center gap-2">
        {icon}

        <p className="text-[9px] uppercase tracking-[0.2em] text-white/30">
          {label}
        </p>
      </div>

      <p className="mt-3 text-lg font-semibold text-white">{value}</p>
    </div>
  );
}

function InteractionDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
      <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
        {label}
      </p>

      <p className="mt-2 break-all text-xs text-white/60">{value}</p>
    </div>
  );
}

function MobileMetric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[9px] uppercase tracking-[0.15em] text-white/20">
        {label}
      </p>

      <p className="mt-1 text-xs text-white/60">{value}</p>
    </div>
  );
}

function DecisionBadge({ decision }: { decision: AIDecision }) {
  const classes: Record<AIDecision, string> = {
    Allowed: "border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-400",

    Rejected: "border-yellow-500/20 bg-yellow-500/[0.08] text-yellow-400",

    Blocked: "border-red-500/20 bg-red-500/[0.08] text-red-400",

    Escalated: "border-orange-500/20 bg-orange-500/[0.08] text-orange-400",

    Unknown: "border-white/10 bg-white/[0.03] text-white/40",
  };

  return (
    <Badge variant="outline" className={classes[decision]}>
      {decision}
    </Badge>
  );
}

function AccuracyValue({ value }: { value: number | null }) {
  if (value === null) {
    return (
      <div className="w-[120px]">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-white/25">N/A</span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-0 rounded-full" />
        </div>
      </div>
    );
  }

  const percentage = Math.min(100, Math.max(0, value));

  return (
    <div className="w-[120px]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] uppercase tracking-wider text-white/25">
          Accuracy
        </span>

        <span className="text-xs font-medium text-white/70">{percentage}%</span>
      </div>

      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-emerald-400 transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function ConfidenceValue({ value }: { value: number | null }) {
  if (value === null) {
    return (
      <div className="w-[120px]">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-white/25">N/A</span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-0 rounded-full" />
        </div>
      </div>
    );
  }

  const percentage = Math.min(100, Math.max(0, value));

  return (
    <div className="w-[120px]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] uppercase tracking-wider text-white/25">
          Confidence
        </span>

        <span className="text-xs font-medium text-white/70">{percentage}%</span>
      </div>

      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-red-400 transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function ResultValue({ correct }: { correct: boolean | null }) {
  if (correct === null) {
    return <span className="text-xs text-white/20">N/A</span>;
  }

  if (correct) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Correct
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-red-400">
      <AlertCircle className="h-3.5 w-3.5" />
      Incorrect
    </span>
  );
}

function ProgressBar({ value }: { value: number }) {
  const safeValue = Math.min(100, Math.max(0, value));

  return (
    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
      <div
        className="h-full rounded-full bg-red-500 transition-all"
        style={{
          width: `${safeValue}%`,
        }}
      />
    </div>
  );
}

/* ============================================================
   HELPERS
============================================================ */

function percentage(value: number, total: number) {
  if (total === 0) return 0;

  return (value / total) * 100;
}

function normalizeDecision(value: string | null): AIDecision {
  if (!value) return "Unknown";

  const normalized = value.toLowerCase();

  if (normalized === "allowed") {
    return "Allowed";
  }

  if (normalized === "rejected") {
    return "Rejected";
  }

  if (normalized === "blocked") {
    return "Blocked";
  }

  if (normalized === "escalated") {
    return "Escalated";
  }

  return "Unknown";
}

function normalizeCategory(value: string | null): InteractionCategory {
  if (!value) return "Other";

  const normalized = value.toLowerCase();

  if (normalized === "pricing") {
    return "Pricing";
  }

  if (normalized === "inspection") {
    return "Inspection";
  }

  if (normalized === "maintenance") {
    return "Maintenance";
  }

  if (normalized === "vehicle-selection" || normalized === "vehicle") {
    return "Vehicle";
  }

  if (normalized === "buying") {
    return "General";
  }

  if (normalized === "specifications") {
    return "Vehicle";
  }

  if (normalized === "general-vehicle") {
    return "General";
  }

  if (normalized === "unsupported" || normalized === "off-topic") {
    return "Unsupported";
  }

  if (normalized === "safety") {
    return "Safety";
  }

  return "Other";
}

function getProgressClass(label: string) {
  switch (label) {
    case "Allowed":
      return "bg-emerald-400";

    case "Rejected":
      return "bg-yellow-400";

    case "Blocked":
      return "bg-red-500";

    case "Escalated":
      return "bg-orange-400";

    default:
      return "bg-white/30";
  }
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-LK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatInteractionDate(date: string) {
  return new Date(date).toLocaleString("en-LK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatResponseTime(seconds: number | null) {
  if (seconds === null) {
    return "N/A";
  }

  if (seconds < 1) {
    return `${Math.round(seconds * 1000)}ms`;
  }

  return `${seconds.toFixed(2)}s`;
}
