"use client";

import { useMemo, useState } from "react";

import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  ImageIcon,
  Menu,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import { AdminSidebar } from "../AdminSidebar";

type InspectionStatus = "COMPLETED" | "FAILED";

export type Inspection = {
  id: string;
  userId: string;
  userName: string | null;
  inspector: string;
  imageCount: number;
  summary: string | null;
  result: unknown;
  status: InspectionStatus;
  createdAt: Date | string;
  updatedAt: Date | string;
};

type InspectionResult = {
  conditionScore?: number;
  confidence?: number;
  summary?: string;
  damages?: Damage[];
  [key: string]: unknown;
};

type Damage = {
  type?: string;
  location?: string;
  severity?: string;
  confidence?: number;
  [key: string]: unknown;
};

type InspectionsAccuracyProps = {
  inspections: Inspection[];
};

export function InspectionsAccuracy({
  inspections = [],
}: InspectionsAccuracyProps) {
  const [selectedInspection, setSelectedInspection] =
    useState<Inspection | null>(null);

  const completedCount = inspections.filter(
    (inspection) => inspection.status === "COMPLETED",
  ).length;

  const failedCount = inspections.filter(
    (inspection) => inspection.status === "FAILED",
  ).length;

  const totalImages = inspections.reduce(
    (total, inspection) => total + inspection.imageCount,
    0,
  );

  const averageConditionScore = useMemo(() => {
    const scores = inspections
      .map(
        (inspection) => getInspectionResult(inspection.result).conditionScore,
      )
      .filter((score): score is number => typeof score === "number");

    if (scores.length === 0) {
      return null;
    }

    return scores.reduce((total, score) => total + score, 0) / scores.length;
  }, [inspections]);

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      <div className="flex min-h-screen">
        <AdminSidebar mobileOpen={false} onClose={() => {}} />

        <div className="min-w-0 flex-1 lg:pl-[260px]">
          {/* Background glow */}
          <div className="pointer-events-none fixed inset-0 overflow-hidden">
            <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />
          </div>

          {/* Header */}
          <header className="relative z-20 border-b border-white/[0.07]">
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

          {/* Page Header */}
          <section className="relative mx-auto max-w-[1600px] px-6 pb-10 pt-14 lg:px-10">
            <div>
              <div className="mb-5 flex items-center gap-3">
                <span className="h-px w-10 bg-red-500" />

                <span className="text-xs uppercase tracking-[0.3em] text-red-400">
                  AI Vehicle Inspections
                </span>
              </div>

              <h1 className="text-4xl font-semibold tracking-[-0.04em] md:text-6xl">
                Inspections
                <span className="text-white/30">.</span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-7 text-white/45">
                Review AI vehicle inspection results, condition scores,
                confidence levels, detected damage, and inspection status.
              </p>
            </div>

            {/* Statistics */}
            <div className="mt-3 ml-auto w-fit overflow-hidden rounded-xl border border-white/10 bg-white/[0.025]">
              <div className="grid grid-cols-2 sm:grid-cols-4">
                <InspectionStat
                  label="Total"
                  value={inspections.length}
                  icon={ClipboardCheck}
                />

                <InspectionStat
                  label="Completed"
                  value={completedCount}
                  icon={CheckCircle2}
                />

                <InspectionStat
                  label="Failed"
                  value={failedCount}
                  icon={AlertCircle}
                />

                <InspectionStat
                  label="Avg Condition"
                  value={
                    averageConditionScore !== null
                      ? `${averageConditionScore.toFixed(0)}%`
                      : "—"
                  }
                  icon={ShieldCheck}
                />
              </div>
            </div>
          </section>

          {/* Main */}
          <section className="relative mx-auto max-w-[1600px] px-6 pb-24 lg:px-10">
            <Card className="overflow-hidden border-white/10 bg-white/[0.025] shadow-2xl">
              {inspections.length === 0 ? (
                <EmptyState />
              ) : (
                <>
                  {/* Desktop table */}
                  <div className="hidden overflow-x-auto lg:block">
                    <table className="w-full min-w-[1100px]">
                      <thead>
                        <tr className="border-b border-white/10 bg-white/[0.015]">
                          <TableHeader>Inspection</TableHeader>
                          <TableHeader>User</TableHeader>
                          <TableHeader>Inspector</TableHeader>
                          <TableHeader>Images</TableHeader>
                          <TableHeader>Condition</TableHeader>
                          <TableHeader>Confidence</TableHeader>
                          <TableHeader>Status</TableHeader>
                          <TableHeader>Date</TableHeader>

                          <th className="px-5 py-4 text-right text-[9px] uppercase tracking-[0.2em] text-white/25">
                            Action
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {inspections.map((inspection) => (
                          <InspectionTableRow
                            key={inspection.id}
                            inspection={inspection}
                            onView={() => setSelectedInspection(inspection)}
                          />
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile cards */}
                  <div className="divide-y divide-white/10 lg:hidden">
                    {inspections.map((inspection) => (
                      <MobileInspectionCard
                        key={inspection.id}
                        inspection={inspection}
                        onView={() => setSelectedInspection(inspection)}
                      />
                    ))}
                  </div>
                </>
              )}

              {inspections.length > 0 && (
                <div className="flex items-center justify-between border-t border-white/10 px-5 py-4">
                  <p className="text-xs text-white/30">
                    Showing{" "}
                    <span className="text-white/60">{inspections.length}</span>{" "}
                    inspection
                    {inspections.length !== 1 ? "s" : ""}
                  </p>

                  <p className="hidden text-xs text-white/20 sm:block">
                    Auto-Vision Inspection Management
                  </p>
                </div>
              )}
            </Card>
          </section>
        </div>
      </div>

      {/* Inspection Details Modal */}
      {selectedInspection && (
        <InspectionDetailsModal
          inspection={selectedInspection}
          onClose={() => setSelectedInspection(null)}
        />
      )}
    </main>
  );
}

/* ============================================================
   DESKTOP TABLE ROW
============================================================ */

function InspectionTableRow({
  inspection,
  onView,
}: {
  inspection: Inspection;
  onView: () => void;
}) {
  const result = getInspectionResult(inspection.result);

  return (
    <tr className="group border-b border-white/[0.06] transition hover:bg-white/[0.025]">
      {/* Inspection */}
      <td className="px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
            <ClipboardCheck className="h-4 w-4 text-red-400" />
          </div>

          <div className="min-w-0">
            <p className="max-w-[220px] truncate text-xs font-medium text-white/80">
              {inspection.id}
            </p>

            <p className="mt-1 text-[10px] text-white/30">AI Inspection</p>
          </div>
        </div>
      </td>

      {/* User */}
      <td className="px-5 py-5">
        <div className="flex items-center gap-2">
          <UserRound className="h-3.5 w-3.5 shrink-0 text-white/25" />

          <div className="min-w-0">
            <p className="truncate text-xs text-white/70">
              {inspection.userName || "Unknown User"}
            </p>

            <p className="mt-1 max-w-[180px] truncate text-[10px] text-white/25">
              {inspection.userId}
            </p>
          </div>
        </div>
      </td>

      {/* Inspector */}
      <td className="px-5 py-5">
        <p className="text-xs text-white/60">{inspection.inspector}</p>
      </td>

      {/* Images */}
      <td className="px-5 py-5">
        <div className="flex items-center gap-2">
          <ImageIcon className="h-3.5 w-3.5 text-white/25" />

          <span className="text-xs text-white/60">{inspection.imageCount}</span>
        </div>
      </td>

      {/* Condition Score */}
      <td className="px-5 py-5">
        <ProgressMetric label="Condition" value={result.conditionScore} />
      </td>

      {/* Confidence */}
      <td className="px-5 py-5">
        <ProgressMetric
          label="Confidence"
          value={result.confidence}
          accent="red"
        />
      </td>

      {/* Status */}
      <td className="px-5 py-5">
        <InspectionStatusBadge status={inspection.status} />
      </td>

      {/* Date */}
      <td className="px-5 py-5">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-3.5 w-3.5 text-white/20" />

          <span className="text-xs text-white/40">
            {formatDate(inspection.createdAt)}
          </span>
        </div>
      </td>

      {/* Action */}
      <td className="px-5 py-5">
        <div className="flex justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onView}
            className="border-white/10 bg-transparent text-white/50 hover:bg-white/10 hover:text-white"
          >
            <Eye className="mr-2 h-3.5 w-3.5" />
            View
          </Button>
        </div>
      </td>
    </tr>
  );
}

/* ============================================================
   MOBILE CARD
============================================================ */

function MobileInspectionCard({
  inspection,
  onView,
}: {
  inspection: Inspection;
  onView: () => void;
}) {
  const result = getInspectionResult(inspection.result);

  return (
    <div className="p-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
            <ClipboardCheck className="h-4 w-4 text-red-400" />
          </div>

          <div className="min-w-0">
            <p className="max-w-[220px] truncate text-xs font-medium text-white/80">
              {inspection.id}
            </p>

            <p className="mt-1 text-[10px] text-white/30">AI Inspection</p>
          </div>
        </div>

        <InspectionStatusBadge status={inspection.status} />
      </div>

      <div className="my-5 h-px bg-white/10" />

      {/* Metadata */}
      <div className="grid grid-cols-2 gap-x-5 gap-y-5">
        <MobileInspectionStat
          label="User"
          value={inspection.userName || "Unknown User"}
        />

        <MobileInspectionStat label="Inspector" value={inspection.inspector} />

        <MobileInspectionStat
          label="Images"
          value={`${inspection.imageCount}`}
        />

        <MobileInspectionStat
          label="Date"
          value={formatDate(inspection.createdAt)}
        />
      </div>

      {/* Scores */}
      <div className="my-5 space-y-5">
        <ProgressMetric
          label="Condition Score"
          value={result.conditionScore}
          fullWidth
        />

        <ProgressMetric
          label="AI Confidence"
          value={result.confidence}
          accent="red"
          fullWidth
        />
      </div>

      {/* Summary */}
      {result.summary && (
        <>
          <div className="my-5 h-px bg-white/10" />

          <div>
            <p className="text-[9px] uppercase tracking-[0.15em] text-white/25">
              Summary
            </p>

            <p className="mt-2 line-clamp-4 text-sm leading-6 text-white/50">
              {result.summary}
            </p>
          </div>
        </>
      )}

      {/* Action */}
      <div className="mt-5">
        <Button
          type="button"
          variant="outline"
          onClick={onView}
          className="w-full border-white/10 bg-transparent text-white hover:bg-white/10"
        >
          <Eye className="mr-2 h-4 w-4" />
          View Full Inspection
        </Button>
      </div>
    </div>
  );
}

/* ============================================================
   INSPECTION DETAILS MODAL
============================================================ */

function InspectionDetailsModal({
  inspection,
  onClose,
}: {
  inspection: Inspection;
  onClose: () => void;
}) {
  const result = getInspectionResult(inspection.result);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0b3f] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-white/10 px-5 py-5 sm:px-7">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10">
              <ClipboardCheck className="h-5 w-5 text-red-400" />
            </div>

            <div className="min-w-0">
              <p className="text-[9px] uppercase tracking-[0.2em] text-white/30">
                AI Vehicle Inspection
              </p>

              <h2 className="mt-1 truncate text-lg font-semibold text-white sm:text-xl">
                {inspection.id}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="ml-4 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-white/50 transition hover:bg-white/10 hover:text-white"
            aria-label="Close inspection details"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="max-h-[calc(90vh-90px)] overflow-y-auto p-5 sm:p-7">
          {/* Top information */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <DetailItem
              label="User"
              value={inspection.userName || "Unknown User"}
            />

            <DetailItem label="Inspector" value={inspection.inspector} />

            <DetailItem label="Images" value={`${inspection.imageCount}`} />

            <DetailItem
              label="Status"
              value={<InspectionStatusBadge status={inspection.status} />}
            />
          </div>

          {/* Scores */}
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <ScoreCard
              label="Condition Score"
              value={result.conditionScore}
              description="Estimated physical condition of the vehicle"
            />

            <ScoreCard
              label="AI Confidence"
              value={result.confidence}
              description="Confidence level of the AI inspection"
              accent="red"
            />
          </div>

          {/* Summary */}
          {(result.summary || inspection.summary) && (
            <section className="mt-6 rounded-xl border border-white/10 bg-white/[0.025] p-5">
              <SectionTitle>Inspection Summary</SectionTitle>

              <p className="mt-3 text-sm leading-7 text-white/60">
                {result.summary || inspection.summary}
              </p>
            </section>
          )}

          {/* Damages */}
          <section className="mt-6">
            <div className="mb-4 flex items-center justify-between">
              <SectionTitle>Detected Damage</SectionTitle>

              <span className="text-xs text-white/30">
                {result.damages?.length ?? 0} detected
              </span>
            </div>

            {!result.damages || result.damages.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-white/[0.02] px-5 py-8 text-center">
                <ShieldCheck className="mx-auto h-6 w-6 text-white/20" />

                <p className="mt-3 text-sm text-white/40">
                  No specific damage was detected.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {result.damages.map((damage, index) => (
                  <DamageCard
                    key={`${damage.type}-${damage.location}-${index}`}
                    damage={damage}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Inspection metadata */}
          <section className="mt-6 rounded-xl border border-white/10 bg-white/[0.025] p-5">
            <SectionTitle>Inspection Information</SectionTitle>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <DetailItem label="Inspection ID" value={inspection.id} />

              <DetailItem label="User ID" value={inspection.userId} />

              <DetailItem
                label="Created"
                value={formatDate(inspection.createdAt)}
              />

              <DetailItem
                label="Last Updated"
                value={formatDate(inspection.updatedAt)}
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   SCORE CARD
============================================================ */

function ScoreCard({
  label,
  value,
  description,
  accent = "white",
}: {
  label: string;
  value?: number;
  description: string;
  accent?: "white" | "red";
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.025] p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[9px] uppercase tracking-[0.2em] text-white/30">
            {label}
          </p>

          <p
            className={`mt-2 text-3xl font-semibold ${
              accent === "red" ? "text-red-400" : "text-white"
            }`}
          >
            {typeof value === "number" ? `${value}%` : "—"}
          </p>
        </div>

        <ShieldCheck
          className={`h-5 w-5 ${
            accent === "red" ? "text-red-400/50" : "text-white/20"
          }`}
        />
      </div>

      <div className="mt-5">
        <div className="h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full transition-all ${
              accent === "red" ? "bg-red-500" : "bg-white/60"
            }`}
            style={{
              width:
                typeof value === "number"
                  ? `${Math.min(Math.max(value, 0), 100)}%`
                  : "0%",
            }}
          />
        </div>
      </div>

      <p className="mt-3 text-xs text-white/30">{description}</p>
    </div>
  );
}

/* ============================================================
   PROGRESS METRIC
============================================================ */

function ProgressMetric({
  label,
  value,
  accent = "white",
  fullWidth = false,
}: {
  label: string;
  value?: number;
  accent?: "white" | "red";
  fullWidth?: boolean;
}) {
  const safeValue =
    typeof value === "number" ? Math.min(Math.max(value, 0), 100) : null;

  return (
    <div className={fullWidth ? "w-full" : "w-[150px]"}>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-[9px] uppercase tracking-[0.15em] text-white/30">
          {label}
        </span>

        <span
          className={`text-xs font-medium ${
            accent === "red" ? "text-red-400" : "text-white/70"
          }`}
        >
          {safeValue !== null ? `${safeValue}%` : "—"}
        </span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full ${
            accent === "red" ? "bg-red-500" : "bg-white/60"
          }`}
          style={{
            width: safeValue !== null ? `${safeValue}%` : "0%",
          }}
        />
      </div>
    </div>
  );
}

/* ============================================================
   DAMAGE CARD
============================================================ */

function DamageCard({ damage }: { damage: Damage }) {
  const severity = String(damage.severity ?? "Unknown");

  const severityClass =
    severity.toLowerCase() === "high"
      ? "border-red-500/20 bg-red-500/10 text-red-400"
      : severity.toLowerCase() === "medium"
        ? "border-yellow-500/20 bg-yellow-500/10 text-yellow-400"
        : "border-white/10 bg-white/[0.03] text-white/50";

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.025] p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-medium text-white">
              {damage.type || "Unknown Damage"}
            </h3>

            <Badge
              variant="outline"
              className={`rounded-full ${severityClass}`}
            >
              {severity}
            </Badge>
          </div>

          <p className="mt-2 text-xs text-white/40">
            Location:{" "}
            <span className="text-white/65">
              {damage.location || "Unknown"}
            </span>
          </p>
        </div>

        {typeof damage.confidence === "number" && (
          <div className="w-full sm:w-[160px]">
            <ProgressMetric
              label="Confidence"
              value={damage.confidence}
              accent="red"
              fullWidth
            />
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   DETAIL ITEM
============================================================ */

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[9px] uppercase tracking-[0.15em] text-white/25">
        {label}
      </p>

      <div className="mt-2 truncate text-sm text-white/65">{value}</div>
    </div>
  );
}

/* ============================================================
   SECTION TITLE
============================================================ */

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-white/60">
      {children}
    </h3>
  );
}

