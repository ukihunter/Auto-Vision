"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownUp,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock3,
  Eye,
  Search,
  SlidersHorizontal,
  X,
  AlertCircle,
  UserRound,
  Menu,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AdminSidebar } from "../AdminSidebar";

type InspectionStatus = "Completed" | "Pending" | "Needs Review";

type Inspection = {
  id: string;
  vehicleId: string;
  vehicle: string;
  brand: string;
  model: string;
  year: number;
  inspector: string;
  inspectionType: "AI Inspection" | "Manual Inspection" | "Hybrid";
  conditionScore: number;
  accuracy: number;
  status: InspectionStatus;
  date: string;
  mileage: number;
};

const initialInspections: Inspection[] = [
  {
    id: "INS-001",
    vehicleId: "AV-001",
    vehicle: "Porsche 911 Carrera",
    brand: "Porsche",
    model: "911 Carrera",
    year: 2023,
    inspector: "AI Vision Engine",
    inspectionType: "AI Inspection",
    conditionScore: 96,
    accuracy: 97.4,
    status: "Completed",
    date: "Aug 20, 2026",
    mileage: 8200,
  },
  {
    id: "INS-002",
    vehicleId: "AV-002",
    vehicle: "BMW M4 Competition",
    brand: "BMW",
    model: "M4 Competition",
    year: 2022,
    inspector: "Kasun Perera",
    inspectionType: "Hybrid",
    conditionScore: 93,
    accuracy: 95.8,
    status: "Completed",
    date: "Aug 19, 2026",
    mileage: 14200,
  },
  {
    id: "INS-003",
    vehicleId: "AV-003",
    vehicle: "Mercedes-Benz C-Class AMG",
    brand: "Mercedes-Benz",
    model: "C-Class AMG",
    year: 2023,
    inspector: "AI Vision Engine",
    inspectionType: "AI Inspection",
    conditionScore: 91,
    accuracy: 94.6,
    status: "Completed",
    date: "Aug 18, 2026",
    mileage: 9700,
  },
  {
    id: "INS-004",
    vehicleId: "AV-004",
    vehicle: "Toyota GR Supra",
    brand: "Toyota",
    model: "GR Supra",
    year: 2022,
    inspector: "Nimal Fernando",
    inspectionType: "Manual Inspection",
    conditionScore: 89,
    accuracy: 91.2,
    status: "Needs Review",
    date: "Aug 17, 2026",
    mileage: 18300,
  },
  {
    id: "INS-005",
    vehicleId: "AV-005",
    vehicle: "Audi RS5",
    brand: "Audi",
    model: "RS5",
    year: 2021,
    inspector: "AI Vision Engine",
    inspectionType: "AI Inspection",
    conditionScore: 87,
    accuracy: 89.7,
    status: "Pending",
    date: "Aug 16, 2026",
    mileage: 22600,
  },
  {
    id: "INS-006",
    vehicleId: "AV-006",
    vehicle: "Tesla Model 3",
    brand: "Tesla",
    model: "Model 3",
    year: 2023,
    inspector: "AI Vision Engine",
    inspectionType: "AI Inspection",
    conditionScore: 95,
    accuracy: 96.1,
    status: "Completed",
    date: "Aug 15, 2026",
    mileage: 11900,
  },
];

const statuses: Array<"All" | InspectionStatus> = [
  "All",
  "Completed",
  "Pending",
  "Needs Review",
];

const inspectionTypes = ["All", "AI Inspection", "Manual Inspection", "Hybrid"];

