"use client";
import {
  Activity,
  BarChart3,
  Bot,
  CarFront,
  ClipboardCheck,
  Users,
} from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { ActivityChart } from "@/components/admin/ActivityChart";
import { RecentPredictions } from "@/components/admin/RecentPredictions";
import { RecentVehicles } from "@/components/admin/RecentVehicles";
import { StatCard } from "@/components/admin/StatCard";
import { useEffect, useState } from "react";

type UserStats = {
  totalUsers: number;
  activeUsers: number;
  pendingUsers: number;
  suspendedUsers: number;
};
type InspectionStats = {
  totalInspections: number;
  completedInspections: number;
  failedInspections: number;
};
export default function AdminDashboardPage() {
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [inspectionStats, setInspectionStats] =
    useState<InspectionStats | null>(null);
  useEffect(() => {
    const loadUserStats = async () => {
      try {
        const response = await fetch("/api/admin/users/stats", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to load user statistics");
        }

        const data = await response.json();

        setUserStats(data);
      } catch (error) {
        console.error("Failed to load user stats:", error);
      }
    };

    loadUserStats();
  }, []);
  type VehicleStats = {
    totalVehicles: number;
    activeVehicles: number;
    draftVehicles: number;
    archivedVehicles: number;
  };

  const [vehicleStats, setVehicleStats] = useState<VehicleStats | null>(null);
  type PredictionStats = {
    predictionCount: number;
  };

  const [predictionStats, setPredictionStats] =
    useState<PredictionStats | null>(null);

  useEffect(() => {
    const loadPredictionStats = async () => {
      try {
        const response = await fetch("/api/admin/predictions/stats", {
          cache: "no-store",
        });

        const result = await response.json();

        console.log("Prediction stats response:", {
          status: response.status,
          ok: response.ok,
          result,
        });

        if (!response.ok) {
          throw new Error(
            result.message || `Request failed with status ${response.status}`,
          );
        }

        setPredictionStats(result.data);
      } catch (error) {
        console.error("Failed to load prediction statistics:", error);
      }
    };

    loadPredictionStats();
  }, []);
  useEffect(() => {
    const loadStats = async () => {
      try {
        const response = await fetch("/api/admin/vehicles/stats", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to load dashboard statistics");
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error(
            result.message || "Failed to load dashboard statistics",
          );
        }

        setVehicleStats(result.data);
      } catch (error) {
        console.error("Failed to load dashboard statistics:", error);
      }
    };

    loadStats();
  }, []);
  useEffect(() => {
    const loadInspectionStats = async () => {
      try {
        const response = await fetch("/api/admin/inspections/stats", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to load inspection statistics");
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error(
            result.message || "Failed to load inspection statistics",
          );
        }

        setInspectionStats(result.data);
      } catch (error) {
        console.error("Failed to load inspection statistics:", error);
      }
    };

    loadInspectionStats();
  }, []);
  return (
    <AdminLayout>
      {/* Background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />
      </div>
      <div className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 lg:px-10">
        {/* Page header */}
        <div className="mb-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-3 flex items-center gap-3">
                <span className="h-px w-8 bg-red-500" />

                <span className="text-[9px] uppercase tracking-[0.3em] text-red-400">
                  Admin Dashboard
                </span>
              </div>

              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Overview
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-white/35">
                Monitor vehicles, AI predictions, inspections, and platform
                activity from one place.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 py-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>

              <span className="text-[10px] uppercase tracking-wider text-white/40">
                All systems operational
              </span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total vehicles"
            value={vehicleStats?.totalVehicles.toLocaleString("en-LK") || "0"}
            description="Vehicles in database"
            change=""
            icon={<CarFront className="h-5 w-5" />}
          />
          <StatCard
            label="Predictions"
            value={
              predictionStats?.predictionCount.toLocaleString("en-LK") || "0"
            }
            description="AI valuations generated"
            change=""
            icon={<BarChart3 className="h-5 w-5" />}
          />

          <StatCard
            label="Inspections"
            value={
              inspectionStats?.completedInspections.toLocaleString("en-LK") ||
              "0"
            }
            description="Vehicle inspections completed"
            change=""
            icon={<ClipboardCheck className="h-5 w-5" />}
          />
          <StatCard
            label="Registered users"
            value={userStats?.totalUsers.toString() || "0"}
            description="Total users on platform"
            change=""
            icon={<Users className="h-5 w-5" />}
          />
        </div>

        {/* Main analytics */}
        <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_360px]">
          <ActivityChart />

          {/* AI Status */}
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.025]">
            <div className="border-b border-white/[0.07] p-5">
              <p className="text-sm font-medium">AI system status</p>

              <p className="mt-1 text-xs text-white/30">
                Current platform intelligence services.
              </p>
            </div>

            <div className="space-y-1 p-3">
              <SystemStatus
                label="Price prediction"
                description="ML valuation engine"
                status="Operational"
              />

              <SystemStatus
                label="AI assistant"
                description="Conversational AI"
                status="Operational"
              />

              <SystemStatus
                label="Image analysis"
                description="Vehicle inspection AI"
                status="Operational"
              />

              <SystemStatus
                label="Data processing"
                description="Vehicle data pipeline"
                status="Operational"
              />
            </div>

            <div className="m-4 rounded-lg border border-red-500/10 bg-red-500/[0.04] p-4">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-red-400" />

                <p className="text-xs font-medium">Model performance</p>
              </div>

              <p className="mt-2 text-2xl font-semibold">94.2%</p>

              <p className="mt-1 text-[10px] text-white/25">
                Average prediction confidence
              </p>
            </div>
          </div>
        </div>

        {/* Tables */}
        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <RecentVehicles />
          <RecentPredictions />
        </div>

        {/* Quick actions */}
        <div className="mt-6 rounded-xl border border-white/[0.08] bg-white/[0.025] p-5">
          <div className="mb-5">
            <p className="text-sm font-medium">Quick actions</p>

            <p className="mt-1 text-xs text-white/30">
              Frequently used administration tools.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <QuickAction
              href="/admin/vehicles/new"
              icon={<CarFront className="h-4 w-4" />}
              label="Add vehicle"
            />

            <QuickAction
              href="/admin/predictions"
              icon={<BarChart3 className="h-4 w-4" />}
              label="View predictions"
            />

            <QuickAction
              href="/admin/inspections"
              icon={<ClipboardCheck className="h-4 w-4" />}
              label="Review inspections"
            />

            <QuickAction
              href="/admin/ai-assistant"
              icon={<Bot className="h-4 w-4" />}
              label="AI assistant"
            />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

function SystemStatus({
  label,
  description,
  status,
}: {
  label: string;
  description: string;
  status: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg p-3 transition hover:bg-white/[0.025]">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.025]">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium">{label}</p>

        <p className="mt-0.5 truncate text-[10px] text-white/25">
          {description}
        </p>
      </div>

      <span className="text-[9px] text-emerald-400">{status}</span>
    </div>
  );
}

function QuickAction({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <a
      href={href}
      className="group flex items-center gap-3 rounded-lg border border-white/[0.07] bg-white/[0.02] p-3 transition duration-200 hover:border-red-500/20 hover:bg-red-500/[0.04]"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-md border border-white/[0.08] text-white/40 transition group-hover:border-red-500/20 group-hover:text-red-400">
        {icon}
      </span>

      <span className="text-xs text-white/50 transition group-hover:text-white">
        {label}
      </span>
    </a>
  );
}