/* ============================================================
   STAT
============================================================ */

function InspectionStat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number | string;
  icon: React.ElementType;
}) {
  return (
    <div className="min-w-[110px] border-r border-white/10 px-5 py-4 last:border-r-0">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
          {label}
        </p>

        <Icon className="h-3.5 w-3.5 text-white/20" />
      </div>

      <p className="mt-2 text-xl font-semibold">{value}</p>
    </div>
  );
}

/* ============================================================
   MOBILE STAT
============================================================ */

function MobileInspectionStat({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[9px] uppercase tracking-[0.15em] text-white/25">
        {label}
      </p>

      <p className="mt-1 truncate text-xs text-white/70">{value}</p>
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
   STATUS
============================================================ */

function InspectionStatusBadge({ status }: { status: InspectionStatus }) {
  if (status === "COMPLETED") {
    return (
      <Badge
        variant="outline"
        className="gap-1.5 rounded-full border-green-500/20 bg-green-500/10 text-green-400"
      >
        <CheckCircle2 className="h-3 w-3" />
        Completed
      </Badge>
    );
  }

  return (
    <Badge
      variant="outline"
      className="gap-1.5 rounded-full border-red-500/20 bg-red-500/10 text-red-400"
    >
      <AlertCircle className="h-3 w-3" />
      Failed
    </Badge>
  );
}

/* ============================================================
   EMPTY STATE
============================================================ */

function EmptyState() {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
        <ClipboardCheck className="h-6 w-6 text-white/20" />
      </div>

      <h3 className="mt-5 text-lg font-medium">No inspections found</h3>

      <p className="mt-2 max-w-sm text-sm text-white/35">
        There are currently no AI vehicle inspections in the database.
      </p>
    </div>
  );
}

/* ============================================================
   RESULT PARSER
============================================================ */

function getInspectionResult(result: unknown): InspectionResult {
  if (!result || typeof result !== "object") {
    return {};
  }

  const value = result as Record<string, unknown>;

  const damages = Array.isArray(value.damages)
    ? value.damages.filter(
        (damage): damage is Damage =>
          Boolean(damage) && typeof damage === "object",
      )
    : undefined;

  return {
    ...value,
    conditionScore: toNumber(value.conditionScore),
    confidence: toNumber(value.confidence),
    summary: typeof value.summary === "string" ? value.summary : undefined,
    damages,
  };
}

/* ============================================================
   NUMBER HELPER
============================================================ */

function toNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);

    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return undefined;
}

/* ============================================================
   DATE
============================================================ */

function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}