export function InspectionsAccuracy() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [inspections] = useState(initialInspections);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"All" | InspectionStatus>("All");

  const [inspectionType, setInspectionType] = useState("All");

  const [sort, setSort] = useState<
    "latest" | "accuracy-high" | "accuracy-low" | "condition"
  >("latest");

  const filteredInspections = useMemo(() => {
    let result = inspections.filter((inspection) => {
      const searchMatch =
        `${inspection.id} ${inspection.vehicleId} ${inspection.vehicle} ${inspection.inspector}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const statusMatch = status === "All" || inspection.status === status;

      const typeMatch =
        inspectionType === "All" ||
        inspection.inspectionType === inspectionType;

      return searchMatch && statusMatch && typeMatch;
    });

    if (sort === "accuracy-high") {
      result = [...result].sort((a, b) => b.accuracy - a.accuracy);
    }

    if (sort === "accuracy-low") {
      result = [...result].sort((a, b) => a.accuracy - b.accuracy);
    }

    if (sort === "condition") {
      result = [...result].sort((a, b) => b.conditionScore - a.conditionScore);
    }

    if (sort === "latest") {
      result = [...result].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );
    }

    return result;
  }, [inspections, search, status, inspectionType, sort]);

  const completedCount = inspections.filter(
    (inspection) => inspection.status === "Completed",
  ).length;

  const pendingCount = inspections.filter(
    (inspection) => inspection.status === "Pending",
  ).length;

  const reviewCount = inspections.filter(
    (inspection) => inspection.status === "Needs Review",
  ).length;

  const averageAccuracy =
    inspections.reduce((total, inspection) => total + inspection.accuracy, 0) /
    inspections.length;

  const clearFilters = () => {
    setSearch("");
    setStatus("All");
    setInspectionType("All");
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

          {/* Page Header */}
          <section className="relative mx-auto max-w-[1600px] px-6 pb-10 pt-14 lg:px-10">
            <div className="flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <div className="mb-5 flex items-center gap-3">
                  <span className="h-px w-10 bg-red-500" />

                  <span className="text-xs uppercase tracking-[0.3em] text-red-400">
                    Vehicle Inspections
                  </span>
                </div>

                <h1 className="text-4xl font-semibold tracking-[-0.04em] md:text-6xl">
                  Inspections
                  <span className="text-white/30">.</span>
                </h1>

                <p className="mt-5 max-w-xl text-sm leading-7 text-white/45">
                  Review vehicle inspection results, monitor AI inspection
                  accuracy, and identify inspections requiring manual
                  verification.
                </p>
              </div>

              {/* Statistics */}
              <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-white/10 bg-white/[0.025] sm:grid-cols-4">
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
                  label="Review"
                  value={reviewCount}
                  icon={AlertCircle}
                />

                <InspectionStat
                  label="Accuracy"
                  value={`${averageAccuracy.toFixed(1)}%`}
                  icon={TargetIcon}
                />
              </div>
            </div>
          </section>

          {/* Main */}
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
                      placeholder="Search inspection, vehicle or inspector..."
                      className="h-11 border-white/10 bg-black/40 pl-11 text-white placeholder:text-white/25 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                    />
                  </div>

                  {/* Filters */}
                  <div className="grid grid-cols-2 gap-3 sm:flex">
                    <SelectFilter
                      value={status}
                      onChange={(value) =>
                        setStatus(value as "All" | InspectionStatus)
                      }
                      options={statuses}
                    />

                    <SelectFilter
                      value={inspectionType}
                      onChange={setInspectionType}
                      options={inspectionTypes}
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
                                ? "condition"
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
                              : "Condition"}
                      </span>
                    </Button>
                  </div>
                </div>

                {(search || status !== "All" || inspectionType !== "All") && (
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
                <table className="w-full min-w-[1100px]">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[0.015]">
                      <TableHeader>Inspection</TableHeader>
                      <TableHeader>Vehicle</TableHeader>
                      <TableHeader>Inspector</TableHeader>
                      <TableHeader>Condition</TableHeader>
                      <TableHeader>Accuracy</TableHeader>
                      <TableHeader>Status</TableHeader>
                      <TableHeader>Date</TableHeader>

                      <th className="px-5 py-4 text-right text-[9px] uppercase tracking-[0.2em] text-white/25">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredInspections.map((inspection) => (
                      <InspectionTableRow
                        key={inspection.id}
                        inspection={inspection}
                      />
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile */}
              <div className="divide-y divide-white/10 lg:hidden">
                {filteredInspections.map((inspection) => (
                  <MobileInspectionCard
                    key={inspection.id}
                    inspection={inspection}
                  />
                ))}
              </div>

              {/* Empty */}
              {filteredInspections.length === 0 && (
                <EmptyState onClear={clearFilters} />
              )}

              {/* Footer */}
              {filteredInspections.length > 0 && (
                <div className="flex flex-col gap-3 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-white/30">
                    Showing{" "}
                    <span className="text-white/60">
                      {filteredInspections.length}
                    </span>{" "}
                    of{" "}
                    <span className="text-white/60">{inspections.length}</span>{" "}
                    inspections
                  </p>

                  <p className="text-xs text-white/25">
                    Auto-Vision Inspection Management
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
   INSPECTION TABLE ROW
============================================================ */

function InspectionTableRow({ inspection }: { inspection: Inspection }) {
  return (
    <tr className="group border-b border-white/[0.06] transition hover:bg-white/[0.025]">
      {/* Inspection */}
      <td className="px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
            <ClipboardCheck className="h-4 w-4 text-red-400" />
          </div>

          <div>
            <p className="text-[9px] uppercase tracking-[0.2em] text-white/30">
              {inspection.id}
            </p>

            <p className="mt-1 text-sm font-medium text-white/70">
              {inspection.inspectionType}
            </p>
          </div>
        </div>
      </td>

      {/* Vehicle */}
      <td className="px-5 py-5">
        <p className="text-sm font-medium text-white">{inspection.vehicle}</p>

        <p className="mt-1 text-xs text-white/30">
          {inspection.vehicleId} · {inspection.year}
        </p>
      </td>

      {/* Inspector */}
      <td className="px-5 py-5">
        <div className="flex items-center gap-2">
          <UserRound className="h-3.5 w-3.5 text-white/25" />

          <div>
            <p className="text-xs text-white/60">{inspection.inspector}</p>

            <p className="mt-1 text-[10px] text-white/25">
              {inspection.inspectionType}
            </p>
          </div>
        </div>
      </td>

      {/* Condition */}
      <td className="px-5 py-5">
        <ScoreBar
          value={inspection.conditionScore}
          label={`${inspection.conditionScore}%`}
        />

        <p className="mt-1 text-[9px] uppercase tracking-wider text-white/20">
          Condition
        </p>
      </td>

      {/* Accuracy */}
      <td className="px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-red-500"
              style={{
                width: `${inspection.accuracy}%`,
              }}
            />
          </div>

          <span className="text-xs font-medium text-white/70">
            {inspection.accuracy.toFixed(1)}%
          </span>
        </div>

        <p className="mt-1 text-[9px] uppercase tracking-wider text-white/20">
          AI accuracy
        </p>
      </td>

      {/* Status */}
      <td className="px-5 py-5">
        <InspectionStatusBadge status={inspection.status} />
      </td>

      {/* Date */}
      <td className="px-5 py-5">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-3.5 w-3.5 text-white/20" />

          <span className="text-xs text-white/40">{inspection.date}</span>
        </div>
      </td>

      {/* Action */}
      <td className="px-5 py-5">
        <div className="flex justify-end">
          <Link href={`/admin/inspections/${inspection.id}`}>
            <Button
              variant="outline"
              size="sm"
              className="border-white/10 bg-transparent text-white/50 hover:bg-white/10 hover:text-white"
            >
              <Eye className="mr-2 h-3.5 w-3.5" />
              View
            </Button>
          </Link>
        </div>
      </td>
    </tr>
  );
}

/* ============================================================
   MOBILE CARD
============================================================ */

function MobileInspectionCard({ inspection }: { inspection: Inspection }) {
  return (
    <div className="p-5">
      {/* Top */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
            <ClipboardCheck className="h-4 w-4 text-red-400" />
          </div>

          <div className="min-w-0">
            <p className="text-[9px] uppercase tracking-[0.2em] text-white/30">
              {inspection.id}
            </p>

            <h3 className="mt-1 truncate text-sm font-medium">
              {inspection.vehicle}
            </h3>

            <p className="mt-1 text-xs text-white/30">
              {inspection.vehicleId} · {inspection.year}
            </p>
          </div>
        </div>

        <InspectionStatusBadge status={inspection.status} />
      </div>

      <Separator className="my-5 bg-white/10" />

      {/* Inspection metadata */}
      <div className="grid grid-cols-2 gap-x-5 gap-y-4">
        <MobileInspectionStat label="Inspector" value={inspection.inspector} />

        <MobileInspectionStat label="Type" value={inspection.inspectionType} />

        <MobileInspectionStat
          label="Mileage"
          value={`${inspection.mileage.toLocaleString()} km`}
        />

        <MobileInspectionStat label="Date" value={inspection.date} />
      </div>

      <Separator className="my-5 bg-white/10" />

      {/* Scores */}
      <div className="space-y-4">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[9px] uppercase tracking-[0.15em] text-white/30">
              Condition Score
            </span>

            <span className="text-xs font-medium text-white/70">
              {inspection.conditionScore}%
            </span>
          </div>

          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-white/50"
              style={{
                width: `${inspection.conditionScore}%`,
              }}
            />
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[9px] uppercase tracking-[0.15em] text-white/30">
              AI Accuracy
            </span>

            <span className="text-xs font-medium text-red-400">
              {inspection.accuracy.toFixed(1)}%
            </span>
          </div>

          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-red-500"
              style={{
                width: `${inspection.accuracy}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Action */}
      <div className="mt-5">
        <Link href={`/admin/inspections/${inspection.id}`} className="block">
          <Button
            variant="outline"
            className="w-full border-white/10 bg-transparent text-white hover:bg-white/10"
          >
            <Eye className="mr-2 h-4 w-4" />
            View Inspection
          </Button>
        </Link>
      </div>
    </div>
  );
}

/* ============================================================
   SCORE BAR
============================================================ */

function ScoreBar({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-white/60"
          style={{ width: `${value}%` }}
        />
      </div>

      <span className="text-xs text-white/60">{label}</span>
    </div>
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
   FILTER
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

/* ============================================================
   STATUS
============================================================ */

function InspectionStatusBadge({ status }: { status: InspectionStatus }) {
  const config = {
    Completed: {
      icon: CheckCircle2,
      className: "border-green-500/20 bg-green-500/10 text-green-400",
    },

    Pending: {
      icon: Clock3,
      className: "border-yellow-500/20 bg-yellow-500/10 text-yellow-400",
    },

    "Needs Review": {
      icon: AlertCircle,
      className: "border-red-500/20 bg-red-500/10 text-red-400",
    },
  };

  const current = config[status];
  const Icon = current.icon;

  return (
    <Badge
      variant="outline"
      className={`gap-1.5 rounded-full whitespace-nowrap ${current.className}`}
    >
      <Icon className="h-3 w-3" />
      {status}
    </Badge>
  );
}

/* ============================================================
   TARGET ICON
============================================================ */

function TargetIcon({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div className="relative flex h-full w-full items-center justify-center">
        <div className="h-3 w-3 rounded-full border border-current" />
        <div className="absolute h-1 w-1 rounded-full bg-current" />
      </div>
    </div>
  );
}

/* ============================================================
   EMPTY
============================================================ */

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
        <ClipboardCheck className="h-6 w-6 text-white/20" />
      </div>

      <h3 className="mt-5 text-lg font-medium">No inspections found</h3>

      <p className="mt-2 max-w-sm text-sm text-white/35">
        No inspections match your current search and filter criteria.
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
